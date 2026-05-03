import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, Tag as TagIcon, X, Plus, Search } from "lucide-react";
import { listSongsForTag } from "../api/tags";
import { listSongs, tagSong, untagSong } from "../api/songs";
import { tagColor } from "../data/mockTags";
import type { Song } from "../data/mockSongs";

export function TagDetailPage() {
  const { name } = useParams<{ name: string }>();
  const navigate = useNavigate();
  const [songs, setSongs] = useState<Song[]>([]);
  const [librarySongs, setLibrarySongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [addSearch, setAddSearch] = useState("");

  const fetchTagSongs = () =>
    listSongsForTag(name!).then(setSongs).catch(() => setNotFound(true));

  useEffect(() => {
    if (!name) return;
    Promise.all([fetchTagSongs(), listSongs().then(setLibrarySongs)])
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [name]);

  const handleRemoveSong = async (songId: number) => {
    await untagSong(songId, name!).catch(console.error);
    setSongs((prev) => prev.filter((s) => s.id !== songId));
  };

  const handleAddSong = async (songId: number) => {
    await tagSong(songId, name!).catch(console.error);
    const updated = await listSongsForTag(name!).catch(() => [] as Song[]);
    setSongs(updated);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-[#b3b3b3]">
        Loading...
      </div>
    );
  }

  if (notFound || !name) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-2xl text-white mb-2">Tag Not Found</h2>
          <p className="text-[#b3b3b3] mb-4">This tag doesn't exist in your collection.</p>
          <button
            onClick={() => navigate("/tags")}
            className="px-6 py-3 bg-[#1DB954] text-white rounded-lg hover:bg-[#1ed760] transition-colors"
          >
            Back to Tags
          </button>
        </div>
      </div>
    );
  }

  const taggedIds = new Set(songs.map((s) => s.id));
  const addCandidates = librarySongs
    .filter((s) => !taggedIds.has(s.id))
    .filter(
      (s) =>
        addSearch === "" ||
        s.title.toLowerCase().includes(addSearch.toLowerCase()) ||
        s.artist.toLowerCase().includes(addSearch.toLowerCase())
    );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <header className="px-8 py-6 border-b border-white/10 bg-[#121212]">
        <button
          onClick={() => navigate("/tags")}
          className="flex items-center gap-2 text-[#b3b3b3] hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Tags</span>
        </button>

        <div className="flex gap-6 items-center">
          <div
            className={`w-20 h-20 ${tagColor(name)} rounded-xl flex items-center justify-center flex-shrink-0 shadow-2xl`}
          >
            <TagIcon className="w-10 h-10 text-white" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-[#b3b3b3] mb-1">TAG</p>
            <h1 className="text-4xl text-white mb-1">{name}</h1>
            <p className="text-[#b3b3b3]">
              {songs.length} {songs.length === 1 ? "song" : "songs"}
            </p>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Song list */}
        <div className="flex-1 overflow-auto px-8 py-6">
          {songs.length === 0 ? (
            <p className="text-[#b3b3b3] py-8 text-center">
              No songs tagged with "{name}" yet. Add some from the panel on the right.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[#b3b3b3] border-b border-white/10 text-left">
                  <th className="pb-3 pr-4 font-normal">Title</th>
                  <th className="pb-3 pr-4 font-normal">Artist</th>
                  <th className="pb-3 pr-4 font-normal">Album</th>
                  <th className="pb-3 font-normal w-16 text-right">Year</th>
                  <th className="pb-3 w-10" />
                </tr>
              </thead>
              <tbody>
                {songs.map((song) => (
                  <tr
                    key={song.id}
                    onClick={() => navigate(`/song/${song.id}`)}
                    className="border-b border-white/5 hover:bg-white/5 cursor-pointer group transition-colors"
                  >
                    <td className="py-3 pr-4 text-white truncate max-w-[200px]">{song.title}</td>
                    <td className="py-3 pr-4 text-[#b3b3b3] truncate max-w-[160px]">{song.artist}</td>
                    <td className="py-3 pr-4 text-[#b3b3b3] truncate max-w-[160px]">{song.album ?? "—"}</td>
                    <td className="py-3 text-[#b3b3b3] text-right">{song.release_yr ?? "—"}</td>
                    <td className="py-3 text-right">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleRemoveSong(song.id); }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-[#b3b3b3] hover:text-red-500"
                        title="Remove tag from song"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Add Songs panel */}
        <aside className="w-72 border-l border-white/10 bg-[#181818] flex flex-col flex-shrink-0">
          <div className="p-5 border-b border-white/10">
            <h3 className="text-white mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#1DB954]" />
              Add Songs
            </h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#b3b3b3]" />
              <input
                type="text"
                placeholder="Search library..."
                value={addSearch}
                onChange={(e) => setAddSearch(e.target.value)}
                className="w-full bg-[#282828] text-white placeholder:text-[#b3b3b3] pl-9 pr-3 py-2 rounded-lg border border-transparent focus:border-[#1DB954] focus:outline-none text-sm transition-colors"
              />
            </div>
          </div>
          <div className="flex-1 overflow-auto">
            {addCandidates.length === 0 ? (
              <p className="px-5 py-4 text-sm text-[#b3b3b3]">
                {librarySongs.length === 0
                  ? "No songs in library."
                  : "All library songs are tagged."}
              </p>
            ) : (
              addCandidates.map((song) => (
                <button
                  key={song.id}
                  onClick={() => handleAddSong(song.id)}
                  className="w-full flex items-center gap-3 px-5 py-3 hover:bg-[#282828] transition-colors text-left group"
                >
                  <Plus className="w-4 h-4 text-[#1DB954] opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-white text-sm truncate">{song.title}</p>
                    <p className="text-[#b3b3b3] text-xs truncate">{song.artist}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
