// Saved and opened lectures and watch time, per account, in this browser.
import { currentUser } from "@/utils/auth";

const storageKey = () => `vision:library:${currentUser()?.userId || "guest"}`;
const month = () => new Date().toISOString().slice(0, 7);

export function loadLibrary() {
  const empty = { saved: [], opened: [], watched: {} };
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(storageKey())) };
  } catch {
    return empty;
  }
}

const store = (library) => {
  localStorage.setItem(storageKey(), JSON.stringify(library));
  return library;
};

// list is "saved" or "opened"
export function addLecture(list, { videoId, title }) {
  const library = loadLibrary();
  const others = library[list].filter((item) => item.videoId !== videoId);
  const item = { videoId, title: title || `YouTube video ${videoId}` };
  return store({ ...library, [list]: [item, ...others].slice(0, 50) });
}

export function addWatchedSecond() {
  const library = loadLibrary();
  const watched = { [month()]: (library.watched[month()] || 0) + 1 };
  return store({ ...library, watched });
}

export const hoursThisMonth = (library) => (library.watched[month()] || 0) / 3600;
