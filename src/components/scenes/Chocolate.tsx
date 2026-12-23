"use client";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { Steam } from "@/components/theatre/Snow";
import { Art, Bench, Hot, Layer, Stage, usePortrait } from "@/components/theatre/Stage";
import { useTravel } from "@/components/theatre/travel";
import { art } from "@/lib/art";
import { award } from "@/lib/award";
import { type Cup, EMPTY_CUP, nameDrink } from "@/lib/drinks";
import { rand } from "@/lib/random";
import { say } from "@/lib/say";
import { useJourney } from "@/store/journey";

type Tool = "pot" | "milk" | "cinnamon" | "cream" | "spoon";
interface ToolSpec { art: string; label: string; w: number; h: number; tip: [number, number]; over: [number, number]; r: number; secs: number }
/** `tip` is the end that does the work; it travels to `over`, measured from the middle of the rim. */
const TOOLS: Record<Tool, ToolSpec> = {
  pot: { art: "choc-pot", label: "Pour the chocolate", w: 244, h: 240, tip: [6, 36], over: [26, -86], r: -34, secs: 2.5 },
  milk: { art: "choc-milk", label: "Add milk", w: 172, h: 204, tip: [16, 30], over: [22, -84], r: -48, secs: 2.2 },
  cinnamon: { art: "choc-cinnamon", label: "Shake on some cinnamon", w: 100, h: 172, tip: [50, 6], over: [-12, -112], r: 156, secs: 1.8 },
  cream: { art: "choc-cream", label: "Pipe whipped cream", w: 120, h: 186, tip: [58, 186], over: [0, -34], r: 6, secs: 1.8 },
  spoon: { art: "choc-spoon", label: "Stir", w: 46, h: 250, tip: [21, 246], over: [0, 190], r: 10, secs: 2.6 },
};
const lerp = (a: string, b: string, t: number) => "#" + [1, 3, 5].map((i) => { const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16); return Math.round(x + (y - x) * t).toString(16).padStart(2, "0"); }).join("");
const drops = rand(24);
const DUST = Array.from({ length: 70 }, () => [drops.range(-1, 1), drops.range(-1, 1), drops.range(1, 2.6)]);

export function Chocolate() {
  const [cup, setCup] = useState<Cup>(EMPTY_CUP), [mixed, setMixed] = useState(0), [act, setAct] = useState<{ t: Tool; k: number } | null>(null), [card, setCard] = useState<ReturnType<typeof nameDrink> | null>(null), [flying, setFlying] = useState(0), busy = useRef(false), portrait = usePortrait(), travel = useTravel();
  const level = Math.min(1, cup.choc * 0.34 + cup.milk * 0.15 + (cup.marsh ? 0.03 : 0));
  const use = (t: Tool) => {
    if (busy.current || card) return;
    if (t !== "spoon" && t !== "cinnamon" && t !== "cream" && level > 0.94) { say("The glass is full. It has asked for a moment."); return; }
    if (t === "cream" && cup.cream >= 3) { say("Any higher and it will need planning permission."); return; }
    if (t === "cream" && level < 0.2) { say("Something underneath it first, perhaps."); return; }
    if (t === "spoon" && level < 0.1) { say("Stirring nothing is an advanced technique. Pour something first."); return; }
    busy.current = true; setAct((a) => ({ t, k: (a?.k ?? 0) + 1 }));
    const secs = TOOLS[t].secs;
    if (t === "pot") { engine.fx("pour", { v: 0.7, delay: 0.5 }); }
    if (t === "milk") { engine.fx("pour", { v: 0.5, rate: 1.3, delay: 0.45 }); }
    if (t === "cinnamon") { for (let i = 0; i < 4; i++) engine.fx("sprinkle", { v: 0.45, delay: 0.5 + i * 0.2 }); }
    if (t === "cream") { engine.fx("whip", { v: 0.55, delay: 0.45 }); }
    if (t === "spoon") { engine.fx("stir", { v: 0.6, delay: 0.4 }); engine.fx("stir", { v: 0.55, delay: 1.3, rate: 1.06 }); setTimeout(() => setMixed((m) => Math.min(1, m + 0.6)), 700); }
    setTimeout(() => setCup((c) => ({ ...c, [{ pot: "choc", milk: "milk", cinnamon: "cin", cream: "cream", spoon: "stir" }[t]]: c[({ pot: "choc", milk: "milk", cinnamon: "cin", cream: "cream", spoon: "stir" } as const)[t]] + 1 })), secs * 340);
    if (t === "milk") setMixed(0);
    setTimeout(() => { busy.current = false; }, secs * 1000);
  };
  const drop = () => { if (card) return; if (level < 0.1) { say("They prefer to land in something."); return; } if (cup.marsh >= 14) { say("The bowl would like to keep a few for itself."); return; } setFlying((f) => f + 1); setTimeout(() => { engine.fx("plop", { v: 0.6, rate: 0.9 + ((cup.marsh * 7) % 5) * 0.07 }); setCup((c) => ({ ...c, marsh: c.marsh + 1 })); }, 460); };
  const serve = () => { const d = nameDrink(cup); setCard(d); engine.fx("stationbell", { v: 0.4 }); engine.fx("paper", { v: 0.4, delay: 0.2 }); useJourney.getState().set({ drink: d.name }); award("chocolate"); };
  const again = () => { setCup(EMPTY_CUP); setMixed(0); setCard(null); engine.fx("paper"); };

  return (
    <>
      <Stage pan={false} backdrop="#7a4636"><Layer depth={8}><Art name="choc-room" eager /><i className="flicker" style={{ position: "absolute", left: 420, top: 60, width: 760, height: 640, background: "radial-gradient(ellipse at 50% 10%,rgba(255,226,160,.4),transparent 65%)" }} /></Layer></Stage>
      <Bench land={[1500, 860]} port={[760, 1420]}>{(p) => {
        const gx = p ? 380 : 742, base = p ? 640 : 692, rim = base - 272;
        const at: Record<Tool | "marsh", [number, number]> = p ? { pot: [60, 930], milk: [320, 930], spoon: [620, 930], marsh: [50, 1210], cinnamon: [310, 1210], cream: [500, 1210] } : { cream: [92, 690], cinnamon: [238, 690], marsh: [364, 690], pot: [936, 692], milk: [1190, 692], spoon: [1396, 692] };
        return <>
          {p && <Tiers />}
          {(Object.keys(TOOLS) as Tool[]).map((t) => { const s = TOOLS[t], [x, y] = at[t], dx = gx + s.over[0] - (x + s.tip[0]), dy = rim + s.over[1] - (y - s.h + s.tip[1]), on = act?.t === t; return (
            <motion.div key={t} animate={on ? { x: [0, dx, dx, 0], y: [0, dy, dy, 0], rotate: [0, s.r, s.r, 0] } : { x: 0, y: 0, rotate: 0 }} transition={{ duration: on ? s.secs : 0.2, times: [0, 0.24, 0.78, 1], ease: "easeInOut" }} style={{ position: "absolute", left: x, top: y - s.h, width: s.w, height: s.h, transformOrigin: `${s.tip[0]}px ${s.tip[1]}px`, zIndex: on ? (t === "spoon" ? 1 : 4) : 3 }}>
              <div key={on ? act.k : 0} className={on ? (t === "spoon" ? "stirring" : t === "cinnamon" ? "shaking" : "") : ""}><Hot x={0} y={0} w={s.w} h={s.h} label={s.label} onClick={() => use(t)}><Art name={s.art} /></Hot></div>
            </motion.div>); })}
          <div style={{ position: "absolute", left: at.marsh[0], top: at.marsh[1] - 146, zIndex: 3 }}><Hot x={0} y={0} w={200} h={146} label="Drop in a marshmallow" onClick={drop}><Art name="choc-marsh" /></Hot></div>
          {flying > 0 && <motion.div key={`f${flying}`} initial={{ x: at.marsh[0] + 100, y: at.marsh[1] - 150, rotate: 0, opacity: 1 }} animate={{ x: gx + ((flying * 37) % 90) - 45, y: [at.marsh[1] - 150, rim - 150, rim + 40], rotate: 300, opacity: [1, 1, 0] }} transition={{ duration: 0.48, times: [0, 0.5, 1] }} style={{ position: "absolute", zIndex: 4, left: 0, top: 0 }}><Art name="marshmallow" s={1.5} /></motion.div>}
          {act && (act.t === "pot" || act.t === "milk" || act.t === "cinnamon") && <Stream key={`s${act.k}`} t={act.t} x={gx + TOOLS[act.t].over[0]} y={rim + TOOLS[act.t].over[1]} h={-TOOLS[act.t].over[1] + 245 - level * 190} />}
          <div style={{ position: "absolute", left: gx, top: rim, zIndex: 2 }}><Glass cup={cup} level={level} mixed={mixed} stirring={act?.t === "spoon" ? act.k : 0} />{cup.choc > 0 && <Steam x={0} y={20} n={5} t={3.8} dx={10} dy={-190} s={0.7} o={0.55} />}</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: p ? 1270 : 752, textAlign: "center", zIndex: 5 }}>
            {!card ? <button className="key red" style={{ fontSize: 26 }} onClick={serve}>Serve it to the passenger</button> : <button className="key" style={{ fontSize: 26 }} onClick={again}>Wash up and begin another</button>}
          </div>
          <AnimatePresence>{card && (
            <motion.div initial={{ rotate: -14, y: -60, opacity: 0 }} animate={{ rotate: -3, y: 0, opacity: 1 }} exit={{ opacity: 0, y: -40 }} transition={{ type: "spring", stiffness: 90, damping: 12 }} className="sheet" style={{ position: "absolute", zIndex: 6, left: p ? 110 : 880, top: p ? 90 : 90, width: 540, padding: "34px 36px 38px", textAlign: "center", backgroundImage: `url(${art("parchment").src})`, outline: "2px solid #a44843", outlineOffset: -14 }} aria-live="polite">
              <p className="signage" style={{ fontSize: 20, color: "#3b5149" }}>The steward presents</p><p className="display" style={{ fontSize: 50, lineHeight: 1.02, margin: "12px 0", color: "#8d3a36", fontWeight: 700 }}>{card.name}</p><p style={{ fontStyle: "italic", fontSize: 28, lineHeight: 1.15 }}>{card.note}</p>
            </motion.div>)}</AnimatePresence>
        </>;
      }}</Bench>
      {card && !portrait && <button className="key cream onward" onClick={() => travel("carriage")}>Carry it back to your seat →</button>}
    </>
  );
}
/** A railway tea glass in its brass holder, cut so one can watch the chocolate think. */
function Glass({ cup, level, mixed, stirring }: { cup: Cup; level: number; mixed: number; stirring: number }) {
  const dark = "#40231c", base = cup.choc ? lerp(dark, "#c29a78", mixed * Math.min(0.85, cup.milk * 0.5)) : "#efe4cf", y = 250 - level * 196, has = level > 0.02, half = (yy: number) => 112 - (yy / 250) * 20, w = half(y);
  const marsh = Array.from({ length: cup.marsh }, (_, i) => { const a = i * 2.4, row = i < 6 ? 0 : i < 11 ? 1 : 2, r = row === 0 ? 0.62 : row === 1 ? 0.45 : 0.16; return { x: Math.cos(a) * w * r, y: y + Math.sin(a) * 13 * r - row * 24 - 4 - cup.cream * 6, big: cup.marsh === 1 && i === 0, r: (i * 47) % 40 - 20 }; }).sort((a, b) => a.y - b.y);
  return (
    <svg viewBox="-240 -160 480 460" style={{ position: "absolute", left: -240, top: -160, width: 480, height: 460, overflow: "visible" }} aria-label={`A glass, ${has ? `${Math.round(level * 100)} percent full` : "empty"}`} role="img">
      <defs><clipPath id="cg-in"><path d="M-112 0L-92 250Q0 266 92 250L112 0Z" /></clipPath><linearGradient id="cg-l" x1="0" x2="1"><stop offset="0" stopColor="#1a1018" stopOpacity=".5" /><stop offset=".3" stopColor="#fff" stopOpacity=".1" /><stop offset="1" stopColor="#1a1018" stopOpacity=".42" /></linearGradient><linearGradient id="cg-b" x1="0" x2="1"><stop offset="0" stopColor="#8a6a3c" /><stop offset=".28" stopColor="#f0d79c" /><stop offset=".6" stopColor="#c6a36c" /><stop offset="1" stopColor="#7d5c34" /></linearGradient></defs>
      <ellipse cx="0" cy="268" rx="150" ry="14" fill="#2a1a1c" opacity=".4" />
      <path d="M-112 0L-92 250Q0 266 92 250L112 0Z" fill="#cfdcd8" opacity=".22" /><ellipse cx="0" cy="0" rx="112" ry="22" fill="#dfe7e2" opacity=".18" stroke="#f0e4ce" strokeWidth="2.500" />
      <g clipPath="url(#cg-in)">
        <g style={{ transform: `translateY(${y}px)`, transition: "transform 1.1s cubic-bezier(.3,.6,.4,1)", opacity: has ? 1 : 0 }}>
          <path d="M-120 0H120V300H-120Z" fill={base} style={{ transition: "fill 1.6s" }} />
          {cup.milk > 0 && cup.choc > 0 && <g style={{ opacity: 1 - mixed, transition: "opacity 1.4s" }}><path d="M-120 0H120V34Q92 66 60 40Q30 20 6 58Q-24 98 -52 48Q-80 22 -120 52Z" fill="#e8d3b4" opacity=".85" /><path d="M-20 60Q10 110 -14 150Q-40 110 -20 60ZM60 44Q80 90 62 122Q48 84 60 44Z" fill="#e8d3b4" opacity=".5" /></g>}
        </g>
      </g>
      {has && <g className={stirring ? "swirl" : ""} key={stirring} style={{ transformOrigin: `0px ${y}px` }}>
        <ellipse cx="0" cy={y} rx={w} ry="20" fill={lerp(base, "#fff3d8", 0.12)} style={{ transition: "all 1.1s" }} />
        <path d={`M${-w * 0.6} ${y}Q0 ${y - 16} ${w * 0.55} ${y + 2}M${-w * 0.3} ${y + 8}Q10 ${y - 2} ${w * 0.4} ${y + 9}`} fill="none" stroke="#fff3d8" strokeWidth="2" opacity=".35" strokeLinecap="round" />
        {cup.cream > 0 && <g>{Array.from({ length: cup.cream * 2 + 1 }, (_, i) => { const n = cup.cream * 2 + 1, k = 1 - i / (n + 0.6); return <g key={i} className="rise"><ellipse cx={Math.sin(i * 2) * 4} cy={y - 8 - i * 17} rx={w * 0.84 * k + 9} ry={17 * (0.6 + k * 0.4)} fill={i % 2 ? "#efe2c8" : "#fbf2de"} /><path d={`M${-(w * 0.7 * k)} ${y - 5 - i * 17}Q0 ${y + 12 - i * 17} ${w * 0.72 * k} ${y - 7 - i * 17}`} stroke="#d9c3a0" strokeWidth="2.500" fill="none" opacity=".7" /></g>; })}</g>}
        {marsh.map((m, i) => <image key={i} href={art("marshmallow").src} x={-20} y={-17} width="40" height="34" transform={`translate(${m.x} ${m.y}) rotate(${m.r}) scale(${m.big ? 3 : 1.35})`} className="bob" style={{ "--b": "-2px", "--t": `${2 + (i % 3) * 0.6}s` } as React.CSSProperties} />)}
        {cup.cin > 0 && DUST.slice(0, Math.min(70, cup.cin * 24)).map(([a, b, r], i) => { const lift = cup.cream ? 8 + cup.cream * 2 * 17 * (1 - Math.abs(a)) : 0; return <circle key={i} cx={a * w * (cup.cream ? 0.62 : 0.8)} cy={y + b * 11 - lift} r={r} fill={i % 3 ? "#8d4a2c" : "#b0673c"} />; })}
      </g>}
      <path d="M-112 0L-92 250Q0 266 92 250L112 0Z" fill="url(#cg-l)" opacity=".7" /><path d="M-86 20L-74 226" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".28" /><path d="M-112 0A112 22 0 0 0 112 0" fill="none" stroke="#f7efdd" strokeWidth="3.500" opacity=".85" />
      <path d="M101 130L92 250Q0 268 -92 250L-101 130Q0 150 101 130Z" fill="url(#cg-b)" /><path d="M104 118Q0 142 -104 118L-102 134Q0 156 102 134Z" fill="#e7c98d" stroke="#7d5c34" strokeWidth="1.500" />
      <path d="M100 142Q190 128 178 192Q168 240 95 226" fill="none" stroke="#7d5c34" strokeWidth="19" strokeLinecap="round" /><path d="M100 142Q190 128 178 192Q168 240 95 226" fill="none" stroke="#dcb66f" strokeWidth="12" strokeLinecap="round" />
      <g fill="#5a3226" opacity=".85">{[-66, -33, 0, 33, 66].map((x, i) => <path key={i} d={`M${x} ${176 + 6 - Math.abs(x) * 0.09}l5 14l14 5l-14 5l-5 14l-5 -14l-14 -5l14 -5Z`} />)}</g><path d="M-94 240Q0 258 94 240" stroke="#7d5c34" strokeWidth="3" fill="none" />
    </svg>
  );
}
function Stream({ t, x, y, h }: { t: Tool; x: number; y: number; h: number }) {
  if (t === "cinnamon") return <svg style={{ position: "absolute", left: x - 60, top: y, width: 120, height: h, zIndex: 3, overflow: "visible" }} viewBox={`-60 0 120 ${h}`} aria-hidden>{DUST.slice(0, 34).map(([a, , r], i) => <circle key={i} cx={a * 34} cy={0} r={r + 0.5} fill="#a9623a" className="falling" style={{ animationDelay: `${0.42 + (i % 12) * 0.07}s`, "--fall": `${h * 0.8}px` } as React.CSSProperties} />)}</svg>;
  const c = t === "pot" ? "#4a2a20" : "#f6ecd8";
  return <svg className="stream" style={{ position: "absolute", left: x - 40, top: y, width: 80, height: h, zIndex: 1, overflow: "visible" }} viewBox={`-40 0 80 ${h}`} aria-hidden><path d={`M8 -6Q-14 6 -16 ${h * 0.3}T-14 ${h}H-6Q-6 ${h * 0.5} 0 ${h * 0.25}Q4 8 16 4Z`} fill={c} /></svg>;
}
function Tiers() {
  return <svg viewBox="0 0 760 1420" style={{ position: "absolute", inset: 0 }} aria-hidden><path d="M26 560V1330M734 560V1330" stroke="#7d5c34" strokeWidth="14" strokeLinecap="round" /><path d="M24 560V1330M732 560V1330" stroke="#dcb66f" strokeWidth="6" strokeLinecap="round" />{[640, 930, 1210].map((y) => <g key={y}><rect x="4" y={y - 12} width="752" height="34" rx="5" fill="#7b4d3b" /><rect x="4" y={y - 12} width="752" height="9" rx="4" fill="#a4705a" /><rect x="4" y={y + 22} width="752" height="26" fill="#2a1a1c" opacity=".25" /></g>)}</svg>;
}
