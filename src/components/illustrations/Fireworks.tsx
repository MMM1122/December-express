"use client";
import { useEffect, useRef } from "react";
import { engine } from "@/audio/engine";
import { type Bloom, BLOOMS, bloom } from "@/lib/geometry/fireworks";
import { rand } from "@/lib/random";
const INKS = ["#f3dfb6", "#e7b45e", "#d98a83", "#9cc3cb", "#f0ece0", "#c96a5e", "#b9a0c9"];
interface Shell { at: number; x: number; y: number; r: number; c: string; c2: string; pts: [number, number][]; core: [number, number][]; turn: number; popped: boolean }
/** Draws in world units (1600 x 640). `beat()` gives the position in the music, counted from the top of the piece, or null before it begins. */
export function Fireworks({ beat, seed, calm, focus = 800, spread = 620 }: { beat(): number | null; seed: number; calm: boolean; focus?: number; spread?: number }) {
  const ref = useRef<HTMLCanvasElement>(null), clock = useRef(beat);
  useEffect(() => { clock.current = beat; }, [beat]);
  useEffect(() => {
    const el = ref.current!, x = el.getContext("2d")!, r = rand(seed), shells: Shell[] = [];
    const b = el.getBoundingClientRect(), k = Math.min(1.6, Math.max(0.7, (b.width / 1600) * Math.min(1.5, devicePixelRatio || 1))); el.width = 1600 * k; el.height = 640 * k;
    const lite = (navigator.hardwareConcurrency || 4) <= 4 || b.width < 1000;
    let raf = 0, asked = 15, side = 1;
    const send = (at: number, big: boolean, n = 0) => {
      side = -side; const kind: Bloom = r.pick(BLOOMS), v = r.int(0, 5), count = lite ? 84 : 120;
      shells.push({ at, x: focus + side * r.range(0.16, 1) * spread + n, y: r.range(big ? 190 : 130, big ? 250 : 330), r: big ? r.range(165, 205) : r.range(84, 130), c: r.pick(INKS), c2: r.pick(INKS), pts: bloom(kind, v, count), core: bloom(r.pick(BLOOMS), v + 1, Math.round(count * 0.45)), turn: r() * 6.28, popped: false });
    };
    // one for every downbeat, three to a phrase, and no restraint at all in the last chorus
    const plan = (n: number) => { const bar = n / 4, last = bar % 28 >= 20; if (calm) { if (n % 8 === 0) send(n, n % 16 === 0); return; } if (n % 16 === 0) { send(n, true); send(n + 0.5, false); send(n + 1, false); } else if (n % 4 === 0) { send(n, n % 8 === 0); send(n + 2, false); } else if (last && n % 2 === 0) send(n, false); };
    // the curve itself, then a bead on every point with a short tail pointing home
    const trace = (pts: [number, number][], s: Shell, R0: number, R1: number, fall: number, part: "curve" | 0 | 1) => {
      const cs = Math.cos(s.turn), sn = Math.sin(s.turn), at = (i: number, R: number) => [s.x + (pts[i][0] * cs - pts[i][1] * sn) * R, s.y + (pts[i][0] * sn + pts[i][1] * cs) * R + fall] as const; x.beginPath();
      if (part === "curve") { pts.forEach((_, i) => { const [a, b] = at(i, R1); if (i) x.lineTo(a, b); else x.moveTo(a, b); }); x.closePath(); x.stroke(); return; }
      for (let i = part; i < pts.length; i += 2) { const [a, b] = at(i, R1), [c, d] = at(i, R0); x.moveTo(c, d - fall * 0.08); x.lineTo(a, b); } x.stroke();
    };
    const loop = () => {
      raf = requestAnimationFrame(loop); if (document.hidden) return;
      x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, 1600, 640);
      const now = clock.current(); if (now === null) return;
      while (asked < now + 3) plan(++asked);
      x.globalCompositeOperation = "lighter"; x.lineCap = "round";
      for (let i = shells.length - 1; i >= 0; i--) {
        const s = shells[i], t = (now - s.at) * 0.435; // in seconds
        if (t > 3) { shells.splice(i, 1); continue; } if (t < -0.95) continue;
        if (t < 0) { if (calm) continue; const u = 1 + t / 0.95, e = 1 - (1 - u) ** 2, y = 640 + (s.y - 640) * e, sway = Math.sin(u * 9) * 5; x.strokeStyle = s.c; x.lineWidth = 3; x.globalAlpha = 0.75; x.beginPath(); x.moveTo(s.x + sway, y + 34 * (1.2 - u)); x.lineTo(s.x + sway, y); x.stroke(); continue; }
        if (!s.popped) { s.popped = true; const pan = Math.max(-0.8, Math.min(0.8, (s.x - 800) / 800)); engine.fx("bloom", { v: s.r > 160 ? 0.4 : 0.22, rate: s.r > 160 ? 0.85 : 1.15, pan }); if (s.r > 190) engine.fx("crackle", { v: 0.16, delay: 0.5, pan }); }
        const grow = (q: number) => (calm ? 1 : 1 - Math.pow(1 - Math.min(1, Math.max(0, q) / 1.25), 3)), a = (calm ? Math.min(1, t * 2) : 1) * (t < 1.3 ? 1 : Math.max(0, 1 - (t - 1.3) / 1.7)), R = s.r * grow(t), R0 = s.r * grow(t - 0.05) * 0.965, fall = calm ? 0 : 16 * t * t;
        if (t < 0.5) { const g = x.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 1.3); g.addColorStop(0, s.c); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.globalAlpha = 0.34 * (1 - t / 0.5); x.fillRect(s.x - s.r * 1.3, s.y - s.r * 1.3, s.r * 2.6, s.r * 2.6); }
        const veil = a * Math.max(0, 1 - t / 2.5);
        x.lineJoin = "round"; x.strokeStyle = s.c; x.globalAlpha = veil * 0.2; x.lineWidth = 13; trace(s.pts, s, 0, R, fall, "curve"); x.globalAlpha = veil * 0.85; x.lineWidth = 2; trace(s.pts, s, 0, R, fall, "curve"); x.strokeStyle = s.c2; x.globalAlpha = veil * 0.7; trace(s.core, s, 0, R * 0.5, fall, "curve");
        for (const odd of [0, 1]) {
          const tw = t > 1 && !calm ? 0.55 + 0.45 * Math.sin(t * 17 + odd * 3) : 1;
          x.strokeStyle = s.c; x.globalAlpha = a * tw; x.lineWidth = 5; trace(s.pts, s, R0, R, fall, odd as 0 | 1);
          x.strokeStyle = s.c2; x.lineWidth = 3.4; trace(s.core, s, R0 * 0.5, R * 0.5, fall, odd as 0 | 1);
        }
      }
      x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    };
    loop(); return () => cancelAnimationFrame(raf);
  }, [seed, calm, focus, spread]);
  return <canvas ref={ref} aria-hidden style={{ position: "absolute", left: 0, top: 0, width: 1600, height: 640 }} />;
}
