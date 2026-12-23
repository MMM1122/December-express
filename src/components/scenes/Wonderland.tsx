"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { type Crystal, crystalSong } from "@/audio/scores";
import { Dial } from "@/components/controls/Dial";
import { Snowflake } from "@/components/illustrations/Snowflake";
import { CloseUp, Onward } from "@/components/theatre/CloseUp";
import { Snow, Steam } from "@/components/theatre/Snow";
import { Art, Hot, Layer, Stage, usePortrait } from "@/components/theatre/Stage";
import { useTravel } from "@/components/theatre/travel";
import { award, discover } from "@/lib/award";
import { crystalName, FOLDS, FORMS, rarity } from "@/lib/geometry/snowflake";
import { playCrystal } from "@/lib/playCrystal";
import { say } from "@/lib/say";
import { useJourney } from "@/store/journey";

export function Wonderland() {
  const portrait = usePortrait(), travel = useTravel(), [near, setNear] = useState(false), [who, setWho] = useState(0), [pass, setPass] = useState(0), [ripple, setRipple] = useState(0), calm = useJourney((s) => s.calm);
  useEffect(() => {
    if (useJourney.getState().crystals.length === 0) { const t = setTimeout(() => say("The train has stopped to admire the view. There is a curious instrument standing on the shore."), 2600); return () => clearTimeout(t); }
  }, []);
  // our own train, seen from far away: a slow crossing every so often
  useEffect(() => { if (calm) return; const go = () => { setPass((n) => n + 1); engine.fx("whistle", { v: 0.07, rate: 0.8, pan: -0.6, delay: 3 }); }; const a = setTimeout(go, 3500), b = setInterval(go, 52000); return () => { clearTimeout(a); clearInterval(b); }; }, [calm]);
  const lights = () => { setRipple((n) => n + 1); [50, 57, 62, 64, 69, 74, 76, 81].forEach((m, i) => engine.pluck("strings", m, 0.22, 2.6 - i * 0.12, i * 0.13)); [86, 88, 93].forEach((m, i) => engine.pluck("celesta", m, 0.22, 1.4, 1 + i * 0.16)); };
  const owl = () => { setWho(who + 1); engine.pluck("bassoon", 55, 0.35, 0.35); engine.pluck("bassoon", 52, 0.4, 0.8, 0.5); if (who === 2) discover("owl"); say(["Who?", "Who?", "No, honestly. Who? It has been bothering him all night.", "Whom, then."][Math.min(3, who)]); };
  return (
    <>
      <Stage focus={portrait ? 850 : 800} backdrop="#182e46">
        <Layer depth={4}><Art name="wonder-sky" eager /></Layer>
        <Layer depth={8}><div key={ripple} style={{ position: "absolute", animation: ripple ? "flare 5s both" : undefined }}><div className="aurora" style={{ "--t": "17s" } as React.CSSProperties}><Art name="aurora-1" x={40} y={40} s={1.05} /></div><div className="aurora" style={{ "--t": "23s", animationDelay: "-9s" } as React.CSSProperties}><Art name="aurora-2" x={180} y={120} /></div></div>
          <Hot x={560} y={90} w={820} h={250} label="The northern lights" onClick={lights} hint={false} /></Layer>
        <Layer depth={12}><Art name="wonder-far" eager /></Layer>
        <Layer depth={20}><Art name="wonder-viaduct" eager />{pass > 0 && <div key={pass} style={{ position: "absolute", left: 0, top: 499 - 222 * 0.17, animation: "crossing 34s linear both" }}><div style={{ position: "absolute", transform: "scale(.17)", transformOrigin: "0 0" }}><Art name="train" />{[1070, 1146, 1222].map((x) => <Art key={x} name="wheel-big" x={x} y={186} />)}<Steam x={1297} y={6} n={7} t={5} dx={-460} dy={-150} s={1.5} /></div></div>}</Layer>
        <Layer depth={26}><Art name="wonder-lake" eager />
          <div className="herd"><Art name="deer-1" x={0} y={574} s={0.62} /><Art name="deer-2" x={150} y={592} s={0.5} /><Art name="deer-1" x={250} y={598} s={0.44} /></div></Layer>
        <Snow amount={0.45} wind={0.15} near={false} />
        <Layer depth={48}><Art name="wonder-shore" eager />
          <Hot x={1428} y={330} w={80} h={96} label="An owl with a question" onClick={owl} hint={who > 0}><div key={who} style={{ position: "absolute", transformOrigin: "40px 90px", animation: who ? "hop .5s both" : undefined }}><Art name="owl" s={0.78} /><svg viewBox="0 0 100 120" style={{ position: "absolute", width: 78, height: 94 }} aria-hidden><g className="blink" style={{ transformOrigin: "50px 44px", animation: "blink 6s infinite" }}><circle cx="36" cy="45" r="5" fill="#182637" /><circle cx="64" cy="45" r="5" fill="#182637" /></g></svg></div></Hot>
          {!near && <><i style={{ position: "absolute", left: 640, top: 380, width: 420, height: 420, background: "radial-gradient(circle,rgba(243,223,182,.3),transparent 65%)" }} className="flicker" /><Hot x={672} y={404} w={352} h={436} label="The Crystallograph" onClick={() => { setNear(true); engine.fx("gears", { v: 0.4 }); }}><Art name="crystallograph" x={-4} y={24} s={0.48} /><div className="spin" style={{ position: "absolute", left: 178 - 82, top: 163 - 82, "--t": "50s" } as React.CSSProperties}><Snowflake c={{ symmetry: 6, depth: 4, rotation: 0, complexity: 0.5, form: 0, size: 0.8, seed: 1224 }} size={164} /></div></Hot></>}
        </Layer>
      </Stage>
      {!near && <Onward onClick={() => travel("village")}>Continue to the North Pole</Onward>}
      {near && <Crystallograph onClose={() => setNear(false)} />}
    </>
  );
}

function Crystallograph({ onClose }: { onClose(): void }) {
  const { seed, crystals, set } = useJourney(), [n, setN] = useState(0), [sung, setSung] = useState(0), [frozen, setFrozen] = useState(0), [picked, setPicked] = useState<number | null>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [k, setK] = useState({ fold: 2, depth: 4, rot: 0, complexity: 0.5, form: 0, size: 0.7 });
  const c = useMemo<Crystal>(() => ({ symmetry: FOLDS[k.fold], depth: k.depth, rotation: k.rot, complexity: k.complexity, form: k.form, size: k.size, seed: (seed + n * 7919) >>> 0 }), [k, n, seed]);
  const song = useMemo(() => crystalSong(c), [c]), rare = rarity(c), full = crystals.length >= 24;
  const put = (p: Partial<typeof k>) => { setK((v) => ({ ...v, ...p })); setFrozen(0); setPicked(null); clearTimeout(timer.current); timer.current = setTimeout(() => engine.pluck("celesta", 72 + ((p.fold ?? 0) * 2 + (p.depth ?? 0) * 3 + (p.form ?? 0) * 5) % 13, 0.22, 0.8), 60); };
  useEffect(() => () => clearTimeout(timer.current), []);
  const sing = () => { setSung((s) => s + 1); void playCrystal(c); if (rare) discover(`rare-${rare.id}`); };
  const freeze = () => {
    if (frozen) return; setFrozen(1); engine.fx("click", { v: 0.4 }); engine.fx("sparkle", { v: 0.6 }); [96, 91, 88, 84].forEach((m, i) => engine.pluck("glock", m, 0.18, 1, i * 0.07));
    set({ crystals: [...crystals, c].slice(-24) }); award("snowflake");
    if (rare) { discover(`rare-${rare.id}`); say(`${rare.name}. The instrument has never produced one of these. It is blushing.`); } else if (crystals.length === 0) say("Frozen, named and packed. It will sing whenever it is asked.");
  };
  const beat = 60 / song.bpm;
  return (
    <CloseUp tone="frost" label="The Crystallograph" onClose={onClose} land={[1240, 880]} port={[760, 1330]}>{(p) => <>
      <div style={{ position: "absolute", left: p ? 0 : 20, top: p ? 10 : 44 }}>
        <div style={{ position: "absolute", left: 180, top: 90, width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle at 50% 45%,#2c5b78,#16324a 70%,#0f2337)" }} /><Art name="lens-glass" x={170} y={80} />
        <div key={`${sung}`} style={{ position: "absolute", left: 180, top: 90, width: 400, height: 400 }}>
          {sung > 0 && song.notes.slice(0, 48).map((s, i) => <i key={i} className="ring" style={{ animationDelay: `${(s.t * beat).toFixed(2)}s`, "--q": 0.35 + ((s.m - 48) / 60) } as React.CSSProperties} />)}
          <div className="spin" style={{ position: "absolute", inset: 14, "--t": k.rot < 0 ? "90s" : "110s", animationDirection: k.rot < 0 ? "reverse" : "normal" } as React.CSSProperties}><div className={frozen ? "freeze" : ""} style={{ width: "100%", height: "100%" }}><Snowflake c={c} size="100%" color={rare ? "#f6e2b0" : "#eef3ec"} label={`${crystalName(c)}: ${c.symmetry} points, ${FORMS[c.form]} form`} /></div></div>
        </div>
        <Art name="lens-shine" x={170} y={80} />
        <Art name="crystallograph" />
        {([["Symmetry", k.fold, 0, 5, 1, `${FOLDS[k.fold]} points`, "fold"], ["Branches", k.depth, 0, 5, 1, ["none", "shy", "some", "many", "lavish", "reckless"][k.depth], "depth"], ["Rotation", k.rot, -1, 1, 0.1, k.rot === 0 ? "still" : k.rot < 0 ? "widdershins" : "sunwise", "rot"], ["Complexity", k.complexity, 0, 1, 0.05, ["plain", "neat", "fancy", "baroque"][Math.min(3, Math.floor(k.complexity * 4))], "complexity"], ["Structure", k.form, 0, 3, 1, FORMS[k.form], "form"], ["Size", k.size, 0, 1, 0.1, k.size > 0.66 ? "alto" : k.size > 0.33 ? "soprano" : "piccolo", "size"]] as const).map(([label, v, min, max, step, text, key], i) => (
          <Dial key={key} x={112 + i * 107} y={686} size={70} value={v} min={min} max={max} step={step} label={label} text={text} onChange={(x) => put({ [key]: x })} />))}
      </div>
      <div style={{ position: "absolute", left: p ? 20 : 790, top: p ? 900 : 120, width: p ? 720 : 430, textAlign: "center" }}>
        <p className="signage" style={{ fontSize: 20, color: rare ? "#f3dfb6" : "#86a9b1" }}>{rare ? "Exceedingly rare" : "Now under glass"}</p>
        <p className="display" aria-live="polite" style={{ fontSize: p ? 46 : 50, lineHeight: 1.05, color: "#f3e3c2", margin: "8px 0 24px" }}>{picked !== null && crystals[picked] ? crystalName(crystals[picked]) : crystalName(c)}</p>
        <div style={{ display: "flex", flexDirection: p ? "row" : "column", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: p ? "16px 20px" : 18 }}>
          <button className="key red" style={{ fontSize: 27 }} onClick={sing}>Hear it sing</button>
          <button className="key" style={{ fontSize: 27 }} disabled={!!frozen} onClick={freeze}>{frozen ? "Frozen and packed" : "Freeze this crystal"}</button>
          <button className="key cream" style={{ fontSize: 23 }} onClick={() => { setN(n + 1); setFrozen(0); setPicked(null); engine.fx("wind", { v: 0.3 }); engine.fx("sparkle", { v: 0.25, delay: 0.2 }); }}>Breathe on the glass</button>
        </div>
        {crystals.length > 0 && <div style={{ marginTop: p ? 22 : 44 }}><p className="printed" style={{ fontSize: 24, marginBottom: 10 }}>{full ? "The case is full. The newest replace the oldest." : "Your collection"}</p>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10 }}>{crystals.slice(-8).map((x, i) => { const at = Math.max(0, crystals.length - 8) + i; return <button key={at} aria-label={`Hear ${crystalName(x)}`} onClick={() => { setPicked(at); void playCrystal(x); }} style={{ width: 80, height: 80, borderRadius: "50%", border: `3px solid ${picked === at ? "#f3dfb6" : "#7d6238"}`, background: "radial-gradient(#24506c,#122a3f)" }}><Snowflake c={x} size={74} /></button>; })}</div></div>}
      </div>
    </>}</CloseUp>
  );
}
