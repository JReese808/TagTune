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
