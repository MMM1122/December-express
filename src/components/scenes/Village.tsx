"use client";
import { useEffect, useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { Penguin } from "@/components/characters/Penguin";
import { TreeDressing } from "@/components/illustrations/TreeDressing";
import { Snow, Steam } from "@/components/theatre/Snow";
import { Art, Hot, Layer, Stage, } from "@/components/theatre/Stage";
import { useTravel } from "@/components/theatre/travel";
import { award, discover } from "@/lib/award";
import { say } from "@/lib/say";
import { type SceneId, useJourney } from "@/store/journey";

const GRUMBLES = ["I have written to spring. Spring has not replied.", "It is always the same. Daffodils, then puddles, then me, a hat.", "Clause four: no thawing before noon.", "I am not cold. I am principled.", "They call it a season. I call it a coup."];
const ELVES = ["Mind the parcels!", "I am late for a meeting about lateness.", "Have you seen a ladder? About so high?", "We are extremely busy being cheerful."];

export function Village() {
  const { tree, midnight } = useJourney(), travel = useTravel();
  const [grump, setGrump] = useState(0), [toy, setToy] = useState(0), [back, setBack] = useState(0), [rewind, setRewind] = useState(false), [horse, setHorse] = useState(false), [refuse, setRefuse] = useState(0), [hop, setHop] = useState<[number, number]>([-1, 0]), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { award("village"); engine.warm(["toys", "penguins"], ["door", "bell", "step"]); const t = setInterval(() => setToy((n) => n + 1), 34000), a = setTimeout(() => setToy(1), 5000); return () => { clearInterval(t); clearTimeout(a); clearTimeout(timer.current); }; }, []);
  useEffect(() => { const s = useJourney.getState(); if (s.visited.filter((v) => ["gifts", "orchestra", "tree", "post", "lost", "globes", "bakery"].includes(v)).length === 0) { const t = setTimeout(() => say("North Pole! All change, or stay exactly as you are. Every door with a light in it is open."), 2400); return () => clearTimeout(t); } }, []);
  const enter = (to: SceneId) => { engine.fx("step", { v: 0.4 }); void travel(to); };
  const unwind = () => {
    if (rewind) return; const n = back + 1; setBack(n); engine.fx("ratchet", { v: 0.6, rate: 0.7 }); engine.pluck("chime", 72 - n * 2, 0.3, 2);
    if (n < 5) { if (n === 2) say("The hands go backwards. Nobody has ever said they could not."); return; }
    setRewind(true); engine.fx("gears", { v: 0.6, rate: 0.6 }); engine.fx("wind", { v: 0.4 }); discover("rewind", "It is, briefly, yesterday. The snow would like its height back.");
    timer.current = setTimeout(() => { setRewind(false); setBack(0); engine.fx("bell", { v: 0.4 }); say("And today resumes. Please check that you have the same number of memories."); }, 15000);
  };
  const elf = (i: number) => { setHop(([, k]) => [i, k + 1]); engine.fx("bell", { v: 0.22, rate: 1.5 + i * 0.1 }); say(ELVES[(i + hop[1]) % ELVES.length]); };
  const minute = -30 - back * 144, hour = -2.5 - back * 12;

  return (
    <Stage focus={800} backdrop="#4a4460" className={rewind ? "rewind" : ""}>
      <Layer depth={4}><Art name="village-sky" eager /><div style={{ position: "absolute", left: -80, top: -30, width: 1760, height: 700, transition: "opacity 3s", opacity: rewind ? 1 : 0, background: "radial-gradient(circle at 26% 46%,#fff0c8 0 46px,rgba(255,226,160,.75) 50px,rgba(240,180,130,.5) 26%,rgba(190,150,160,.35) 60%,transparent 90%)" }} /></Layer>
      <Layer depth={9}><Art name="village-hills" eager /></Layer>
      <Layer depth={15}>
        <Building x={190} y={514} s={0.62} name="b-halt" w={260} h={246} label="North Pole Station" onClick={() => enter("wonderland")} />
        <Building x={396} y={514} s={0.62} name="b-lost" w={190} h={266} label="Lost & Found" onClick={() => enter("lost")} />
        <Building x={1010} y={514} s={0.9} name="b-tower" w={170} h={596} label={midnight ? "The clock that struck midnight" : "The clock that refuses midnight"} onClick={() => enter("clock")}>
          <svg viewBox="-40 -40 80 80" style={{ position: "absolute", left: -40, top: -389, width: 80, height: 80 }} aria-hidden><g stroke="#352026" strokeLinecap="round"><path d="M0 4V-19" strokeWidth="4.500" style={{ transform: `rotate(${midnight && !back ? 0 : hour}deg)`, transition: "transform .8s" }} /><path d="M0 6V-31" strokeWidth="3" style={{ transform: `rotate(${midnight && !back ? 0 : minute}deg)`, transition: "transform .8s" }} /></g><circle r="3.500" fill="#352026" /></svg>
        </Building>
        <Hot x={974} y={164} w={72} h={72} label="The clock face, turned backwards" hint={back > 0} onClick={unwind} style={{ borderRadius: "50%" }} />
        <Building x={1232} y={514} s={0.66} name="b-globes" w={170} h={258} label="The Snow Globe Shop" onClick={() => enter("globes")} />
      </Layer>
      <Layer depth={21}><Art name="village-back" eager />
        <Walker elf={1} y={556} from={260} to={700} t={46} s={0.62} hop={hop} i={0} onClick={() => elf(0)} /><Walker elf={3} y={560} from={1330} to={1180} t={30} s={0.6} hop={hop} i={3} onClick={() => elf(3)} />
        <Building x={486} y={604} s={0.74} name="b-post" w={180} h={264} label="The Christmas Post Office" onClick={() => enter("post")} /><Building x={1116} y={604} s={0.76} name="b-bakery" w={220} h={220} label="The Gingerbread Bakery" onClick={() => enter("bakery")}><Steam x={62} y={-222} n={4} t={5.5} dx={-30} dy={-150} s={0.5} o={0.6} /></Building></Layer>
      <Layer depth={27}><Art name="village-mid" eager />
        {[425, 656, 957, 1189].map((x, i) => <i key={x} className="flicker" style={{ position: "absolute", left: x - 70, top: 510, width: 140, height: 140, animationDelay: `${-i}s`, background: "radial-gradient(circle,rgba(255,214,140,.6),transparent 65%)" }} />)}</Layer>
      <Layer depth={33}>
        <Building x={252} y={746} s={0.86} name="b-factory" w={380} h={390} label="The Department of Impossible Gifts" onClick={() => enter("gifts")}><Steam x={-140} y={-290} n={5} t={6} dx={-40} dy={-190} s={0.7} /><Steam x={-100} y={-262} n={4} t={5} dx={-50} dy={-150} s={0.5} /><div className="cuckoo"><div><Art name="elf-2" x={-22} y={-24} s={0.8} /></div></div></Building>
        <Building x={1356} y={746} s={0.86} name="b-theatre" w={380} h={360} label="The Terribly Serious Orchestra" onClick={() => enter("orchestra")} />
        <Building x={800} y={724} s={0.8} name="great-tree" w={360} h={660} label={tree.lit ? "Your Christmas tree" : "The Christmas tree, undecorated"} onClick={() => enter("tree")}><TreeDressing tree={tree} /></Building>
      </Layer>
      <Snow amount={0.65} wind={0.35} near={false} className={rewind ? "upward" : ""} />
      <Layer depth={42}><Art name="village-ground" eager />
        <Hot x={432} y={644} w={196} h={184} label={horse ? "The carousel, at a gallop" : "The carousel"} onClick={() => { setHorse(!horse); engine.fx("spring", { v: 0.4 }); [79, 83, 86, 91].forEach((m, i) => engine.pluck("musicbox", m, 0.35, 1, i * 0.16)); }}><Carousel fast={horse} back={rewind} /></Hot>
        <Walker elf={2} y={764} from={690} to={1040} t={38} s={0.86} hop={hop} i={1} onClick={() => elf(1)} />
        {toy > 0 && <div key={toy} style={{ position: "absolute", left: 0, top: 793, animation: `toy 16s linear both ${rewind ? "reverse" : ""}` }}><div style={{ position: "absolute" }} className="rattle"><Art name="toy-train" /><Steam x={34} y={-4} n={3} t={2.4} dx={-90} dy={-50} s={0.2} /></div></div>}
        <Hot x={700} y={820} w={200} h={40} label="The little railway" hint={false} onClick={() => { setToy((n) => n + 1); engine.fx("whistle", { v: 0.18, rate: 1.9 }); discover("toytrain", "The four o'clock to the other side of the square. It is never late, having nowhere to be."); }} />
        <Hot x={1090} y={762} w={104} h={134} label="A snowman with a grievance" onClick={() => { setGrump(grump + 1); engine.fx("step", { v: 0.4, rate: 0.7 }); discover("snowman", GRUMBLES[grump % GRUMBLES.length]); }}><div key={grump} style={{ transformOrigin: "46px 124px", animation: grump ? "huff .6s both" : undefined }}><Art name="snowman" x={16} y={13} s={0.8} /></div></Hot>
      </Layer>
      <Layer depth={62}>
        <Hot x={1474} y={704} w={90} h={130} label={refuse ? "The penguin who will not" : "Somebody behind the tree"} hint={refuse > 0} onClick={() => { setRefuse(refuse + 1); engine.pluck("clarinet", 58, 0.3, 0.3); engine.pluck("clarinet", 57, 0.3, 0.7, 0.35); discover("refuser", ["I do not do matinées.", "I was asked to clap on the beat. ON the beat. I have standards.", "Tell them I am resting. For eleven years.", "Fine. One note. No, I have changed my mind."][refuse % 4]); }}><div style={{ position: "absolute", transition: "transform .6s", transform: refuse ? "translate(-62px,0)" : "translate(14px,8px)" }}><Penguin who="bell" x={48} y={122} s={0.84} mood={refuse ? "cross" : "aside"} /></div></Hot>
        <Art name="village-front" eager />
      </Layer>
      <Snow amount={0.35} wind={0.7} className={rewind ? "upward" : ""} />
    </Stage>
  );
}
/** A building is its own doorway: feet at (x, y), touched anywhere. */
function Building({ x, y, s, name, w, h, label, onClick, children }: { x: number; y: number; s: number; name: string; w: number; h: number; label: string; onClick(): void; children?: React.ReactNode }) {
  return <Hot x={x - (w * s) / 2} y={y - h * s} w={w * s} h={h * s} label={label} onClick={onClick} className="building"><div style={{ position: "absolute", left: (w * s) / 2, top: h * s, transform: `scale(${s})`, transformOrigin: "0 0" }}><Art name={name} />{children}</div></Hot>;
}
function Walker({ elf, y, from, to, t, s, hop, i, onClick }: { elf: number; y: number; from: number; to: number; t: number; s: number; hop: [number, number]; i: number; onClick(): void }) {
  return <div className="walker" style={{ position: "absolute", top: y, left: 0, "--from": `${from}px`, "--to": `${to}px`, "--t": `${t}s`, "--turn": to > from ? 1 : -1 } as React.CSSProperties}><Hot x={0} y={-66 * s} w={54 * s} h={78 * s} label="A busy elf" onClick={onClick} hint={false}><div className="turner"><div key={hop[0] === i ? hop[1] : 0} style={{ position: "absolute", animation: hop[0] === i ? "hop .5s both" : undefined }}><div className="waddle"><Art name={`elf-${elf}`} y={12 * s} s={s} /></div></div></div></Hot></div>;
}
function Carousel({ fast, back }: { fast: boolean; back: boolean }) {
  const T = fast ? 4.5 : 15;
  return (
    <div style={{ position: "absolute", left: 98, top: 176, transform: "scale(.8)", transformOrigin: "0 0" }}>
      <Art name="carousel-base" />
      {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="orbit" style={{ position: "absolute", top: -96, animationDuration: `${T}s`, animationDelay: `${(-i * T) / 6}s`, animationDirection: back ? "reverse" : undefined } as React.CSSProperties}><div className="bob" style={{ "--b": "-13px", "--t": `${T / 5}s`, animationDelay: `${-i * 0.4}s` } as React.CSSProperties}><i style={{ position: "absolute", left: 20, top: -70, width: 3.5, height: 140, background: "linear-gradient(90deg,#f0d79c,#a67c45)" }} /><Art name={i % 2 ? "horse-1" : "horse-2"} /></div></div>)}
      <Art name="carousel-top" />
    </div>
  );
}
