import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Play, Search, SlidersHorizontal, Tag as TagIcon, Trash2 } from "lucide-react";
import { listSongs, removeSong } from "../api/songs";
import { listTags } from "../api/tags";
import type { Song } from "../data/mockSongs";
import type { Tag } from "../data/mockTags";

export function SongsPage() {
  const navigate = useNavigate();
  const [songs, setSongs] = useState<Song[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredSongId, setHoveredSongId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [showFilter, setShowFilter] = useState(false);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [tagFilterState, setTagFilterState] = useState<Record<string, "include" | "exclude">>({});

  useEffect(() => {
    listTags().then(setAllTags).catch(console.error);
  }, []);

  useEffect(() => {
    const includedTags = Object.entries(tagFilterState)
      .filter(([, v]) => v === "include")
      .map(([k]) => k);
    const excludedTags = Object.entries(tagFilterState)
      .filter(([, v]) => v === "exclude")
      .map(([k]) => k);

    setLoading(true);
    listSongs(
      searchQuery || undefined,
      includedTags.length ? includedTags.join(",") : undefined,
      excludedTags.length ? excludedTags.join(",") : undefined
    )
      .then(setSongs)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [searchQuery, tagFilterState]);

  const cycleTagFilter = (tagName: string) => {
    setTagFilterState((prev) => {
      const current = prev[tagName];
      if (!current) return { ...prev, [tagName]: "include" };
      if (current === "include") return { ...prev, [tagName]: "exclude" };
      const next = { ...prev };
      delete next[tagName];
      return next;
    });
  };

  const handleDelete = async (e: React.MouseEvent, songId: number) => {
    e.stopPropagation();
    await removeSong(songId).catch(console.error);
    setSongs((prev) => prev.filter((s) => s.id !== songId));
  };

  const activeFilterCount = Object.keys(tagFilterState).length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <header className="px-8 py-6 border-b border-white/10 bg-[#121212]">
        <h1 className="text-4xl mb-6 text-white">Your Songs</h1>

        <div className="flex gap-4 items-center">
          {/* Search Bar */}
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#b3b3b3]" />
            <input
              type="text"
              placeholder="Search songs, artists, albums..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#282828] text-white placeholder:text-[#b3b3b3] px-10 py-3 rounded-lg border border-transparent focus:border-[#1DB954] focus:outline-none transition-colors"
            />
          </div>

          {/* Filter Button */}
          <button
            onClick={() => setShowFilter((v) => !v)}
            className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors ${
              showFilter || activeFilterCount > 0
                ? "bg-[#1DB954] text-white"
                : "bg-[#282828] text-[#b3b3b3] hover:text-white hover:bg-[#3a3a3a]"
            }`}
          >
            <SlidersHorizontal className="w-5 h-5" />
            <span>Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
          </button>
        </div>

        {/* Filter Panel */}
        {showFilter && (
          <div className="mt-4 p-4 bg-[#282828] rounded-lg">
            <p className="text-[#b3b3b3] text-sm mb-3">
              Click once to include <span className="text-[#1DB954]">(green)</span>, twice to exclude <span className="text-red-400">(red)</span>, third click to clear.
            </p>
            <div className="flex flex-wrap gap-2">
              {allTags.map((tag) => {
                const state = tagFilterState[tag.name];
                return (
                  <button
                    key={tag.name}
                    onClick={() => cycleTagFilter(tag.name)}
                    className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                      state === "include"
                        ? "bg-[#1DB954] text-white border-[#1DB954]"
                        : state === "exclude"
                        ? "bg-red-600 text-white border-red-600"
                        : "bg-transparent text-[#b3b3b3] border-white/20 hover:border-white/40 hover:text-white"
                    }`}
                  >
                    {tag.name}
                  </button>
                );
              })}
              {allTags.length === 0 && (
                <span className="text-[#b3b3b3] text-sm">No tags yet.</span>
              )}
            </div>
            {activeFilterCount > 0 && (
              <button
                onClick={() => setTagFilterState({})}
                className="mt-3 text-xs text-[#b3b3b3] hover:text-white transition-colors underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}
      </header>

      {/* Songs Table */}
      <div className="flex-1 overflow-auto px-8 py-4">
        <div className="min-w-full">
          {/* Table Header */}
          <div className="grid grid-cols-[2fr_1.5fr_1.5fr_1.5fr_80px] gap-4 px-4 py-3 border-b border-white/10 text-[#b3b3b3] text-sm mb-2">
            <div>TITLE</div>
            <div>ARTIST</div>
            <div>ALBUM</div>
            <div>TAGS</div>
            <div className="text-right">YEAR</div>
          </div>

          {/* Table Body */}
          {loading ? (
            <div className="text-center py-12 text-[#b3b3b3]">Loading...</div>
          ) : (
            <div className="space-y-1">
              {songs.map((song) => (
                <div
                  key={song.id}
                  className={`grid grid-cols-[2fr_1.5fr_1.5fr_1.5fr_80px] gap-4 px-4 py-3 rounded-md transition-colors cursor-pointer group ${
                    hoveredSongId === song.id ? "bg-[#282828]" : "hover:bg-[#181818]"
                  }`}
                  onMouseEnter={() => setHoveredSongId(song.id)}
                  onMouseLeave={() => setHoveredSongId(null)}
                  onClick={() => navigate(`/song/${song.id}`)}
                >
                  {/* Title */}
                  <div className="flex items-center gap-2 min-w-0">
                    {hoveredSongId === song.id ? (
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className="flex-shrink-0 text-[#1DB954]"
                        title="Play"
                      >
                        <Play className="w-4 h-4 fill-current" />
                      </button>
                    ) : (
                      <span className="w-4 flex-shrink-0" />
                    )}
                    <span className="text-white truncate">{song.title}</span>
                  </div>

                  {/* Artist */}
                  <div className="flex items-center min-w-0">
                    <span className="text-[#b3b3b3] truncate">{song.artist}</span>
                  </div>

                  {/* Album */}
                  <div className="flex items-center min-w-0">
                    <span className="text-[#b3b3b3] truncate">{song.album ?? "—"}</span>
                  </div>

                  {/* Tags */}
                  <div className="flex items-center gap-2 overflow-hidden min-w-0">
                    {song.tags.slice(0, 2).map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-[#181818] text-[#b3b3b3] text-xs rounded-full border border-white/10 truncate max-w-[100px]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Year & Actions */}
                  <div className="flex items-center justify-end gap-3">
                    {hoveredSongId === song.id ? (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/song/${song.id}`);
                          }}
                          className="text-[#b3b3b3] hover:text-[#1DB954] transition-colors"
                          title="Manage tags"
                        >
                          <TagIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(e, song.id)}
                          className="text-[#b3b3b3] hover:text-red-500 transition-colors"
                          title="Delete song"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <span className="text-[#b3b3b3]">{song.release_yr ?? "—"}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && songs.length === 0 && (
            <div className="text-center py-12 text-[#b3b3b3]">
              No songs found matching your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
