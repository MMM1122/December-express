"use client";
import { useEffect, useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { Gramophone } from "@/components/interactions/Gramophone";
import { OddSuitcase } from "@/components/interactions/OddSuitcase";
import { Radio } from "@/components/interactions/Radio";
import { star4 } from "@/components/railway/Emblem";
import { Onward } from "@/components/theatre/CloseUp";
import { Art, Hot, Layer, Stage, usePortrait } from "@/components/theatre/Stage";
import { Snow } from "@/components/theatre/Snow";
import { useTravel } from "@/components/theatre/travel";
import { discover } from "@/lib/award";
import { rand } from "@/lib/random";
import { say } from "@/lib/say";
import { useJourney } from "@/store/journey";
import { Penguin } from "@/components/characters/Penguin";

type Glimpse = "deer" | "village" | "aurora" | "tunnel" | "river" | "whale" | "skier" | "rival";
const COMMON: Glimpse[] = ["deer", "village", "tunnel", "aurora", "river"], RARE: Glimpse[] = ["whale", "skier", "rival"];
const SECONDS: Record<Glimpse, number> = { deer: 15, village: 17, aurora: 16, tunnel: 7, river: 14, whale: 22, skier: 6.5, rival: 11 };

export function Carriage() {
  const { seed, secrets, journeys, calm } = useJourney(), travel = useTravel(), portrait = usePortrait();
  const [close, setClose] = useState<"gramophone" | "radio" | "suitcase" | null>(null), [rings, setRings] = useState(0), [panel, setPanel] = useState(false), [mouse, setMouse] = useState(0);
  const [open, setOpen] = useState([true, true, true]), [glimpse, setGlimpse] = useState<{ g: Glimpse; k: number } | null>(null), [wild, setWild] = useState(0), dice = useRef(rand(seed + journeys * 31)), timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => { engine.bed("wheels", 0.3); engine.warm(["cocoa", "mechanical-box", "toys"], ["crackle", "squeak", "ratchet", "swoosh"]); return () => engine.bed("wheels", 0); }, []);
  useEffect(() => { const s = useJourney.getState(); if (s.visited.length <= 2) { const t = setTimeout(() => say("Do make yourself at home. Everything here is waiting to be meddled with."), 1800); return () => clearTimeout(t); } }, []);

  // something always turns up outside, now and then something that should not
  const show = useRef<() => void>(() => {});
  useEffect(() => {
    show.current = () => {
      clearTimeout(timer.current);
      const r = dice.current, g = r() < 0.3 ? r.pick(RARE) : r.pick(COMMON);
      setGlimpse((p) => ({ g, k: (p?.k ?? 0) + 1 }));
      if (g === "tunnel") engine.fx("swoosh", { v: 0.4, rate: 0.6 });
      if (g === "rival") engine.fx("whistle", { v: 0.16, rate: 1.4, pan: -0.5 });
      if (g === "whale") setTimeout(() => discover("whale"), 6000);
      timer.current = setTimeout(() => show.current(), (SECONDS[g] + 3 + r() * 5) * 1000);
    };
    if (calm) return;
    timer.current = setTimeout(() => show.current(), 6000);
    return () => clearTimeout(timer.current);
  }, [calm]);

  const draw = (i: number) => { const n = open.map((v, j) => (j === i ? !v : v)); setOpen(n); engine.fx("paper", { v: 0.4, rate: 0.7 }); if (n[i] && !calm) setTimeout(() => show.current(), 250); if (n.every((v) => !v)) say("Quite right. Some views are improved by not looking for a moment."); };
  const bell = () => { const n = rings + 1; setRings(n); engine.fx("stationbell", { v: 0.55, rate: 1 + (n % 3) * 0.06 }); if (n >= 3 && !panel) { setTimeout(() => { engine.fx("spring", { v: 0.6 }); engine.fx("door", { v: 0.4, delay: 0.1 }); setPanel(true); discover("compartment", "Something behind the panelling has gone click."); }, 500); } else if (!panel) say(["The steward is not coming. Ring again, he likes to be sure.", "Somewhere in the wall, a small wheel turns."][Math.min(1, n - 1)]); };
  const found = secrets.includes("mouse");
  const tickle = () => { setMouse((m) => m + 1); engine.fx("squeak", { v: 0.6 }); discover("mouse", ["A stowaway. She has a first-class ticket and would like you to lower your voice.", "She was here before the railway.", "Now she is pretending to be a present."][mouse % 3]); };

  return (
    <>
      <Stage focus={portrait ? 800 : 800} backdrop="#4a2c2c">
        <Layer depth={5}><Scenery glimpse={glimpse} />{wild > 0 && <div style={{ position: "absolute", left: 100, top: 180, width: 1400, height: 340 }}><Snow amount={2} wind={4} /></div>}</Layer>
        <Layer depth={18}>
          <Art name="carriage-wall" eager />
          <Curtains x={160} y={214} w={280} h={300} open={open[0]} /><Curtains x={610} y={186} w={380} h={330} open={open[1]} /><Curtains x={1160} y={214} w={280} h={300} open={open[2]} />
          <Art name="pelmet-280" x={150} y={214} /><Art name="pelmet-380" x={600} y={184} /><Art name="pelmet-280" x={1150} y={214} />
          <Hot x={160} y={270} w={280} h={240} label={open[0] ? "Draw the curtains" : "Open the curtains"} onClick={() => draw(0)} hint={false} /><Hot x={610} y={240} w={380} h={105} label={open[1] ? "Draw the middle curtains" : "Open the middle curtains"} onClick={() => draw(1)} hint={false} /><Hot x={1160} y={270} w={280} h={240} label={open[2] ? "Draw the far curtains" : "Open the far curtains"} onClick={() => draw(2)} hint={false} />
          <Hot x={1246} y={96} w={104} h={76} label={found ? "The mouse in the luggage rack" : "A rustle in the luggage rack"} hint={found} onClick={tickle}><div key={mouse} style={{ animation: mouse ? "hop .5s both" : undefined }}><div style={{ transition: "transform .5s", transform: found ? "none" : "translate(6px,42px)" }}><Art name="mouse" x={8} y={24} s={0.62} /></div></div></Hot>
          <Art name="rack" x={300} y={216} /><Art name="rack" x={1300} y={216} />
          <Lamp x={440} /><Lamp x={1000} />
          <Hot x={720} y={66} w={160} h={124} label="The carriage clock" onClick={() => { engine.fx("click", { v: 0.4 }); engine.fx("bell", { v: 0.3, rate: 1.3 }); say("Five minutes to midnight. In this carriage it generally is."); }}><Art name="mantel-clock" x={10} y={4} /><Hands /></Hot>
          <Panel open={panel} />
          <Hot x={1022} y={330} w={86} h={200} label="The steward's bell" onClick={bell}><div key={rings} style={{ transformOrigin: "40px 10px", animation: rings ? "ring 1.1s both" : undefined }}><Art name="bell-pull" x={4} /></div></Hot>
        </Layer>
        <Layer depth={34}>
          <Art name="seat" x={300} y={540} /><Art name="seat" x={1300} y={540} />
          <Hot x={150} y={536} w={270} h={172} label="A suitcase nobody has claimed" onClick={() => { engine.fx("click", { v: 0.6 }); engine.fx("door", { v: 0.25, rate: 1.5, delay: 0.1 }); setClose("suitcase"); }}><div className="rattle" style={{ animationDuration: ".64s" }}><Art name="suitcase" y={8} s={0.52} /></div></Hot>
          <svg style={{ position: "absolute", left: 466, top: 640, width: 262, height: 70 }} viewBox="0 0 262 70" aria-hidden><path d="M34 16Q36 54 66 62M228 16Q226 54 196 62" stroke="#c6a36c" strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M2 3H260V17H2Z" fill="#7b4d3b" /><path d="M2 3H260V7H2Z" fill="#a4705a" /></svg>
          <Hot x={480} y={480} w={240} h={166} label="The wireless" onClick={() => setClose("radio")}><Art name="radio" x={-2} y={-2} s={0.42} /><i className="flicker" style={{ position: "absolute", left: 116, top: 42, width: 92, height: 48, borderRadius: 4, boxShadow: "0 0 26px 6px rgba(243,201,120,.45)" }} /></Hot>
          <Art name="table" x={800} y={594} />
          <Hot x={690} y={336} w={232} h={272} label="The gramophone" onClick={() => setClose("gramophone")}><div className="rattle"><Art name="gramophone" x={-10} y={9} s={0.5} /></div></Hot>
          <Hot x={984} y={486} w={292} h={332} label="The hot chocolate trolley" onClick={() => travel("chocolate")}><div className="rattle" style={{ animationDuration: ".56s" }}><Art name="trolley" x={149} y={80} s={0.9} /></div></Hot>
        </Layer>
        <Layer depth={70}><Art name="carriage-front" eager /></Layer>
      </Stage>
      {!close && <Onward onClick={() => travel("wonderland")}>To the observation car</Onward>}
      {close === "gramophone" && <Gramophone onClose={() => setClose(null)} />}
      {close === "radio" && <Radio onClose={() => setClose(null)} />}
      {close === "suitcase" && <OddSuitcase onClose={() => setClose(null)} onStorm={() => setWild((n) => n + 1)} />}
    </>
  );
}
const Lamp = ({ x }: { x: number }) => <><i className="flicker" style={{ position: "absolute", left: x - 90, top: 150, width: 340, height: 340, background: "radial-gradient(circle,rgba(255,214,140,.42),rgba(255,200,120,.12) 45%,transparent 68%)" }} /><Art name="wall-lamp" x={x} y={200} /></>;
function Curtains({ x, y, w, h, open }: { x: number; y: number; w: number; h: number; open: boolean }) {
  const k = open ? 0.3 : w / 2 / 196;
  return <>{[0, 1].map((side) => <div key={side} className="curtain" style={{ left: side ? x + w : x, top: y, transform: `scale(${side ? -k : k},${h / 324})`, transformOrigin: "0 0" }}><Art name="curtain" /></div>)}</>;
}
function Hands() {
  return <svg viewBox="-40 -40 80 80" style={{ position: "absolute", left: 40, top: 24, width: 80, height: 80 }} aria-hidden><g stroke="#352026" strokeLinecap="round"><path d="M0 0V-20" strokeWidth="4.500" transform="rotate(-2.500)" /><path d="M0 0V-32" strokeWidth="3" transform="rotate(-30)" /></g><path d="M0 8V-32" stroke="#a44843" strokeWidth="1.400" style={{ animation: "spin 60s steps(60) infinite" }} /><circle r="3.500" fill="#352026" /></svg>;
}
function Panel({ open }: { open: boolean }) {
  const { trinkets, keep } = useJourney(), has = trinkets.includes("bell");
  return (
    <div style={{ position: "absolute", left: 842, top: 596, width: 112, height: 132 }}>
      {open && <><div style={{ position: "absolute", inset: 0, background: "linear-gradient(#170f16,#33211f)", boxShadow: "inset 0 8px 20px #000", border: "3px solid #c6a36c" }} />
        <Hot x={6} y={6} w={100} h={120} label={has ? "A timetable for trains that do not exist" : "Something in the compartment"} onClick={() => { if (!has) { keep("bell"); engine.fx("bell", { v: 0.6 }); say("A small brass bell. It rings only for people who are listening, so it has been in there some time."); } else { engine.fx("paper"); say("Departures: Yesterday 09.15. The Seaside, in the Rain. Tuesday, by the Scenic Route. Home, Always."); } }}>
          <svg viewBox="0 0 100 120" style={{ position: "absolute", inset: 0 }} aria-hidden><rect x="16" y="20" width="58" height="82" fill="#efdfbd" transform="rotate(-5 45 60)" /><path d="M24 40h42M24 52h34M24 64h42M24 76h28M24 88h36" stroke="#8a6a4c" strokeWidth="3" transform="rotate(-5 45 60)" />{!has && <g className="flicker"><path d="M52 94Q56 88 56 74Q57 56 71 56Q85 56 86 74Q86 88 91 94Z" fill="#ddbf82" stroke="#8a6a3c" strokeWidth="2" /><circle cx="71" cy="99" r="6" fill="#8a6a3c" /><path d={star4(71, 74, 9)} fill="#a44843" /></g>}</svg></Hot></>}
      {open && <div style={{ position: "absolute", left: 0, top: 0, width: 112, height: 132, background: "linear-gradient(90deg,#54342d,#6a4438)", border: "4px solid #43281f", transformOrigin: "0 0", transform: "perspective(500px) rotateY(-116deg)", animation: "creak .8s cubic-bezier(.3,1.4,.5,1)" }} />}
    </div>
  );
}
function Strip({ name, t }: { name: string; t: number }) { return <div className="strip" style={{ "--t": `${t}s` } as React.CSSProperties}><Art name={name} eager /><Art name={name} x={1800} eager /></div>; }
function Scenery({ glimpse }: { glimpse: { g: Glimpse; k: number } | null }) {
  const g = glimpse?.g, k = glimpse?.k, T = g ? ({ "--t": `${SECONDS[g]}s` } as React.CSSProperties) : undefined;
  return (
    <div style={{ position: "absolute", left: -60, top: 0, width: 1720, height: 560, overflow: "hidden", background: "#2a4058" }}>
      <Strip name="carriage-sky" t={260} />
      {g === "aurora" && <div key={k} style={{ position: "absolute", inset: 0, animation: `glimmer ${SECONDS.aurora}s both` }}><Art name="aurora-1" x={60} y={120} s={1.05} /><Art name="aurora-2" x={260} y={170} s={0.95} /></div>}
      {g === "whale" && <div key={k} className="pass" style={T}><div className="bob" style={{ "--b": "-34px", "--t": "5s", position: "absolute", top: 268 } as React.CSSProperties}><Whale /></div></div>}
      <Strip name="carriage-far" t={86} />
      {g === "rival" && <div key={k} className="pass" style={{ ...T, animationDirection: "reverse" }}><Art name="toy-train" x={0} y={446} s={0.9} /></div>}
      {g === "village" && <div key={k} className="pass" style={T}><Art name="b-bakery" x={150} y={500} s={0.34} /><Art name="b-post" x={300} y={506} s={0.32} /><Art name="b-tower" x={420} y={500} s={0.4} /><Art name="b-globes" x={540} y={506} s={0.34} /><Art name="b-lost" x={660} y={502} s={0.3} /></div>}
      <Strip name="carriage-mid" t={32} />
      {g === "deer" && <div key={k} className="pass" style={T}><Art name="deer-1" x={0} y={380} s={0.62} /><Art name="deer-2" x={150} y={392} s={0.55} /><Art name="deer-1" x={270} y={404} s={0.48} flip /></div>}
      {g === "river" && <div key={k} className="pass" style={T}><svg width="1300" height="110" viewBox="0 0 1300 110" style={{ position: "absolute", top: 442 }} aria-hidden><path d="M0 60Q120 20 340 26T760 14T1300 56Q1150 100 820 96T320 104T0 60Z" fill="#7fa5b2" /><path d="M140 58Q300 40 420 48M560 40Q760 28 900 40M480 78Q700 66 860 78M960 58q90 -8 160 0" stroke="#dfe7e2" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".7" /></svg></div>}
      <Strip name="carriage-near" t={9} />
      {g === "skier" && <div key={k} className="pass" style={T}><div style={{ position: "absolute", top: 506, left: 0 }}><svg width="120" height="30" viewBox="0 0 120 30" style={{ position: "absolute", left: -60, top: -10 }} aria-hidden><path d="M4 16H102Q112 15 114 6" stroke="#a44843" strokeWidth="5" fill="none" strokeLinecap="round" /></svg><Penguin who="pip" s={0.62} lean={9} mood="glee" /></div></div>}
      {g === "tunnel" && <div key={k} className="pass" style={{ ...T, animationName: "tunnel" }}><div style={{ position: "absolute", left: 0, top: 0, width: 5200, height: 560, background: "repeating-linear-gradient(90deg,rgba(255,220,150,.13) 0 26px,transparent 90px 700px),linear-gradient(#0c0d16,#181620 70%,#221c22)", borderLeft: "70px solid #4b515c", borderRight: "70px solid #4b515c" }} /></div>}
    </div>
  );
}
function Whale() {
  return <svg width="330" height="170" viewBox="0 0 330 170" aria-hidden><path d="M30 92Q40 40 120 34Q210 28 246 84Q270 98 296 76Q290 60 306 40Q318 56 330 58Q326 82 306 92Q290 128 244 130Q180 150 104 142Q36 134 30 92Z" fill="#4d7288" /><path d="M32 100Q60 118 120 118T236 128Q180 150 104 142Q40 134 32 100Z" fill="#c9d6d0" /><path d="M56 122q30 8 60 9M70 132q30 6 56 6" stroke="#86a9b1" strokeWidth="2" fill="none" /><circle cx="72" cy="86" r="5" fill="#182e46" /><path d="M120 120Q130 156 168 160Q160 140 156 122Z" fill="#3b5c73" /><path d="M46 104q12 10 28 8" stroke="#182e46" strokeWidth="2.500" fill="none" strokeLinecap="round" />{[[112, 14, 9], [94, 6, 6], [132, 4, 7], [120, 26, 5]].map(([x, y, r], i) => <path key={i} className="flicker" d={star4(x, y, r)} fill="#f3dfb6" />)}</svg>;
}
