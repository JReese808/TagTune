import { createBrowserRouter } from "react-router";
import { Layout } from "./Layout";
import { SongsPage } from "./pages/SongsPage";
import { PlaylistsPage } from "./pages/PlaylistsPage";
import { PlaylistDetailPage } from "./pages/PlaylistDetailPage";
import { CreatePlaylistPage } from "./pages/CreatePlaylistPage";
import { TagsPage } from "./pages/TagsPage";
import { TagDetailPage } from "./pages/TagDetailPage";
import { ImportPage } from "./pages/ImportPage";
import { AddSongPage } from "./pages/AddSongPage";
import { SongDetailPage } from "./pages/SongDetailPage";
import { LoginPage } from "./pages/LoginPage";

export const router = createBrowserRouter([
  { path: "/login", Component: LoginPage },
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: SongsPage },
      { path: "playlists", Component: PlaylistsPage },
      { path: "playlists/new", Component: CreatePlaylistPage },
      { path: "playlist/:id", Component: PlaylistDetailPage },
      { path: "tags", Component: TagsPage },
      { path: "tag/:name", Component: TagDetailPage },
      { path: "import", Component: ImportPage },
      { path: "library/add", Component: AddSongPage },
      { path: "song/:id", Component: SongDetailPage }
    ]
  }
]);