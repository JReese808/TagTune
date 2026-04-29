import { useState } from "react";
import { useNavigate } from "react-router";
import { Search, SlidersHorizontal, Tag as TagIcon, Trash2 } from "lucide-react";
import { mockSongs } from "../data/mockSongs";

export function SongsPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredSongId, setHoveredSongId] = useState<string | null>(null);

  const filteredSongs = mockSongs.filter((song) => {
    const query = searchQuery.toLowerCase();
    return (
      song.title.toLowerCase().includes(query) ||
      song.artist.toLowerCase().includes(query) ||
      song.album.toLowerCase().includes(query)
    );
  });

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
          <button className="flex items-center gap-2 px-4 py-3 bg-[#282828] text-[#b3b3b3] hover:text-white hover:bg-[#3a3a3a] rounded-lg transition-colors">
            <SlidersHorizontal className="w-5 h-5" />
            <span>Filter</span>
          </button>
        </div>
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
            <div className="text-right">TIME</div>
          </div>

          {/* Table Body */}
          <div className="space-y-1">
            {filteredSongs.map((song) => (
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
                <div className="flex items-center">
                  <span className="text-white truncate">{song.title}</span>
                </div>

                {/* Artist */}
                <div className="flex items-center">
                  <span className="text-[#b3b3b3] truncate">{song.artist}</span>
                </div>

                {/* Album */}
                <div className="flex items-center">
                  <span className="text-[#b3b3b3] truncate">{song.album}</span>
                </div>

                {/* Tags */}
                <div className="flex items-center gap-2 overflow-hidden">
                  {song.tags.slice(0, 2).map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-[#181818] text-[#b3b3b3] text-xs rounded-full border border-white/10 whitespace-nowrap"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Duration & Actions */}
                <div className="flex items-center justify-end gap-3">
                  {hoveredSongId === song.id ? (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          // Add tag action
                        }}
                        className="text-[#b3b3b3] hover:text-[#1DB954] transition-colors"
                        title="Add tag"
                      >
                        <TagIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          // Delete action
                        }}
                        className="text-[#b3b3b3] hover:text-red-500 transition-colors"
                        title="Delete song"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <span className="text-[#b3b3b3]">{song.duration}</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredSongs.length === 0 && (
            <div className="text-center py-12 text-[#b3b3b3]">
              No songs found matching your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}