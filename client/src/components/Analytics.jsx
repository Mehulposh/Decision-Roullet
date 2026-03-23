import { useState, useEffect, useCallback } from "react";
import { getAnalytics, clearSpins } from "../api/apiInstance.js";
import Card from './Card.jsx'
import Empty from "./Empty.jsx";
import relTime from "../helper/timmer.js";
import DonutChart from "./DonutChart.jsx";

export default function Analytics({ refreshKey }) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getAnalytics()); }
    catch (e) { setError(e.response?.data?.message || e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load, refreshKey]);

  const handleClear = async () => {
    if (!confirm("Delete all spin history from MongoDB?")) return;
    try { await clearSpins(); await load(); } catch (e) { alert(e.message); }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-9 h-9 rounded-full animate-spin-ring"
        style={{ border: "3px solid var(--color-border2)", borderTopColor: "var(--color-indigo)" }} />
      <p className="text-sm" style={{ color: "rgba(238,238,245,0.4)", fontFamily: "var(--font-mono)" }}>
        Running aggregation pipeline…
      </p>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <p className="text-sm text-red-400">Error: {error}</p>
      <button onClick={load} className="px-4 py-2 rounded-lg text-sm font-semibold text-white"
       >Retry</button>
    </div>
  );

  const { totalSpins = 0, uniqueChoices = 0, topChoice, topChoiceCount = 0, distribution = [], recentSpins = [] } = data || {};
  const topPct = totalSpins > 0 ? Math.round((topChoiceCount / totalSpins) * 100) : 0;

  return (
    <div className="animate-fade-up flex flex-col gap-5">

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { val: totalSpins,    label: "Total Spins",    gradient: "from-indigo-500 to-violet-500" },
          { val: uniqueChoices, label: "Unique Choices",  gradient: "from-amber-400 to-orange-500" },
          { val: topChoice ? `${topChoice.slice(0,8)}${topPct ? ` · ${topPct}%` : ""}` : "—", label: "Top Choice", gradient: "from-emerald-400 to-teal-500" },
        ].map(({ val, label, gradient }) => (
          <div key={label} className="rounded-2xl p-4 text-center">
            <div className={`text-3xl font-black bg-linear-to-br ${gradient} bg-clip-text text-transparent leading-none mb-1.5`}>
              {val ?? "—"}
            </div>
            <div className="text-xs font-semibold uppercase tracking-widest" >
              {label}
            </div>
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <Card title="Choice Distribution"
        badge={<span className="font-mono text-xs" style={{ color: "rgba(238,238,245,0.3)" }}>$group aggregation</span>}>
        {!distribution.length
          ? <Empty text="Spin the wheel to populate data" />
          : (
            <div className="flex flex-col gap-3">
              {distribution.map((d) => (
                <div key={d.choice} className="flex items-center gap-3">
                  <div className="w-28 text-sm font-semibold truncate shrink-0" title={d.choice}>{d.choice}</div>
                  <div className="flex-1 rounded-md overflow-hidden h-6" style={{ background: "var(--color-surface3)" }}>
                    <div className="h-full rounded-md flex items-center justify-end pr-2.5 text-xs font-bold text-white transition-all duration-700"
                      style={{ width: `${d.percentage}%`, minWidth: 36, background: d.color, fontFamily: "var(--font-mono)" }}>
                      {d.percentage}%
                    </div>
                  </div>
                  <div className="w-7 text-xs text-right shrink-0" style={{ color: "rgba(238,238,245,0.35)", fontFamily: "var(--font-mono)" }}>
                    {d.count}×
                  </div>
                </div>
              ))}
            </div>
          )}
      </Card>

      <div className="grid grid-cols-2 gap-4">
        {/* Recent spins */}
        <Card title="Recent Decisions">
          {!recentSpins.length
            ? <Empty text="No history yet" />
            : (
              <div className="flex flex-col divide-y" style={{ borderColor: "var(--color-border)" }}>
                {recentSpins.map((s) => (
                  <div key={s._id} className="flex items-center gap-2.5 py-2">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: s.color }} />
                    <span className="flex-1 text-sm font-semibold truncate">{s.choice}</span>
                    <span className="text-xs shrink-0" style={{ color: "rgba(238,238,245,0.35)", fontFamily: "var(--font-mono)" }}>
                      {relTime(s.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
        </Card>

        {/* Donut chart */}
        <Card title="Breakdown"
          action={totalSpins > 0 &&
            <button onClick={handleClear}
              className="text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors"
              style={{ background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.25)", color: "rgba(248,113,113,0.8)", fontFamily: "var(--font-display)" }}>
              Clear DB
            </button>
          }>
          {!distribution.length
            ? <Empty text="Spin to build breakdown" />
            : <DonutChart data={distribution} total={totalSpins} />
          }
        </Card>
      </div>
    </div>
  );
}




