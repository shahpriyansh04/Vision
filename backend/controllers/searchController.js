const axios = require("axios");
const { ApiError, youtubeKey, customSearch, describeGoogleError } = require("../utils/providers");

// YouTube Search Helper
async function searchYouTube(keywords, key) {
  const response = await axios.get("https://www.googleapis.com/youtube/v3/search", {
    timeout: 15000,
    params: { part: "snippet", maxResults: 5, q: keywords.join(" "), key, type: "video", relevanceLanguage: "en" },
  });
  return response.data.items.map((item) => ({
    title: item.snippet.title,
    url: `https://youtube.com/watch?v=${item.id.videoId}`,
    channel: item.snippet.channelTitle,
  }));
}

// Google closed this API to new customers in January 2026 and has announced its end for January 1, 2027.
async function searchArticles(keywords, { key, engine }) {
  const response = await axios.get("https://www.googleapis.com/customsearch/v1", {
    timeout: 15000,
    params: { q: keywords.join(" "), cx: engine, key, num: 5, siteSearch: "*.edu", siteSearchFilter: "i", dateRestrict: "m6" },
  });
  return (response.data.items || []).map((item) => ({ title: item.title, url: item.link, snippet: item.snippet }));
}

// One keyword such as "Collision" is ambiguous, so a second one gives the search its subject.
const withSubject = (keyword, keywords) =>
  [keyword, keywords.find((other) => other !== keyword)].filter(Boolean).join(" ");

// Without a key there are no real results to show, so these are honest links to search pages.
const demoVideos = (keywords) =>
  keywords.slice(0, 3).map((keyword) => ({
    title: `${keyword}: lectures on YouTube`,
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${withSubject(keyword, keywords)} lecture`)}`,
    channel: "Opens a YouTube search",
  }));

const demoArticles = (keywords) =>
  keywords.slice(0, 3).flatMap((keyword) => [
    {
      title: `${keyword} on Wikipedia`,
      url: `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(withSubject(keyword, keywords))}`,
      snippet: `Background reading on ${keyword.toLowerCase()}. Opens a Wikipedia search.`,
    },
    {
      title: `${keyword} on MIT OpenCourseWare`,
      url: `https://ocw.mit.edu/search/?q=${encodeURIComponent(withSubject(keyword, keywords))}`,
      snippet: `University course material that mentions ${keyword.toLowerCase()}. Opens a course search.`,
    },
  ]);

// One source can fail while the other works, so each reports its own error.
const search = async (real, demo, service) => {
  if (!real) return { items: demo(), demo: true };
  try {
    return { items: await real(), demo: false };
  } catch (error) {
    const known = describeGoogleError(error, service);
    console.error(`${service} failed:`, known.statusCode);
    return { items: [], demo: false, error: known.message };
  }
};

const findRelated = async (req, res) => {
  const keywords = String(req.query.keywords || "")
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean)
    .slice(0, 5);
  if (!keywords.length) throw new ApiError("No keywords provided", 400);

  const youtube = youtubeKey(req);
  const google = customSearch(req);
  const [videos, articles] = await Promise.all([
    search(youtube && (() => searchYouTube(keywords, youtube)), () => demoVideos(keywords), "YouTube search"),
    search(google && (() => searchArticles(keywords, google)), () => demoArticles(keywords), "Google article search"),
  ]);
  res.json({
    videos: videos.items,
    articles: articles.items,
    demo: { videos: videos.demo, articles: articles.demo },
    errors: { videos: videos.error, articles: articles.error },
  });
};

module.exports = { findRelated };
