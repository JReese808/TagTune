import { useState } from "react";
import { Tag as TagIcon, Plus, Edit2, Trash2 } from "lucide-react";
import { mockTags } from "../data/mockTags";

export function TagsPage() {
  const [tags, setTags] = useState(mockTags);
  const [newTagName, setNewTagName] = useState("");
  const [newTagCategory, setNewTagCategory] = useState("Genre");
  const [editingTagId, setEditingTagId] = useState<string | null>(null);
  const [editTagName, setEditTagName] = useState("");

  const handleCreateTag = () => {
    if (!newTagName.trim()) return;

    const colors = [
      "bg-pink-500", "bg-red-500", "bg-purple-500", "bg-blue-500",
      "bg-cyan-500", "bg-orange-500", "bg-green-500", "bg-yellow-500",
      "bg-indigo-500", "bg-fuchsia-500", "bg-rose-500", "bg-amber-500"
    ];

    const newTag = {
      id: String(tags.length + 1),
      name: newTagName,
      category: newTagCategory,
      songCount: 0,
      color: colors[Math.floor(Math.random() * colors.length)]
    };

    setTags([...tags, newTag]);
    setNewTagName("");
    setNewTagCategory("Genre");
  };

  const handleDeleteTag = (tagId: string) => {
    if (confirm("Are you sure you want to delete this tag?")) {
      setTags(tags.filter(tag => tag.id !== tagId));
    }
  };

  const handleEditTag = (tagId: string) => {
    const tag = tags.find(t => t.id === tagId);
    if (tag) {
      setEditingTagId(tagId);
      setEditTagName(tag.name);
    }
  };

  const handleSaveEdit = (tagId: string) => {
    if (!editTagName.trim()) return;

    setTags(tags.map(tag =>
      tag.id === tagId ? { ...tag, name: editTagName } : tag
    ));
    setEditingTagId(null);
    setEditTagName("");
  };

  const handleCancelEdit = () => {
    setEditingTagId(null);
    setEditTagName("");
  };

  const categories = ["Genre", "Mood", "Activity", "Era", "Custom"];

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
              onKeyPress={(e) => e.key === 'Enter' && handleCreateTag()}
              className="flex-1 bg-[#282828] text-white placeholder:text-[#b3b3b3] px-4 py-3 rounded-lg border border-transparent focus:border-[#1DB954] focus:outline-none transition-colors"
            />
            <select
              value={newTagCategory}
              onChange={(e) => setNewTagCategory(e.target.value)}
              className="bg-[#282828] text-white px-4 py-3 rounded-lg border border-transparent focus:border-[#1DB954] focus:outline-none transition-colors"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {tags.map((tag) => (
            <div
              key={tag.id}
              className="bg-[#181818] hover:bg-[#282828] rounded-lg p-6 transition-colors group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-12 h-12 ${tag.color} rounded-lg flex items-center justify-center`}>
                  <TagIcon className="w-6 h-6 text-white" />
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEditTag(tag.id)}
                    className="text-[#b3b3b3] hover:text-[#1DB954] transition-colors"
                    title="Edit tag"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteTag(tag.id)}
                    className="text-[#b3b3b3] hover:text-red-500 transition-colors"
                    title="Delete tag"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {editingTagId === tag.id ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={editTagName}
                    onChange={(e) => setEditTagName(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSaveEdit(tag.id)}
                    className="w-full bg-[#282828] text-white px-3 py-2 rounded border border-[#1DB954] focus:outline-none"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSaveEdit(tag.id)}
                      className="flex-1 px-3 py-1 bg-[#1DB954] text-white text-sm rounded hover:bg-[#1ed760] transition-colors"
                    >
                      Save
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="flex-1 px-3 py-1 bg-transparent text-[#b3b3b3] text-sm border border-white/20 rounded hover:text-white hover:border-white/40 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h3 className="text-white mb-1">{tag.name}</h3>
                  {tag.category && (
                    <p className="text-xs text-[#1DB954] mb-2">{tag.category}</p>
                  )}
                  <p className="text-sm text-[#b3b3b3]">
                    {tag.songCount} {tag.songCount === 1 ? "song" : "songs"}
                  </p>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}