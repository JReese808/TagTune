export interface Playlist {
  id: string;
  name: string;
  tags: string[];
  songCount: number;
  createdAt: string;
}

export const mockPlaylists: Playlist[] = [
  {
    id: "1",
    name: "High Energy",
    tags: ["Pop", "Dance"],
    songCount: 28,
    createdAt: "2024-03-10"
  },
  {
    id: "2",
    name: "Chill Vibes",
    tags: ["Indie", "Alternative"],
    songCount: 15,
    createdAt: "2024-03-08"
  },
  {
    id: "3",
    name: "R&B Classics",
    tags: ["R&B"],
    songCount: 22,
    createdAt: "2024-03-05"
  },
  {
    id: "4",
    name: "Synthwave Dreams",
    tags: ["Synthwave", "Pop"],
    songCount: 19,
    createdAt: "2024-03-01"
  },
  {
    id: "5",
    name: "Hip Hop Essentials",
    tags: ["Hip Hop", "Pop Rap"],
    songCount: 31,
    createdAt: "2024-02-28"
  },
  {
    id: "6",
    name: "Workout Mix",
    tags: ["Pop", "Hip Hop", "Dance"],
    songCount: 42,
    createdAt: "2024-02-25"
  }
];
