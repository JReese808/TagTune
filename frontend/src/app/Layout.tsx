import { Outlet } from "react-router";
import { Sidebar } from "./components/Sidebar";

export function Layout() {
  return (
    <div className="flex h-screen bg-[#121212] text-white">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
