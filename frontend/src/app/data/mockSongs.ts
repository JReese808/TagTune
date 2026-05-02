export interface Song {
  id: number;
  title: string;
  artist: string;
  album: string | null;
  release_yr: number | null;
  tags: string[];
}
