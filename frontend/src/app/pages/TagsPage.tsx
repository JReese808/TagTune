import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Tag as TagIcon, Plus, Trash2, Search } from "lucide-react";
import { listTags, createTag, deleteTag } from "../api/tags";
import { tagColor } from "../data/mockTags";
import type { Tag } from "../data/mockTags";

export function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTagName, setNewTagName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTags = tags.filter((t) =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const fetchTags = () =>
    listTags()
      .then(setTags)
      .catch(console.error);

  useEffect(() => {
    fetchTags().finally(() => setLoading(false));
  }, []);

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return;
    await createTag(newTagName.trim()).catch(console.error);
    setNewTagName("");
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
        <p className="text-[#b3b3b3] mb-4">Organize your music with custom tags</p>

        <div className="flex gap-3 items-center">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#b3b3b3]" />
            <input
              type="text"
              placeholder="Search tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#282828] text-white placeholder:text-[#b3b3b3] pl-10 pr-4 py-3 rounded-lg border border-transparent focus:border-[#1DB954] focus:outline-none transition-colors"
            />
          </div>

          {/* Create */}
          <input
            type="text"
            placeholder="New tag name..."
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleCreateTag()}
            className="bg-[#282828] text-white placeholder:text-[#b3b3b3] px-4 py-3 rounded-lg border border-transparent focus:border-[#1DB954] focus:outline-none transition-colors"
          />
          <button
            onClick={handleCreateTag}
            className="px-6 py-3 bg-[#1DB954] text-white rounded-lg hover:bg-[#1ed760] transition-colors flex items-center gap-2 flex-shrink-0"
          >
            <Plus className="w-5 h-5" />
            Create
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-auto px-8 py-8">
        {loading ? (
          <div className="text-center py-12 text-[#b3b3b3]">Loading...</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredTags.map((tag) => (
              <div
                key={tag.name}
                className="relative bg-[#181818] hover:bg-[#282828] rounded-lg transition-colors group"
              >
                <div className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => { e.preventDefault(); handleDeleteTag(tag.name); }}
                    className="text-[#b3b3b3] hover:text-red-500 transition-colors"
                    title="Delete tag"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <Link to={`/tag/${encodeURIComponent(tag.name)}`} className="block p-6">
                  <div
                    className={`w-12 h-12 ${tagColor(tag.name)} rounded-lg flex items-center justify-center mb-3`}
                  >
                    <TagIcon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-white mb-1">{tag.name}</h3>
                  <p className="text-sm text-[#b3b3b3]">
                    {tag.song_count} {tag.song_count === 1 ? "song" : "songs"}
                  </p>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
