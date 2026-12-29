import json
import os
import re

import requests
from youtube_transcript_api import YouTubeTranscriptApi
from youtube_transcript_api import _errors as yt_errors
from youtube_transcript_api.proxies import GenericProxyConfig

from providers import ApiError

SAMPLE_ID = "sample-hash-tables"

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "sample_lecture.json"), encoding="utf-8") as f:
    SAMPLE = json.load(f)


def extract_video_id(url):
    match = re.search(r"(?:youtu\.be/|/v/|/embed/|/shorts/|/live/|[?&]v=)([\w-]{11})(?![\w-])", url or "")
    if match:
        return match.group(1)
    if re.fullmatch(r"[\w-]{11}", url or ""):
        return url
    raise ApiError("That does not look like a YouTube video link.", 400)


def fetch_captions(video_id):
    """Caption entries as [{start, end, text}], from the built-in sample or from YouTube."""
    if video_id == SAMPLE_ID:
        return SAMPLE["captions"]

    # YouTube often blocks cloud servers. A proxy is the library's documented way around that.
    proxy = os.getenv("YOUTUBE_PROXY_URL")
    api = YouTubeTranscriptApi(proxy_config=GenericProxyConfig(proxy, proxy) if proxy else None)
    try:
        available = api.list(video_id)
        try:
            transcript = available.find_transcript(["en", "en-US", "en-GB", "en-IN"])
        except yt_errors.NoTranscriptFound:
            transcript = next(iter(available))
        entries = transcript.fetch().to_raw_data()
    except (yt_errors.RequestBlocked, yt_errors.PoTokenRequired):
        raise ApiError(
            "YouTube is blocking caption requests from this server, which is common for cloud hosts. "
            "Try again later, or open the sample lecture."
        )
    except (yt_errors.TranscriptsDisabled, yt_errors.NoTranscriptFound, StopIteration):
        raise ApiError("This video has no captions, so Vision has no text to work with. Try another video.", 422)
    except (yt_errors.VideoUnavailable, yt_errors.InvalidVideoId, yt_errors.VideoUnplayable):
        raise ApiError("YouTube says this video is unavailable. Check the link.", 404)
    except yt_errors.AgeRestricted:
        raise ApiError("This video is age-restricted, so its captions cannot be read.", 422)
    except (requests.RequestException, yt_errors.YouTubeTranscriptApiException):
        raise ApiError("Could not reach YouTube to get the captions. Try again later, or open the sample lecture.")

    if not entries:
        raise ApiError("This video's captions are empty, so there is nothing to study.", 422)
    return [{"start": e["start"], "end": e["start"] + e["duration"], "text": e["text"]} for e in entries]


def group_captions(captions):
    """Group captions into two-minute pieces. Short videos use 30 seconds, or there would be only one or two."""
    interval = 120 if captions[-1]["end"] > 600 else 30
    pieces = []
    for entry in captions:
        if pieces and entry["start"] - pieces[-1]["start"] < interval:
            pieces[-1]["end"] = entry["end"]
            pieces[-1]["text"] += " " + entry["text"]
        else:
            pieces.append(dict(entry))
    return pieces


def join_captions(captions):
    return " ".join(entry["text"] for entry in captions)


def get_transcript_with_timestamps(youtube_url):
    return group_captions(fetch_captions(extract_video_id(youtube_url)))


def get_transcript_text(youtube_url):
    return join_captions(fetch_captions(extract_video_id(youtube_url)))
