export interface Playlist {
  id: number;
  name: string;
  tag_based: boolean;
  tags: string[];
  song_count: number;
}

export interface PlaylistDetail extends Playlist {
  include_tags: string[];
  exclude_tags: string[];
  songs: { id: number; title: string; artist: string; album: string | null }[];
}
