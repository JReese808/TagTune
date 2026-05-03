import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { ListMusic, Plus, Search } from "lucide-react";
import { listPlaylists } from "../api/playlists";
import type { Playlist } from "../data/mockPlaylists";

export function PlaylistsPage() {
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listPlaylists()
      .then(setPlaylists)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filteredPlaylists = playlists.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      <header className="px-8 py-6 border-b border-white/10 bg-[#121212]">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-4xl text-white">Your Playlists</h1>
          <button
            onClick={() => navigate("/playlists/new")}
            className="px-5 py-2.5 bg-[#1DB954] text-white rounded-lg hover:bg-[#1ed760] transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Playlist
          </button>
        </div>

        {/* Search Bar */}
        <div className="max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#b3b3b3]" />
          <input
            type="text"
            placeholder="Search playlists..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#282828] text-white placeholder:text-[#b3b3b3] px-10 py-3 rounded-lg border border-transparent focus:border-[#1DB954] focus:outline-none transition-colors"
          />
        </div>
      </header>

      <div className="flex-1 overflow-auto px-8 py-8">
        {loading ? (
          <div className="text-center py-12 text-[#b3b3b3]">Loading...</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {filteredPlaylists.map((playlist) => (
              <div
                key={playlist.id}
                onClick={() => navigate(`/playlist/${playlist.id}`)}
                className="group cursor-pointer"
              >
                <div className="bg-[#181818] hover:bg-[#282828] rounded-lg p-4 mb-4 transition-all hover:scale-105">
                  <div className="bg-gradient-to-br from-[#1DB954] to-[#282828] rounded-lg p-8 mb-4 aspect-square flex items-center justify-center">
                    <ListMusic className="w-16 h-16 text-white" />
                  </div>
                  <h3 className="text-white mb-2 truncate">{playlist.name}</h3>
                  <p className="text-sm text-[#b3b3b3] mb-3">{playlist.song_count} songs</p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1">
                    {playlist.tags.slice(0, 2).map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-[#282828] text-[#b3b3b3] text-xs rounded-full border border-white/10"
                      >
                        {tag}
                      </span>
                    ))}
                    {playlist.tags.length > 2 && (
                      <span className="px-2 py-1 text-[#b3b3b3] text-xs">
                        +{playlist.tags.length - 2}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filteredPlaylists.length === 0 && (
          <div className="text-center py-12 text-[#b3b3b3]">
            No playlists found matching your search.
          </div>
        )}
      </div>
    </div>
  );
}
