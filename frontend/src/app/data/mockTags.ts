export interface Tag {
  name: string;
  category: string | null;
  song_count: number;
}

const TAG_COLORS = [
  "bg-pink-500", "bg-red-500", "bg-purple-500", "bg-blue-500",
  "bg-cyan-500", "bg-orange-500", "bg-green-500", "bg-yellow-500",
  "bg-indigo-500", "bg-fuchsia-500", "bg-rose-500", "bg-amber-500",
];

export function tagColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return TAG_COLORS[hash % TAG_COLORS.length];
}
