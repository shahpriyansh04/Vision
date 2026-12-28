// API keys and error messages for the outside services.
// A key comes from the user's request header first, then from the server's environment.
// Keys are never stored or logged, and errors never include the request that carried them.

class ApiError extends Error {
  constructor(message, statusCode = 502) {
    super(message);
    this.statusCode = statusCode;
  }
}

const pick = (req, header, env) => (req.get(header) || "").trim() || (process.env[env] || "").trim() || null;

const geminiKey = (req) => pick(req, "x-gemini-key", "GEMINI_API_KEY");
const youtubeKey = (req) => pick(req, "x-youtube-key", "YOUTUBE_API_KEY");

const customSearch = (req) => {
  // The key and the engine id belong together, so they are never mixed between user and server.
  const key = (req.get("x-google-search-key") || "").trim();
  const engine = (req.get("x-google-cse-id") || "").trim();
  if (key || engine) {
    if (!key || !engine) throw new ApiError("Google article search needs both the key and the engine ID. Check Settings.", 400);
    return { key, engine };
  }
  return process.env.GOOGLE_API_KEY && process.env.GOOGLE_CSE_ID
    ? { key: process.env.GOOGLE_API_KEY, engine: process.env.GOOGLE_CSE_ID }
    : null;
};

const serverProviders = () => ({
  gemini: !!process.env.GEMINI_API_KEY,
  youtube: !!process.env.YOUTUBE_API_KEY,
  googleSearch: !!(process.env.GOOGLE_API_KEY && process.env.GOOGLE_CSE_ID),
});

// Turns a failed Google request (axios or the Gemini library) into a message for the user.
const describeGoogleError = (error, service) => {
  if (error instanceof ApiError) return error;
  const status = error.response?.status || error.status;
  const detail = error.response?.data?.error?.message || error.message || "";
  if (/api[ _]key not valid|API_KEY_INVALID/i.test(detail) || status === 401) {
    return new ApiError(`${service} rejected the API key. Check it in Settings.`, 401);
  }
  if (status === 429 || /quota/i.test(detail)) {
    return new ApiError(`${service} quota or rate limit reached. Try again later.`, 429);
  }
  if (status === 403) return new ApiError(`${service} refused the request. Check that this API is enabled for your key.`, 403);
  if (status) return new ApiError(`${service} request failed (${status}).`);
  return new ApiError(`Could not reach ${service}. Try again in a moment.`);
};

module.exports = { ApiError, geminiKey, youtubeKey, customSearch, serverProviders, describeGoogleError };
