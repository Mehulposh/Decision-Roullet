import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import Input from "../components/Input.jsx";

export default function AuthPage() {
  const { login, register } = useAuth();

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const setField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const resetForm = () => {
    setForm({ username: "", email: "", password: "" });
    setError("");
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "login") {
        await login(form.email, form.password);
      } else {
        await register(form.username, form.email, form.password);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-5 relative overflow-hidden bg-black"
      
    >
      {/* Background Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% 45%, rgba(108,95,245,0.12) 0%, transparent 65%)",
        }}
      />

      {/* Grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <div className="relative z-10 w-full max-w-md animate-fade-up">
        <div
          className="rounded-2xl p-8"
          style={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-border2)",
          }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div
              className="w-16 h-16 mx-auto flex items-center justify-center rounded-2xl mb-4"
              style={{
                background:
                  "linear-gradient(135deg, rgba(108,95,245,0.2), rgba(240,185,58,0.1))",
                border: "1px solid rgba(108,95,245,0.35)",
              }}
            >
              <span className="text-3xl">🎡</span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 via-indigo-500 to-amber-400 bg-clip-text text-transparent">
              Decision Roulette
            </h1>

            <p className="mt-2 text-sm opacity-50">
              {mode === "login"
                ? "Welcome back — sign in"
                : "Create your account"}
            </p>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 p-1 rounded-xl mb-6 bg-[var(--color-surface2)]">
            {["login", "register"].map((m) => (
              <button
                key={m}
                onClick={() => switchMode(m)}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition ${
                  mode === m
                    ? "bg-[var(--color-surface)] text-white border border-[var(--color-border2)]"
                    : "text-gray-400"
                }`}
              >
                {m === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === "register" && (
              <Input
                label="Username"
                value={form.username}
                onChange={setField("username")}
                required
              />
            )}

            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={setField("email")}
              required
            />

            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={setField("password")}
              required
            />

            {error && (
              <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 px-3 py-2 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-500 to-indigo-400 disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Sign In"
                : "Create Account"}
            </button>
          </form>

          {/* Footer */}
          <p className="text-center mt-5 text-sm opacity-50 text-white">
            {mode === "login" ? "No account? " : "Already have an account? "}
            <button
              onClick={() =>
                switchMode(mode === "login" ? "register" : "login")
              }
              className="text-indigo-400 text-lg font-semibold"
            >
              {mode === "login" ? "Register" : "Sign In"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

