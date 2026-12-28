// Addresses of the two backend services. Set both in Vercel, see frontend/.env.example.
import { keyHeaders } from "./keys";

const clean = (url) => url.replace(/\/$/, "");
export const API_URL = clean(process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000");
export const ML_URL = clean(process.env.NEXT_PUBLIC_ML_URL || "http://localhost:5001");

// Every call returns parsed JSON or throws an Error whose message can be shown to the user.
async function request(url, service, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...keyHeaders(service),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("The server did not respond. It may be starting up, so try again in a minute.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || data?.msg || `The request failed (${response.status}).`);
  }
  return data;
}

export const ml = (path, body) => request(`${ML_URL}${path}`, "ml", { method: "POST", body });
export const api = (path, body) => request(`${API_URL}${path}`, "api", body ? { method: "POST", body } : {});

// Which features have a key on the server. A service that is down counts as having none.
export async function serverProviders() {
  const health = async (url) => {
    try {
      return (await (await fetch(`${url}/health`)).json()).providers || {};
    } catch {
      return null;
    }
  };
  const [apiKeys, mlKeys] = await Promise.all([health(API_URL), health(ML_URL)]);
  return { ...apiKeys, ...mlKeys, unreachable: !apiKeys || !mlKeys };
}
