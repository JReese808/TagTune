import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Search, Plus, Check } from "lucide-react";
import { searchAllSongs, addSong, listSongs } from "../api/songs";
import type { Song } from "../data/mockSongs";

export function ImportPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [libraryIds, setLibraryIds] = useState<Set<number>>(new Set());
  const [addedIds, setAddedIds] = useState<Set<number>>(new Set());
  const [addingId, setAddingId] = useState<number | null>(null);

  useEffect(() => {
    listSongs()
      .then((songs) => setLibraryIds(new Set(songs.map((s) => s.id))))
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    searchAllSongs(searchQuery)
      .then(setResults)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [searchQuery]);

  async function handleAddToLibrary(song: Song) {
    setAddingId(song.id);
    try {
      await addSong({ title: song.title, artist: song.artist, album: song.album ?? undefined, release_yr: song.release_yr ?? undefined });
      setAddedIds((prev: Set<number>) => new Set(prev).add(song.id));
    } catch (err) {
      console.error(err);
    } finally {
      setAddingId(null);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <header className="px-8 py-6 border-b border-white/10 bg-[#121212]">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-4xl text-white">Library</h1>
          <button
            onClick={() => navigate("/library/add")}
            className="flex items-center gap-2 px-4 py-2 bg-[#1DB954] text-black font-semibold rounded-full hover:bg-[#1ed760] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add New Song
          </button>
        </div>
        <p className="text-[#b3b3b3] mb-6">Search all songs by title, artist, or album</p>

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
                  {results.map((song) => {
                    const inLibrary = libraryIds.has(song.id);
                    const added = addedIds.has(song.id);
                    const adding = addingId === song.id;
                    const disabled = inLibrary || added || adding;
                    return (
                      <div
                        key={song.id}
                        className="flex items-center gap-4 p-4 rounded-lg bg-[#181818] border border-transparent hover:border-white/10 transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <h3 className="text-white mb-1 truncate">{song.title}</h3>
                          <p className="text-sm text-[#b3b3b3] truncate">
                            {song.artist}{song.album ? ` • ${song.album}` : ""}
                          </p>
                        </div>

                        {song.release_yr && (
                          <span className="text-[#b3b3b3] w-12 text-right flex-shrink-0">
                            {song.release_yr}
                          </span>
                        )}

                        <button
                          onClick={() => handleAddToLibrary(song)}
                          disabled={disabled}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors flex-shrink-0 ${
                            inLibrary || added
                              ? "bg-[#282828] text-[#1DB954] cursor-default"
                              : "bg-[#1DB954] text-black hover:bg-[#1ed760] disabled:opacity-50"
                          }`}
                        >
                          {inLibrary ? (
                            <><Check className="w-3.5 h-3.5" /> In Library</>
                          ) : added ? (
                            <><Check className="w-3.5 h-3.5" /> Added</>
                          ) : adding ? (
                            "Adding..."
                          ) : (
                            <><Plus className="w-3.5 h-3.5" /> Add</>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {results.length === 0 && (
                  <div className="text-center py-16">
                    <Search className="w-16 h-16 text-[#b3b3b3] mx-auto mb-4" />
                    <h2 className="text-2xl text-white mb-2">No results found</h2>
                    <p className="text-[#b3b3b3]">Try different keywords or add the song manually</p>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {!searchQuery && (
          <div className="max-w-2xl text-center py-16">
            <Search className="w-16 h-16 text-[#b3b3b3] mx-auto mb-4" />
            <h2 className="text-2xl text-white mb-2">Search all songs</h2>
            <p className="text-[#b3b3b3]">
              Find any song in the catalog and add it to your library
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
