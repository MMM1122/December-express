"use client";
import { useEffect, useRef } from "react";
import { art } from "@/lib/art";
import { rand } from "@/lib/random";
import { useJourney } from "@/store/journey";
/** Weather. Three depths of flake with a slow shared breeze; sleeps when nobody is looking. */
export function Snow({ amount = 1, wind = 0.3, className = "", color = "240,234,218", near = true }: { amount?: number; wind?: number; className?: string; color?: string; near?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), calm = useJourney((s) => s.calm), live = useRef({ amount, wind });
  useEffect(() => { live.current = { amount, wind }; }, [amount, wind]);
  useEffect(() => {
    const c = ref.current!, x = c.getContext("2d")!, r = rand(7);
    let w = 0, h = 0, raf = 0, prev = 0;
    const size = () => { const d = Math.min(1.5, devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); };
    size();
    const ro = new ResizeObserver(size); ro.observe(c);
    const flakes = Array.from({ length: 260 }, (_, i) => { const z = near && i % 26 === 0 ? 2.6 : 0.35 + Math.pow(r(), 2) * 1.05; return { x: r(), y: r(), z, p: r() * 6.3, s: r.range(0.6, 1.4) }; });
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000 || 0.016); prev = now;
      if (!document.hidden && w > 0) {
        x.clearRect(0, 0, w, h);
        const t = now / 1000, k = Math.min(1.25, Math.max(0.6, w / 1500)), n = Math.min(flakes.length, Math.round(120 * live.current.amount * k)), gust = live.current.wind * (1 + 0.6 * Math.sin(t * 0.23));
        for (let i = 0; i < n; i++) {
          const f = flakes[i];
          if (!calm) { f.y += dt * (0.022 + 0.05 * f.z); f.x += dt * (gust * 0.03 * f.z + Math.sin(t * f.s + f.p) * 0.007); }
          if (f.y > 1.04) { f.y = -0.04; f.x = r(); } if (f.x > 1.04) f.x -= 1.08; if (f.x < -0.04) f.x += 1.08;
          x.fillStyle = `rgba(${color},${f.z > 2 ? 0.3 : 0.4 + 0.4 * Math.min(1, f.z)})`;
          x.beginPath(); x.arc(f.x * w, f.y * h, f.z * 1.9 * k, 0, 6.3); x.fill();
        }
      }
      if (!calm) raf = requestAnimationFrame(draw);
    };
    draw(performance.now());
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [calm, color, near]);
  return <canvas ref={ref} className={`sky ${className}`} aria-hidden />;
}
/** Painted steam, one puff after another */
export function Steam({ x, y, n = 6, t = 4.2, dx = -70, dy = -190, s = 1, o = 0.8 }: { x: number; y: number; n?: number; t?: number; dx?: number; dy?: number; s?: number; o?: number }) {
  return <>{Array.from({ length: n }, (_, i) => (
    <div key={i} className="drift" style={{ position: "absolute", left: x, top: y, "--dx": `${dx + (i % 3) * 14}px`, "--dy": `${dy - (i % 2) * 24}px`, "--o": o, opacity: 0, animation: `smoke ${t}s ${(-i * t) / n}s linear infinite`, width: 0, height: 0 } as React.CSSProperties}>
      <Puff i={i} s={s} />
    </div>
  ))}</>;
}
function Puff({ i, s }: { i: number; s: number }) {
  const a = art(`puff-${(i % 3) + 1}`);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={a.src} alt="" className="art" style={{ width: 160 * s, height: 160 * s, left: -80 * s, top: -80 * s }} />;
}
