// The user's own API keys. They stay in this browser and go out only as request headers,
// each one only to the Vision service that needs it.
const STORAGE_KEY = "vision:keys";

export const PROVIDERS = [
  {
    id: "groq",
    name: "Groq",
    service: "ml",
    use: "Notes, keywords, Q&A answers, quiz and viva",
    link: "https://console.groq.com/keys",
    fields: [{ id: "groq", header: "x-groq-key", label: "API key", placeholder: "gsk_..." }],
  },
  {
    id: "pinecone",
    name: "Pinecone",
    service: "ml",
    use: "Finds passages by meaning in Q&A. Without it, Q&A searches the transcript by keywords",
    link: "https://app.pinecone.io",
    fields: [{ id: "pinecone", header: "x-pinecone-key", label: "API key", placeholder: "pcsk_..." }],
    withoutKey: "Keyword search",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    service: "api",
    use: "Explains what is on screen in a screenshot",
    link: "https://aistudio.google.com/apikey",
    fields: [{ id: "gemini", header: "x-gemini-key", label: "API key", placeholder: "AIza..." }],
  },
  {
    id: "youtube",
    name: "YouTube Data API",
    service: "api",
    use: "Related videos in Discover",
    link: "https://console.cloud.google.com/apis/library/youtube.googleapis.com",
    fields: [{ id: "youtube", header: "x-youtube-key", label: "API key", placeholder: "AIza..." }],
    withoutKey: "Search links",
  },
  {
    id: "googleSearch",
    name: "Google Custom Search",
    service: "api",
    use: "Related articles in Discover. Google no longer accepts new customers for this API",
    link: "https://developers.google.com/custom-search/v1/overview",
    fields: [
      { id: "googleSearch", header: "x-google-search-key", label: "API key", placeholder: "AIza..." },
      { id: "googleCseId", header: "x-google-cse-id", label: "Search engine ID", placeholder: "Engine ID" },
    ],
    withoutKey: "Search links",
  },
];

export function loadKeys() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

export function saveKeys(changes) {
  const keys = { ...loadKeys(), ...changes };
  Object.keys(keys).forEach((id) => {
    keys[id] = keys[id]?.trim();
    if (!keys[id]) delete keys[id];
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
  return keys;
}

export function keyHeaders(service) {
  const keys = loadKeys();
  const headers = {};
  PROVIDERS.filter((provider) => provider.service === service).forEach((provider) =>
    provider.fields.forEach((field) => {
      if (keys[field.id]) headers[field.header] = keys[field.id];
    })
  );
  return headers;
}
