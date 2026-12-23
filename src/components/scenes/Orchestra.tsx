"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { orchestraDials } from "@/audio/scores";
import { type Mood, Penguin, type Who } from "@/components/characters/Penguin";
import { Dial } from "@/components/controls/Dial";
import { Art, Bench, Hot, Layer, Stage, usePortrait } from "@/components/theatre/Stage";
import { award, discover } from "@/lib/award";
import { rand } from "@/lib/random";
import { say } from "@/lib/say";
import { useJourney } from "@/store/journey";

interface Player { who: Who; layer: string; name: string; plays: string; short: string; land: [number, number, number]; port: [number, number, number]; rest: Mood; on: Mood }
const BAND: Player[] = [
  { who: "tux", layer: "drums", name: "Captain Tux", plays: "drums", short: "Drums", land: [800, 508, 1.02], port: [735, 512, 0.74], rest: "wide", on: "calm" },
  { who: "bell", layer: "glock", name: "Little Bell", plays: "glockenspiel", short: "Bells", land: [1040, 508, 1.05], port: [925, 512, 0.82], rest: "aside", on: "calm" },
  { who: "waddles", layer: "piano", name: "Professor Waddles", plays: "piano", short: "Piano", land: [404, 604, 1.08], port: [694, 636, 0.74], rest: "cross", on: "calm" },
  { who: "flippers", layer: "bass", name: "Sir Flippers", plays: "double bass", short: "Bass", land: [1204, 634, 1.08], port: [932, 660, 0.76], rest: "asleep", on: "bliss" },
  { who: "pip", layer: "clarinet", name: "Monsieur Pip", plays: "clarinet", short: "Clarinet", land: [628, 640, 1.12], port: [812, 700, 0.82], rest: "aside", on: "calm" },
];
const HARE: Player = { who: "hare", layer: "flute", name: "The Understudy", plays: "flute", short: "Flute", land: [935, 640, 1.1], port: [870, 706, 0.8], rest: "aside", on: "glee" };
const MOODS = ["dignified", "mischief", "snowbound"] as const, MOOD_NAMES = ["Dignified", "Mischievous", "Snowbound"];

export function Orchestra() {
  const portrait = usePortrait(), secrets = useJourney((s) => s.secrets), calm = useJourney((s) => s.calm), hare = secrets.includes("understudy");
  const [on, setOn] = useState<Record<string, boolean>>({ drums: true, glock: true, piano: true, bass: true, clarinet: true, flute: false });
  const [dial, setDial] = useState({ tempo: 112, swing: 0.75, dyn: 0.8, improv: 0.35, mood: 0 }), [act, setAct] = useState<{ who: Who; mood: Mood } | null>(null), [spot, setSpot] = useState<Who | null>(null), [taps, setTaps] = useState(0);
  const nodes = useRef<Record<string, HTMLDivElement | null>>({}), hits = useRef<Record<string, { t: number; v: number; m: number; side: number }>>({}), live = useRef({ on, dial, hare }), dice = useRef(rand(1224)), tapTimes = useRef<number[]>([]);
  useEffect(() => { live.current = { on, dial, hare }; }, [on, dial, hare]);
  const silent = !Object.entries(on).some(([k, v]) => v && (k !== "flute" || hare));

  useEffect(() => {
    Object.assign(orchestraDials, { mood: "dignified", improv: 0.35 });
    engine.setPlayer("flute", false, true); engine.bpmOverride = 112; engine.dynamics = 1;
    const t = setTimeout(() => award("orchestra"), 6000), hello = setTimeout(() => { if (!useJourney.getState().stamps.includes("orchestra")) say("The orchestra is ready. They have been ready for some time, and would like that noted."); }, 1500);
    return () => { clearTimeout(t); clearTimeout(hello); engine.resetPlayers(); engine.setPlayer("flute", true, true); Object.assign(orchestraDials, { mood: "dignified", improv: 0.35 }); };
  }, []);
  useEffect(() => { if (silent) { const t = setTimeout(() => { discover("silence", "Five musicians. One conductor. No music. Somebody coughs."); }, 2600); return () => clearTimeout(t); } }, [silent]);

  // personalities: small events that happen between bars and never disturb the beat
  useEffect(() => {
    let bar = 0, next = 5, timers: ReturnType<typeof setTimeout>[] = [];
    const after = (f: () => void, bars: number) => { const b = engine.beat(); timers.push(setTimeout(f, (bars * 4 * 60000) / (b?.bpm ?? 112))); };
    const off = engine.onBar(() => {
      bar++; const { on, dial } = live.current, r = dice.current;
      if (bar < next || !Object.values(on).some(Boolean)) return;
      next = bar + r.int(5, 9);
      const options: string[] = [];
      if (on.glock) options.push("forget"); if (on.clarinet && on.piano) options.push("squeak"); if (on.clarinet && dial.improv > 0.4) options.push("solo", "solo"); if (on.drums && dial.tempo >= 134) options.push("gusto", "gusto"); if (on.bass) options.push("doze");
      switch (r.pick(options.length ? options : ["none"])) {
        case "forget": setAct({ who: "bell", mood: "aside" }); engine.setPlayer("glock", false); say("Little Bell has noticed a snowflake."); after(() => { setAct({ who: "bell", mood: "wide" }); if (live.current.on.glock) engine.setPlayer("glock", true); }, 2); after(() => setAct(null), 3); break;
        case "squeak": engine.pluck("clarinet", 85, 0.32, 0.16); engine.pluck("clarinet", 78, 0.28, 0.2, 0.17); setAct({ who: "waddles", mood: "cross" }); setSpot("pip"); say(r.pick(["Professor Waddles heard that. He is adding it to the list.", "That was not in the score, and Monsieur Pip regrets nothing."])); after(() => { setAct(null); setSpot(null); }, 2); break;
        case "solo": setSpot("pip"); setAct({ who: "pip", mood: "bliss" }); say("Monsieur Pip has closed his eyes. This is either a solo or a nap."); after(() => { setSpot(null); setAct(null); }, 4); break;
        case "gusto": setSpot("tux"); setAct({ who: "tux", mood: "glee" }); say("Captain Tux would like it known that this is his favourite tempo."); after(() => { setSpot(null); setAct(null); }, 4); break;
        case "doze": setAct({ who: "flippers", mood: "asleep" }); after(() => setAct(null), 3); break;
      }
    });
    return () => { off(); timers.forEach(clearTimeout); timers = []; };
  }, []);

  // one loop moves every joint, listening to the notes as they are actually heard
  useEffect(() => {
    const off = engine.onNote((n) => { if (!n.l || n.score !== "penguins") return; const h = hits.current[n.l]; hits.current[n.l] = { t: performance.now(), v: n.v, m: n.m, side: n.i === "ride" ? 1 : h && Math.abs(h.m - n.m) < 1 && n.l !== "drums" ? h.side : n.l === "piano" ? (n.m < 58 ? 0 : 1) : h ? 1 - h.side : 0 }; });
    let raf = 0;
    const put = (w: Who, v: Record<string, number>) => { const el = nodes.current[w]; if (el) for (const k in v) el.style.setProperty(`--${k}`, v[k].toFixed(2)); };
    const loop = () => {
      const now = performance.now(), b = engine.beat(), pos = b?.pos ?? 0, { on, dial } = live.current, still = calm ? 0.25 : 1;
      const kick = (l: string, ms = 170) => { const h = hits.current[l]; return h && on[l] ? Math.max(0, 1 - (now - h.t) / ms) * (0.6 + h.v) : 0; };
      const swing = Math.sin(pos * Math.PI), half = Math.sin((pos * Math.PI) / 2), nodOf = (l: string) => (on[l] ? (1 - Math.abs(Math.cos(pos * Math.PI))) * 4 * still : 0), breath = Math.sin(now / 900) * 0.8;
      const side = (l: string, s: number, ms?: number) => (hits.current[l]?.side === s ? kick(l, ms) : 0);
      { const l = side("piano", 0), r = side("piano", 1), u = on.piano; put("waddles", { wl: u ? 9 - l * 20 : 14, wr: u ? -9 + r * 20 : -14, head: u ? half * 4 * still : breath, nod: nodOf("piano"), body: u ? half * 1.6 * still : 0, lift: 0 }); }
      { const k = kick("bass", 240), u = on.bass; put("flippers", { wl: u ? 74 + half * 5 : 12, wr: u ? 34 - k * 13 : -10, head: u ? half * 7 * still : 9 + breath * 2, nod: u ? k * 2 : 4, body: u ? half * 3.2 * still : breath, lift: 0 }); }
      { const h = hits.current.clarinet, hi = h && on.clarinet ? Math.max(0, Math.min(1, (h.m - 62) / 24)) : 0, k = kick("clarinet", 320), u = on.clarinet; put("pip", { wl: u ? -25 - k * 5 : 10, wr: u ? 30 + k * 6 : -10, head: u ? -hi * 9 * k + half * 3 : breath, nod: u ? nodOf("clarinet") * 0.5 : 0, body: u ? (-hi * 8 * Math.min(1, k * 1.4) + swing * 2) * still : 0, lift: u ? -k * 5 * still : 0 }); }
      { const wild = Math.max(0, (dial.tempo - 118) / 42), a = side("drums", 0, 130), c = side("drums", 1, 130), u = on.drums; put("tux", { wl: u ? 46 + 40 * wild - a * (52 + 40 * wild) : 14 + Math.max(0, Math.sin(now / 160)) * 5, wr: u ? -46 - 44 * wild + c * (52 + 44 * wild) : -14, head: u ? swing * (3 + wild * 11) * still : breath, nod: nodOf("drums") * (1 + wild), body: u ? swing * (1 + wild * 4.5) * still : 0, lift: u ? -Math.max(a, c) * wild * 16 * still : 0 }); }
      { const a = side("glock", 0), c = side("glock", 1), u = on.glock; put("bell", { wl: u ? 34 - a * 40 : 8, wr: u ? -34 + c * 40 : -8, head: u ? swing * 5 * still : 11 + breath * 3, nod: nodOf("glock") * 0.8, body: u ? swing * 2.4 * still : 0, lift: u ? -Math.max(a, c) * 4 : 0 }); }
      { const k = kick("flute", 300), u = on.flute; put("hare", { wl: u ? -124 - k * 4 : 10, wr: u ? -126 + k * 5 : -10, head: u ? -9 + half * 3 : breath, nod: nodOf("flute") * 0.5, body: u ? swing * 3 * still : 0, lift: u ? -k * 5 * still : 0 }); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { off(); cancelAnimationFrame(raf); };
  }, [calm]);

  const flip = useCallback((p: Player) => { const v = !live.current.on[p.layer]; setOn((o) => ({ ...o, [p.layer]: v })); engine.setPlayer(p.layer, v); engine.fx("click", { v: 0.45 }); }, []);
  const setD = (p: Partial<typeof dial>) => {
    const d = { ...dial, ...p }; setDial(d);
    if (p.tempo !== undefined) engine.bpmOverride = d.tempo; if (p.swing !== undefined) engine.swingOverride = d.swing; if (p.dyn !== undefined) engine.dynamics = 0.35 + d.dyn * 0.8;
    if (p.improv !== undefined) orchestraDials.improv = d.improv; if (p.mood !== undefined) { orchestraDials.mood = MOODS[d.mood]; engine.recompose(); }
  };
  const tap = () => {
    engine.fx("click", { v: 0.7, rate: 0.8 }); setTaps((n) => n + 1);
    const now = performance.now(), t = tapTimes.current.filter((x) => now - x < 2400); t.push(now); tapTimes.current = t.slice(-5);
    if (t.length >= 3) { const g = (t[t.length - 1] - t[0]) / (t.length - 1); setD({ tempo: Math.round(Math.max(60, Math.min(160, 60000 / g))) }); if (!hare) { engine.fx("door", { v: 0.35, rate: 1.4, delay: 0.2 }); discover("understudy", "Three taps. A trapdoor opens, and somebody who has been waiting eleven years picks up a flute."); setOn((o) => ({ ...o, flute: true })); engine.setPlayer("flute", true); } }
  };
  const band = hare ? [...BAND, HARE] : BAND, lift = portrait ? -178 : 0;
  const mood = (p: Player): Mood => (silent ? "stare" : act?.who === p.who ? act.mood : p.who === "tux" && on.drums && dial.tempo > 138 ? "glee" : on[p.layer] ? p.on : p.rest);

  return (
    <>
      <Stage focus={portrait ? 812 : 800} pan={false} backdrop="#33151d">
        <Layer depth={5} style={{ top: lift, bottom: -lift }}><Art name="theatre-stage" eager />{spot && (() => { const p = band.find((b) => b.who === spot)!, [x, y] = portrait ? p.port : p.land; return <div className="rise" style={{ position: "absolute", left: x - 190, top: -40, width: 380, height: y + 60, background: "linear-gradient(rgba(255,236,180,.05),rgba(255,226,150,.38))", clipPath: "polygon(44% 0,56% 0,100% 100%,0 100%)" }} />; })()}</Layer>
        <Layer depth={14} style={{ top: lift, bottom: -lift }}>
          {band.map((p) => { const [x, y, s] = portrait ? p.port : p.land; return (
            <Hot key={p.who} x={x - 88 * s} y={y - 262 * s} w={176 * s} h={276 * s} label={`${p.name}, ${p.plays}${on[p.layer] ? "" : ", resting"}`} pressed={on[p.layer]} onClick={() => flip(p)} className={p.who === "hare" ? "rise" : ""}>
              <i style={{ position: "absolute", left: 10 * s, bottom: 4 * s, width: 156 * s, height: 26 * s, borderRadius: "50%", background: "radial-gradient(rgba(20,10,20,.5),transparent 68%)" }} />
              <div style={{ position: "absolute", left: 88 * s, top: 262 * s, transform: `scale(${s})`, transformOrigin: "0 0" }}><Musician p={p} mood={mood(p)} look={act && act.mood !== "bliss" && p.who !== act.who && p.who === "waddles" ? 4 : 0} set={(el) => { nodes.current[p.who] = el; }} /></div>
            </Hot>); })}
        </Layer>
        <Layer depth={44} style={{ top: lift, bottom: -lift }}><Art name="theatre-front" eager /></Layer>
      </Stage>
      <Bench land={[1560, 196]} port={[760, 560]} align="end">{(p) => <>
        <Desk w={p ? 760 : 1560} h={p ? 560 : 196} />
        <Hot x={p ? 30 : 34} y={p ? 34 : 18} w={120} h={150} label="Tap the baton to set the beat" onClick={tap}><div key={taps} style={{ position: "absolute", left: 60, top: 116, transform: "rotate(18deg)", animation: taps ? "tap .22s" : undefined }}><Art name="i-baton" /></div></Hot>
        {([["Tempo", dial.tempo, 60, 160, 2, `${dial.tempo}`, "tempo"], ["Swing", dial.swing, 0, 1, 0.05, ["straight", "leaning", "swinging", "slouching"][Math.min(3, Math.floor(dial.swing * 4))], "swing"], ["Loudness", dial.dyn, 0, 1, 0.05, ["hushed", "tender", "hearty", "alarming"][Math.min(3, Math.floor(dial.dyn * 4))], "dyn"], ["Liberties", dial.improv, 0, 1, 0.05, ["none", "a few", "several", "all of them"][Math.min(3, Math.floor(dial.improv * 4))], "improv"], ["Mood", dial.mood, 0, 2, 1, MOOD_NAMES[dial.mood], "mood"]] as const).map(([label, v, min, max, step, text, key], i) => (
          <Dial key={key} x={p ? 218 + i * 113 : 232 + i * 142} y={p ? 112 : 80} size={p ? 74 : 82} value={v} min={min} max={max} step={step} label={label} text={text} onChange={(x) => setD({ [key]: x })} />))}
        <div role="group" aria-label="Who is playing" style={{ position: "absolute", left: p ? 30 : 930, top: p ? 268 : 22, width: p ? 700 : 600, display: "flex", justifyContent: "space-around" }}>
          {["waddles", "flippers", "pip", "tux", "bell", ...(hare ? ["hare"] : [])].map((w) => { const m = band.find((b) => b.who === w)!, v = on[m.layer]; return (
            <button key={w} role="switch" aria-checked={v} aria-label={`${m.name}, ${m.plays}`} onClick={() => flip(m)} className="hot hot-hint" style={{ position: "relative", width: p ? 104 : 88, height: 152 }}>
              <svg viewBox="0 0 88 110" style={{ position: "relative", width: "100%", height: p ? 128 : 110 }} aria-hidden><rect x="16" y="4" width="56" height="102" rx="8" fill="#7d5c34" /><rect x="19" y="6" width="50" height="96" rx="6" fill="#c6a36c" /><rect x="35" y="22" width="18" height="64" rx="9" fill="#33211f" /><g style={{ transform: `translateY(${v ? 0 : 44}px)`, transition: "transform .16s" }}><path d="M44 54V32" stroke="#e8d8b9" strokeWidth="10" strokeLinecap="round" style={{ transform: v ? "none" : "translateY(-22px)" }} /><circle cx="44" cy="30" r="14" fill={v ? "#b4544c" : "#5f6a70"} /><circle cx="40" cy="26" r="4" fill="#fff6dc" opacity=".6" /></g></svg>
              <span className="signage" style={{ display: "block", fontSize: p ? 21 : 18, letterSpacing: "0.08em", color: v ? "#f3dfb6" : "#a98468" }}>{m.short}</span></button>); })}
        </div>
        {p && <p className="printed" style={{ position: "absolute", left: 40, right: 40, top: 470, fontSize: 27 }}>Touch a musician to let them rest.</p>}
      </>}</Bench>
    </>
  );
}
function Musician({ p, mood, look, set }: { p: Player; mood: Mood; look: number; set(el: HTMLDivElement | null): void }) {
  switch (p.who) {
    case "waddles": return <><Penguin ref={set} who="waddles" mood={mood} look={look} /><Art name="i-piano" y={56} s={1.02} /></>;
    case "flippers": return <Penguin ref={set} who="flippers" x={18} mood={mood} front={<div style={{ position: "absolute", left: -56, top: 12, transform: "rotate(-7deg)" }}><Art name="i-bass" s={0.84} /></div>} />;
    case "pip": return <Penguin ref={set} who="pip" mood={mood} front={<div style={{ position: "absolute", left: 2, top: -140, transform: "rotate(calc(-4deg + var(--head,0) * 1deg))" }}><Art name="i-clarinet" s={0.74} /></div>} />;
    case "tux": return <><Penguin ref={set} who="tux" y={-26} s={1.08} mood={mood} /><Art name="i-drums" y={10} s={0.86} /><Art name="i-cymbal" x={118} y={-150} s={0.8} r={-8} /></>;
    case "bell": return <><Penguin ref={set} who="bell" y={-46} s={1.12} mood={mood} /><Art name="i-glock" y={8} s={0.92} /></>;
    default: return <Penguin ref={set} who="hare" mood={mood} front={<div style={{ position: "absolute", left: -6, top: -128, transform: "rotate(-7deg)" }}><Art name="i-flute" s={0.8} /></div>} />;
  }
}
function Desk({ w, h }: { w: number; h: number }) {
  return <svg viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }} aria-hidden><defs><linearGradient id="desk" x2="0" y2="1"><stop offset="0" stopColor="#7a4a3a" /><stop offset=".1" stopColor="#5b332c" /><stop offset="1" stopColor="#3a2023" /></linearGradient></defs><path d={`M-600 12H${w + 600}V${h + 60}H-600Z`} fill="#160d14" opacity=".45" /><path d={`M-600 0Q${w / 2} -22 ${w + 600} 0V${h + 60}H-600Z`} fill="url(#desk)" /><path d={`M-600 3Q${w / 2} -19 ${w + 600} 3`} fill="none" stroke="#c6a36c" strokeWidth="5" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-600 ${26 + i * 24 + (i % 3) * 5}Q${w * 0.4} ${20 + i * 24} ${w + 600} ${28 + i * 24}`} stroke="#2a161a" strokeWidth="1.500" fill="none" opacity=".35" />)}<rect x="14" y="12" width={w - 28} height={h - 20} rx="4" fill="none" stroke="#c6a36c" strokeWidth="1.500" opacity=".55" /></svg>;
}
