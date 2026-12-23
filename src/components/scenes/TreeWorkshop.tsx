"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { TREE_MODES, treeSong } from "@/audio/treeSong";
import { Dial } from "@/components/controls/Dial";
import { Ornament, ORNAMENTS } from "@/components/illustrations/Ornament";
import { LIGHTS, reach, TreeDressing } from "@/components/illustrations/TreeDressing";
import { star4 } from "@/components/railway/Emblem";
import { Snow } from "@/components/theatre/Snow";
import { Art, Bench, Layer, Stage } from "@/components/theatre/Stage";
import { award } from "@/lib/award";
import { say } from "@/lib/say";
import { type Ornament as Hung, useJourney } from "@/store/journey";

const PERCH: [number, number][] = [[-20, -520], [34, -470], [-50, -420], [58, -390], [4, -370], [-78, -320], [84, -300], [-24, -270], [40, -230], [-112, -220], [120, -196], [-60, -170], [8, -160], [84, -130], [-140, -120], [150, -96], [-90, -80], [-20, -76], [56, -66]];
const inside = (x: number, y: number) => y > -640 && y < -14 && Math.abs(x) < reach(y) + 26;
interface Drag { kind: number; id: number | null; x: number; y: number; r: number; moved: boolean; sx: number; sy: number }

export function TreeWorkshop() {
  const tree = useJourney((s) => s.tree), set = useJourney((s) => s.set), calm = useJourney((s) => s.calm);
  const [drag, setDrag] = useState<Drag | null>(null), [playing, setPlaying] = useState(false), [lamp, setLamp] = useState<{ x: number; y: number } | null>(null), [ringing, setRinging] = useState<Record<number, number>>({}), [party, setParty] = useState(0);
  const origin = useRef<HTMLDivElement>(null), dragRef = useRef<Drag | null>(null), stopSong = useRef<(() => void) | null>(null), run = useRef(0);
  const put = useCallback((p: Partial<typeof tree>) => set({ tree: { ...useJourney.getState().tree, ...p } }), [set]);
  const local = (e: { clientX: number; clientY: number }) => { const b = origin.current!.getBoundingClientRect(), s = b.width / 100; return { x: (e.clientX - b.left) / s, y: (e.clientY - b.top) / s }; };
  const chime = (o: { kind: number; y: number }) => engine.pluck(o.kind === 2 ? "glock" : "celesta", treeSong([{ id: 0, x: 0, ...o }], tree.mode).notes.find((n) => n.l === "tree")!.m, 0.45, 1.2);
  const hang = (kind: number, x: number, y: number, r = 0) => { const list = useJourney.getState().tree.ornaments; if (list.length >= 40) { say("The branches have asked, politely, for a rest."); return; } const o = { id: Math.max(0, ...list.map((v) => v.id)) + 1, kind, x: Math.round(x), y: Math.round(y), r }; put({ ornaments: [...list, o] }); chime(o); };

  // ---- dragging, from the rack or from a branch ----
  const lift = (e: React.PointerEvent, kind: number, o?: Hung) => {
    if (e.button) return; e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId);
    const p = local(e), d: Drag = { kind, id: o?.id ?? null, x: o ? o.x : p.x, y: o ? o.y : p.y - 26, r: o?.r ?? 0, moved: false, sx: p.x, sy: p.y }; dragRef.current = d;
  };
  const move = (e: React.PointerEvent) => { const d = dragRef.current; if (!d) return; const p = local(e); if (!d.moved && Math.hypot(p.x - d.sx, p.y - d.sy) < 7) return; if (!d.moved) engine.fx("click", { v: 0.25, rate: 1.5 }); d.moved = true; d.x = p.x; d.y = p.y - 26; setDrag({ ...d }); };
  const suppress = useRef(false);
  const release = () => {
    const d = dragRef.current; dragRef.current = null; setDrag(null); if (!d?.moved) return; suppress.current = true; setTimeout(() => { suppress.current = false; }, 80);
    const ok = inside(d.x, d.y + 12), list = useJourney.getState().tree.ornaments;
    if (d.id === null) { if (ok) hang(d.kind, d.x, d.y); else engine.fx("plop", { v: 0.2 }); }
    else if (ok) { put({ ornaments: list.map((o) => (o.id === d.id ? { ...o, x: Math.round(d.x), y: Math.round(d.y) } : o)) }); chime(d); }
    else { put({ ornaments: list.filter((o) => o.id !== d.id) }); engine.fx("paper", { v: 0.3 }); }
  };
  const fromRack = (kind: number) => { if (suppress.current) return; const used = useJourney.getState().tree.ornaments, free = PERCH.find(([x, y]) => !used.some((o) => Math.hypot(o.x - x, o.y - y) < 40)); if (free) hang(kind, free[0], free[1]); else say("Every good branch is taken. Try dragging it somewhere daring."); };
  const twist = (o: Hung) => { if (suppress.current) return; put({ ornaments: tree.ornaments.map((v) => (v.id === o.id ? { ...v, r: ((v.r ?? 0) + 45) % 360 } : v)) }); chime(o); };
  const keys = (e: React.KeyboardEvent, o: Hung) => {
    const m = ({ ArrowUp: [0, -12], ArrowDown: [0, 12], ArrowLeft: [-12, 0], ArrowRight: [12, 0] } as Record<string, [number, number]>)[e.key];
    if (m) { e.preventDefault(); const x = o.x + m[0], y = o.y + m[1]; if (inside(x, y + 12)) put({ ornaments: tree.ornaments.map((v) => (v.id === o.id ? { ...v, x, y } : v)) }); }
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); put({ ornaments: tree.ornaments.filter((v) => v.id !== o.id) }); }
  };

  // ---- the tree reads itself aloud ----
  const halt = useCallback(() => { run.current++; stopSong.current?.(); stopSong.current = null; setPlaying(false); setLamp(null); }, []);
  useEffect(() => () => { run.current++; stopSong.current?.(); }, []);
  const play = async (mode = tree.mode) => {
    const me = ++run.current; stopSong.current?.(); await engine.wake();
    const list = useJourney.getState().tree.ornaments; if (!list.length) { say("A bare tree can only hum. Hang something on it first."); setPlaying(false); return; }
    setPlaying(true);
    const once = async () => {
      if (run.current !== me) return;
      const now = useJourney.getState().tree.ornaments, song = treeSong(now, mode), spb = 60 / song.bpm; if (!now.length) { halt(); return; }
      stopSong.current = await engine.phrase(song, { dip: 0.0001, gain: 1.3 }); if (run.current !== me) { stopSong.current?.(); return; }
      const t0 = performance.now() + 100, rung = new Set<number>();
      const frame = () => {
        if (run.current !== me) return; const b = (performance.now() - t0) / 1000 / spb; if (b >= song.beats - 0.02) { void once(); return; }
        const band = Math.max(0, Math.min(3, Math.floor(b / song.row))), y = -600 + band * 142 + 90, k = (b - band * song.row) / song.row, w = reach(y) + 26; setLamp({ x: -w + k * 2 * w, y });
        for (const o of now) if (!rung.has(o.id) && b >= song.when[o.id]) { rung.add(o.id); setRinging((r) => ({ ...r, [o.id]: (r[o.id] ?? 0) + 1 })); }
        requestAnimationFrame(frame);
      };
      frame();
    };
    void once();
  };
  const light = () => {
    const lit = !tree.lit; put({ lit }); engine.fx("click", { v: 0.8, rate: 0.7 }); if (!lit) return;
    engine.fx("spring", { v: 0.3 }); [50, 57, 62, 66, 69, 74, 78, 81, 86, 90, 93, 98].forEach((m, i) => { engine.pluck(i < 5 ? "vibes" : "celesta", m, 0.42, 1.6, 0.25 + i * 0.17); }); [74, 78, 81, 86].forEach((m) => engine.pluck("chime", m, 0.3, 4, 2.5)); [50, 62, 69].forEach((m) => engine.pluck("strings", m, 0.32, 3.4, 2.4)); engine.fx("sparkle", { v: 0.5, delay: 2.4 });
    setTimeout(() => { setParty((n) => n + 1); award("tree"); }, 2400); say("Stand back. A little further. There.");
  };

  return (
    <>
      <Stage pan={false} backdrop="#46506a"><Layer depth={6}><Art name="square" eager /></Layer><Snow amount={0.6} wind={0.25} near={false} /></Stage>
      <Bench land={[1500, 860]} port={[760, 1420]}>{(p) => {
        const tx = p ? 380 : 740, ty = p ? 800 : 812, k = p ? 0.98 : 1.04;
        return <>
          {!p && <><Elf n={1} x={478} y={812} party={party} /><Elf n={3} x={964} y={820} party={party} flip /></>}
          <div style={{ position: "absolute", left: tx, top: ty, transform: `scale(${k})`, transformOrigin: "0 0" }}>
            <div ref={origin} style={{ position: "absolute", width: 100, height: 0 }} />
            <Art name="great-tree" eager /><TreeDressing tree={tree} bare />
            {party > 0 && !calm && <div key={party}>{Array.from({ length: 22 }, (_, i) => <svg key={i} className="confetti" viewBox="-12 -12 24 24" style={{ left: ((i * 97) % 440) - 220, top: -690 + ((i * 53) % 120), animationDelay: `${(i % 7) * 0.12}s`, "--dx": `${((i * 31) % 120) - 60}px` } as React.CSSProperties} aria-hidden><path d={star4(0, 0, 11)} fill={["#f3dfb6", "#e7c98d", "#d9786a", "#c9d8d6"][i % 4]} /></svg>)}</div>}
            {lamp && <i style={{ position: "absolute", left: lamp.x - 60, top: lamp.y - 60, width: 120, height: 120, borderRadius: "50%", background: "radial-gradient(circle,rgba(255,244,205,.95) 0 7px,rgba(255,226,150,.55) 12px,transparent 66%)", mixBlendMode: "screen" }} />}
            {tree.ornaments.map((o) => drag?.id === o.id ? null : (
              <button key={o.id} data-hold className="bauble" aria-label={`${ORNAMENTS[o.kind]}. Press to turn it, arrow keys to move, Delete to take down`} style={{ left: o.x - 26, top: o.y - 4 }} onPointerDown={(e) => lift(e, o.kind, o)} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onClick={() => twist(o)} onKeyDown={(e) => keys(e, o)}>
                <svg viewBox="-26 -4 52 66" width="52" height="66" style={{ overflow: "visible" }} aria-hidden><g key={ringing[o.id] ?? 0} className={ringing[o.id] ? "rung" : ""}><g className="sway" style={{ "--a": `${2 + (o.id % 3)}deg`, "--t": `${3.4 + (o.id % 5) * 0.4}s`, transformOrigin: "0 0" } as React.CSSProperties}><g transform={`rotate(${o.r ?? 0} 0 ${o.r ? 28 : 0})`}><Ornament kind={o.kind} /></g></g></g></svg></button>))}
            {drag && <svg viewBox="-40 -10 80 90" style={{ position: "absolute", left: drag.x - 40, top: drag.y - 10, width: 80, height: 90, overflow: "visible", zIndex: 9, opacity: inside(drag.x, drag.y + 12) ? 1 : 0.7, filter: "drop-shadow(0 10px 8px rgba(10,12,24,.5))" }} aria-hidden><Ornament kind={drag.kind} /></svg>}
          </div>
          <Rack p={p} />
          {ORNAMENTS.map((name, i) => { const c = p ? 6 : 3, x = (p ? 70 : 76) + (i % c) * (p ? 124 : 122), y = (p ? 858 : 262) + Math.floor(i / c) * (p ? 118 : 118); return (
            <button key={name} data-hold className="bauble" aria-label={`Hang ${name.toLowerCase()}`} style={{ left: x - 34, top: y, width: 68, height: 86 }} onPointerDown={(e) => lift(e, i)} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onClick={() => fromRack(i)}><svg viewBox="-26 -4 52 66" width="68" height="86" style={{ overflow: "visible" }} aria-hidden><Ornament kind={i} /></svg></button>); })}
          <div style={{ position: "absolute", left: p ? 20 : 1080, top: p ? 1104 : 196, width: p ? 720 : 390, height: p ? 300 : 590 }}>
            <Board w={p ? 720 : 390} h={p ? 300 : 590} />
            <Dial x={p ? 90 : 104} y={p ? 86 : 96} size={86} value={tree.lights} min={0} max={3} label="Lights" text={LIGHTS[tree.lights]} onChange={(v) => put({ lights: v })} />
            <Dial x={p ? 258 : 284} y={p ? 86 : 96} size={86} value={tree.mode} min={0} max={3} label="Melody" text={TREE_MODES[tree.mode]} onChange={(v) => { put({ mode: v }); if (playing) void play(v); }} />
            <div style={{ position: "absolute", left: p ? 356 : 32, top: p ? 26 : 216, width: p ? 340 : 326, display: "flex", flexDirection: "column", gap: p ? 12 : 17 }}>
              <div style={{ display: "flex", gap: 12 }}><button className="key" style={{ flex: 1, fontSize: 21, padding: ".45em .2em" }} onClick={() => { put({ garlands: (tree.garlands + 1) % 5 }); engine.fx("ribbon", { v: 0.5 }); }}>{tree.garlands === 4 ? "Unwind" : "Add ribbon"}</button><button className="key" style={{ flex: 1, fontSize: 21, padding: ".45em .2em" }} aria-pressed={tree.star} onClick={() => { put({ star: !tree.star }); engine.fx("sparkle", { v: 0.5 }); engine.pluck("glock", 93, 0.4, 2); }}>{tree.star ? "Take star" : "Place star"}</button></div>
              <button className="key red" style={{ fontSize: p ? 25 : 28 }} aria-pressed={tree.lit} onClick={light}>{tree.lit ? "Lights out" : "Light the tree"}</button>
              <button className="key cream" style={{ fontSize: p ? 23 : 25 }} aria-pressed={playing} onClick={() => (playing ? halt() : void play())}>{playing ? "Let it rest" : "Let the tree sing"}</button>
              {tree.ornaments.length > 0 && <button className="link" style={{ fontSize: 24, color: "#e8d8b9" }} onClick={() => { put({ ornaments: [] }); halt(); engine.fx("paper"); }}>take everything down</button>}
            </div>
            {!p && <p className="printed" style={{ position: "absolute", left: 26, right: 26, bottom: 24, fontSize: 21, color: "#d4a66a" }}>Drag ornaments on to the branches. High ones sing high, low ones sing low.</p>}
          </div>
        </>;
      }}</Bench>
    </>
  );
}
const Elf = ({ n, x, y, party, flip }: { n: number; x: number; y: number; party: number; flip?: boolean }) => <div key={party} style={{ position: "absolute", left: x, top: y, animation: party ? "hop .5s 5 both" : undefined }}><Art name={`elf-${n}`} x={-26} y={-70} s={1.3} flip={flip} /></div>;
function Rack({ p }: { p: boolean }) {
  return p ? <svg viewBox="0 0 760 250" style={{ position: "absolute", left: 0, top: 846, width: 760, height: 250 }} aria-hidden><rect x="6" y="2" width="748" height="246" rx="6" fill="#4a302c" opacity=".86" />{[8, 126].map((y) => <g key={y}><rect x="10" y={y} width="740" height="11" rx="4" fill="#8a5a43" /><rect x="10" y={y} width="740" height="4" rx="2" fill="#b98062" /></g>)}</svg>
    : <svg viewBox="0 0 400 640" style={{ position: "absolute", left: 0, top: 196, width: 400, height: 640 }} aria-hidden><path d="M22 20V630M378 20V630" stroke="#5a3226" strokeWidth="17" strokeLinecap="round" /><path d="M20 20V630M376 20V630" stroke="#8a5a43" strokeWidth="8" strokeLinecap="round" /><path d="M6 630H42M358 630H396" stroke="#5a3226" strokeWidth="14" strokeLinecap="round" /><rect x="30" y="50" width="342" height="500" fill="#33211f" opacity=".5" />{[54, 172, 290, 408].map((y) => <g key={y}><rect x="14" y={y} width="374" height="13" rx="5" fill="#8a5a43" /><rect x="14" y={y} width="374" height="4" rx="2" fill="#b98062" /></g>)}<path d="M8 16Q200 -14 392 16L386 34Q200 6 14 34Z" fill="#a44843" /><path d="M8 16Q200 -14 392 16" stroke="#ddbf82" strokeWidth="3" fill="none" /></svg>;
}
function Board({ w, h }: { w: number; h: number }) {
  return <svg viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }} aria-hidden>{w < 500 && <path d={`M50 ${h - 10}V${h + 50}M${w - 50} ${h - 10}V${h + 50}`} stroke="#4a302c" strokeWidth="20" />}<rect width={w} height={h} rx="8" fill="#4a302c" /><rect x="4" y="3" width={w - 8} height={h - 10} rx="7" fill="#6a4236" />{Array.from({ length: Math.floor(h / 74) }, (_, i) => <path key={i} d={`M4 ${(i + 1) * 74}H${w - 4}`} stroke="#4a302c" strokeWidth="3" />)}<rect x="13" y="12" width={w - 26} height={h - 28} rx="4" fill="none" stroke="#c6a36c" strokeWidth="2.500" />{[[24, 24], [w - 24, 24], [24, h - 28], [w - 24, h - 28]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill="#ddbf82" />)}</svg>;
}
