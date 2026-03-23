import { useAuth } from "./context/AuthContext.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import App from "./App.jsx";

export default function AppShell() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen w-screen flex flex-col items-center justify-center gap-4"
        style={{ background: "var(--color-void)" }}>
        <div className="w-10 h-10 rounded-full animate-spin-ring"
          style={{ border: "3px solid var(--color-border2)", borderTopColor: "var(--color-indigo)" }} />
        <p className="text-sm" style={{ color: "rgba(238,238,245,0.4)", fontFamily: "var(--font-mono)" }}>
          Restoring session…
        </p>
      </div>
    );
  }

  return user ? <App /> : <AuthPage />;
}