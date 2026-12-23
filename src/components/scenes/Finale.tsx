"use client";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { Musician } from "@/components/characters/Musician";
import type { Who } from "@/components/characters/Penguin";
import { Fireworks } from "@/components/illustrations/Fireworks";
import { TreeDressing } from "@/components/illustrations/TreeDressing";
import { Train } from "@/components/railway/Train";
import { Snow, Steam } from "@/components/theatre/Snow";
import { Art, Layer, Stage, usePortrait, useStage } from "@/components/theatre/Stage";
import { useTravel } from "@/components/theatre/travel";
import { say } from "@/lib/say";
import { type TreeState, useJourney } from "@/store/journey";

const NIGHT = "brightness(.36) sepia(.75) hue-rotate(185deg) saturate(1.7)";
const BAR = (4 * 60000) / 138, STRIKE = 760;
/** What each stroke of the clock wakes, and where to look when it does */
const WAKES = ["b-halt", "b-lost", "b-post", "b-globes", "b-bakery", "village-mid", "b-factory", "b-theatre", "village-back", "village-ground", "village-hills", "village-sky"], LOOK = [800, 396, 486, 1232, 1116, 1010, 252, 1356, 1010, 540, 800, 800];
const BAND: { who: Who; x: number; y: number; s: number; port: [number, number, number] }[] = [{ who: "waddles", x: 372, y: 872, s: 0.62, port: [664, 866, 0.44] }, { who: "pip", x: 560, y: 884, s: 0.62, port: [742, 890, 0.44] }, { who: "tux", x: 1052, y: 870, s: 0.6, port: [884, 860, 0.42] }, { who: "bell", x: 1208, y: 884, s: 0.6, port: [958, 888, 0.42] }, { who: "flippers", x: 1330, y: 874, s: 0.62, port: [812, 878, 0.44] }];
const DEFAULT_TREE: TreeState = { ornaments: [[0, -80, -340], [2, 60, -260], [4, -20, -430], [1, 104, -170], [7, -120, -150], [9, 10, -170], [0, -50, -80], [3, 80, -80], [11, 20, -330]].map(([kind, x, y], id) => ({ id, kind, x, y })), garlands: 3, star: true, lights: 0, lit: false, mode: 0 };

export function Finale() {
  const mine = useJourney((s) => s.tree), calm = useJourney((s) => s.calm), seed = useJourney((s) => s.seed), travel = useTravel(), portrait = usePortrait();
  const [struck, setStruck] = useState(0), [bar, setBar] = useState(-1), start = useRef<number | null>(null), players = useRef<Record<string, HTMLDivElement | null>>({});
  const tree = mine.ornaments.length ? mine : { ...DEFAULT_TREE, lights: mine.lights };

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [], later = (f: () => void, ms: number) => timers.push(setTimeout(f, ms)); let raf = 0, count = -1, began = false, shown = -1;
    engine.stop(0.5); engine.warm(["midnight"], ["bell", "bloom", "crackle", "whistle"]);
    for (let i = 0; i < 12; i++) later(() => { setStruck(i + 1); engine.pluck("chime", 60, 0.62, 5); engine.pluck("chime", 48, 0.4, 5); engine.fx("bell", { v: 0.16, rate: 0.55 }); }, 1500 + i * STRIKE);
    const music = 1500 + 12 * STRIKE + 700;
    later(() => { engine.fx("whistle", { v: 0.2, rate: 0.94 }); say("Far away, a train answers."); }, music - 500);
    later(() => { began = true; engine.play("midnight", { when: "now" }); }, music);
    // if the sound is asleep, the celebration goes ahead without waiting for it
    later(() => { if (start.current === null) start.current = performance.now(); }, music + 2600);
    const off = engine.onBar(() => { if (!began || engine.current !== "midnight") return; count++; start.current = performance.now() - count * BAR; });
    const loop = () => {
      const s = start.current;
      if (s !== null) {
        const b = (performance.now() - s) / BAR, n = Math.floor(b); if (n !== shown) { shown = n; setBar(n); }
        const pos = b * 4, still = calm ? 0.2 : 1, swing = Math.sin(pos * Math.PI) * still, half = Math.sin((pos * Math.PI) / 2) * still, beat = Math.abs(Math.cos(pos * Math.PI)), tap = Math.pow(beat, 6);
        const put = (w: string, v: Record<string, number>) => { const el = players.current[w]; if (el) for (const k in v) el.style.setProperty(`--${k}`, v[k].toFixed(2)); };
        put("waddles", { wl: 9 - tap * 18, wr: -9 + (1 - tap) * 18, head: half * 5, body: half * 2, nod: beat * 4, lift: 0 }); put("flippers", { wl: 74 + half * 5, wr: 34 - tap * 13, head: half * 9, body: half * 5, nod: beat * 3, lift: 0 }); put("pip", { wl: -25 - tap * 6, wr: 30 + tap * 7, head: half * 6, body: swing * 4 - 4, nod: beat * 3, lift: -tap * 7 * still });
        put("tux", { wl: 60 - (swing > 0 ? tap : 0) * 64, wr: -60 + (swing <= 0 ? tap : 0) * 64, head: swing * 8, body: swing * 3, nod: beat * 5, lift: -tap * 9 * still }); put("bell", { wl: 34 - (half > 0 ? tap : 0) * 40, wr: -34 + (half <= 0 ? tap : 0) * 40, head: swing * 8, body: swing * 3, nod: beat * 4, lift: -tap * 7 * still });
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); off(); };
  }, [calm]);
  useEffect(() => { if (bar === 6) say("Nobody is entirely sure who started dancing. It was probably the baker."); if (bar === 12) say("The clock would like it known that this was its idea."); }, [bar]);

  const beat = useCallback(() => (start.current === null ? null : ((performance.now() - start.current) / BAR) * 4), []);
  const lit = (name: string): React.CSSProperties => { const on = struck > WAKES.indexOf(name); return { filter: on ? "none" : NIGHT, transition: "filter .5s" }; };
  const party = bar >= 4, skyDone = struck >= 12;
  const elf = (n: number, x: number, y: number, s: number, i: number) => <div style={{ position: "absolute", left: x, top: y, animation: party && !calm ? `hop ${(BAR / 4) * 2}ms ${-i * 90}ms infinite` : undefined, ...lit("village-ground") }}><Art name={`elf-${n}`} y={-56 * s} s={s} /></div>;

  return (
    <>
      <Stage backdrop="#29243d">
        <Camera x={bar >= 0 ? 800 : LOOK[Math.max(0, struck - 1)]} />
        <Layer depth={4}><Art name="village-sky" eager style={{ filter: skyDone ? "brightness(.62) saturate(.95) hue-rotate(-8deg)" : "brightness(.5)", transition: "filter 1.6s" }} /></Layer>
        <Layer depth={7}><Fireworks beat={beat} seed={seed} calm={calm} spread={portrait ? 190 : 640} /></Layer>
        <Layer depth={9}><Art name="village-hills" eager style={lit("village-hills")} /></Layer>
        <Layer depth={15}>
          <Lit x={190} y={514} s={0.62} name="b-halt" on={lit("b-halt")} /><Lit x={396} y={514} s={0.62} name="b-lost" on={lit("b-lost")} />
          <Lit x={1010} y={514} s={0.9} name="b-tower" on={{}}><svg viewBox="-40 -40 80 80" style={{ position: "absolute", left: -40, top: -389, width: 80, height: 80 }} aria-hidden><path d="M0 4V-19" stroke="#352026" strokeWidth="4.500" strokeLinecap="round" /><path d="M0 6V-31" stroke="#352026" strokeWidth="3" strokeLinecap="round" /><circle r="3.500" fill="#352026" /></svg>
            {struck > 0 && struck < 13 && <i key={struck} className="tolling" style={{ position: "absolute", left: -130, top: -479, width: 260, height: 260, borderRadius: "50%", border: "5px solid #f6d489" }} />}</Lit>
          <Lit x={1232} y={514} s={0.66} name="b-globes" on={lit("b-globes")} />
        </Layer>
        <Layer depth={21}><Art name="village-back" eager style={lit("village-back")} />
          <Lit x={486} y={604} s={0.74} name="b-post" on={lit("b-post")} /><Lit x={1116} y={604} s={0.76} name="b-bakery" on={lit("b-bakery")}><Steam x={62} y={-222} n={4} t={5.5} dx={-30} dy={-150} s={0.5} o={0.6} /></Lit>
          {bar >= 8 && <div style={{ position: "absolute", left: 0, top: 0, transform: "translateY(520px) scale(.26)", transformOrigin: "0 0" }}><Train y={0} place={(t) => -1500 + t * (calm ? 3000 : 620)} /></div>}
          {elf(1, 330, 566, 0.62, 0)}{elf(3, 620, 562, 0.62, 1)}{elf(2, 1210, 566, 0.62, 2)}</Layer>
        <Layer depth={27}><Art name="village-mid" eager style={lit("village-mid")} />{struck > 5 && [425, 656, 957, 1189].map((x, i) => <i key={x} className="flicker" style={{ position: "absolute", left: x - 80, top: 500, width: 160, height: 160, animationDelay: `${-i}s`, background: "radial-gradient(circle,rgba(255,214,140,.75),transparent 65%)" }} />)}</Layer>
        <Layer depth={33}>
          <Lit x={252} y={746} s={0.86} name="b-factory" on={lit("b-factory")} /><Lit x={1356} y={746} s={0.86} name="b-theatre" on={lit("b-theatre")} />
          <Lit x={800} y={724} s={0.8} name="great-tree" on={{ filter: party ? "none" : struck >= 10 ? "brightness(.62)" : NIGHT, transition: "filter 1.2s" }}><div style={{ filter: party ? "none" : struck >= 10 ? "brightness(.62)" : NIGHT, transition: "filter 1.2s" }}><TreeDressing tree={{ ...tree, lit: party, star: tree.star || party }} /></div></Lit>
        </Layer>
        <Snow amount={party ? 1.5 : 0.5} wind={party ? 0.6 : 0.25} near={false} />
        <Layer depth={42}><Art name="village-ground" eager style={lit("village-ground")} />{elf(2, 690, 786, 0.86, 1)}{elf(3, 880, 792, 0.86, 3)}
          {BAND.map((b, i) => { const [x, y, s] = portrait ? b.port : [b.x, b.y, b.s]; return bar >= 0 && <motion.div key={b.who} initial={{ y: 260 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 150, damping: 13, delay: i * 0.18 }} style={{ position: "absolute", left: x, top: y }}><i style={{ position: "absolute", left: -84 * s, top: -14 * s, width: 168 * s, height: 28 * s, borderRadius: "50%", background: "radial-gradient(rgba(30,24,50,.5),transparent 68%)" }} /><div style={{ position: "absolute", transform: `scale(${s})`, transformOrigin: "0 0" }}><Musician who={b.who} mood={party ? (b.who === "flippers" ? "bliss" : b.who === "waddles" && bar < 12 ? "calm" : "glee") : "calm"} set={(el) => { players.current[b.who] = el; }} /></div></motion.div>; })}
        </Layer>
        <Layer depth={62}><Art name="village-front" eager style={lit("village-ground")} /></Layer>
        <Snow amount={party ? 0.9 : 0.25} wind={party ? 1 : 0.4} />
      </Stage>
      {party && <Bunting />}
      <button className={`key onward ${bar >= 10 ? "red" : ""}`} onClick={() => void travel("gift")}>{bar >= 10 ? "Something has been left for you" : "Skip ahead"} →</button>
    </>
  );
}
function Camera({ x }: { x: number }) { const { panTo } = useStage(); useEffect(() => { panTo(x); }, [x, panTo]); return null; }
function Lit({ x, y, s, name, on, children }: { x: number; y: number; s: number; name: string; on: React.CSSProperties; children?: React.ReactNode }) {
  return <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s})`, transformOrigin: "0 0" }}><div style={{ position: "absolute", ...on }}><Art name={name} eager /></div>{children}</div>;
}
/** Paper flags on a string, pegged out one at a time */
function Bunting() {
  const word = "MERRY CHRISTMAS", inks = ["#a44843", "#3b5149", "#c6a36c", "#354c60"], sag = (i: number) => 30 + 46 * (1 - ((i - 7) / 7.6) ** 2);
  return (
    <svg className="bunting" viewBox="0 0 1000 170" role="img" aria-label="Merry Christmas">
      <path d={`M-200 6Q30 10 ${50} ${sag(0)}${Array.from({ length: 15 }, (_, i) => `L${50 + i * 64} ${sag(i)}`).join("")}Q980 10 1200 6`} fill="none" stroke="#e8d8b9" strokeWidth="3" />
      {[...word].map((c, i) => c !== " " && <motion.g key={i} initial={{ opacity: 0, scaleY: 0 }} animate={{ opacity: 1, scaleY: 1 }} transition={{ delay: i * 0.11, type: "spring", stiffness: 200, damping: 10 }} style={{ transformOrigin: `${50 + i * 64}px ${sag(i)}px` }}><g className="sway" style={{ "--a": "3deg", "--t": `${2.6 + (i % 4) * 0.3}s`, transformOrigin: `${50 + i * 64}px ${sag(i)}px` } as React.CSSProperties}><path d={`M${22 + i * 64} ${sag(i) - 2}H${78 + i * 64}V${sag(i) + 58}L${50 + i * 64} ${sag(i) + 78}L${22 + i * 64} ${sag(i) + 58}Z`} fill={inks[i % 4]} /><path d={`M${27 + i * 64} ${sag(i) + 4}H${73 + i * 64}V${sag(i) + 55}L${50 + i * 64} ${sag(i) + 71}L${27 + i * 64} ${sag(i) + 55}Z`} fill="none" stroke="#f3dfb6" strokeWidth="1.500" opacity=".7" /><text x={50 + i * 64} y={sag(i) + 48} textAnchor="middle" fontFamily="Cormorant Garamond" fontWeight="700" fontSize="46" fill="#f8ecd0">{c}</text></g></motion.g>)}
    </svg>
  );
}
