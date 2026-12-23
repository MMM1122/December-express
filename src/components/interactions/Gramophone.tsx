"use client";
import { useRef, useState } from "react";
import { engine } from "@/audio/engine";
import type { ScoreId } from "@/audio/scores";
import { CloseUp } from "@/components/theatre/CloseUp";
import { Art } from "@/components/theatre/Stage";
import { award } from "@/lib/award";
import { say } from "@/lib/say";
const DISCS: { id: ScoreId; name: string; kind: string; label: string }[] = [
  { id: "cocoa", name: "Chocolate & Marshmallows", kind: "Swing jazz", label: "#a44843" },
  { id: "mechanical-box", name: "The Tin Nightingale", kind: "Music box", label: "#3f647b" },
  { id: "toys", name: "The Waltz of Impossible Toys", kind: "Playful chamber", label: "#728a73" },
];
/** Wind the handle twice round and it plays. The spring does run down, but slowly, out of politeness. */
export function Gramophone({ onClose }: { onClose(): void }) {
  const [disc, setDisc] = useState(0), [angle, setAngle] = useState(0), [playing, setPlaying] = useState(false), drag = useRef<{ a: number; total: number } | null>(null), axle = useRef<HTMLDivElement>(null), click = useRef(0), moved = useRef(false);
  const at = useRef(0), live = useRef({ disc: 0, playing: false });
  const turn = (da: number) => {
    const n = (at.current += da), k = Math.floor(n / 32); setAngle(n);
    if (k !== click.current) { click.current = k; engine.fx("ratchet", { v: 0.5, rate: 0.85 + Math.min(1, Math.abs(n) / 700) * 0.5 }); }
    if (Math.abs(n) >= 700 && !live.current.playing) { live.current.playing = true; setPlaying(true); engine.fx("crackle", { v: 0.4 }); engine.play(DISCS[live.current.disc].id, { when: "now" }); award("gramophone"); }
  };
  const auto = () => { if (moved.current) { moved.current = false; return; } let k = 0; const id = setInterval(() => { turn(18); if (++k >= 20) clearInterval(id); }, 22); };
  const angleAt = (e: React.PointerEvent) => { const b = axle.current!.getBoundingClientRect(); return (Math.atan2(e.clientY - b.top, e.clientX - b.left) * 180) / Math.PI; };
  const choose = (i: number) => { setDisc(i); live.current.disc = i; engine.fx("paper", { v: 0.35 }); if (playing) { engine.fx("crackle", { v: 0.4 }); engine.play(DISCS[i].id, { when: "now" }); } else say("Now the handle. Twice round, with conviction."); };
  return (
    <CloseUp label="The gramophone" onClose={onClose} land={[1360, 800]} port={[760, 1240]}>{(p) => {
      const gx = p ? 60 : 70, gy = p ? 40 : 40, k = p ? 1.25 : 1.36;
      return <>
        <div style={{ position: "absolute", left: gx, top: gy, transform: `scale(${k})`, transformOrigin: "0 0" }}>
          {playing && <div className="horn-notes">{[0, 1, 2, 3].map((i) => <svg key={i} viewBox="0 0 40 40" style={{ animationDelay: `${i * 0.9}s`, left: 190 + (i % 2) * 40 } as React.CSSProperties} aria-hidden><path d={i % 2 ? "M14 30V8L30 5V26M14 14L30 11" : "M18 30V6Q30 8 28 18"} fill="none" stroke="#f3dfb6" strokeWidth="3" strokeLinecap="round" /><ellipse cx="11" cy="30" rx="6" ry="4.500" fill="#f3dfb6" transform="rotate(-18 11 30)" />{i % 2 > 0 && <ellipse cx="26" cy="27" rx="6" ry="4.500" fill="#f3dfb6" transform="rotate(-18 26 27)" />}</svg>)}</div>}
          <div className={playing ? "sway" : ""} style={{ "--a": "0.35deg", "--t": "1.2s" } as React.CSSProperties}><Art name="gramophone" /></div>
          <div style={{ position: "absolute", left: 200, top: 378, width: 0, height: 0, transform: `scale(1,.22)` }}>
            <div className={playing ? "spin" : ""} style={{ "--t": "1.8s", position: "absolute", left: 0, top: 0 } as React.CSSProperties}><Art name="record" x={-130} y={-130} /><i style={{ position: "absolute", left: -42, top: -42, width: 84, height: 84, borderRadius: "50%", background: DISCS[disc].label, mixBlendMode: "color" }} /></div>
          </div>
          <div ref={axle} style={{ position: "absolute", left: 402, top: 452, width: 0, height: 0 }}>
            <button data-hold className="hot hot-hint" aria-label="Turn the handle" style={{ left: -95, top: -95, width: 190, height: 190, borderRadius: "50%", touchAction: "none", cursor: "grab" }} onClick={auto}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { a: angleAt(e), total: 0 }; moved.current = false; }}
              onPointerMove={(e) => { const d = drag.current; if (!d) return; const a = angleAt(e); let da = a - d.a; if (da > 180) da -= 360; if (da < -180) da += 360; d.a = a; d.total += Math.abs(da); if (d.total > 14) moved.current = true; if (moved.current) turn(da); }}
              onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
              <div style={{ position: "absolute", left: 95, top: 95, transform: `rotate(${angle}deg)` }}><Art name="crank" /></div>
              {!playing && angle === 0 && <svg viewBox="-60 -60 120 120" style={{ position: "absolute", inset: 5, animation: "twinkle 2s infinite" }} aria-hidden><path d="M-40 -28A49 49 0 0 1 40 -28" fill="none" stroke="#f3dfb6" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" /><path d="M44 -38L42 -24L29 -29Z" fill="#f3dfb6" /></svg>}
            </button>
          </div>
        </div>
        <div style={{ position: "absolute", left: p ? 40 : 800, top: p ? 800 : 130, width: p ? 680 : 520 }}>
          <p className="printed" style={{ fontSize: 32, textAlign: "left" }}>{playing ? "Now turning:" : "Choose a record, then turn the handle."}</p>
          {DISCS.map((d, i) => (
            <button key={d.id} onClick={() => choose(i)} aria-pressed={disc === i} className="sleeve" style={{ borderColor: disc === i ? "#ddbf82" : "transparent" }}>
              <svg viewBox="0 0 90 90" width="86" height="86" aria-hidden><circle cx="45" cy="45" r="43" fill="#16141d" /><g fill="none" stroke="#3a3644" strokeWidth="1.500"><circle cx="45" cy="45" r="36" /><circle cx="45" cy="45" r="30" /><circle cx="45" cy="45" r="24" /></g><circle cx="45" cy="45" r="16" fill={d.label} /><circle cx="45" cy="45" r="3" fill="#16141d" /></svg>
              <span><b className="display" style={{ fontSize: 33, lineHeight: 1, display: "block", color: "#f3e3c2" }}>{d.name}</b><i style={{ fontSize: 25, color: "#d4a66a" }}>{d.kind}</i></span>
            </button>))}
        </div>
      </>;
    }}</CloseUp>
  );
}
