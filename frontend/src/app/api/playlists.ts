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
