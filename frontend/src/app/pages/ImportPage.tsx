import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Search } from "lucide-react";
import { listSongs } from "../api/songs";
import type { Song } from "../data/mockSongs";

export function ImportPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    listSongs(searchQuery)
      .then(setResults)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [searchQuery]);

  return (
    <div className="flex flex-col h-full">
      <header className="px-8 py-6 border-b border-white/10 bg-[#121212]">
        <h1 className="text-4xl mb-2 text-white">Search Library</h1>
        <p className="text-[#b3b3b3] mb-6">Search your song library by title, artist, or album</p>

        {/* Search Bar */}
        <div className="max-w-2xl relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#b3b3b3]" />
          <input
            type="text"
            placeholder="Search for songs, artists, or albums..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#282828] text-white placeholder:text-[#b3b3b3] px-12 py-4 rounded-lg border border-transparent focus:border-[#1DB954] focus:outline-none transition-colors"
          />
        </div>
      </header>

      <div className="flex-1 overflow-auto px-8 py-8">
        {/* Search Results */}
        {searchQuery && (
          <div className="max-w-4xl">
            {loading ? (
              <div className="text-center py-12 text-[#b3b3b3]">Searching...</div>
            ) : (
              <>
                <h2 className="text-xl text-white mb-4">
                  {results.length} {results.length === 1 ? "result" : "results"} found
                </h2>
                <div className="space-y-2">
                  {results.map((song) => (
                    <div
                      key={song.id}
                      onClick={() => navigate(`/song/${song.id}`)}
                      className="flex items-center gap-4 p-4 rounded-lg bg-[#181818] hover:bg-[#282828] border border-transparent hover:border-white/10 cursor-pointer transition-colors"
                    >
                      {/* Song Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white mb-1 truncate">{song.title}</h3>
                        <p className="text-sm text-[#b3b3b3] truncate">
                          {song.artist}{song.album ? ` • ${song.album}` : ""}
                        </p>
                      </div>

                      {/* Tags */}
                      <div className="flex gap-2 flex-shrink-0">
                        {song.tags.slice(0, 2).map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-[#282828] text-[#b3b3b3] text-xs rounded-full border border-white/10 whitespace-nowrap"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Year */}
                      {song.release_yr && (
                        <span className="text-[#b3b3b3] w-12 text-right flex-shrink-0">
                          {song.release_yr}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {results.length === 0 && (
                  <div className="text-center py-16">
                    <Search className="w-16 h-16 text-[#b3b3b3] mx-auto mb-4" />
                    <h2 className="text-2xl text-white mb-2">No results found</h2>
                    <p className="text-[#b3b3b3]">Try searching with different keywords</p>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Empty State */}
        {!searchQuery && (
          <div className="max-w-2xl text-center py-16">
            <Search className="w-16 h-16 text-[#b3b3b3] mx-auto mb-4" />
            <h2 className="text-2xl text-white mb-2">Search your library</h2>
            <p className="text-[#b3b3b3]">
              Find songs in your library by title, artist, or album
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
