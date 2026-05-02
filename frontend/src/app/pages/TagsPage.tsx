import { useEffect, useState } from "react";
import { Tag as TagIcon, Plus, Trash2 } from "lucide-react";
import { listTags, createTag, deleteTag } from "../api/tags";
import { tagColor } from "../data/mockTags";
import type { Tag } from "../data/mockTags";

export function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTagName, setNewTagName] = useState("");
  const [newTagCategory, setNewTagCategory] = useState("Genre");

  const categories = ["Genre", "Mood", "Activity", "Era", "Custom"];

  const fetchTags = () =>
    listTags()
      .then(setTags)
      .catch(console.error);

  useEffect(() => {
    fetchTags().finally(() => setLoading(false));
  }, []);

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return;
    await createTag(newTagName.trim(), newTagCategory).catch(console.error);
    setNewTagName("");
    setNewTagCategory("Genre");
    await fetchTags();
  };

  const handleDeleteTag = async (name: string) => {
    if (!confirm("Are you sure you want to delete this tag?")) return;
    await deleteTag(name).catch(console.error);
    setTags((prev) => prev.filter((t) => t.name !== name));
  };

  return (
    <div className="flex flex-col h-full">
      <header className="px-8 py-6 border-b border-white/10 bg-[#121212]">
        <h1 className="text-4xl mb-2 text-white">Tags</h1>
        <p className="text-[#b3b3b3] mb-6">Organize your music with custom tags</p>

        {/* Create Tag Form */}
        <div className="bg-[#181818] rounded-lg p-6 max-w-2xl">
          <h3 className="text-white mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-[#1DB954]" />
            Create New Tag
          </h3>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Tag name..."
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleCreateTag()}
              className="flex-1 bg-[#282828] text-white placeholder:text-[#b3b3b3] px-4 py-3 rounded-lg border border-transparent focus:border-[#1DB954] focus:outline-none transition-colors"
            />
            <select
              value={newTagCategory}
              onChange={(e) => setNewTagCategory(e.target.value)}
              className="bg-[#282828] text-white px-4 py-3 rounded-lg border border-transparent focus:border-[#1DB954] focus:outline-none transition-colors"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <button
              onClick={handleCreateTag}
              className="px-6 py-3 bg-[#1DB954] text-white rounded-lg hover:bg-[#1ed760] transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-auto px-8 py-8">
        {loading ? (
          <div className="text-center py-12 text-[#b3b3b3]">Loading...</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {tags.map((tag) => (
              <div
                key={tag.name}
                className="bg-[#181818] hover:bg-[#282828] rounded-lg p-6 transition-colors group"
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`w-12 h-12 ${tagColor(tag.name)} rounded-lg flex items-center justify-center`}
                  >
                    <TagIcon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleDeleteTag(tag.name)}
                      className="text-[#b3b3b3] hover:text-red-500 transition-colors"
                      title="Delete tag"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-white mb-1">{tag.name}</h3>
                {tag.category && (
                  <p className="text-xs text-[#1DB954] mb-2">{tag.category}</p>
                )}
                <p className="text-sm text-[#b3b3b3]">
                  {tag.song_count} {tag.song_count === 1 ? "song" : "songs"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
