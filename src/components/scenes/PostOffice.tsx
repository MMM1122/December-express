"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { Chooser } from "@/components/controls/Board";
import { Postage, STAMP_NAMES } from "@/components/illustrations/Postage";
import { Art, Bench, Hot, Layer, Stage, usePortrait } from "@/components/theatre/Stage";
import { award, discover } from "@/lib/award";
import { PAPERS, TO } from "@/lib/post";
import { say } from "@/lib/say";
import { passenger, useJourney } from "@/store/journey";
type Phase = "write" | "fold" | "sealed" | "post" | "done";

export function PostOffice() {
  const { name, letters, set } = useJourney(), portrait = usePortrait(), [to, setTo] = useState(0), [paper, setPaper] = useState(0), [stamp, setStamp] = useState(0), [text, setText] = useState(""), [phase, setPhase] = useState<Phase>("write"), [rabbit, setRabbit] = useState(0), timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => { const t = timers.current; return () => t.forEach(clearTimeout); }, []);
  const later = (f: () => void, ms: number) => { timers.current.push(setTimeout(f, ms)); };
  const fold = () => { if (!text.trim()) { say("A blank letter is allowed, but it does make the sorters nervous. A word or two?"); return; } setPhase("fold"); engine.fx("paper", { v: 0.6 }); engine.fx("paper", { v: 0.5, delay: 0.3, rate: 1.2 }); };
  const seal = () => { if (phase !== "fold") return; engine.fx("wax", { v: 0.85 }); engine.pluck("chime", 69, 0.2, 2, 0.1); setPhase("sealed"); };
  const post = () => {
    setPhase("post"); engine.fx("swoosh", { v: 0.4 }); engine.fx("gears", { v: 0.6, delay: 1.3 }); engine.fx("gears", { v: 0.5, delay: 2.3, rate: 1.2 }); engine.fx("stationbell", { v: 0.4, delay: 3.8 });
    [67, 71, 74, 79, 83, 86].forEach((m, i) => engine.pluck("musicbox", m, 0.3, 0.7, 1.5 + i * 0.32));
    later(() => { setPhase("done"); set({ letters: [...useJourney.getState().letters, { to, text: text.trim(), paper, stamp, at: Date.now() }].slice(-12) }); award("post"); say(TO[to].reply); }, 4000);
  };
  const again = () => { setPhase("write"); setText(""); engine.fx("paper", { v: 0.5 }); };
  const away = phase === "post" || phase === "done", P = PAPERS[paper];
  return (
    <>
      <Stage focus={portrait ? (away ? 1262 : 800) : 800} pan={portrait && !away} backdrop="#6f8a70">
        <Layer depth={8}><Art name="post-room" eager />
          <Hot x={232} y={184} w={54} h={62} label={rabbit ? "A rabbit, filed under R" : "A pigeonhole with ears"} hint={rabbit > 0} onClick={() => { setRabbit(rabbit + 1); engine.fx("squeak", { v: 0.4, rate: 1.2 }); discover("rabbit", ["A rabbit. It appears to have been posted in 1987 and to have settled in.", "It declines to be forwarded.", "It has sorted itself under Q, for Quietly."][rabbit % 3]); }}><div style={{ position: "absolute", width: 54, height: 62, overflow: "hidden" }}><div style={{ position: "absolute", transition: "transform .5s cubic-bezier(.2,1.6,.4,1)", transform: rabbit ? "translateY(4px)" : "translateY(37px)" }}><Peek /></div></div></Hot>
          {[[1138, 249, 72], [1244, 295, 40], [1369, 249, 72]].map(([x, y, n], i) => <div key={i} style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}><div className={phase === "post" ? "spin" : ""} style={{ "--t": n === 72 ? "3s" : "1.7s", animationDirection: i === 1 ? "reverse" : undefined } as React.CSSProperties}><Art name={`gear-${n}`} s={n === 72 ? 0.84 : 0.9} /></div></div>)}
          {TO.map((t, i) => <div key={t.name} style={{ position: "absolute", left: 1069 + i * 80, top: 503, width: 62, height: 84, overflow: "hidden", transition: "box-shadow .4s", boxShadow: phase === "done" && i === to ? "0 0 26px 8px rgba(255,220,140,.8)" : "none", background: phase === "done" && i === to ? "radial-gradient(#ffe6a8,#c98f4c)" : undefined }}>{phase === "done" && i === to && <motion.svg initial={{ y: -90 }} animate={{ y: 18 }} transition={{ type: "spring", stiffness: 130, damping: 11 }} viewBox="0 0 330 214" width="60" aria-hidden><EnvelopeBack c={P.env} sealed /></motion.svg>}</div>)}
          {phase === "post" && <motion.div initial={{ x: 1260 - 165, y: 900, scale: 1 }} animate={{ x: 1260 - 165, y: [900, 480, 425 - 107], scale: [1, 0.86, 0.86], scaleY: [1, 1, 0.02] }} transition={{ duration: 1.5, times: [0, 0.6, 1], ease: "easeInOut" }} style={{ position: "absolute", left: 0, top: 0, width: 330, height: 214 }}><svg viewBox="0 0 330 214" width="330" height="214" aria-hidden><EnvelopeFront c={P.env} to={to} stamp={stamp} /></svg></motion.div>}
        </Layer>
      </Stage>
      {!away && <Bench land={[1500, 860]} port={[760, 1420]}>{(p) => {
        const lx = p ? 50 : 520, ly = p ? 30 : 60, lw = p ? 660 : 480, lh = p ? 760 : 590;
        return <>
          <AnimatePresence mode="wait">{phase === "write" ? (
            <motion.div key="letter" initial={{ y: 60, opacity: 0, rotate: 1 }} animate={{ y: 0, opacity: 1, rotate: -0.6 }} exit={{ scaleY: 0.3, opacity: 0, y: 120 }} transition={{ duration: 0.45 }} style={{ position: "absolute", left: lx, top: ly, width: lw, height: lh, background: `${P.bg}`, boxShadow: "0 16px 30px rgba(20,14,20,.5), inset 0 0 60px rgba(140,100,60,.22)", color: "#3a2a2b", padding: p ? "36px 44px" : "26px 34px", transition: "background .4s" }}>
              <p className="display" style={{ fontSize: p ? 44 : 35, color: "#8d3a36", lineHeight: 1.05 }}>{TO[to].salute}</p>
              <label className="sr" htmlFor="letter">Your letter</label>
              <textarea id="letter" data-hold value={text} maxLength={420} onChange={(e) => setText(e.target.value)} placeholder={TO[to].hint} spellCheck={false} style={{ display: "block", width: "100%", height: lh - (p ? 260 : 205), marginTop: 10, border: 0, outline: "none", resize: "none", fontFamily: "var(--read)", fontStyle: "italic", fontSize: p ? 34 : 26, lineHeight: `${p ? 54 : 40}px`, backgroundColor: "transparent", backgroundImage: `repeating-linear-gradient(transparent 0 ${p ? 52 : 38}px, ${P.line} ${p ? 52 : 38}px ${p ? 54 : 40}px)`, backgroundAttachment: "local" }} />
              <p style={{ fontSize: p ? 32 : 25, fontStyle: "italic", textAlign: "right", marginTop: 12 }}>Yours, {passenger(name)}</p>
              <p style={{ position: "absolute", left: p ? 44 : 34, bottom: p ? 24 : 18, fontSize: p ? 21 : 16, color: "#8a6a4c" }}>Kept on this device. Nobody else will read it.</p>
            </motion.div>
          ) : (
            <motion.div key="env" initial={{ scale: 0.8, y: 80, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ y: 400, opacity: 0 }} transition={{ type: "spring", stiffness: 110, damping: 14 }} style={{ position: "absolute", left: p ? 80 : 460, top: p ? 260 : 170, width: 600, height: 390 }}>
              <div style={{ position: "absolute", inset: 0, transition: "transform .8s .5s", transformStyle: "preserve-3d", transform: `perspective(1400px) rotateY(${phase === "sealed" ? 180 : 0}deg)` }}>
                <svg viewBox="0 0 330 214" style={{ position: "absolute", inset: 0, width: 600, height: 390, backfaceVisibility: "hidden", filter: "drop-shadow(0 16px 18px rgba(20,14,20,.5))" }} aria-hidden><EnvelopeBack c={P.env} sealed={phase === "sealed"} /></svg>
                <svg viewBox="0 0 330 214" style={{ position: "absolute", inset: 0, width: 600, height: 390, backfaceVisibility: "hidden", transform: "rotateY(180deg)", filter: "drop-shadow(0 16px 18px rgba(20,14,20,.5))" }} aria-hidden><EnvelopeFront c={P.env} to={to} stamp={stamp} /></svg>
              </div>
              {phase === "fold" && <button className="hot hot-hint" aria-label="Press the wax seal" onClick={seal} style={{ left: 206, top: -96, width: 190, height: 330 }}><div className="bob" style={{ position: "absolute", left: 48, top: 0 }}><Art name="wax-seal-tool" s={2} /></div></button>}
              {phase === "sealed" && <motion.div initial={{ y: 0 }} animate={{ y: -500, opacity: 0 }} transition={{ delay: 0.15, duration: 0.5 }} style={{ position: "absolute", left: 254, top: -20 }}><Art name="wax-seal-tool" s={2} /></motion.div>}
            </motion.div>)}</AnimatePresence>
          <div style={{ position: "absolute", left: p ? 0 : 60, top: p ? 830 : 676, width: p ? 760 : 1380, height: p ? 560 : 170 }}>
            {phase === "write" ? <>
              <div className="tray" style={{ left: p ? 30 : 0, top: 0, width: p ? 700 : 350, height: p ? 104 : 118 }}><Chooser label="Addressed to" value={TO[to].name} width={p ? 640 : 322} onTurn={(b) => setTo((to + b + 5) % 5)} /></div>
              <div role="radiogroup" aria-label="Stationery" style={{ position: "absolute", left: p ? 40 : 380, top: p ? 126 : 6, display: "flex", gap: p ? 22 : 14 }}>{PAPERS.map((x, i) => <button key={x.name} role="radio" aria-checked={paper === i} aria-label={`${x.name} paper`} className="swatch" onClick={() => { setPaper(i); engine.fx("paper", { v: 0.4 }); }} style={{ background: x.bg, width: p ? 148 : 82, height: p ? 96 : 106, borderColor: paper === i ? "#f3dfb6" : "transparent" }}><i style={{ backgroundColor: "transparent", backgroundImage: `repeating-linear-gradient(transparent 0 11px, ${x.line} 11px 13px)` }} /></button>)}</div>
              <div role="radiogroup" aria-label="Postage stamp" style={{ position: "absolute", left: p ? 74 : 790, top: p ? 246 : 0, display: "flex", gap: p ? 62 : 14 }}>{STAMP_NAMES.map((x, i) => <button key={x} role="radio" aria-checked={stamp === i} aria-label={`${x} stamp`} className="swatch" onClick={() => { setStamp(i); engine.fx("click", { v: 0.3 }); }} style={{ width: p ? 106 : 92, height: p ? 126 : 110, background: "none", borderColor: stamp === i ? "#f3dfb6" : "transparent" }}><svg viewBox="-4 -4 92 108" width="100%" height="100%" aria-hidden><Postage kind={i} /></svg></button>)}</div>
              <button className="key red" style={{ position: "absolute", left: p ? 250 : 1220, top: p ? 412 : 26, fontSize: 28, whiteSpace: "nowrap" }} onClick={fold}>Fold it up</button>
            </> : <div style={{ textAlign: "center" }}>{phase === "fold" ? <button className="key red" style={{ fontSize: 28 }} onClick={seal}>Press the seal</button> : <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="key red" style={{ fontSize: 28 }} onClick={post}>Post it</motion.button>}</div>}
          </div>
        </>;
      }}</Bench>}
      {phase === "done" && <button className="key onward" onClick={again}>Write another{letters.length > 1 ? "" : " letter"} →</button>}
    </>
  );
}
const Peek = () => <svg viewBox="0 0 54 62" width="54" height="62" aria-hidden><path d="M14 34Q6 6 16 4Q24 6 22 32ZM40 34Q48 6 38 4Q30 6 32 32Z" fill="#a98468" /><path d="M16 28Q12 12 17 10Q20 14 19 28ZM38 28Q42 12 37 10Q34 14 35 28Z" fill="#d99a86" /><ellipse cx="27" cy="44" rx="18" ry="16" fill="#a98468" /><ellipse cx="27" cy="51" rx="9" ry="7" fill="#ecdcc4" /><circle cx="20" cy="42" r="2.600" fill="#241a20" /><circle cx="34" cy="42" r="2.600" fill="#241a20" /><path d="M25 48h4l-2 2.500Z" fill="#7d4638" /></svg>;
function EnvelopeBack({ c, sealed }: { c: string; sealed: boolean }) {
  return <><rect x="4" y="4" width="322" height="206" rx="5" fill={c} /><path d="M4 206L130 100M326 206L200 100" stroke="#3a2630" strokeOpacity=".3" strokeWidth="2" /><path d="M4 8Q4 4 9 4H321Q326 4 326 8L176 128Q165 136 154 128Z" fill={c} stroke="#3a2630" strokeOpacity=".32" strokeWidth="2" /><path d="M12 8H318L172 122Q165 128 158 122Z" fill="#fff" opacity=".14" />{sealed && <g className="stamped"><path d="M165 88Q190 84 200 104Q212 122 196 140Q184 160 162 156Q138 156 132 134Q126 110 142 98Q150 88 165 88Z" fill="#8d2f30" /><circle cx="165" cy="122" r="24" fill="#a44843" /><circle cx="165" cy="122" r="20" fill="none" stroke="#8d2f30" strokeWidth="2.500" /><path d="M165 106L168.500 118.500L181 122L168.500 125.500L165 138L161.500 125.500L149 122L161.500 118.500Z" fill="#8d2f30" /></g>}</>;
}
function EnvelopeFront({ c, to, stamp }: { c: string; to: number; stamp: number }) {
  return <><rect x="4" y="4" width="322" height="206" rx="5" fill={c} /><rect x="4" y="4" width="322" height="206" rx="5" fill="none" stroke="#3a2630" strokeOpacity=".25" strokeWidth="2" /><Postage kind={stamp} x={250} y={16} s={0.74} /><g fill="none" stroke="#3a2630" strokeOpacity=".6" strokeWidth="1.800"><circle cx="232" cy="48" r="24" /><circle cx="232" cy="48" r="18" /><path d="M256 36q10 -5 20 0t20 0M257 48q10 -5 20 0t20 0M256 60q10 -5 20 0t20 0" /></g><text x="232" y="52" textAnchor="middle" fontFamily="Barlow Condensed" fontWeight="600" fontSize="9" fill="#3a2630" opacity=".7">24 DEC</text>{TO[to].address.map((l, i) => <text key={i} x={44 + i * 14} y={116 + i * 30} fontFamily="Cormorant Garamond" fontStyle="italic" fontWeight="500" fontSize="25" fill="#3a2630">{l}</text>)}</>;
}
