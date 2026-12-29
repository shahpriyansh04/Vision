"""API keys, clients and error messages for the outside services.

Keys arrive per request: the user's own key in a header first, then the
server's environment. Nothing here stores or logs a key.
"""
import os
import re

import groq
from flask import request
from langchain_groq import ChatGroq
from pinecone import Pinecone
from pinecone.exceptions import PineconeException

# llama-3.1-8b-instant, used originally, was retired by Groq in August 2026.
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")
WHISPER_MODEL = os.getenv("GROQ_WHISPER_MODEL", "whisper-large-v3-turbo")


class ApiError(Exception):
    """An error with a message that is safe and useful to show the user."""

    def __init__(self, message, status=502):
        super().__init__(message)
        self.message = message
        self.status = status


def _key(header, env_name):
    return (request.headers.get(header) or "").strip() or os.getenv(env_name, "").strip() or None


def groq_key():
    return _key("x-groq-key", "GROQ_API_KEY")


def pinecone_key():
    return _key("x-pinecone-key", "PINECONE_API_KEY")


def get_llm(api_key, temperature):
    options = {}
    if "gpt-oss" in GROQ_MODEL:
        options["reasoning_effort"] = "low"
    return ChatGroq(
        temperature=temperature, api_key=api_key, model=GROQ_MODEL, max_retries=1, timeout=60, **options
    )


def transcribe_file(filename, content, api_key):
    """Groq accepts files up to 25 MB on its free tier."""
    result = groq.Groq(api_key=api_key, max_retries=1).audio.transcriptions.create(
        file=(filename, content), model=WHISPER_MODEL, response_format="verbose_json", temperature=0.0
    )
    segments = [s if isinstance(s, dict) else s.model_dump() for s in result.segments or []]
    return [{"start": s["start"], "end": s["end"], "text": s["text"]} for s in segments]


def get_pinecone(api_key):
    return Pinecone(api_key=api_key)


def _redact(text):
    return re.sub(r"\b(gsk_|pcsk_|sk-|AIza)[\w-]+", "[key hidden]", str(text))[:300]


def describe_error(error):
    """Turn any exception into (message, HTTP status)."""
    if isinstance(error, ApiError):
        return error.message, error.status
    if isinstance(error, (groq.AuthenticationError, groq.PermissionDeniedError)):
        return "Groq rejected the API key. Check it in Settings.", 401
    if isinstance(error, groq.RateLimitError):
        return "Groq rate limit reached. Wait a minute and try again.", 429
    if isinstance(error, groq.APIStatusError):
        return f"Groq request failed ({error.status_code}): {_redact(error)}", 502
    if isinstance(error, groq.APIConnectionError):
        return "Could not reach Groq. Try again in a moment.", 502
    if isinstance(error, PineconeException):
        status = getattr(error, "status", None) or getattr(error, "status_code", None)
        if status in (401, 403):
            return "Pinecone rejected the API key. Check it in Settings.", 401
        return f"Pinecone request failed: {_redact(error)}", 502
    return "Something went wrong on the server. Please try again.", 500
