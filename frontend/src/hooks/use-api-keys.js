"use client";

// Reads and changes the user's API keys in this browser.
import { useEffect, useState } from "react";
import { serverProviders } from "@/lib/api";
import { PROVIDERS, loadKeys, saveKeys } from "@/lib/keys";

export function useApiKeys() {
  const [saved, setSaved] = useState({});
  const [draft, setDraft] = useState({});
  const [server, setServer] = useState({});

  useEffect(() => {
    setSaved(loadKeys());
    serverProviders().then(setServer);
  }, []);

  const status = (provider) => {
    const filled = provider.fields.filter((field) => saved[field.id]).length;
    if (filled === provider.fields.length) return { kind: "own", label: "Your key" };
    if (filled > 0) return { kind: "incomplete", label: "Incomplete" };
    if (server[provider.id]) return { kind: "server", label: "Server key" };
    return { kind: "demo", label: provider.withoutKey || "Demo mode" };
  };

  const setField = (id, value) => setDraft((previous) => ({ ...previous, [id]: value }));

  const save = (provider) => {
    const changes = Object.fromEntries(
      provider.fields.filter((field) => draft[field.id]?.trim()).map((field) => [field.id, draft[field.id]])
    );
    setSaved(saveKeys(changes));
    provider.fields.forEach((field) => setField(field.id, ""));
  };

  const clear = (provider) => {
    setSaved(saveKeys(Object.fromEntries(provider.fields.map((field) => [field.id, ""]))));
    provider.fields.forEach((field) => setField(field.id, ""));
  };

  // Enough to recognise a key without showing it
  const preview = (id) => (saved[id] ? `Saved, ends in ${saved[id].slice(-4)}` : "");

  return {
    providers: PROVIDERS, draft, setField, save, clear, status, preview,
    hasDraft: (provider) => provider.fields.some((field) => draft[field.id]?.trim()),
    hasSaved: (provider) => provider.fields.some((field) => saved[field.id]),
    serverUnreachable: server.unreachable,
  };
}
