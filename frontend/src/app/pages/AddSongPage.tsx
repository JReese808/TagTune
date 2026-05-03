import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Music2, AlertCircle } from "lucide-react";
import { addSong } from "../api/songs";

const inputClass =
  "w-full bg-[#282828] text-white placeholder:text-[#b3b3b3] rounded-lg px-4 py-3 " +
  "border border-transparent focus:border-[#1DB954] focus:outline-none transition-colors";

const labelClass = "block text-sm text-[#b3b3b3] mb-1";

export function AddSongPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [album, setAlbum] = useState("");
  const [releaseYr, setReleaseYr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await addSong({
        title: title.trim(),
        artist: artist.trim(),
        album: album.trim() || undefined,
        release_yr: releaseYr ? parseInt(releaseYr, 10) : undefined,
      });
      navigate("/import");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add song");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <header className="px-8 py-6 border-b border-white/10 bg-[#121212]">
        <button
          onClick={() => navigate("/import")}
          className="flex items-center gap-2 text-[#b3b3b3] hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Library
        </button>
        <div className="flex items-center gap-3">
          <Music2 className="w-8 h-8 text-[#1DB954]" />
          <h1 className="text-4xl text-white">Add New Song</h1>
        </div>
        <p className="text-[#b3b3b3] mt-2">Enter the details for the song you want to add to your library</p>
      </header>

      <div className="flex-1 overflow-auto px-8 py-8">
        <form onSubmit={handleSubmit} className="max-w-lg flex flex-col gap-5">
          {error && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className={labelClass}>Title <span className="text-red-400">*</span></label>
            <input
              type="text"
              placeholder="Song title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Artist <span className="text-red-400">*</span></label>
            <input
              type="text"
              placeholder="Artist name"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Album <span className="text-[#b3b3b3] font-normal">(optional)</span></label>
            <input
              type="text"
              placeholder="Album name"
              value={album}
              onChange={(e) => setAlbum(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Release Year <span className="text-[#b3b3b3] font-normal">(optional)</span></label>
            <input
              type="number"
              placeholder="e.g. 1969"
              value={releaseYr}
              onChange={(e) => setReleaseYr(e.target.value)}
              min={1000}
              max={new Date().getFullYear() + 1}
              className={inputClass}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-[#1DB954] text-black font-semibold rounded-full hover:bg-[#1ed760] hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
            >
              {submitting ? "Adding..." : "Add to Library"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/import")}
              className="px-6 py-3 bg-[#282828] text-white rounded-full hover:bg-[#383838] transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
