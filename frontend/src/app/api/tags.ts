import { apiFetch } from "./client";
import type { Tag } from "../data/mockTags";
import type { Song } from "../data/mockSongs";

export async function listTags(): Promise<Tag[]> {
  const res = await apiFetch("/tags");
  return res.json();
}

export async function createTag(name: string, category?: string): Promise<Tag> {
  const res = await apiFetch("/tags", {
    method: "POST",
    body: JSON.stringify({ name, category }),
  });
  return res.json();
}

export async function deleteTag(name: string): Promise<void> {
  await apiFetch(`/tags/${encodeURIComponent(name)}`, { method: "DELETE" });
}

export async function listSongsForTag(tagName: string): Promise<Song[]> {
  const res = await apiFetch(`/tags/${encodeURIComponent(tagName)}/songs`);
  return res.json();
}
