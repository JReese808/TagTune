import { apiFetch } from "./client";
import type { Song } from "../data/mockSongs";

export async function listSongs(search?: string, tags?: string, excludeTags?: string): Promise<Song[]> {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (tags) params.set("tags", tags);
  if (excludeTags) params.set("exclude_tags", excludeTags);
  const query = params.toString() ? `?${params}` : "";
  const res = await apiFetch(`/songs${query}`);
  return res.json();
}

export async function searchAllSongs(search: string): Promise<Song[]> {
  const params = new URLSearchParams({ search });
  const res = await apiFetch(`/songs/browse?${params}`);
  return res.json();
}

export async function getSong(id: number): Promise<Song> {
  const res = await apiFetch(`/songs/${id}`);
  return res.json();
}

export interface AddSongRequest {
  title: string;
  artist: string;
  album?: string;
  release_yr?: number;
}

export async function addSong(req: AddSongRequest): Promise<{ id: number }> {
  const res = await apiFetch("/songs", { method: "POST", body: JSON.stringify(req) });
  return res.json();
}

export async function removeSong(id: number): Promise<void> {
  await apiFetch(`/songs/${id}`, { method: "DELETE" });
}

export async function tagSong(songId: number, tagName: string): Promise<void> {
  await apiFetch(`/songs/${songId}/tags/${encodeURIComponent(tagName)}`, { method: "POST" });
}

export async function untagSong(songId: number, tagName: string): Promise<void> {
  await apiFetch(`/songs/${songId}/tags/${encodeURIComponent(tagName)}`, { method: "DELETE" });
}
