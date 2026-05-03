import { Link, useLocation, useNavigate } from "react-router";
import { Music2, ListMusic, Tag, Library, User } from "lucide-react";

interface NavItem {
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}

const navItems: NavItem[] = [
  { path: "/", icon: Music2, label: "Songs" },
  { path: "/playlists", icon: ListMusic, label: "Playlists" },
  { path: "/tags", icon: Tag, label: "Tags" },
  { path: "/import", icon: Library, label: "Library" }
];

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <aside className="w-60 bg-black border-r border-white/10 flex flex-col">
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-8">
          <Music2 className="w-8 h-8 text-[#1DB954]" />
          <span className="text-xl text-white">TagTune</span>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? "bg-[#181818] text-white"
                    : "text-[#b3b3b3] hover:text-white hover:bg-[#181818]/50"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex-1" />
      </div>

      <div className="px-6 pb-6 border-t border-white/10 pt-4">
        <button
          onClick={() => navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`)}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-[#b3b3b3] hover:text-white hover:bg-[#181818]/50 transition-colors"
        >
          <User className="w-5 h-5" />
          <span>Switch Account</span>
        </button>
      </div>
    </aside>
  );
}