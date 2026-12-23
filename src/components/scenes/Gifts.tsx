"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { GiftArt } from "@/components/illustrations/GiftArt";
import { Parcel } from "@/components/illustrations/Parcel";
import { CloseUp } from "@/components/theatre/CloseUp";
import { Steam } from "@/components/theatre/Snow";
import { Art, Bench, Hot, Layer, Stage } from "@/components/theatre/Stage";
import { art } from "@/lib/art";
import { award, discover } from "@/lib/award";
import { giftLine, giftTitle, MATERIALS, PROPERTIES, PURPOSES, SMALL_PRINT } from "@/lib/gifts";
import { hash } from "@/lib/random";
import { say } from "@/lib/say";
import { type Gift, passenger, useJourney } from "@/store/journey";

const DRUMS = [MATERIALS, PROPERTIES, PURPOSES] as const, HEADS = ["Made of", "Unusually", "Intended for"];
type Phase = "idle" | "making" | "made" | "wrapping" | "gone";

export function Gifts() {
  const { seed, gifts, name, set } = useJourney(), [pick, setPick] = useState<[number, number, number]>([0, 0, 0]), [phase, setPhase] = useState<Phase>("idle"), [gift, setGift] = useState<Gift | null>(null), [nest, setNest] = useState(false), timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => { const list = timers.current; return () => list.forEach(clearTimeout); }, []);
  const later = (f: () => void, ms: number) => { timers.current.push(setTimeout(f, ms)); }, busy = phase === "making" || phase === "wrapping";
  const turn = (d: number, by: number) => { if (busy) return; const n = DRUMS[d].length; setPick((p) => p.map((v, i) => (i === d ? (v + by + n) % n : v)) as typeof pick); engine.fx("ratchet", { v: 0.5, rate: 0.9 + d * 0.12 }); if (phase === "gone") setPhase("idle"); };
  const pull = () => {
    if (busy) return;
    setPhase("making"); setGift(null);
    engine.fx("spring", { v: 0.5 }); engine.fx("gears", { v: 0.7, delay: 0.15 }); engine.fx("steam", { v: 0.45, delay: 0.9 }); engine.fx("gears", { v: 0.6, delay: 1.3, rate: 1.2 });
    [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => engine.pluck("musicbox", m, 0.3, 0.8, 0.5 + i * 0.24));
    later(() => { const [material, property, purpose] = pick, g: Gift = { material, property, purpose, seed: hash(`${seed}/${pick.join()}/${gifts.length}`) % 100000, name: "" }; g.name = giftTitle(g); setGift(g); setPhase("made"); engine.fx("stationbell", { v: 0.4 }); }, 2500);
  };
  const wrap = () => {
    if (phase !== "made" || !gift) return; setPhase("wrapping"); engine.fx("paper", { v: 0.6 }); engine.fx("paper", { v: 0.6, delay: 0.45, rate: 1.2 }); engine.fx("ribbon", { v: 0.6, delay: 0.95 });
    later(() => { set({ gifts: [...useJourney.getState().gifts, gift].slice(-24) }); award("gifts"); engine.fx("click", { v: 0.5 }); }, 1900);
    later(() => { setPhase("gone"); say("Wrapped, stamped and on its way to your suitcase."); }, 3100);
  };
  return (
    <>
      <Stage pan={false} backdrop="#6a3f34"><Layer depth={8}><Art name="gifts-room" eager />{[[425, 60], [1180, 60]].map(([x, y]) => <i key={x} className="flicker" style={{ position: "absolute", left: x - 230, top: y, width: 460, height: 560, background: "radial-gradient(ellipse at 50% 6%,rgba(255,226,160,.4),transparent 62%)" }} />)}</Layer></Stage>
      <Bench land={[1500, 860]} port={[760, 1420]}>{(p) => {
        const k = p ? 0.88 : 1, mx = p ? 10 : 330, my = p ? 40 : 76, belt = p ? 880 : 636, gx = p ? 380 : 1352;
        return <>
          <div style={{ position: "absolute", left: p ? -480 : -100, top: belt - 12 }}><Art name="conveyor" />{busy && <div className="beltshine" aria-hidden />}</div>
          <AnimatePresence>{gift && phase !== "gone" && (
            <motion.div key={gift.seed} initial={p ? { y: -300, opacity: 0, scale: 0.6 } : { x: -560, opacity: 1 }} animate={phase === "wrapping" ? { x: [0, 0, 900], opacity: 1 } : { x: 0, y: 0, opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={phase === "wrapping" ? { duration: 3, times: [0, 0.68, 1], ease: "easeIn" } : { duration: 1.3, ease: [0.3, 0, 0.2, 1] }} style={{ position: "absolute", left: gx - 145, top: belt - 274, width: 290, height: 290, zIndex: 1 }}>
              <div className={phase === "made" ? "bob" : ""} style={{ "--b": "-5px" } as React.CSSProperties}><GiftArt {...gift} size={290} style={{ transition: "opacity .3s .7s", opacity: phase === "wrapping" ? 0 : 1 }} /></div>
              {phase === "wrapping" && <Parcel seed={gift.seed} size={286} name={passenger(name)} wrapping style={{ position: "absolute", left: 2, top: -8 }} />}
            </motion.div>)}</AnimatePresence>
          <div style={{ position: "absolute", left: mx, top: my, transform: `scale(${k})`, transformOrigin: "0 0", zIndex: 2 }}>
            <div className={phase === "making" ? "rattle" : ""} style={{ animationDuration: ".16s" }}>
              <Art name="gift-machine" x={-30} y={56} />
              {phase === "making" && <><Steam x={110} y={50} n={5} t={1.7} dx={-60} dy={-170} s={0.7} /><Steam x={720} y={50} n={5} t={1.9} dx={60} dy={-160} s={0.7} /></>}
              {([0, 1, 2] as const).map((d) => { const x = 80 + d * 235, item = DRUMS[d][pick[d]]; return (
                <div key={d}>
                  <div className="drum" style={{ position: "absolute", left: x, top: 246, width: 210, height: 100 }} aria-live="polite">
                    {phase === "making" ? <div className="drumroll" aria-hidden>{[...DRUMS[d], ...DRUMS[d]].map((t, i) => <p key={i}>{t[0]}</p>)}</div> : <motion.p key={pick[d]} initial={{ y: -46, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 17 }}>{item[0]}</motion.p>}
                  </div>
                  <button className="hot hot-hint" aria-label={`Previous: ${HEADS[d].toLowerCase()}`} onClick={() => turn(d, -1)} style={{ left: x - 6, top: 352, width: 60, height: 50 }}><Tri left /></button>
                  <button className="hot hot-hint" aria-label={`Next: ${HEADS[d].toLowerCase()}`} onClick={() => turn(d, 1)} style={{ left: x + 156, top: 352, width: 60, height: 50 }}><Tri /></button>
                  <p className="signage" style={{ position: "absolute", left: x + 45, width: 120, top: 367, textAlign: "center", fontSize: 17, letterSpacing: "0.08em", lineHeight: 1.1, color: "#ddbf82" }}>{HEADS[d]}</p>
                </div>); })}
            </div>
          </div>
          <Lever x={p ? 640 : 1158} y={p ? 640 : 380} on={phase === "making"} onClick={pull} />
          <div style={{ position: "absolute", left: p ? 20 : 300, width: p ? 720 : 900, top: p ? 990 : 706, textAlign: "center", zIndex: 3 }}>
            <AnimatePresence mode="wait">
              {gift && (phase === "made" || phase === "wrapping") ? (
                <motion.div key="m" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="sheet" style={{ backgroundImage: `url(${art("parchment").src})`, padding: p ? "26px 30px" : "18px 34px 22px", display: "inline-block", minWidth: p ? 640 : 760 }}>
                  <p className="display" aria-live="polite" style={{ fontSize: p ? 40 : 36, fontWeight: 700, lineHeight: 1.05, color: "#8d3a36" }}>{gift.name}</p>
                  <p style={{ fontSize: p ? 27 : 23, lineHeight: 1.2, margin: "6px 0 12px" }}>{giftLine(gift)} <i>{SMALL_PRINT[gift.seed % SMALL_PRINT.length]}</i></p>
                  <button className="key red" style={{ fontSize: 22 }} disabled={phase === "wrapping"} onClick={wrap}>{phase === "wrapping" ? "Wrapping" : "Wrap it for me"}</button>
                </motion.div>
              ) : <motion.p key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="printed" style={{ fontSize: p ? 34 : 31, textShadow: "0 2px 8px #2a1a1c" }}>{phase === "making" ? "Please stand clear of the implausibility." : phase === "gone" ? "Another? The machine is only getting started." : "Set the three drums, then pull the lever."}</motion.p>}
            </AnimatePresence>
          </div>
          <Hot x={p ? 40 : 372} y={p ? 1240 : 30} w={p ? 150 : 100} h={p ? 150 : 100} label="A parcel nobody has opened" onClick={() => { setNest(true); engine.fx("paper"); }} style={{ zIndex: 1 }}><Parcel seed={3} size={p ? 150 : 100} style={{ position: "absolute" }} /></Hot>
        </>;
      }}</Bench>
      {nest && <Nest onClose={() => setNest(false)} />}
    </>
  );
}
const Tri = ({ left }: { left?: boolean }) => <svg viewBox="0 0 66 50" style={{ position: "absolute", inset: 0 }} aria-hidden><path d={left ? "M46 8L16 25L46 42Z" : "M20 8L50 25L20 42Z"} fill="#ddbf82" stroke="#5a3226" strokeWidth="3" strokeLinejoin="round" /></svg>;
function Lever({ x, y, on, onClick }: { x: number; y: number; on: boolean; onClick(): void }) {
  return (
    <Hot x={x} y={y - 170} w={110} h={260} label="Pull the lever" onClick={onClick} style={{ zIndex: 3 }}>
      <svg viewBox="0 0 110 260" style={{ position: "absolute", inset: 0, overflow: "visible" }} aria-hidden>
        <rect x="8" y="160" width="80" height="92" rx="8" fill="#7d5c34" /><rect x="12" y="162" width="72" height="84" rx="6" fill="#c6a36c" /><path d="M48 172V236" stroke="#4a302c" strokeWidth="12" strokeLinecap="round" />
        <g style={{ transform: `rotate(${on ? 128 : 12}deg)`, transformOrigin: "48px 204px", transition: "transform .35s cubic-bezier(.4,0,.3,1.4)" }}><path d="M48 204V70" stroke="#5f6a70" strokeWidth="15" strokeLinecap="round" /><path d="M45 200V74" stroke="#c9d0cc" strokeWidth="4" strokeLinecap="round" /><circle cx="48" cy="52" r="29" fill="#8d3a36" /><circle cx="48" cy="52" r="25" fill="#b4544c" /><path d="M34 44q6 -12 18 -12" stroke="#f0c9b0" strokeWidth="5" fill="none" strokeLinecap="round" /></g>
        <circle cx="48" cy="204" r="13" fill="#e7c98d" stroke="#7d5c34" strokeWidth="3" />
      </svg>
    </Hot>
  );
}
const INSIDE = ["A gift box. Inside it, a gift box.", "And inside that one, naturally, a gift box.", "It is smaller. It seems pleased with itself.", "There is a faint sound of something giggling in cardboard.", "The very last box holds a card. It says: “Wasn't that lovely, though?”"];
function Nest({ onClose }: { onClose(): void }) {
  const [n, setN] = useState(0), done = n >= INSIDE.length, s = 470 * Math.pow(0.68, n);
  const open = () => { if (done) return; engine.fx("paper", { v: 0.5, rate: 1 + n * 0.16 }); engine.pluck("glock", 76 + n * 3, 0.3, 1, 0.1); setN(n + 1); if (n + 1 === INSIDE.length) { discover("boxes"); engine.fx("sparkle", { v: 0.5, delay: 0.3 }); } };
  return (
    <CloseUp label="A parcel nobody has opened" onClose={onClose} land={[1000, 800]} port={[760, 1100]}>{(p) => {
      const cx = p ? 380 : 500, base = p ? 760 : 600;
      return <>
        <AnimatePresence>{!done && <motion.div key={n} initial={{ scale: 0.6, opacity: 0, y: 0 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ y: -420, rotate: 24, opacity: 0 }} transition={{ duration: 0.55 }} style={{ position: "absolute", left: cx - s / 2, top: base - s, transformOrigin: "50% 100%" }}><Hot x={0} y={0} w={s} h={s} label="Open it" onClick={open}><Parcel seed={3 + n * 5} size={s} style={{ position: "absolute" }} /></Hot></motion.div>}</AnimatePresence>
        {done && <motion.div initial={{ scale: 0.1, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="sheet" style={{ position: "absolute", left: cx - 210, top: base - 330, width: 420, padding: 40, textAlign: "center", backgroundImage: `url(${art("parchment").src})`, rotate: "-3deg" }}><p className="display" style={{ fontSize: 46, lineHeight: 1.1, color: "#8d3a36" }}>Wasn&apos;t that lovely, though?</p></motion.div>}
        <p className="printed" aria-live="polite" style={{ position: "absolute", left: 0, right: 0, top: base + 50, fontSize: 32, padding: "0 40px" }}>{n === 0 ? "The label says: To Whoever Gets Here First." : INSIDE[n - 1]}</p>
      </>;
    }}</CloseUp>
  );
}
