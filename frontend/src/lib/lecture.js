// The lecture that is open. The quiz opens in a new tab and the viva on another page,
// so it is kept in the browser instead of only in React state.
export const SAMPLE_ID = "sample-hash-tables";
export const SAMPLE_TITLE = "Hash Tables: Finding Data in Constant Time";

const STORAGE_KEY = "vision:lecture";

export function loadLecture() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveLecture(lecture) {
  try {
    if (lecture) localStorage.setItem(STORAGE_KEY, JSON.stringify(lecture));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage is full or blocked. The study screen still works without it.
  }
}

// What the ML service needs to answer from this lecture. It keeps no lectures itself.
export const lectureContext = (lecture) =>
  lecture
    ? {
        video_id: lecture.videoId,
        ...(lecture.videoId === SAMPLE_ID ? {} : { transcript: lecture.transcript }),
      }
    : {};

// Chromium builds without H.264 support get the WebM file.
export function sampleVideoSrc() {
  const mp4 = document.createElement("video").canPlayType('video/mp4; codecs="avc1.64001F, mp4a.40.2"');
  return mp4 ? "/sample/hash-tables.mp4" : "/sample/hash-tables.webm";
}

// 65 -> "01:05"
export const formatTime = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export function extractYoutubeId(url) {
  const match = url.match(/(?:youtu\.be\/|\/v\/|\/embed\/|\/shorts\/|\/live\/|[?&]v=)([\w-]{11})(?![\w-])/);
  return match ? match[1] : null;
}
