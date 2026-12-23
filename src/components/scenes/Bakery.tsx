"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { Board, Chooser } from "@/components/controls/Board";
import { Biscuit, type Dough, EXTRAS, ICINGS, MOODS, SUITS } from "@/components/illustrations/Biscuit";
import { Art, Bench, Layer, Stage } from "@/components/theatre/Stage";
import { art } from "@/lib/art";
import { award, discover } from "@/lib/award";
import { rand } from "@/lib/random";
import { say } from "@/lib/say";
import { useJourney } from "@/store/journey";
const FIRST = ["Sir Crumbs", "Duchess Ginger", "Professor Snap", "Little Treacle", "Captain Clove", "Madame Nutmeg", "Bartholomew", "Old Molasses", "Inspector Crisp", "Dame Demerara"], REST = ["the Unbitten", "of the Lower Shelf", "Von Oven", "the Third", "Who Knows Things", "de la Tray", "the Slightly Singed", "Esquire", "of No Fixed Tin"];

export function Bakery() {
  const { seed, biscuits, set } = useJourney(), [d, setD] = useState<Dough>({ icing: 0, suit: 0, extra: 0, mood: 0 }), [named, setNamed] = useState<string | null>(null), [run, setRun] = useState(false), [gone, setGone] = useState(false), dice = useRef(rand(seed + biscuits.length * 911)), timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => { const t = timers.current; return () => t.forEach(clearTimeout); }, []);
  const turn = (key: keyof Dough, len: number) => (by: number) => { if (run) return; setD({ ...d, [key]: (d[key] + by + len) % len }); if (key === "icing" || key === "suit") engine.fx("whip", { v: 0.25, rate: 1.3 }); };
  const file = (name: string, escaped: boolean) => set({ biscuits: [...useJourney.getState().biscuits, { name, escaped }].slice(-12) });
  const christen = () => {
    const r = dice.current, name = `${r.pick(FIRST)} ${r.pick(REST)}`, bolts = biscuits.length === 1 || (biscuits.length > 1 && r() < 0.4) || d.mood === 1;
    setNamed(name); engine.fx("stationbell", { v: 0.4 }); [72, 76, 79, 84].forEach((m, i) => engine.pluck("glock", m, 0.3, 0.9, 0.1 + i * 0.1)); award("bakery");
    if (!bolts) { file(name, false); return; }
    timers.current.push(setTimeout(() => { setRun(true); say(`${name} has read the menu, and is leaving.`); for (let i = 0; i < 12; i++) engine.fx("step", { v: 0.4, rate: 1.7, delay: i * 0.19 }); [67, 71, 74, 79, 74, 71, 67, 74, 79, 83, 79, 86].forEach((m, i) => engine.pluck("pizz", m, 0.4, 0.2, i * 0.19)); }, 1500));
    timers.current.push(setTimeout(() => { setRun(false); setGone(true); file(name, true); discover("runner"); say("Gone. There are crumbs on the windowsill, pointing north."); engine.fx("door", { v: 0.3 }); }, 4300));
  };
  const caught = () => { if (!run) return; timers.current.forEach(clearTimeout); timers.current = []; setRun(false); engine.fx("squeak", { v: 0.5 }); file(named!, false); say(`${named} has been talked round. There was mention of a windowsill, and an evening off.`); };
  const again = () => { setNamed(null); setGone(false); setD({ icing: dice.current.int(0, 3), suit: dice.current.int(0, 3), extra: dice.current.int(0, 6), mood: dice.current.int(0, 3) }); engine.fx("thud", { v: 0.4 }); };
  return (
    <>
      <Stage pan={false} backdrop="#c9ab7c"><Layer depth={7}><Art name="bakery-room" eager /><i className="flicker" style={{ position: "absolute", left: 130, top: 340, width: 420, height: 420, background: "radial-gradient(circle,rgba(255,180,90,.45),transparent 64%)" }} /></Layer></Stage>
      <Bench land={[1500, 860]} port={[760, 1420]}>{(p) => { const s = p ? 1.42 : 1.44, x = (p ? 380 : 760) - 180 * s, y = p ? 110 : 96; return <>
        <svg viewBox="0 0 620 80" style={{ position: "absolute", left: (p ? 380 : 760) - 330, top: y + 408 * s, width: 660, height: 86 }} aria-hidden><ellipse cx="310" cy="46" rx="300" ry="30" fill="#2a1a1c" opacity=".35" /><ellipse cx="310" cy="38" rx="300" ry="28" fill="#dcd6c6" /><ellipse cx="310" cy="34" rx="270" ry="22" fill="#f3eee0" /><path d="M60 30q8 -6 14 0M540 34q8 -5 14 0M500 48q6 -5 12 0" stroke="#a9683f" strokeWidth="5" strokeLinecap="round" /></svg>
        <AnimatePresence>{!gone && <motion.button data-hold key={biscuits.length + (named ? "" : "n")} initial={named ? false : { y: -40, scale: 0.9, opacity: 0 }} animate={run ? { x: p ? [0, -220, 200, 760] : [0, -300, 260, 980], y: [0, -30, 10, -50] } : { x: 0, y: 0, scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={run ? { duration: 2.8, ease: "linear" } : { type: "spring", stiffness: 140, damping: 13 }} className="bauble" aria-label={run ? "Catch the biscuit" : named ?? "A gingerbread person, waiting"} onClick={() => (run ? caught() : engine.fx("squeak", { v: 0.25, rate: 0.8 }))} style={{ left: x, top: y, width: 360 * s, height: 460 * s, cursor: run ? "pointer" : "default" }}><Biscuit d={d} run={run} style={{ width: "100%", height: "100%" }} /></motion.button>}</AnimatePresence>
        {named && !run && <motion.div initial={{ rotate: 12, y: -40, opacity: 0 }} animate={{ rotate: -4, y: 0, opacity: 1 }} className="sheet" style={{ position: "absolute", left: p ? 170 : 330, top: p ? 20 : 300, width: p ? 420 : 300, padding: "20px 26px 26px", textAlign: "center", backgroundImage: `url(${art("parchment").src})` }}><p className="signage" style={{ fontSize: 17, color: "#3b5149" }}>{gone ? "Wanted, gently" : "Introducing"}</p><p className="display" style={{ fontSize: 36, lineHeight: 1.02, color: "#8d3a36", fontWeight: 700 }}>{named}</p></motion.div>}
        <div style={{ position: "absolute", left: p ? 20 : 1090, top: p ? 890 : 150, width: p ? 720 : 386, height: p ? 430 : 560 }}><Board w={p ? 720 : 386} h={p ? 430 : 560} />
          <div style={{ position: "absolute", left: p ? 40 : 28, top: 34, display: "grid", gridTemplateColumns: p ? "1fr 1fr" : "1fr", gap: p ? "24px 0" : 14, width: p ? 640 : 330, opacity: named ? 0.55 : 1, pointerEvents: named ? "none" : undefined }}><Chooser label="Icing" value={ICINGS[d.icing].name} width={p ? 310 : 330} onTurn={turn("icing", 4)} /><Chooser label="Dressed in" value={SUITS[d.suit]} width={p ? 310 : 330} onTurn={turn("suit", 4)} /><Chooser label="Carrying" value={EXTRAS[d.extra].replace("A very small", "A small")} width={p ? 310 : 330} onTurn={turn("extra", 7)} /><Chooser label="Outlook" value={MOODS[d.mood]} width={p ? 310 : 330} onTurn={turn("mood", 4)} /></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: p ? 270 : 420, textAlign: "center" }}>{named ? <button className="key" style={{ fontSize: 25 }} disabled={run} onClick={again}>Roll out another</button> : <button className="key red" style={{ fontSize: 27 }} onClick={christen}>Give it a name</button>}</div></div>
      </>; }}</Bench>
    </>
  );
}
