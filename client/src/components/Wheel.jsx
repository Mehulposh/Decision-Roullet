import { useEffect, useRef, useCallback } from "react";

export const PALETTE = [
  "#6c5ff5","#f0b93a","#f472b6","#34d399","#fb923c",
  "#60a5fa","#a78bfa","#fbbf24","#f87171","#2dd4bf",
  "#c084fc","#4ade80","#facc15","#38bdf8","#e879f9",
];

export const getColor = (i) => PALETTE[i % PALETTE.length];

export default function Wheel({ options, spinning, highlightIndex, rotation }) {
  const canvasRef = useRef(null);

  const draw = useCallback((rot, hlIdx = -1) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2, r = W / 2 - 6;

    ctx.clearRect(0, 0, W, H);

    if (!options.length) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, "#1d1d28");
      grad.addColorStop(1, "#0f0f18");
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.07)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "rgba(238,238,245,0.25)";
      ctx.font = "600 14px Syne, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Add options below", cx, cy - 10);
      ctx.font = "400 12px Syne, sans-serif";
      ctx.fillText("to start spinning", cx, cy + 12);
      ctx.restore();
      return;
    }

    const n = options.length;
    const arc = (Math.PI * 2) / n;

    // Spinning outer glow ring
    if (spinning) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(108,95,245,0.4)";
      ctx.lineWidth = 14;
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < n; i++) {
      const sa = rot + i * arc;
      const ea = sa + arc;
      const color = PALETTE[i % PALETTE.length];
      const isHL = i === hlIdx;

      // Segment fill with subtle radial gradient
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, isHL ? r + 6 : r, sa, ea);
      ctx.closePath();
      const mid = sa + arc / 2;
      const gx1 = cx + r * 0.25 * Math.cos(mid), gy1 = cy + r * 0.25 * Math.sin(mid);
      const gx2 = cx + r * 0.95 * Math.cos(mid), gy2 = cy + r * 0.95 * Math.sin(mid);
      const seg = ctx.createLinearGradient(gx1, gy1, gx2, gy2);
      seg.addColorStop(0, color + "ff");
      seg.addColorStop(1, color + "aa");
      ctx.fillStyle = isHL ? color : seg;
      ctx.fill();
      ctx.strokeStyle = "#07070d";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Label
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(sa + arc / 2);
      const label = options[i].name.length > 14 ? options[i].name.slice(0, 13) + "…" : options[i].name;
      const fs = n > 10 ? 9 : n > 7 ? 11 : 13;
      ctx.font = `700 ${fs}px Syne, sans-serif`;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.8)";
      ctx.shadowBlur = 6;
      ctx.fillStyle = "#fff";
      ctx.fillText(label, r * 0.62, 0);
      ctx.restore();
    }

    // Hub
    ctx.beginPath();
    ctx.arc(cx, cy, 30, 0, Math.PI * 2);
    ctx.fillStyle = "#07070d";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Hub gem
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    const hub = ctx.createRadialGradient(cx - 4, cy - 4, 0, cx, cy, 13);
    hub.addColorStop(0, "#b89dff");
    hub.addColorStop(1, "#6c5ff5");
    ctx.fillStyle = hub;
    ctx.fill();
  }, [options, spinning]);

  useEffect(() => { draw(rotation, highlightIndex); }, [draw, rotation, highlightIndex]);

  return (
    <canvas ref={canvasRef} width={400} height={400}
      className="rounded-full block" />
  );
}