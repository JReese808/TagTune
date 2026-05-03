import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, Calendar, Check, ListMusic, Music2, Plus, Tag as TagIcon, X } from "lucide-react";
import { getSong, tagSong, untagSong } from "../api/songs";
import { listTags, createTag } from "../api/tags";
import { listPlaylists, addSongToPlaylist, removeSongFromPlaylist } from "../api/playlists";
import type { Song } from "../data/mockSongs";
import type { Tag } from "../data/mockTags";
import type { Playlist } from "../data/mockPlaylists";

export function SongDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [song, setSong] = useState<Song | null>(null);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [selectedNewTag, setSelectedNewTag] = useState("");
  const [tagInputValue, setTagInputValue] = useState("");
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [showPlaylistDropdown, setShowPlaylistDropdown] = useState(false);

  const songId = Number(id);

  const fetchSong = () =>
    getSong(songId)
      .then(setSong)
      .catch(() => setNotFound(true));

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetchSong(),
      listTags().then(setAllTags),
      listPlaylists().then(setPlaylists),
    ])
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
    let tagName = selectedNewTag;

    if (tagName.startsWith("__create__:")) {
      const newName = tagName.slice("__create__:".length);
      try {
        await createTag(newName);
      } catch (err: unknown) {
        // 400 means the tag already exists globally — safe to continue with tagSong
        const msg = err instanceof Error ? err.message : "";
        if (!msg.startsWith("400")) {
          console.error(err);
          return;
        }
      }
      tagName = newName;
    }

    await tagSong(songId, tagName).catch(console.error);
    await fetchSong();
    listTags().then(setAllTags).catch(console.error);
    setSelectedNewTag("");
    setTagInputValue("");
    setIsAddingTag(false);
  };

  const handlePlaylistToggle = async (playlistId: number) => {
    const isInPlaylist = song.playlists?.some((p) => p.id === playlistId);
    if (isInPlaylist) {
      await removeSongFromPlaylist(playlistId, songId).catch(console.error);
    } else {
      await addSongToPlaylist(playlistId, songId).catch(console.error);
    }
    await fetchSong();
  };

  const availableTags = allTags.filter((t) => !song.tags.includes(t.name));
  const filteredTagSuggestions = availableTags.filter((t) =>
    t.name.toLowerCase().includes(tagInputValue.toLowerCase())
  );
  const isNewTag =
    tagInputValue.trim() !== "" &&
    !allTags.some((t) => t.name.toLowerCase() === tagInputValue.trim().toLowerCase());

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

                {/* Add Tag Button / Combobox */}
                {!isAddingTag ? (
                  <button
                    onClick={() => {
                      setIsAddingTag(true);
                      setTagInputValue("");
                      setSelectedNewTag("");
                    }}
                    className="px-4 py-2 bg-transparent text-[#1DB954] border border-[#1DB954] rounded-full hover:bg-[#1DB954] hover:text-white transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    Add Tag
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <input
                        autoFocus
                        value={tagInputValue}
                        onChange={(e) => {
                          setTagInputValue(e.target.value);
                          setSelectedNewTag("");
                          setShowTagDropdown(true);
                        }}
                        onFocus={() => setShowTagDropdown(true)}
                        onBlur={() => setTimeout(() => setShowTagDropdown(false), 150)}
                        placeholder="Type a tag name..."
                        className="px-4 py-2 bg-[#282828] text-white border border-[#1DB954] rounded-full focus:outline-none w-48"
                      />
                      {showTagDropdown && (filteredTagSuggestions.length > 0 || isNewTag) && (
                        <div className="absolute top-full mt-1 left-0 w-64 bg-[#282828] border border-white/20 rounded-lg shadow-xl z-50 overflow-hidden">
                          {filteredTagSuggestions.map((t) => (
                            <button
                              key={t.name}
                              onMouseDown={() => {
                                setSelectedNewTag(t.name);
                                setTagInputValue(t.name);
                                setShowTagDropdown(false);
                              }}
                              className="w-full text-left px-4 py-2 text-white hover:bg-[#3a3a3a] transition-colors"
                            >
                              {t.name}
                            </button>
                          ))}
                          {isNewTag && (
                            <button
                              onMouseDown={() => {
                                setSelectedNewTag(`__create__:${tagInputValue.trim()}`);
                                setShowTagDropdown(false);
                              }}
                              className="w-full text-left px-4 py-2 text-[#1DB954] hover:bg-[#3a3a3a] transition-colors border-t border-white/10"
                            >
                              Create "{tagInputValue.trim()}"
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={handleAddTag}
                      disabled={!selectedNewTag}
                      className="px-4 py-2 bg-[#1DB954] text-white rounded-full hover:bg-[#1ed760] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => {
                        setIsAddingTag(false);
                        setSelectedNewTag("");
                        setTagInputValue("");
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

            {/* Playlists Section */}
            <div className="bg-[#181818] rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <ListMusic className="w-5 h-5 text-[#1DB954]" />
                  <h3 className="text-white text-lg">Playlists</h3>
                </div>
                <div className="relative">
                  <button
                    onClick={() => setShowPlaylistDropdown((v) => !v)}
                    className="flex items-center gap-1 px-4 py-2 bg-transparent text-[#1DB954] border border-[#1DB954] rounded-full hover:bg-[#1DB954] hover:text-white transition-colors text-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Add to Playlist
                  </button>
                  {showPlaylistDropdown && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowPlaylistDropdown(false)}
                      />
                      <div className="absolute top-full mt-2 right-0 w-64 bg-[#282828] border border-white/20 rounded-lg shadow-xl z-50 overflow-hidden">
                        {playlists.length === 0 ? (
                          <p className="px-4 py-3 text-[#b3b3b3] text-sm">No playlists yet.</p>
                        ) : (
                          playlists.map((pl) => {
                            const inPlaylist = song.playlists?.some((p) => p.id === pl.id) ?? false;
                            return (
                              <button
                                key={pl.id}
                                onClick={() => handlePlaylistToggle(pl.id)}
                                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#3a3a3a] transition-colors text-left"
                              >
                                <span
                                  className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                                    inPlaylist ? "bg-[#1DB954] border-[#1DB954]" : "border-white/30"
                                  }`}
                                >
                                  {inPlaylist && <Check className="w-3 h-3 text-white" />}
                                </span>
                                <span className="text-white text-sm truncate">{pl.name}</span>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
              {song.playlists && song.playlists.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {song.playlists.map((pl) => (
                    <button
                      key={pl.id}
                      onClick={() => navigate(`/playlist/${pl.id}`)}
                      className="px-4 py-2 bg-[#282828] text-[#b3b3b3] text-sm rounded-full border border-white/10 hover:text-white hover:border-white/30 transition-colors"
                    >
                      {pl.name}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#b3b3b3]">Not in any playlists yet.</p>
              )}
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
