import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, Tag as TagIcon, Calendar, Music2, X, Plus } from "lucide-react";
import { getSong, tagSong, untagSong } from "../api/songs";
import { listTags } from "../api/tags";
import type { Song } from "../data/mockSongs";
import type { Tag } from "../data/mockTags";

export function SongDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [song, setSong] = useState<Song | null>(null);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [selectedNewTag, setSelectedNewTag] = useState("");

  const songId = Number(id);

  const fetchSong = () =>
    getSong(songId)
      .then(setSong)
      .catch(() => setNotFound(true));

  useEffect(() => {
    if (!id) return;
    Promise.all([fetchSong(), listTags().then(setAllTags)])
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-[#b3b3b3]">Loading...</div>
    );
  }

  if (notFound || !song) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-2xl text-white mb-2">Song Not Found</h2>
          <p className="text-[#b3b3b3] mb-4">The song you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-3 bg-[#1DB954] text-white rounded-lg hover:bg-[#1ed760] transition-colors"
          >
            Back to Songs
          </button>
        </div>
      </div>
    );
  }

  const handleRemoveTag = async (tagName: string) => {
    await untagSong(songId, tagName).catch(console.error);
    await fetchSong();
  };

  const handleAddTag = async () => {
    if (!selectedNewTag) return;
    await tagSong(songId, selectedNewTag).catch(console.error);
    await fetchSong();
    setSelectedNewTag("");
    setIsAddingTag(false);
  };

  const availableTags = allTags.filter((t) => !song.tags.includes(t.name));

  return (
    <div className="flex flex-col h-full">
      {/* Header with Back Button */}
      <header className="px-8 py-6 border-b border-white/10 bg-[#121212]">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-[#b3b3b3] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Songs</span>
        </button>
      </header>

      {/* Song Details */}
      <div className="flex-1 overflow-auto px-8 py-8">
        <div className="max-w-4xl">
          {/* Song Hero */}
          <div className="flex gap-8 mb-8">
            {/* Album Art Placeholder */}
            <div className="w-56 h-56 bg-gradient-to-br from-[#1DB954] to-[#181818] rounded-lg flex items-center justify-center flex-shrink-0 shadow-2xl">
              <Music2 className="w-20 h-20 text-white/50" />
            </div>

            {/* Song Info */}
            <div className="flex flex-col justify-end">
              <p className="text-xs uppercase tracking-wider text-[#b3b3b3] mb-2">SONG</p>
              <h1 className="text-5xl text-white mb-4">{song.title}</h1>
              <div className="flex items-center gap-2 text-[#b3b3b3]">
                <span className="text-white hover:underline cursor-pointer">{song.artist}</span>
                {song.album && (
                  <>
                    <span>•</span>
                    <span className="hover:underline cursor-pointer">{song.album}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 mb-8">
            <button className="px-8 py-3 bg-[#1DB954] text-white rounded-full hover:bg-[#1ed760] hover:scale-105 transition-all">
              Play
            </button>
            <button className="px-6 py-3 bg-transparent text-white border border-white/30 rounded-full hover:border-white hover:scale-105 transition-all">
              Add to Playlist
            </button>
          </div>

          {/* Song Details Section */}
          <div className="space-y-6">
            {/* Tags Section */}
            <div className="bg-[#181818] rounded-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <TagIcon className="w-5 h-5 text-[#1DB954]" />
                <h3 className="text-white text-lg">Tags</h3>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {song.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="group px-4 py-2 bg-[#282828] text-white rounded-full border border-white/10 hover:border-[#1DB954] transition-colors cursor-pointer flex items-center gap-2"
                  >
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {/* Add Tag Button/Dropdown */}
                {!isAddingTag ? (
                  <button
                    onClick={() => setIsAddingTag(true)}
                    className="px-4 py-2 bg-transparent text-[#1DB954] border border-[#1DB954] rounded-full hover:bg-[#1DB954] hover:text-white transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    Add Tag
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedNewTag}
                      onChange={(e) => setSelectedNewTag(e.target.value)}
                      className="px-4 py-2 bg-[#282828] text-white border border-[#1DB954] rounded-full focus:outline-none"
                    >
                      <option value="">Select a tag...</option>
                      {availableTags.map((tag) => (
                        <option key={tag.name} value={tag.name}>
                          {tag.name}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleAddTag}
                      className="px-4 py-2 bg-[#1DB954] text-white rounded-full hover:bg-[#1ed760] transition-colors"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => {
                        setIsAddingTag(false);
                        setSelectedNewTag("");
                      }}
                      className="px-4 py-2 bg-transparent text-[#b3b3b3] border border-white/20 rounded-full hover:text-white hover:border-white/40 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              <p className="text-sm text-[#b3b3b3]">
                Add tags to organize your songs and create smart playlists
              </p>
            </div>

            {/* Additional Info */}
            <div className="bg-[#181818] rounded-lg p-6">
              <h3 className="text-white text-lg mb-4">Information</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-[#b3b3b3]">
                  <Calendar className="w-5 h-5 text-[#1DB954]" />
                  <span>Release Year: {song.release_yr ?? "Unknown"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
