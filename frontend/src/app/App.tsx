import { useEffect, useState } from "react";
import { RouterProvider } from "react-router";
import { router } from "./routes";
import { ensureLoggedIn } from "./api/auth";

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    ensureLoggedIn()
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#121212] text-[#b3b3b3]">
        Loading...
      </div>
    );
  }

  return <RouterProvider router={router} />;
}
