import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Music2, User, Lock, AlertCircle } from "lucide-react";
import { login, register, logout, getCurrentUser } from "../api/auth";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";

function ErrorAlert({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
      <AlertCircle className="w-4 h-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

const inputClass =
  "w-full bg-[#282828] text-white placeholder:text-[#b3b3b3] rounded-lg px-4 py-3 " +
  "border border-transparent focus:border-[#1DB954] focus:outline-none transition-colors";

const submitClass =
  "w-full py-3 bg-[#1DB954] text-black font-semibold rounded-full " +
  "hover:bg-[#1ed760] hover:scale-[1.02] transition-all " +
  "disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100";

function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username, password);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && <ErrorAlert message={error} />}
      <div className="relative">
        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#b3b3b3]" />
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className={inputClass + " pl-10"}
          required
          autoComplete="username"
        />
      </div>
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#b3b3b3]" />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass + " pl-10"}
          required
          autoComplete="current-password"
        />
      </div>
      <button type="submit" disabled={submitting} className={submitClass}>
        {submitting ? "Logging in..." : "Log In"}
      </button>
    </form>
  );
}

function RegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setSubmitting(true);
    try {
      await register(username, password);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && <ErrorAlert message={error} />}
      <div className="relative">
        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#b3b3b3]" />
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className={inputClass + " pl-10"}
          required
          autoComplete="username"
        />
      </div>
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#b3b3b3]" />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass + " pl-10"}
          required
          autoComplete="new-password"
        />
      </div>
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#b3b3b3]" />
        <input
          type="password"
          placeholder="Confirm password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className={inputClass + " pl-10"}
          required
          autoComplete="new-password"
        />
      </div>
      <button type="submit" disabled={submitting} className={submitClass}>
        {submitting ? "Creating account..." : "Create Account"}
      </button>
    </form>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirect") ?? "/";

  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  const [switchingToDefault, setSwitchingToDefault] = useState(false);

  useEffect(() => {
    getCurrentUser()
      .then((u) => setCurrentUsername(u.username))
      .catch(() => setCurrentUsername(null));
  }, []);

  function handleSuccess() {
    navigate(redirectTo, { replace: true });
  }

  async function handleSwitchToDefault() {
    setSwitchingToDefault(true);
    try {
      await logout();
      navigate("/", { replace: true });
    } finally {
      setSwitchingToDefault(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#181818] rounded-2xl shadow-2xl p-8 flex flex-col gap-6">
        <div className="flex items-center justify-center gap-3">
          <Music2 className="w-9 h-9 text-[#1DB954]" />
          <span className="text-2xl font-bold text-white">TagTune</span>
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="w-full bg-[#282828] rounded-lg p-1 h-auto mb-2">
            <TabsTrigger
              value="login"
              className="flex-1 text-[#b3b3b3] data-[state=active]:bg-[#121212] data-[state=active]:text-white rounded-md py-2 text-sm font-medium"
            >
              Log In
            </TabsTrigger>
            <TabsTrigger
              value="register"
              className="flex-1 text-[#b3b3b3] data-[state=active]:bg-[#121212] data-[state=active]:text-white rounded-md py-2 text-sm font-medium"
            >
              Create Account
            </TabsTrigger>
          </TabsList>
          <TabsContent value="login" className="mt-4">
            <LoginForm onSuccess={handleSuccess} />
          </TabsContent>
          <TabsContent value="register" className="mt-4">
            <RegisterForm onSuccess={handleSuccess} />
          </TabsContent>
        </Tabs>

        <div className="border-t border-white/10 pt-4 flex justify-center">
          <button
            onClick={() => navigate("/")}
            className="text-[#1DB954] text-sm hover:underline"
          >
            Back to Home
          </button>
        </div>

        {currentUsername && (
          <div className="border-t border-white/10 pt-4 flex flex-col items-center gap-2">
            <p className="text-[#b3b3b3] text-sm">
              Currently logged in as{" "}
              <span className="text-white font-medium">{currentUsername}</span>
            </p>
            {currentUsername !== "default" && (
              <button
                onClick={handleSwitchToDefault}
                disabled={switchingToDefault}
                className="text-[#1DB954] text-sm hover:underline disabled:opacity-50"
              >
                {switchingToDefault ? "Switching..." : "Switch to default account"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
