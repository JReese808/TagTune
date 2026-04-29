import { useParams, useNavigate } from "react-router";
import { ArrowLeft, ListMusic, ExternalLink, Play } from "lucide-react";
import { mockPlaylists } from "../data/mockPlaylists";
import { mockSongs } from "../data/mockSongs";

export function PlaylistDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const playlist = mockPlaylists.find((p) => p.id === id);

  if (!playlist) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-2xl text-white mb-2">Playlist Not Found</h2>
          <p className="text-[#b3b3b3] mb-4">The playlist you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate("/playlists")}
            className="px-6 py-3 bg-[#1DB954] text-white rounded-lg hover:bg-[#1ed760] transition-colors"
          >
            Back to Playlists
          </button>
        </div>
      </div>
    );
  }

  // Filter songs that match the playlist tags
  const playlistSongs = mockSongs.filter((song) =>
    song.tags.some((tag) => playlist.tags.includes(tag))
  );

  const handleExportToSpotify = () => {
    // Mock export action
    alert("Exporting to Spotify... (This is a prototype)");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header with Back Button */}
      <header className="px-8 py-6 border-b border-white/10 bg-[#121212]">
        <button
          onClick={() => navigate("/playlists")}
          className="flex items-center gap-2 text-[#b3b3b3] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Playlists</span>
        </button>
      </header>

      {/* Playlist Details */}
      <div className="flex-1 overflow-auto px-8 py-8">
        <div className="max-w-4xl">
          {/* Playlist Hero */}
          <div className="flex gap-8 mb-8">
            {/* Playlist Art */}
            <div className="w-56 h-56 bg-gradient-to-br from-[#1DB954] to-[#181818] rounded-lg flex items-center justify-center flex-shrink-0 shadow-2xl">
              <ListMusic className="w-20 h-20 text-white" />
            </div>

            {/* Playlist Info */}
            <div className="flex flex-col justify-end">
              <p className="text-xs uppercase tracking-wider text-[#b3b3b3] mb-2">PLAYLIST</p>
              <h1 className="text-5xl text-white mb-4">{playlist.name}</h1>
              
              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                {playlist.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-[#282828] text-white text-sm rounded-full border border-white/10"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              
              <p className="text-[#b3b3b3]">
                {playlistSongs.length} songs • Created {new Date(playlist.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 mb-8">
            <button className="px-8 py-3 bg-[#1DB954] text-white rounded-full hover:bg-[#1ed760] hover:scale-105 transition-all flex items-center gap-2">
              <Play className="w-5 h-5" />
              Play
            </button>
            <button
              onClick={handleExportToSpotify}
              className="px-6 py-3 bg-[#282828] text-white border border-[#1DB954] rounded-full hover:bg-[#1DB954] hover:scale-105 transition-all flex items-center gap-2"
            >
              <ExternalLink className="w-5 h-5" />
              Export to Spotify
            </button>
          </div>

          {/* Songs List */}
          <div className="bg-[#181818] rounded-lg p-6">
            <h3 className="text-white text-lg mb-4">Songs</h3>
            
            <div className="space-y-1">
              {playlistSongs.map((song, index) => (
                <div
                  key={song.id}
                  onClick={() => navigate(`/song/${song.id}`)}
                  className="grid grid-cols-[40px_2fr_1.5fr_80px] gap-4 px-4 py-3 rounded-md hover:bg-[#282828] transition-colors cursor-pointer group"
                >
                  {/* Index */}
                  <div className="flex items-center justify-center text-[#b3b3b3] group-hover:text-white">
                    {index + 1}
                  </div>
                  
                  {/* Title */}
                  <div className="flex items-center">
                    <span className="text-white truncate">{song.title}</span>
                  </div>

                  {/* Artist */}
                  <div className="flex items-center">
                    <span className="text-[#b3b3b3] truncate">{song.artist}</span>
                  </div>

                  {/* Duration */}
                  <div className="flex items-center justify-end">
                    <span className="text-[#b3b3b3]">{song.duration}</span>
                  </div>
                </div>
              ))}
            </div>

            {playlistSongs.length === 0 && (
              <div className="text-center py-8 text-[#b3b3b3]">
                No songs match the tags in this playlist.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
