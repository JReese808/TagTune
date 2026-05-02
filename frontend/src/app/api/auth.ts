const API_BASE = "http://localhost:8000";

export async function login(username: string, password: string): Promise<void> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error("Login failed");
  const data = await res.json();
  localStorage.setItem("token", data.access_token);
}

export async function ensureLoggedIn(): Promise<void> {
  if (localStorage.getItem("token")) return;
  await login("default", "password");
}
