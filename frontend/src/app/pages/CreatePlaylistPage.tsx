import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, ListMusic, X } from "lucide-react";
import { createPlaylist } from "../api/playlists";
import { listTags } from "../api/tags";
import type { Tag } from "../data/mockTags";

export function CreatePlaylistPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [includeTags, setIncludeTags] = useState<string[]>([]);
  const [excludeTags, setExcludeTags] = useState<string[]>([]);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    listTags().then(setAllTags).catch(console.error);
  }, []);

  const availableTags = allTags.filter(
    (t) => !includeTags.includes(t.name) && !excludeTags.includes(t.name)
  );

  const addIncludeTag = (tagName: string) => {
    if (tagName && !includeTags.includes(tagName)) {
      setIncludeTags((prev) => [...prev, tagName]);
      setExcludeTags((prev) => prev.filter((t) => t !== tagName));
    }
  };

  const addExcludeTag = (tagName: string) => {
    if (tagName && !excludeTags.includes(tagName)) {
      setExcludeTags((prev) => [...prev, tagName]);
      setIncludeTags((prev) => prev.filter((t) => t !== tagName));
    }
  };

  const handleCreate = async () => {
    if (!name.trim()) { setError("Playlist name is required."); return; }
    setSaving(true);
    setError("");
    try {
      const result = await createPlaylist(name.trim(), includeTags, excludeTags);
      navigate(`/playlist/${result.id}`);
    } catch {
      setError("Failed to create playlist. Please try again.");
      setSaving(false);
    }
  };

  const isTagBased = includeTags.length > 0;

  return (
    <div className="flex flex-col h-full">
      <header className="px-8 py-6 border-b border-white/10 bg-[#121212]">
        <button
          onClick={() => navigate("/playlists")}
          className="flex items-center gap-2 text-[#b3b3b3] hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Playlists
        </button>
        <h1 className="text-4xl text-white">New Playlist</h1>
      </header>

      <div className="flex-1 overflow-auto px-8 py-8">
        <div className="max-w-2xl space-y-6">

          {/* Playlist art preview */}
          <div className="flex gap-6 items-center mb-2">
            <div className="w-24 h-24 bg-gradient-to-br from-[#1DB954] to-[#181818] rounded-lg flex items-center justify-center flex-shrink-0 shadow-xl">
              <ListMusic className="w-12 h-12 text-white" />
            </div>
            <div className="flex-1">
              <label className="block text-xs uppercase tracking-wider text-[#b3b3b3] mb-2">
                Playlist Name
              </label>
              <input
                autoFocus
                type="text"
                placeholder="My Playlist"
                value={name}
                onChange={(e) => { setName(e.target.value); setError(""); }}
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                className="w-full bg-[#282828] text-white placeholder:text-[#b3b3b3] px-4 py-3 rounded-lg border border-transparent focus:border-[#1DB954] focus:outline-none transition-colors text-xl"
              />
              {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
            </div>
          </div>

          {/* Include Tags */}
          <div className="bg-[#181818] rounded-lg p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-white">Include Tags</h3>
                <p className="text-xs text-[#b3b3b3] mt-0.5">
                  Songs with any of these tags will be added
                </p>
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
              {includeTags.length === 0 ? (
                <span className="text-sm text-[#b3b3b3]">No include tags — playlist will be manual</span>
              ) : (
                includeTags.map((tag) => (
                  <span key={tag} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1DB954]/20 text-[#1DB954] border border-[#1DB954]/40 rounded-full text-sm">
                    {tag}
                    <button onClick={() => setIncludeTags((prev) => prev.filter((t) => t !== tag))}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Exclude Tags (only shown when include tags exist) */}
          {isTagBased && (
            <div className="bg-[#181818] rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-white">Exclude Tags</h3>
                  <p className="text-xs text-[#b3b3b3] mt-0.5">
                    Songs with any of these tags will be removed
                  </p>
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
                {excludeTags.length === 0 ? (
                  <span className="text-sm text-[#b3b3b3]">No exclude tags</span>
                ) : (
                  excludeTags.map((tag) => (
                    <span key={tag} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/20 text-red-400 border border-red-500/40 rounded-full text-sm">
                      {tag}
                      <button onClick={() => setExcludeTags((prev) => prev.filter((t) => t !== tag))}>
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Summary + Create */}
          <div className="flex items-center gap-4 pt-2">
            <button
              onClick={handleCreate}
              disabled={saving || !name.trim()}
              className="px-8 py-3 bg-[#1DB954] text-white rounded-lg hover:bg-[#1ed760] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {saving ? "Creating…" : isTagBased ? "Create Tag-Based Playlist" : "Create Playlist"}
            </button>
            <button
              onClick={() => navigate("/playlists")}
              className="px-6 py-3 text-[#b3b3b3] hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
