import { useState } from "react";
import { Plus, Search, Check } from "lucide-react";

interface SearchResult {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
}

const mockSearchResults: SearchResult[] = [
  {
    id: "new-1",
    title: "Anti-Hero",
    artist: "Taylor Swift",
    album: "Midnights",
    duration: "3:20"
  },
  {
    id: "new-2",
    title: "As It Was",
    artist: "Harry Styles",
    album: "Harry's House",
    duration: "2:47"
  },
  {
    id: "new-3",
    title: "Flowers",
    artist: "Miley Cyrus",
    album: "Endless Summer Vacation",
    duration: "3:20"
  },
  {
    id: "new-4",
    title: "Unholy",
    artist: "Sam Smith, Kim Petras",
    album: "Gloria",
    duration: "2:36"
  },
  {
    id: "new-5",
    title: "Vampire",
    artist: "Olivia Rodrigo",
    album: "GUTS",
    duration: "3:39"
  },
  {
    id: "new-6",
    title: "Cruel Summer",
    artist: "Taylor Swift",
    album: "Lover",
    duration: "2:58"
  },
  {
    id: "new-7",
    title: "Paint The Town Red",
    artist: "Doja Cat",
    album: "Scarlet",
    duration: "3:50"
  },
  {
    id: "new-8",
    title: "Snooze",
    artist: "SZA",
    album: "SOS",
    duration: "3:22"
  }
];

export function ImportPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSongs, setSelectedSongs] = useState<Set<string>>(new Set());
  const [addedSongs, setAddedSongs] = useState<Set<string>>(new Set());

  const filteredResults = searchQuery
    ? mockSearchResults.filter((song) => {
        const query = searchQuery.toLowerCase();
        return (
          song.title.toLowerCase().includes(query) ||
          song.artist.toLowerCase().includes(query) ||
          song.album.toLowerCase().includes(query)
        );
      })
    : [];

  const toggleSongSelection = (songId: string) => {
    const newSelection = new Set(selectedSongs);
    if (newSelection.has(songId)) {
      newSelection.delete(songId);
    } else {
      newSelection.add(songId);
    }
    setSelectedSongs(newSelection);
  };

  const addSingleSong = (songId: string) => {
    setAddedSongs(new Set(addedSongs).add(songId));
    // Remove from selection if it was selected
    const newSelection = new Set(selectedSongs);
    newSelection.delete(songId);
    setSelectedSongs(newSelection);
  };

  const addSelectedSongs = () => {
    const newAddedSongs = new Set(addedSongs);
    selectedSongs.forEach(id => newAddedSongs.add(id));
    setAddedSongs(newAddedSongs);
    setSelectedSongs(new Set());
  };

  return (
    <div className="flex flex-col h-full">
      <header className="px-8 py-6 border-b border-white/10 bg-[#121212]">
        <h1 className="text-4xl mb-2 text-white">Add Songs</h1>
        <p className="text-[#b3b3b3] mb-6">Search and add new songs to your library</p>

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
        {/* Bulk Actions */}
        {selectedSongs.size > 0 && (
          <div className="mb-6 flex items-center justify-between bg-[#181818] rounded-lg p-4 max-w-4xl">
            <span className="text-white">
              {selectedSongs.size} {selectedSongs.size === 1 ? "song" : "songs"} selected
            </span>
            <button
              onClick={addSelectedSongs}
              className="px-6 py-3 bg-[#1DB954] text-white rounded-full hover:bg-[#1ed760] transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Selected Songs
            </button>
          </div>
        )}

        {/* Search Results */}
        {searchQuery && (
          <div className="max-w-4xl">
            <h2 className="text-xl text-white mb-4">
              {filteredResults.length} {filteredResults.length === 1 ? "result" : "results"} found
            </h2>
            <div className="space-y-2">
              {filteredResults.map((song) => {
                const isSelected = selectedSongs.has(song.id);
                const isAdded = addedSongs.has(song.id);

                return (
                  <div
                    key={song.id}
                    className={`flex items-center gap-4 p-4 rounded-lg transition-colors ${
                      isSelected
                        ? "bg-[#282828] border border-[#1DB954]"
                        : "bg-[#181818] hover:bg-[#282828] border border-transparent"
                    }`}
                  >
                    {/* Checkbox */}
                    <button
                      onClick={() => toggleSongSelection(song.id)}
                      disabled={isAdded}
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                        isSelected
                          ? "bg-[#1DB954] border-[#1DB954]"
                          : "border-[#b3b3b3] hover:border-white"
                      } ${isAdded ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      {isSelected && <Check className="w-4 h-4 text-white" />}
                    </button>

                    {/* Song Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white mb-1 truncate">{song.title}</h3>
                      <p className="text-sm text-[#b3b3b3] truncate">
                        {song.artist} • {song.album}
                      </p>
                    </div>

                    {/* Duration */}
                    <span className="text-[#b3b3b3] w-16 text-right">{song.duration}</span>

                    {/* Add Button */}
                    {isAdded ? (
                      <div className="flex items-center gap-2 text-[#1DB954] w-24 justify-end">
                        <Check className="w-5 h-5" />
                        <span className="text-sm">Added</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => addSingleSong(song.id)}
                        className="w-10 h-10 bg-transparent border-2 border-[#1DB954] hover:bg-[#1DB954] rounded-full flex items-center justify-center transition-colors group"
                        title="Add song"
                      >
                        <Plus className="w-5 h-5 text-[#1DB954] group-hover:text-white" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!searchQuery && (
          <div className="max-w-2xl text-center py-16">
            <Search className="w-16 h-16 text-[#b3b3b3] mx-auto mb-4" />
            <h2 className="text-2xl text-white mb-2">Search for music</h2>
            <p className="text-[#b3b3b3]">
              Find songs, artists, and albums to add to your library
            </p>
          </div>
        )}

        {/* No Results */}
        {searchQuery && filteredResults.length === 0 && (
          <div className="max-w-2xl text-center py-16">
            <Search className="w-16 h-16 text-[#b3b3b3] mx-auto mb-4" />
            <h2 className="text-2xl text-white mb-2">No results found</h2>
            <p className="text-[#b3b3b3]">
              Try searching with different keywords
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
