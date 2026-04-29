export interface Tag {
  id: string;
  name: string;
  category?: string;
  songCount: number;
  color: string;
}

export const mockTags: Tag[] = [
  { id: "1", name: "Pop", category: "Genre", songCount: 45, color: "bg-pink-500" },
  { id: "2", name: "Rock", category: "Genre", songCount: 32, color: "bg-red-500" },
  { id: "3", name: "Hip Hop", category: "Genre", songCount: 28, color: "bg-purple-500" },
  { id: "4", name: "R&B", category: "Genre", songCount: 23, color: "bg-blue-500" },
  { id: "5", name: "Electronic", category: "Genre", songCount: 19, color: "bg-cyan-500" },
  { id: "6", name: "Indie", category: "Genre", songCount: 17, color: "bg-orange-500" },
  { id: "7", name: "Alternative", category: "Genre", songCount: 15, color: "bg-green-500" },
  { id: "8", name: "Synthwave", category: "Genre", songCount: 14, color: "bg-fuchsia-500" },
  { id: "9", name: "Disco", category: "Genre", songCount: 11, color: "bg-rose-500" },
  { id: "10", name: "Dance", category: "Genre", songCount: 18, color: "bg-indigo-500" },
  { id: "11", name: "Pop Rock", category: "Genre", songCount: 12, color: "bg-amber-500" },
  { id: "12", name: "Pop Rap", category: "Genre", songCount: 16, color: "bg-violet-500" },
  { id: "13", name: "Ballad", category: "Mood", songCount: 8, color: "bg-slate-500" },
  { id: "14", name: "Upbeat", category: "Mood", songCount: 35, color: "bg-yellow-500" },
  { id: "15", name: "Mellow", category: "Mood", songCount: 21, color: "bg-teal-500" }
];
