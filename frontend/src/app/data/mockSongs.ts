export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  tags: string[];
  duration: string;
  addedAt: string;
}

export const mockSongs: Song[] = [
  {
    id: "1",
    title: "Blinding Lights",
    artist: "The Weeknd",
    album: "After Hours",
    tags: ["Pop", "Synthwave"],
    duration: "3:20",
    addedAt: "2024-03-15",
  },
  {
    id: "2",
    title: "Levitating",
    artist: "Dua Lipa",
    album: "Future Nostalgia",
    tags: ["Pop", "Disco"],
    duration: "3:23",
    addedAt: "2024-03-14",
  },
  {
    id: "3",
    title: "Good 4 U",
    artist: "Olivia Rodrigo",
    album: "SOUR",
    tags: ["Pop Rock", "Alternative"],
    duration: "2:58",
    addedAt: "2024-03-13",
  },
  {
    id: "4",
    title: "Heat Waves",
    artist: "Glass Animals",
    album: "Dreamland",
    tags: ["Indie", "Alternative"],
    duration: "3:59",
    addedAt: "2024-03-12",
  },
  {
    id: "5",
    title: "Stay",
    artist: "The Kid LAROI, Justin Bieber",
    album: "Love 3: Over You",
    tags: ["Pop", "Hip Hop"],
    duration: "2:21",
    addedAt: "2024-03-11",
  },
  {
    id: "6",
    title: "Shivers",
    artist: "Ed Sheeran",
    album: "=",
    tags: ["Pop", "Dance"],
    duration: "3:27",
    addedAt: "2024-03-10",
  },
  {
    id: "7",
    title: "Industry Baby",
    artist: "Lil Nas X, Jack Harlow",
    album: "MONTERO",
    tags: ["Hip Hop", "Pop Rap"],
    duration: "3:32",
    addedAt: "2024-03-09",
  },
  {
    id: "8",
    title: "Peaches",
    artist: "Justin Bieber",
    album: "Justice",
    tags: ["R&B", "Pop"],
    duration: "3:18",
    addedAt: "2024-03-08",
  },
  {
    id: "9",
    title: "Save Your Tears",
    artist: "The Weeknd",
    album: "After Hours",
    tags: ["Pop", "Synthwave"],
    duration: "3:35",
    addedAt: "2024-03-07",
  },
  {
    id: "10",
    title: "Montero (Call Me By Your Name)",
    artist: "Lil Nas X",
    album: "MONTERO",
    tags: ["Pop Rap", "Hip Hop"],
    duration: "2:17",
    addedAt: "2024-03-06",
  },
  {
    id: "11",
    title: "drivers license",
    artist: "Olivia Rodrigo",
    album: "SOUR",
    tags: ["Pop", "Ballad"],
    duration: "4:02",
    addedAt: "2024-03-05",
  },
  {
    id: "12",
    title: "positions",
    artist: "Ariana Grande",
    album: "Positions",
    tags: ["R&B", "Pop"],
    duration: "2:52",
    addedAt: "2024-03-04",
  },
];