"use client";
import { useEffect, useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { Board, Chooser } from "@/components/controls/Board";
import { Dial } from "@/components/controls/Dial";
import { BASES, GlobeArt, HOURS, HOUSES, LANDS } from "@/components/illustrations/GlobeArt";
import { Art, Bench, Layer, Stage } from "@/components/theatre/Stage";
import { award } from "@/lib/award";
import { takePng } from "@/lib/exporting";
import { rand } from "@/lib/random";
import { say } from "@/lib/say";
import { type Globe, passenger, useJourney } from "@/store/journey";

export function Globes() {
  const { globe, set, seed, name } = useJourney(), [g, setG] = useState<Globe>(() => globe ?? { land: seed % 4, building: (seed >> 2) % 5, snow: 0.5, time: (seed >> 4) % 4, base: (seed >> 6) % 4 });
  const [shakes, setShakes] = useState(0), [busy, setBusy] = useState(false), still = useRef<SVGSVGElement>(null), held = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null), box = useRef<HTMLButtonElement>(null), storm = useRef({ vx: 0, vy: 0, burst: 0 }), moved = useRef(0);
  const put = (p: Partial<Globe>) => setG((v) => { const n = { ...v, ...p }; set({ globe: n }); return n; });
  const turn = (key: "land" | "building" | "time" | "base", len: number) => (by: number) => put({ [key]: (g[key] + by + len) % len });
  const shake = (power = 1) => { storm.current.burst = Math.min(1.6, storm.current.burst + power); engine.fx("shake", { v: 0.55 }); engine.fx("sparkle", { v: 0.18, delay: 0.1 }); award("globes"); };
  useEffect(() => () => { engine.tempo = 1; engine.dynamics = 1; }, []);
  const down = (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); held.current = { x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY }; moved.current = 0; };
  const move = (e: React.PointerEvent) => { const h = held.current; if (!h) return; const dx = e.clientX - h.x, dy = e.clientY - h.y; storm.current.vx -= dx * 0.0022; storm.current.vy -= dy * 0.0022; const m = Math.hypot(dx, dy); moved.current += m; if (m > 22 && Math.random() < 0.3) shake(0.35); h.x = e.clientX; h.y = e.clientY; if (box.current) box.current.style.transform = `translate(${Math.max(-70, Math.min(70, h.x - h.ox))}px,${Math.max(-40, Math.min(30, h.y - h.oy))}px) rotate(${Math.max(-9, Math.min(9, (h.x - h.ox) * 0.08))}deg)`; };
  const up = () => { held.current = null; if (box.current) box.current.style.transform = ""; };
  const save = async () => { if (!still.current) return; setBusy(true); try { await takePng(still.current, "december-express-snow-globe"); say("Wrapped in tissue and handed over. Try not to shake the file."); } catch { say("The parcel paper has jammed. Please try once more."); } setBusy(false); };
  return (
    <>
      <Stage pan={false} backdrop="#7d93a0"><Layer depth={7}><Art name="globes-room" eager /><i style={{ position: "absolute", left: 420, top: 60, width: 760, height: 760, background: "radial-gradient(circle,rgba(255,236,190,.35),transparent 62%)" }} /></Layer></Stage>
      <Bench land={[1500, 860]} port={[760, 1420]}>{(p) => { const s = p ? 1.12 : 1.16, x = p ? 380 - 260 * s : 690 - 260 * s, y = p ? 40 : 34; return <>
        <button ref={box} data-hold className="bauble" aria-label="Shake the snow globe" style={{ left: x, top: y, width: 520 * s, height: 660 * s, transition: "transform .5s cubic-bezier(.2,1.8,.4,1)", borderRadius: 40, filter: "none" }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={() => { if (moved.current < 8) { setShakes((n) => n + 1); shake(1); } }}>
          <div key={shakes} style={{ position: "absolute", inset: 0, animation: shakes ? "jolt .5s both" : undefined }}><GlobeArt g={g} name={name ? passenger(name) : undefined} style={{ width: "100%", height: "100%", display: "block" }} /><Flurry g={g} storm={storm} style={{ position: "absolute", left: 44 * s, top: 34 * s, width: 432 * s, height: 432 * s, borderRadius: "50%" }} /></div>
        </button>
        <div style={{ position: "absolute", left: p ? 20 : 1086, top: p ? 836 : 116, width: p ? 720 : 390, height: p ? 470 : 660 }}>
          <Board w={p ? 720 : 390} h={p ? 470 : 660} />
          <div style={{ position: "absolute", left: 30, top: 30, display: "grid", gridTemplateColumns: p ? "1fr 1fr" : "1fr", gap: p ? "14px 0" : 8, width: p ? 660 : 330 }}>
            <Chooser label="Landscape" value={LANDS[g.land]} onTurn={turn("land", 4)} /><Chooser label="Building" value={HOUSES[g.building]} onTurn={turn("building", 5)} /><Chooser label="Hour" value={HOURS[g.time]} onTurn={turn("time", 4)} /><Chooser label="Stand" value={BASES[g.base]} onTurn={turn("base", 4)} />
          </div>
          <Dial x={p ? 130 : 108} y={p ? 268 : 430} size={92} value={g.snow} min={0} max={1} step={0.1} label="Snow" text={["a rumour", "a flurry", "proper", "ridiculous"][Math.min(3, Math.floor(g.snow * 3.99))]} onChange={(v) => put({ snow: v })} />
          <div style={{ position: "absolute", left: p ? 270 : 200, top: p ? 220 : 380, width: p ? 420 : 166, display: "grid", gap: 14 }}><button className="key red" style={{ fontSize: 25 }} onClick={() => { setShakes((n) => n + 1); shake(1.2); }}>Shake it</button><button className="key" style={{ fontSize: 21, padding: ".5em .3em" }} disabled={busy} onClick={save}>{busy ? "Wrapping" : "Take it home"}</button></div>
          <p className="printed" style={{ position: "absolute", left: 26, right: 26, bottom: 22, fontSize: p ? 26 : 22, color: "#d4a66a" }}>Take hold of the glass and give it some weather.</p>
        </div>
      </>; }}</Bench>
      <div style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }} aria-hidden><GlobeArt ref={still} g={g} still name={name ? passenger(name) : undefined} /></div>
    </>
  );
}
/** Snow that remembers which way the glass was moved, then thinks better of it and settles. */
function Flurry({ g, storm, style }: { g: Globe; storm: React.RefObject<{ vx: number; vy: number; burst: number }>; style: React.CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null), snow = useRef(g.snow), calm = useJourney((s) => s.calm);
  useEffect(() => { snow.current = g.snow; }, [g.snow]);
  useEffect(() => {
    const c = ref.current!, x = c.getContext("2d")!, r = rand(5), S = 620; c.width = c.height = S;
    const f = Array.from({ length: 420 }, () => { const a = r() * 6.283, q = Math.sqrt(r()) * 0.95; return { x: Math.cos(a) * q, y: Math.sin(a) * q, vx: 0, vy: 0, z: r.range(0.5, 1.5), p: r() * 6.3, floor: r.range(0.6, 0.86) }; });
    let raf = 0, prev = performance.now(), energy = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - prev) / 1000), t = now / 1000, st = storm.current; prev = now;
      if (st.burst > 0.01) { for (const k of f) { const a = r() * 6.283, b = st.burst * r.range(0.3, 1.5) * (calm ? 0.4 : 1); k.vx += Math.cos(a) * b; k.vy += Math.sin(a) * b - st.burst * 0.8; } energy = Math.min(1, energy + st.burst * 0.7); st.burst = 0; }
      energy = Math.min(1, energy + Math.hypot(st.vx, st.vy) * 0.25); energy *= Math.exp(-dt * 0.28);
      engine.tempo = 1 + energy * 0.22; engine.dynamics = 1 + energy * 0.28;
      if (!document.hidden) {
        x.clearRect(0, 0, S, S); const n = Math.round(60 + snow.current * 360), half = S / 2;
        for (let i = 0; i < n; i++) {
          const k = f[i]; k.vx += st.vx * k.z; k.vy += st.vy * k.z;
          const swirl = energy * 1.5; k.vx += (-k.y * swirl + Math.sin(t * 1.3 + k.p) * 0.12) * dt; k.vy += (k.x * swirl * 0.5 + 0.16 * k.z) * dt; const drag = Math.exp(-dt * 1.7); k.vx *= drag; k.vy *= drag;
          k.x += k.vx * dt; k.y += k.vy * dt; const q = Math.hypot(k.x, k.y); if (q > 0.97) { k.x *= 0.97 / q; k.y *= 0.97 / q; k.vx *= 0.5; k.vy *= 0.5; }
          if (k.y > k.floor && energy < 0.1) { k.y = k.floor; k.vx = k.vy = 0; if (r() < 0.0011 && !calm) { k.y = -Math.sqrt(1 - k.x * k.x) * 0.9; } }
          x.fillStyle = `rgba(251,247,234,${0.55 + 0.4 * Math.min(1, k.z)})`; x.beginPath(); x.arc(half + k.x * half, half + k.y * half, k.z * 3.1, 0, 6.3); x.fill();
        }
        st.vx *= 0.7; st.vy *= 0.7;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [storm, calm]);
  return <canvas ref={ref} style={style} aria-hidden />;
}
