"use client";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { engine } from "@/audio/engine";
import { CloseUp } from "@/components/theatre/CloseUp";
import { Snow } from "@/components/theatre/Snow";
import { Art } from "@/components/theatre/Stage";
import { rand } from "@/lib/random";
import { say } from "@/lib/say";
import { TRINKETS } from "@/lib/trinkets";
import { useJourney } from "@/store/journey";
type Odd = "moon" | "mouse" | "scarf" | "bottle";
/** The order things come out in depends on the ticket. The scarf does not end. */
export function OddSuitcase({ onClose, onStorm }: { onClose(): void; onStorm(): void }) {
  const { seed, journeys, trinkets, keep } = useJourney(), order = useMemo(() => { const r = rand(seed + journeys * 77 + 5), a: Odd[] = ["moon", "mouse", "scarf", "bottle"]; for (let i = 3; i > 0; i--) { const j = r.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }, [seed, journeys]);
  const [n, setN] = useState(0), [pull, setPull] = useState(1), [poke, setPoke] = useState(0), [storm, setStorm] = useState(0), odd = order[n % 4], has = trinkets.includes(odd);
  const next = () => { setN(n + 1); setPull(1); setPoke(0); engine.fx("paper", { v: 0.4 }); engine.fx("sparkle", { v: 0.25, delay: 0.25 }); };
  const touch = () => {
    setPoke(poke + 1);
    if (odd === "moon") { engine.pluck("celesta", [72, 76, 79, 83, 86][poke % 5], 0.45, 1.4); if (poke === 2) say("It is waxing. That is either a good sign or a Wednesday."); }
    if (odd === "mouse") { engine.fx("squeak", { v: 0.25, rate: 0.7 }); say(["She turns over.", "She mutters something about cheese and property rights.", "Best leave her."][poke % 3]); }
    if (odd === "scarf") { setPull(pull + 1); engine.fx("ribbon", { v: 0.45, rate: 0.9 + pull * 0.03 }); if (pull === 5) say("There appears to be more."); if (pull === 9) say("Four metres. Somebody's neck was very ambitious."); if (pull === 14) say("The other end is probably in Norway."); }
    if (odd === "bottle") { engine.fx("wind", { v: 0.35 }); engine.fx("shake", { v: 0.4 }); setStorm((s) => s + 1); onStorm(); }
  };
  const take = () => { keep(odd); engine.fx("click"); engine.fx("bell", { v: 0.35, rate: 1.2 }); say(`Packed. ${TRINKETS[odd].line}`); };
  return (
    <CloseUp label="The suitcase nobody has claimed" onClose={onClose} land={[1200, 860]} port={[760, 1180]}>{(p) => {
      const cx = p ? 380 : 600, top = p ? 440 : 300;
      return <>
        {storm > 0 && odd === "bottle" && <div key={storm} style={{ position: "absolute", inset: "-200px -600px" }}><Snow amount={2} wind={3} /></div>}
        <Art name="suitcase-open" x={cx - 260} y={top - 10} />
        <AnimatePresence mode="wait">
          <motion.div key={n} initial={{ y: 330, opacity: 0, scale: 0.6 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 300, opacity: 0, scale: 0.5 }} transition={{ type: "spring", stiffness: 70, damping: 13 }} style={{ position: "absolute", left: cx - 150, top: top - 230, width: 300, height: 300, transformOrigin: "50% 100%" }}>
            {odd === "scarf" ? <Scarf pull={pull} /> : null}
            <button className="hot hot-hint" aria-label={{ moon: "Tap the miniature moon", mouse: "Prod the sleeping mouse", scarf: "Pull the scarf", bottle: "Shake the bottle" }[odd]} onClick={touch} style={{ inset: 0, width: 300, height: 300, left: 0, top: 0 }}>
              {odd === "moon" && <div className="bob" style={{ position: "absolute" }}><i style={{ position: "absolute", left: -40, top: -50, width: 380, height: 380, background: "radial-gradient(circle,rgba(243,235,205,.4),transparent 62%)" }} /><Art name="station-moon" x={150 - 88} y={150 - 88} s={0.8 + Math.min(poke, 6) * 0.03} /></div>}
              {odd === "mouse" && <div className="bob" style={{ "--b": "-3px", position: "absolute" } as React.CSSProperties}><Art name="sleeping-mouse" x={8} y={96} s={2} /><svg viewBox="0 0 100 80" style={{ position: "absolute", left: 220, top: 20, width: 110 }} aria-hidden><g fontFamily="Cormorant Garamond" fontStyle="italic" fontWeight="600" fill="#e8d8b9"><text x="6" y="70" fontSize="24" className="flicker">z</text><text x="28" y="48" fontSize="32" className="flicker">z</text><text x="58" y="26" fontSize="42" className="flicker">z</text></g></svg></div>}
              {odd === "bottle" && <motion.div key={poke} animate={poke ? { rotate: [0, -16, 14, -10, 6, 0] } : {}} transition={{ duration: 0.7 }} style={{ position: "absolute", inset: 0 }}><Art name="snow-bottle" x={68} y={8} s={1.76} /></motion.div>}
            </button>
          </motion.div>
        </AnimatePresence>
        <div style={{ position: "absolute", left: 0, right: 0, top: p ? 900 : 742, textAlign: "center" }}>
          <p className="printed" style={{ fontSize: 31, marginBottom: 12 }}>{odd === "scarf" ? "An impossibly long scarf" : TRINKETS[odd].name}</p>
          <div style={{ display: "flex", justifyContent: "center", gap: 22 }}><button className="key red" style={{ fontSize: 23 }} disabled={has} onClick={take}>{has ? "In your luggage" : "Take it along"}</button><button className="key" style={{ fontSize: 23 }} onClick={next}>Rummage further</button></div>
        </div>
      </>;
    }}</CloseUp>
  );
}
function Scarf({ pull }: { pull: number }) {
  // a boustrophedon of wool: each tug adds another fold to the heap
  const folds = Math.min(16, pull), w = 210, h = 26;
  return (
    <svg viewBox="-60 -140 420 460" style={{ position: "absolute", left: -60, top: -140, width: 420, height: 460, overflow: "visible" }} aria-hidden>
      <path d="M150 420V210" stroke="#a44843" strokeWidth="46" /><path d="M150 420V210" stroke="#e8d8b9" strokeWidth="46" strokeDasharray="14 42" />
      {Array.from({ length: folds }, (_, i) => { const y = 214 - i * (h - 6), off = Math.sin(i * 2.3) * 22; return <g key={i} className="rise" transform={`translate(${off} ${y}) rotate(${Math.sin(i * 1.7) * 3})`}><rect x={150 - w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={i % 2 ? "#8d3a36" : "#a44843"} />{Array.from({ length: 5 }, (_, j) => <rect key={j} x={150 - w / 2 + 20 + j * 40} y={-h / 2} width="15" height={h} fill={["#e8d8b9", "#d4a66a", "#728a73"][(i + j) % 3]} />)}</g>; })}
    </svg>
  );
}
