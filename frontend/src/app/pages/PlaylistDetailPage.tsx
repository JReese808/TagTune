import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, ListMusic, Pencil, Plus, Search, X } from "lucide-react";
import { getPlaylist, savePlaylist, deletePlaylist } from "../api/playlists";
import { listSongs } from "../api/songs";
import { listTags } from "../api/tags";
import type { PlaylistDetail } from "../data/mockPlaylists";
import type { Song } from "../data/mockSongs";
import type { Tag } from "../data/mockTags";

type PlaylistSong = PlaylistDetail["songs"][number];

export function PlaylistDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const playlistId = Number(id);

  const [playlist, setPlaylist] = useState<PlaylistDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Edit mode state
  const [isEditing, setIsEditing] = useState(false);
  const [pendingName, setPendingName] = useState("");
  const [pendingTagBased, setPendingTagBased] = useState(false);
  const [pendingIncludeTags, setPendingIncludeTags] = useState<string[]>([]);
  const [pendingExcludeTags, setPendingExcludeTags] = useState<string[]>([]);
  const [pendingSongs, setPendingSongs] = useState<PlaylistSong[]>([]);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [librarySongs, setLibrarySongs] = useState<Song[]>([]);
  const [addSongSearch, setAddSongSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchPlaylist = () =>
    getPlaylist(playlistId)
      .then(setPlaylist)
      .catch(() => setNotFound(true));

  useEffect(() => {
    if (!id) return;
    Promise.all([fetchPlaylist(), listTags().then(setAllTags), listSongs().then(setLibrarySongs)])
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="flex items-center justify-center h-full text-[#b3b3b3]">Loading...</div>;
  }

  if (notFound || !playlist) {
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

  // ── Edit mode helpers ─────────────────────────────────────────────────────

  const enterEdit = () => {
    setPendingName(playlist.name);
    setPendingTagBased(playlist.tag_based);
    setPendingIncludeTags([...playlist.include_tags]);
    setPendingExcludeTags([...playlist.exclude_tags]);
    setPendingSongs([...playlist.songs]);
    setAddSongSearch("");
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setAddSongSearch("");
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await savePlaylist(playlistId, {
        name: pendingName,
        tag_based: pendingTagBased,
        include_tags: pendingIncludeTags,
        exclude_tags: pendingExcludeTags,
        song_ids: pendingSongs.map((s) => s.id),
      });
      await fetchPlaylist();
      setIsEditing(false);
      setAddSongSearch("");
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${playlist.name}"? This cannot be undone.`)) return;
    await deletePlaylist(playlistId).catch(console.error);
    navigate("/playlists");
  };

  // Tag management in edit mode
  const tagsInUse = new Set([...pendingIncludeTags, ...pendingExcludeTags]);
  const availableTags = allTags.filter((t) => !tagsInUse.has(t.name));

  const addIncludeTag = (tagName: string) => {
    if (!tagName) return;
    setPendingIncludeTags((prev) => [...prev, tagName]);
    setPendingExcludeTags((prev) => prev.filter((t) => t !== tagName));
  };

  const addExcludeTag = (tagName: string) => {
    if (!tagName) return;
    setPendingExcludeTags((prev) => [...prev, tagName]);
    setPendingIncludeTags((prev) => prev.filter((t) => t !== tagName));
  };

  // Song management in edit mode
  const pendingSongIds = new Set(pendingSongs.map((s) => s.id));
  const addCandidates = librarySongs
    .filter((s) => !pendingSongIds.has(s.id))
    .filter(
      (s) =>
        addSongSearch === "" ||
        s.title.toLowerCase().includes(addSongSearch.toLowerCase()) ||
        s.artist.toLowerCase().includes(addSongSearch.toLowerCase())
    );

  const removePendingSong = (songId: number) =>
    setPendingSongs((prev) => prev.filter((s) => s.id !== songId));

  const addPendingSong = (song: Song) => {
    if (!pendingSongIds.has(song.id)) {
      setPendingSongs((prev) => [...prev, { id: song.id, title: song.title, artist: song.artist, album: song.album }]);
    }
  };

  // ── View mode ─────────────────────────────────────────────────────────────

  if (!isEditing) {
    return (
      <div className="flex flex-col h-full">
        <header className="px-8 py-6 border-b border-white/10 bg-[#121212]">
          <button
            onClick={() => navigate("/playlists")}
            className="flex items-center gap-2 text-[#b3b3b3] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Playlists
          </button>
        </header>

        <div className="flex-1 overflow-auto px-8 py-8">
          <div className="max-w-4xl">
            {/* Hero */}
            <div className="flex gap-8 mb-8">
              <div className="w-56 h-56 bg-gradient-to-br from-[#1DB954] to-[#181818] rounded-lg flex items-center justify-center flex-shrink-0 shadow-2xl">
                <ListMusic className="w-20 h-20 text-white" />
              </div>
              <div className="flex flex-col justify-end">
                <p className="text-xs uppercase tracking-wider text-[#b3b3b3] mb-2">
                  {playlist.tag_based ? "TAG-BASED PLAYLIST" : "PLAYLIST"}
                </p>
                <h1 className="text-5xl text-white mb-4">{playlist.name}</h1>
                {playlist.include_tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {playlist.include_tags.map((tag) => (
                      <span key={tag} className="px-3 py-1 bg-[#1DB954]/20 text-[#1DB954] text-sm rounded-full border border-[#1DB954]/40">
                        {tag}
                      </span>
                    ))}
                    {playlist.exclude_tags.map((tag) => (
                      <span key={tag} className="px-3 py-1 bg-red-500/20 text-red-400 text-sm rounded-full border border-red-500/40">
                        −{tag}
                      </span>
                    ))}
                  </div>
                )}
                <p className="text-[#b3b3b3]">{playlist.songs.length} songs</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mb-8">
              <button
                onClick={enterEdit}
                className="px-6 py-2.5 bg-[#282828] text-white border border-white/20 rounded-full hover:border-white/40 transition-colors flex items-center gap-2"
              >
                <Pencil className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={handleDelete}
                className="px-6 py-2.5 bg-[#282828] text-red-400 border border-red-500/30 rounded-full hover:bg-red-500/10 transition-colors"
              >
                Delete
              </button>
            </div>

            {/* Songs */}
            <div className="bg-[#181818] rounded-lg p-6">
              <h3 className="text-white text-lg mb-4">Songs</h3>
              {playlist.songs.length === 0 ? (
                <p className="text-center py-8 text-[#b3b3b3]">
                  No songs yet. Click Edit to add some.
                </p>
              ) : (
                <div className="space-y-1">
                  {playlist.songs.map((song, index) => (
                    <div
                      key={song.id}
                      onClick={() => navigate(`/song/${song.id}`)}
                      className="grid grid-cols-[40px_2fr_1.5fr_1.5fr] gap-4 px-4 py-3 rounded-md hover:bg-[#282828] transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center justify-center text-[#b3b3b3] group-hover:text-white text-sm">
                        {index + 1}
                      </div>
                      <div className="flex items-center">
                        <span className="text-white truncate">{song.title}</span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-[#b3b3b3] truncate">{song.artist}</span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-[#b3b3b3] truncate">{song.album ?? "—"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Edit mode ─────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-full">
      {/* Edit header */}
      <header className="px-8 py-4 border-b border-white/10 bg-[#121212] flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={cancelEdit}
            className="flex items-center gap-2 text-[#b3b3b3] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-[#b3b3b3] text-sm">Editing playlist</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={cancelEdit}
            className="px-5 py-2 text-[#b3b3b3] border border-white/20 rounded-lg hover:text-white hover:border-white/40 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !pendingName.trim()}
            className="px-5 py-2 bg-[#1DB954] text-white rounded-lg hover:bg-[#1ed760] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left — main edit area */}
        <div className="flex-1 overflow-auto px-8 py-6 space-y-5">

          {/* Name */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#b3b3b3] mb-2">
              Playlist Name
            </label>
            <input
              type="text"
              value={pendingName}
              onChange={(e) => setPendingName(e.target.value)}
              className="w-full max-w-md bg-[#282828] text-white px-4 py-2.5 rounded-lg border border-transparent focus:border-[#1DB954] focus:outline-none transition-colors text-lg"
            />
          </div>

          {/* Tag-based toggle */}
          <div className="bg-[#181818] rounded-lg p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white">Tag-Based</h3>
                <p className="text-xs text-[#b3b3b3] mt-0.5">
                  {pendingTagBased
                    ? "Songs will be regenerated from tags when saved"
                    : "Songs are managed manually"}
                </p>
              </div>
              <button
                onClick={() => setPendingTagBased((v) => !v)}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  pendingTagBased ? "bg-[#1DB954]" : "bg-[#282828] border border-white/20"
                }`}
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    pendingTagBased ? "translate-x-6" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Tag filters (only shown when tag_based) */}
          {pendingTagBased && (
            <>
              {/* Include tags */}
              <div className="bg-[#181818] rounded-lg p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-white">Include Tags</h3>
                    <p className="text-xs text-[#b3b3b3] mt-0.5">Songs with any of these tags are added</p>
                  </div>
                  <select
                    value=""
                    onChange={(e) => { addIncludeTag(e.target.value); e.currentTarget.value = ""; }}
                    disabled={availableTags.length === 0}
                    className="bg-[#282828] text-[#b3b3b3] px-3 py-1.5 rounded-lg border border-transparent focus:border-[#1DB954] focus:outline-none text-sm disabled:opacity-40"
                  >
                    <option value="">+ Add tag</option>
                    {availableTags.map((t) => (
                      <option key={t.name} value={t.name}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap gap-2">
                  {pendingIncludeTags.length === 0 ? (
                    <span className="text-sm text-[#b3b3b3]">No include tags</span>
                  ) : (
                    pendingIncludeTags.map((tag) => (
                      <span key={tag} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1DB954]/20 text-[#1DB954] border border-[#1DB954]/40 rounded-full text-sm">
                        {tag}
                        <button onClick={() => setPendingIncludeTags((prev) => prev.filter((t) => t !== tag))}>
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Exclude tags */}
              <div className="bg-[#181818] rounded-lg p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-white">Exclude Tags</h3>
                    <p className="text-xs text-[#b3b3b3] mt-0.5">Songs with any of these tags are removed</p>
                  </div>
                  <select
                    value=""
                    onChange={(e) => { addExcludeTag(e.target.value); e.currentTarget.value = ""; }}
                    disabled={availableTags.length === 0}
                    className="bg-[#282828] text-[#b3b3b3] px-3 py-1.5 rounded-lg border border-transparent focus:border-[#1DB954] focus:outline-none text-sm disabled:opacity-40"
                  >
                    <option value="">+ Add tag</option>
                    {availableTags.map((t) => (
                      <option key={t.name} value={t.name}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap gap-2">
                  {pendingExcludeTags.length === 0 ? (
                    <span className="text-sm text-[#b3b3b3]">No exclude tags</span>
                  ) : (
                    pendingExcludeTags.map((tag) => (
                      <span key={tag} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/20 text-red-400 border border-red-500/40 rounded-full text-sm">
                        {tag}
                        <button onClick={() => setPendingExcludeTags((prev) => prev.filter((t) => t !== tag))}>
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>
            </>
          )}

          {/* Song list */}
          <div className="bg-[#181818] rounded-lg p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white">
                Songs
                {pendingTagBased && pendingIncludeTags.length > 0 && (
                  <span className="ml-2 text-xs text-[#b3b3b3] font-normal">
                    (will be regenerated from tags on save)
                  </span>
                )}
              </h3>
              <span className="text-sm text-[#b3b3b3]">{pendingSongs.length} songs</span>
            </div>
            {pendingSongs.length === 0 ? (
              <p className="text-center py-6 text-sm text-[#b3b3b3]">
                No songs. Add from the panel on the right.
              </p>
            ) : (
              <div className="space-y-0.5">
                {pendingSongs.map((song, index) => (
                  <div
                    key={song.id}
                    className="grid grid-cols-[32px_2fr_1.5fr_32px] gap-3 px-3 py-2.5 rounded-md hover:bg-[#282828] transition-colors group"
                  >
                    <span className="flex items-center text-[#b3b3b3] text-sm">{index + 1}</span>
                    <div className="flex flex-col justify-center min-w-0">
                      <span className="text-white text-sm truncate">{song.title}</span>
                      <span className="text-[#b3b3b3] text-xs truncate">{song.artist}</span>
                    </div>
                    <span className="flex items-center text-[#b3b3b3] text-sm truncate">{song.album ?? "—"}</span>
                    <button
                      onClick={() => removePendingSong(song.id)}
                      className="flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[#b3b3b3] hover:text-red-400"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right — Add Songs panel */}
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
                value={addSongSearch}
                onChange={(e) => setAddSongSearch(e.target.value)}
                className="w-full bg-[#282828] text-white placeholder:text-[#b3b3b3] pl-9 pr-3 py-2 rounded-lg border border-transparent focus:border-[#1DB954] focus:outline-none text-sm transition-colors"
              />
            </div>
          </div>
          <div className="flex-1 overflow-auto">
            {addCandidates.length === 0 ? (
              <p className="px-5 py-4 text-sm text-[#b3b3b3]">
                {librarySongs.length === 0 ? "No songs in library." : "All songs already added."}
              </p>
            ) : (
              addCandidates.map((song) => (
                <button
                  key={song.id}
                  onClick={() => addPendingSong(song)}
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
