"use client";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { engine } from "@/audio/engine";
import { Art, Hot, Layer, Stage, usePortrait } from "@/components/theatre/Stage";
import { CloseUp } from "@/components/theatre/CloseUp";
import { art } from "@/lib/art";
import { award, discover } from "@/lib/award";
import { LOST } from "@/lib/lost";
import { say } from "@/lib/say";
import { useJourney } from "@/store/journey";
/** Six shelves of things people put down for a moment, years ago. One may be reclaimed. */
export function LostFound() {
  const { trinkets, set, name } = useJourney(), [open, setOpen] = useState<number | null>(null), portrait = usePortrait(), mine = LOST.find((l) => trinkets.includes(l.id));
  const look = (i: number) => { setOpen(i); if (LOST[i].id === "laugh") { engine.fx("ratchet", { v: 0.4 }); [79, 83, 81, 84].forEach((m, k) => engine.pluck("clarinet", m, 0.28, 0.14, 0.15 + k * 0.13)); } else if (LOST[i].id === "rabbit") engine.fx("squeak", { v: 0.4 }); else engine.fx("paper", { v: 0.4 }); };
  const claim = (i: number) => {
    const l = LOST[i]; set({ trinkets: [...trinkets.filter((t) => !LOST.some((x) => x.id === t)), l.id] });
    engine.fx("wax", { v: 0.6 }); engine.fx("stationbell", { v: 0.35, delay: 0.2 }); award("lost"); if (l.id === "rabbit") discover("rabbit-boss");
    setOpen(null); say(mine ? `Exchanged. ${l.name} is yours again.` : l.id === "rabbit" ? "The rabbit has agreed to keep you." : "Signed for. Do try to keep hold of it this time.");
  };
  return (
    <>
      <Stage focus={portrait ? 478 : 800} backdrop="#6d5570">
        <Layer depth={8}><Art name="lost-room" eager />
          {LOST.map((l, i) => { const x = 330 + (i % 3) * 322, y = 130 + Math.floor(i / 3) * 276, gone = mine?.id === l.id; return (
            <Hot key={l.id} x={x} y={y} w={296} h={250} label={gone ? `${l.name}, reclaimed` : l.name} onClick={() => look(i)}>
              {gone ? <p className="printed" style={{ position: "absolute", left: 40, right: 40, top: 86, fontSize: 25, color: "#ddbf82" }}>Gone home{name ? ` with ${name}` : ""}</p> : <div className={l.id === "rabbit" || l.id === "imagination" ? "bob" : ""} style={{ position: "absolute", "--b": "-5px" } as React.CSSProperties}><Art name={`lost-${l.id}`} x={148 - 81 * 1.12} y={6} s={1.12} /></div>}
              <span className="signage" style={{ position: "absolute", left: 78, width: 140, top: 219, fontSize: 13.5, letterSpacing: ".06em", color: "#4a302c", textAlign: "center" }}>No. {(i + 1) * 137}</span>
            </Hot>); })}
        </Layer>
      </Stage>
      {open === null && <p className="printed room-note">One item per passenger. Honesty box by the door.</p>}
      <AnimatePresence>{open !== null && (
        <CloseUp key={open} label={LOST[open].name} onClose={() => setOpen(null)} land={[1180, 760]} port={[760, 1180]} back="Put it back">{(p) => <>
          <i style={{ position: "absolute", left: p ? 80 : 20, top: p ? 40 : 90, width: 600, height: 600, background: "radial-gradient(circle,rgba(255,220,150,.32),transparent 62%)" }} />
          <motion.div initial={{ scale: 0.6, y: 60, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 120, damping: 14 }} style={{ position: "absolute", left: p ? 380 : 320, top: p ? 110 : 160 }}><Art name={`lost-${LOST[open].id}`} x={-81 * 2.6} s={2.6} /></motion.div>
          <motion.div initial={{ rotate: 4, x: 60, opacity: 0 }} animate={{ rotate: -1.5, x: 0, opacity: 1 }} className="sheet" style={{ position: "absolute", left: p ? 70 : 610, top: p ? 640 : 130, width: p ? 620 : 520, padding: "34px 40px 40px", backgroundImage: `url(${art("parchment").src})` }}>
            <p className="signage" style={{ fontSize: 19, color: "#3b5149" }}>Item {(open + 1) * 137} · {LOST[open].found}</p><h2 className="display" style={{ fontSize: 44, lineHeight: 1.02, margin: "12px 0", color: "#8d3a36" }}>{LOST[open].name}</h2><p style={{ fontSize: 26, lineHeight: 1.28 }}>{LOST[open].line}</p>
            <button className="key red" style={{ fontSize: 24, marginTop: 24 }} disabled={mine?.id === LOST[open].id} onClick={() => claim(open)}>{mine?.id === LOST[open].id ? "Already yours" : mine ? "Exchange for this one" : "This is mine"}</button>
          </motion.div>
        </>}</CloseUp>)}</AnimatePresence>
    </>
  );
}
