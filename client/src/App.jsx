import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "./context/AuthContext.jsx";
import Wheel, { PALETTE } from "./components/Wheel.jsx";
import Analytics from "./components/Analytics.jsx";
import { getOptions, createOption, deleteOption, recordSpin, getSpins, healthCheck } from "./api/apiInstance.js";
import Navbar from "./components/Navbar.jsx";
import SideCard from "./components/SideCard.jsx";
import relTime from "./helper/timmer.js";

export default function App() {
  const { user } = useAuth();

  const [tab, setTab]               = useState("spin");
  const [options, setOptions]       = useState([]);
  const [history, setHistory]       = useState([]);
  const [newOption, setNewOption]   = useState("");
  const [spinning, setSpinning]     = useState(false);
  const [rotation, setRotation]     = useState(0);
  const [hlIdx, setHlIdx]           = useState(-1);
  const [winner, setWinner]         = useState(null);
  const [dbStatus, setDbStatus]     = useState("connecting");
  const [analyticsKey, setAnalyticsKey] = useState(0);
  const [loadingOpts, setLoadingOpts]   = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const rotRef   = useRef(0);
  const inputRef = useRef(null);

  // ── Boot ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const health = await healthCheck();
        setDbStatus(health.db === "connected" ? "connected" : "error");
        const [opts, spins] = await Promise.all([getOptions(), getSpins(10)]);
        setOptions(opts);
        setHistory(spins);
      } catch { setDbStatus("error"); }
      finally { setLoadingOpts(false); }
    })();
  }, []);

  // ── Options ───────────────────────────────────────────────────────────────
  const handleAdd = async (e) => {
    e?.preventDefault();
    const name = newOption.trim();
    if (!name) return;
    const color = PALETTE[options.length % PALETTE.length];
    try {
      const opt = await createOption(name, color, options.length);
      setOptions(p => [...p, opt]);
      setNewOption("");
      inputRef.current?.focus();
    } catch (e) { alert(e.response?.data?.message || e.message); }
  };

  const handleDelete = async (id) => {
    try { await deleteOption(id); setOptions(p => p.filter(o => o._id !== id)); }
    catch (e) { alert(e.message); }
  };

  // ── Spin ──────────────────────────────────────────────────────────────────
  const spin = useCallback(() => {
    if (spinning || options.length < 2) return;
    setSpinning(true); setWinner(null); setHlIdx(-1);
    const totalRot  = Math.PI * 2 * (8 + Math.random() * 6);
    const duration  = 4200 + Math.random() * 900;
    const startRot  = rotRef.current;
    const startTime = performance.now();
    const easeOut = (t) => 1 - Math.pow(1 - t, 4);

    function step(now) {
      const progress  = Math.min((now - startTime) / duration, 1);
      const cur       = startRot + totalRot * easeOut(progress);
      rotRef.current  = cur;
      setRotation(cur);
      if (progress < 1) { requestAnimationFrame(step); return; }
      const final = cur % (Math.PI * 2);
      rotRef.current = final;
      setRotation(final);
      const n    = options.length;
      const arc  = (Math.PI * 2) / n;
      const norm = ((-Math.PI / 2 - final) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const idx  = Math.floor(norm / arc) % n;
      setHlIdx(idx); setWinner(options[idx]); setSpinning(false);
      recordSpin(options[idx].name, options[idx].color, options[idx]._id)
        .then(spin => { setHistory(p => [spin, ...p].slice(0, 10)); setAnalyticsKey(k => k + 1); })
        .catch(console.error);
    }
    requestAnimationFrame(step);
  }, [spinning, options]);

  const DB_CFG = {
    connected:  { dot: "bg-emerald-400",     text: "text-emerald-400",    border: "border-emerald-500/30",  bg: "bg-emerald-500/8",   label: "MongoDB connected" },
    connecting: { dot: "bg-amber-400 animate-pulse-dot", text: "text-amber-400", border: "border-amber-500/30", bg: "bg-amber-500/8", label: "Connecting…" },
    error:      { dot: "bg-red-400",          text: "text-red-400",        border: "border-red-500/30",      bg: "bg-red-500/8",       label: "DB disconnected" },
  }[dbStatus] || {};

  if (!user) {
    return <AuthPage />;
  }
  return (
    <div className="min-h-screen w-full bg-white" >

      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none z-0"
        style={{ background: "radial-gradient(ellipse 55% 45% at 20% 15%, rgba(108,95,245,0.07) 0%, transparent 55%), radial-gradient(ellipse 45% 35% at 80% 85%, rgba(240,185,58,0.04) 0%, transparent 55%)" }} />

      {/* Grid overlay */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.025]"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }} />

      <div className="relative z-10 ">

       <Navbar 
        setUserMenuOpen={setUserMenuOpen}
        DB_CFG={DB_CFG}
        user={user}
        userMenuOpen={userMenuOpen}
        
       />

        {/* ── Tabs ── */}
        <div className="flex gap-1 p-1 rounded-2xl mb-7 w-fit "
         >
          {[
            { id: "spin",      label: "🎡  Spin"       },
            { id: "analytics", label: "📊  Analytics"  },
          ].map(t => (
            <button key={t.id}
              onClick={() => { setTab(t.id); if (t.id === "analytics") setAnalyticsKey(k => k + 1); }}
              className="px-6 py-2 rounded-xl text-sm font-bold   transition-all duration-200 text-gray-400"
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Spin Tab ── */}
        {tab === "spin" && (
          <div className="animate-fade-up grid gap-7" style={{ gridTemplateColumns: "1fr 340px" }}>

            {/* Wheel column */}
            <div className="flex flex-col items-center gap-6">

              {/* Wheel wrapper */}
              <div className="relative" style={{ width: 400, height: 400 }}>
                {/* Pointer */}
                <div className="absolute left-1/2 -translate-x-1/2 z-1"
                  style={{
                    top: -14, width: 0, height: 0,
                    borderLeft: "13px solid transparent",
                    borderRight: "13px solid transparent",
                    borderTop: "26px solid #f0b93a",
                    filter: "drop-shadow(0 0 10px rgba(240,185,58,0.6))",
                  }} />

                {/* Decorative ring */}
                <div className="absolute inset-0 rounded-full pointer-events-none"
                  style={{
                    background: "transparent",
                    boxShadow: spinning
                      ? "0 0 0 2px rgba(108,95,245,0.25), 0 0 60px rgba(108,95,245,0.2)"
                      : "0 0 0 1px rgba(255,255,255,0.06)",
                    transition: "box-shadow 0.5s",
                  }} />

                <Wheel options={options} spinning={spinning} highlightIndex={hlIdx} rotation={rotation} />
              </div>

              {/* Spin button */}
              <button onClick={spin} disabled={spinning || options.length < 2}
                className={`px-16 py-4 rounded-full text-base font-black tracking-widest text-white transition-all duration-200 uppercase
                  disabled:opacity-40 disabled:cursor-not-allowed
                  ${!spinning && options.length >= 2 ? "hover:scale-105" : ""}
                  ${spinning ? "animate-pulse-glow" : ""}`}
                style={{
                  background: "linear-gradient(135deg, #6c5ff5, #a89bff)",
                  boxShadow: "0 0 32px rgba(108,95,245,0.4)",
                  fontFamily: "var(--font-display)",
                  letterSpacing: "0.15em",
                }}>
                {spinning ? "SPINNING…" : "SPIN"}
              </button>

              {/* Winner banner */}
              {winner && !spinning && (
                <div className="animate-bounce-in text-center px-10 py-5 rounded-2xl"
                  style={{
                    background: "linear-gradient(135deg, rgba(108,95,245,0.15), rgba(240,185,58,0.08))",
                    border: "1px solid rgba(108,95,245,0.4)",
                    boxShadow: "0 0 40px rgba(108,95,245,0.15)",
                  }}>
                  <p className="text-xs font-semibold uppercase tracking-widest mb-2 text-gray-600" >
                    The wheel chose
                  </p>
                  <p className="text-3xl font-black" style={{ color: winner.color }}>
                    {winner.name}
                  </p>
                  <p className="text-xs mt-2" style={{ color: "rgba(238,238,245,0.3)", fontFamily: "var(--font-mono)" }}>
                    saved to MongoDB ✓
                  </p>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="flex flex-col gap-4">

              {/* Add option */}
              <SideCard title="Add Option">
                <form onSubmit={handleAdd} className="flex gap-2">
                  <input ref={inputRef} value={newOption} onChange={e => setNewOption(e.target.value)}
                    placeholder="Pizza, Gym, Movie…"
                    className="flex-1 rounded-xl px-4 py-2.5 text-gray-400 border text-sm outline-none transition-all duration-200"
                    onFocus={e => e.target.style.borderColor = "var(--color-indigo)"}
                    onBlur={e => e.target.style.borderColor = "var(--color-border2)"} />
                  <button type="submit"
                    className="w-10 h-10 rounded-xl text-gray-400 border text-xl font-bold flex items-center justify-center transition-all duration-150 hover:scale-105 shrink-0"
                   >
                    +
                  </button>
                </form>
              </SideCard>

              {/* Options list */}
              <SideCard title="Wheel Options" badge={options.length}>
                <div className="flex flex-col gap-1.5 max-h-52 overflow-y-auto pr-1">
                  {loadingOpts ? (
                    <p className="text-sm text-center py-4" style={{ color: "rgba(238,238,245,0.3)" }}>Loading…</p>
                  ) : !options.length ? (
                    <p className="text-sm text-center py-4" style={{ color: "rgba(238,238,245,0.3)" }}>Add options to begin</p>
                  ) : options.map((o) => (
                    <div key={o._id}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl group transition-colors"
                      style={{ background: "var(--color-surface3)", border: "1px solid var(--color-border)" }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = "var(--color-border2)"}
                      onMouseLeave={e => e.currentTarget.style.borderColor = "var(--color-border)"}>
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: o.color }} />
                      <span className="flex-1 text-sm font-semibold truncate">{o.name}</span>
                      <button onClick={() => handleDelete(o._id)}
                        className="text-base leading-none opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ color: "rgba(238,238,245,0.4)", background: "none", border: "none", cursor: "pointer" }}>
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </SideCard>

              {/* History */}
              <SideCard title="Recent Decisions">
                <div className="flex flex-col max-h-52 overflow-y-auto divide-y" style={{ borderColor: "var(--color-border)" }}>
                  {!history.length ? (
                    <p className="text-sm text-center py-4" style={{ color: "rgba(238,238,245,0.3)" }}>No spins yet</p>
                  ) : history.map(h => (
                    <div key={h._id} className="flex items-center gap-2.5 py-2.5">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: h.color }} />
                      <span className="flex-1 text-sm font-semibold" style={{ color: h.color }}>{h.choice}</span>
                      <span className="text-xs shrink-0" style={{ color: "rgba(238,238,245,0.35)", fontFamily: "var(--font-mono)" }}>
                        {relTime(h.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              </SideCard>

            </div>
          </div>
        )}

        {/* ── Analytics Tab ── */}
        {tab === "analytics" && (
          <Analytics key={analyticsKey} refreshKey={analyticsKey} />
        )}
      </div>

      {/* Click outside to close user menu */}
      {userMenuOpen && (
        <div className="fixed inset-0 z-1" onClick={() => setUserMenuOpen(false)} />
      )}
    </div>
  );
}



