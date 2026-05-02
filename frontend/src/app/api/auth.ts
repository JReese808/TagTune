import { apiFetch } from "./client";

const API_BASE = "http://localhost:8000";

export async function login(username: string, password: string): Promise<void> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { detail?: string }).detail ?? "Login failed");
  }
  const data = await res.json();
  localStorage.setItem("token", data.access_token);
}

export async function register(username: string, password: string): Promise<void> {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { detail?: string }).detail ?? "Registration failed");
  }
  await login(username, password);
}

export async function logout(): Promise<void> {
  localStorage.removeItem("token");
  await ensureLoggedIn();
}

export async function getCurrentUser(): Promise<{ id: number; username: string }> {
  const res = await apiFetch("/auth/me");
  return res.json();
}

export async function ensureLoggedIn(): Promise<void> {
  if (localStorage.getItem("token")) return;
  await login("default", "password");
}
