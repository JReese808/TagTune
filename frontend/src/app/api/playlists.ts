import { apiFetch } from "./client";
import type { Playlist, PlaylistDetail } from "../data/mockPlaylists";

export async function listPlaylists(): Promise<Playlist[]> {
  const res = await apiFetch("/playlists");
  return res.json();
}

export async function getPlaylist(id: number): Promise<PlaylistDetail> {
  const res = await apiFetch(`/playlists/${id}`);
  return res.json();
}

export async function createPlaylist(
  name: string,
  includeTags: string[] = [],
  excludeTags: string[] = []
): Promise<{ id: number; song_count: number }> {
  const res = await apiFetch("/playlists", {
    method: "POST",
    body: JSON.stringify({ name, include_tags: includeTags, exclude_tags: excludeTags }),
  });
  return res.json();
}

export async function savePlaylist(
  id: number,
  data: {
    name: string;
    tag_based: boolean;
    include_tags: string[];
    exclude_tags: string[];
    song_ids: number[];
  }
): Promise<void> {
  await apiFetch(`/playlists/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function addSongToPlaylist(playlistId: number, songId: number): Promise<void> {
  await apiFetch(`/playlists/${playlistId}`, {
    method: "PATCH",
    body: JSON.stringify({ add_song_ids: [songId], remove_song_ids: [] }),
  });
}

export async function removeSongFromPlaylist(playlistId: number, songId: number): Promise<void> {
  await apiFetch(`/playlists/${playlistId}`, {
    method: "PATCH",
    body: JSON.stringify({ add_song_ids: [], remove_song_ids: [songId] }),
  });
}

export async function deletePlaylist(id: number): Promise<void> {
  await apiFetch(`/playlists/${id}`, { method: "DELETE" });
}
