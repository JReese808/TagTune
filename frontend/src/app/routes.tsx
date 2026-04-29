import { createBrowserRouter } from "react-router";
import { Layout } from "./Layout";
import { SongsPage } from "./pages/SongsPage";
import { PlaylistsPage } from "./pages/PlaylistsPage";
import { PlaylistDetailPage } from "./pages/PlaylistDetailPage";
import { TagsPage } from "./pages/TagsPage";
import { ImportPage } from "./pages/ImportPage";
import { SongDetailPage } from "./pages/SongDetailPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: SongsPage },
      { path: "playlists", Component: PlaylistsPage },
      { path: "playlist/:id", Component: PlaylistDetailPage },
      { path: "tags", Component: TagsPage },
      { path: "import", Component: ImportPage },
      { path: "song/:id", Component: SongDetailPage }
    ]
  }
]);