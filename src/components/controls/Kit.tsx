"use client";
import { useEffect, useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { PROGRAMME, SCORES, type ScoreId } from "@/audio/scores";
import { Stamp } from "@/components/collectibles/Stamp";
import { GiftArt } from "@/components/illustrations/GiftArt";
import { Snowflake } from "@/components/illustrations/Snowflake";
import { star4 } from "@/components/railway/Emblem";
import { Ticket } from "@/components/railway/Ticket";
import { useTravel } from "@/components/theatre/travel";
import { art } from "@/lib/art";
import { crystalName } from "@/lib/geometry/snowflake";
import { MAIN, STAMPS, STOPS } from "@/lib/route";
import { say } from "@/lib/say";
import { TRINKETS } from "@/lib/trinkets";
import { passenger, type SceneId, type StampId, useJourney } from "@/store/journey";
import { playCrystal } from "@/lib/playCrystal";
import { Folio } from "./Folio";

type Open = "map" | "case" | "radio" | "book" | null;
export function Kit() {
  const [open, setOpen] = useState<Open>(null), j = useJourney(), travel = useTravel(), stop = STOPS[j.scene];
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement).matches?.("input,textarea")) return; if (e.key === "m") { const v = useJourney.getState().volume; useJourney.getState().set({ volume: { ...v, mute: !v.mute } }); say(v.mute ? "Sound restored." : "Muted. The band will mime."); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  const items: [Exclude<Open, null>, string, string][] = [["map", "hud-map", "Railway map"], ["case", "suitcase", "Suitcase"], ["radio", "radio", "Sound"], ["book", "hud-book", "Handbook"]];
  return (
    <>
      {stop.home && <button className="key homeward" onClick={() => travel(stop.home!)}>← {stop.home === "village" ? "Village" : "Carriage"}</button>}
      <nav aria-label="Travelling kit"><ul className="kit">{items.map(([id, pic, label]) => (
        <li key={id}><button aria-label={id === "radio" && j.volume.mute ? "Sound, currently muted" : label} onClick={() => setOpen(id)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art(pic).src} alt="" />
          {id === "radio" && j.volume.mute && <svg viewBox="0 0 60 60" style={{ position: "absolute", inset: 0 }} aria-hidden><path d="M10 50L50 12" stroke="#a44843" strokeWidth="6" strokeLinecap="round" /></svg>}
          <span aria-hidden>{label}</span></button></li>))}</ul></nav>
      {open === "map" && <RailwayMap onClose={() => setOpen(null)} go={(s) => { setOpen(null); void travel(s); }} />}
      {open === "case" && <Suitcase onClose={() => setOpen(null)} />}
      {open === "radio" && <Wireless onClose={() => setOpen(null)} />}
      {open === "book" && <Handbook onClose={() => setOpen(null)} />}
    </>
  );
}

const SPOTS: Record<string, [number, number]> = { station: [138, 400], carriage: [250, 330], wonderland: [410, 190], village: [620, 250], clock: [800, 130], gift: [892, 330] };
const BRANCH: SceneId[] = ["gifts", "orchestra", "tree", "globes", "post", "lost", "bakery"];
function RailwayMap({ onClose, go }: { onClose(): void; go(s: SceneId): void }) {
  const { scene, visited, punched, midnight } = useJourney();
  const at = MAIN.indexOf(MAIN.includes(scene) ? scene : scene === "chocolate" ? "carriage" : scene === "finale" ? "clock" : "village");
  const open = (s: SceneId) => s === "station" || (punched && (visited.includes(s) || s === "carriage" || (s === "wonderland" && visited.includes("carriage")) || (s === "village" && visited.includes("wonderland")) || (s === "clock" && visited.includes("village")) || (s === "gift" && midnight)));
  const line = MAIN.map((s) => SPOTS[s]), curve = (pts: [number, number][]) => pts.reduce((d, [x, y], i) => i ? `${d}C${pts[i - 1][0] + 80} ${pts[i - 1][1]} ${x - 80} ${y} ${x} ${y}` : `M${x} ${y}`, "");
  return (
    <Folio title="The Line, as Presently Understood" onClose={onClose} wide>
      <div ref={(el) => { if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (SPOTS[MAIN[at]][0] / 1000) * el.scrollWidth - el.clientWidth / 2; }} style={{ overflowX: "auto", margin: "0 -0.4rem" }}>
        <div style={{ position: "relative", minWidth: 640, aspectRatio: "1000/520" }}>
          <svg viewBox="0 0 1000 520" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden>
            {[250, 500, 750].map((x) => <path key={x} d={`M${x} 0V520`} stroke="#8a6a4c" strokeWidth="1.5" opacity=".28" />)}<path d="M0 260H1000" stroke="#8a6a4c" strokeWidth="1.5" opacity=".28" />
            <g fill="none" stroke="#3f647b" strokeWidth="2.500" opacity=".55" strokeLinejoin="round">{[[330, 120, 44], [390, 96, 60], [470, 116, 46], [150, 250, 30], [198, 236, 36], [730, 78, 34]].map(([x, y, s], i) => <path key={i} d={`M${x - s} ${y + s * 0.8}L${x} ${y}L${x + s} ${y + s * 0.8}M${x - s * 0.24} ${y + s * 0.2}l${s * 0.14} ${s * 0.12}l${s * 0.1} ${-s * 0.1}l${s * 0.14} ${s * 0.12}`} />)}</g>
            <g fill="none" stroke="#3b5149" strokeWidth="2.200" opacity=".55">{[[60, 320], [96, 310], [130, 332], [330, 392], [366, 404], [300, 410], [930, 210], [960, 222]].map(([x, y], i) => <path key={i} d={`M${x} ${y}l-10 16h20ZM${x} ${y + 9}l-13 20h26ZM${x} ${y + 29}v7`} />)}</g>
            <path d="M430 330q60 -30 120 0t120 0q-10 40 -120 44T430 330Z" fill="#86a9b1" opacity=".25" /><text x="548" y="352" textAnchor="middle" fontFamily="EB Garamond" fontStyle="italic" fontSize="17" fill="#3f647b">Lake Perhaps</text>
            <path d={curve(line)} fill="none" stroke="#8a6a4c" strokeWidth="13" opacity=".25" /><path d={curve(line)} fill="none" stroke="#a48a68" strokeWidth="5" /><path d={curve(line)} fill="none" stroke="#f3e3c2" strokeWidth="2.500" strokeDasharray="9 9" />
            <path d={curve(line.slice(0, at + 1).length > 1 ? line.slice(0, at + 1) : [line[0], line[0]])} fill="none" stroke="#a44843" strokeWidth="6" />
            <g transform="translate(908 456)" fill="none" stroke="#8a6a4c" strokeWidth="2"><circle r="38" /><path d={star4(0, 0, 50)} fill="#a44843" stroke="none" /><text y="-52" textAnchor="middle" fontFamily="Cormorant Garamond" fontWeight="700" fontSize="20" fill="#8d3a36" stroke="none">N</text></g>
            <text x="170" y="486" textAnchor="middle" fontFamily="EB Garamond" fontStyle="italic" fontSize="17" fill="#8a6a4c">Monday (line closed)</text>
          </svg>
          {MAIN.map((s) => { const [x, y] = SPOTS[s], ok = open(s), here = at === MAIN.indexOf(s); return (
            <button key={s} disabled={!ok || scene === s} onClick={() => go(s)} aria-current={here ? "location" : undefined} style={{ position: "absolute", left: `${x / 10}%`, top: `${y / 5.2}%`, translate: "-50% -13px", width: "10.5rem", textAlign: "center", textShadow: "0 0 5px #efdfbd, 0 0 5px #efdfbd, 0 0 9px #efdfbd, 0 0 9px #efdfbd", color: ok ? "#4a302c" : "#a48a68" }}>
              <svg viewBox="-20 -20 40 40" width="26" height="26" style={{ display: "block", margin: "0 auto" }} aria-hidden><circle r="13" fill={here ? "#a44843" : ok ? "#f6ead0" : "#dcc79c"} stroke={ok ? "#a44843" : "#a48a68"} strokeWidth="4" />{here && <path d={star4(0, 0, 11)} fill="#f3dfb6" />}</svg>
              <span className="display" style={{ display: "block", fontWeight: 700, fontSize: "1.12rem", lineHeight: 1.05, textDecoration: ok && scene !== s ? "underline" : "none", textDecorationThickness: 1, textUnderlineOffset: 3 }}>{ok ? STOPS[s].name : "Not yet"}</span>
              <span style={{ fontStyle: "italic", fontSize: "0.92rem" }}>{here ? "you are here" : ok ? STOPS[s].note : ""}</span>
            </button>); })}
        </div>
      </div>
      {visited.includes("village") && punched && <p style={{ textAlign: "center", fontSize: "1.1rem", marginTop: "0.4rem" }}><span className="signage" style={{ fontSize: "0.8rem", color: "#3b5149" }}>Village tram: </span>{BRANCH.map((s, i) => <span key={s}>{i > 0 && " · "}<button className="link" disabled={scene === s} onClick={() => go(s)}>{STOPS[s].name.replace("The ", "")}</button></span>)}</p>}
    </Folio>
  );
}

const H = ({ children }: { children: React.ReactNode }) => <h3 className="signage" style={{ color: "#3b5149", fontSize: "0.9rem", margin: "1.5rem 0 0.6rem", borderBottom: "1px solid #b9996a", paddingBottom: 3 }}>{children}</h3>;
function Suitcase({ onClose }: { onClose(): void }) {
  const j = useJourney(), [pick, setPick] = useState<number | null>(null);
  return (
    <Folio title={`The Luggage of ${passenger(j.name)}`} onClose={onClose}>
      {j.ticket > 0 && <Ticket name={j.name} number={j.ticket} punched={j.punched} style={{ width: "min(27rem,100%)", margin: "1rem auto 0", display: "block", rotate: "-1.5deg", filter: "drop-shadow(0 5px 8px rgba(60,40,20,.4))" }} />}
      <H>Passport</H>
      <ul style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem 0.7rem", justifyContent: "center" }}>{(Object.keys(STAMPS) as StampId[]).map((s) => <li key={s}><Stamp id={s} size={104} blank={!j.stamps.includes(s)} /></li>)}</ul>
      <H>Crystals, still cold</H>
      {j.crystals.length ? <ul style={{ display: "flex", flexWrap: "wrap", gap: "0.7rem" }}>{j.crystals.map((c, i) => <li key={i}><button onClick={() => { setPick(i); void playCrystal(c); }} aria-label={`Hear ${crystalName(c)}`} style={{ background: "radial-gradient(#24506c,#173850)", borderRadius: "50%", border: "4px solid #c6a36c", display: "block", outlineOffset: 4 }}><Snowflake c={c} size={92} className={pick === i ? "spin" : ""} /></button><p style={{ textAlign: "center", fontStyle: "italic", fontSize: "0.95rem", width: 100, lineHeight: 1.1, marginTop: 4 }}>{crystalName(c)}</p></li>)}</ul> : <Empty>Nothing yet. They grow in the wonderland, under glass.</Empty>}
      <H>Impossible gifts</H>
      {j.gifts.length ? <ul style={{ display: "flex", flexWrap: "wrap", gap: "0.8rem" }}>{j.gifts.map((g, i) => <li key={i} style={{ width: 150, textAlign: "center" }}><GiftArt {...g} size={140} /><p style={{ lineHeight: 1.15, fontStyle: "italic" }}>{g.name}</p></li>)}</ul> : <Empty>The Department is open whenever you are.</Empty>}
      <H>Oddments</H>
      {j.trinkets.length || j.drink || j.letters.length || j.biscuits.length ? <ul style={{ fontSize: "1.12rem", lineHeight: 1.35 }}>
        {j.trinkets.map((t) => <li key={t} style={{ display: "flex", gap: "0.8rem", alignItems: "center", margin: "0.35rem 0" }}>{ }<img src={art(TRINKETS[t]?.art ?? "suitcase").src} alt="" width={52} height={52} style={{ objectFit: "contain", width: 52, height: 52 }} /><span><b style={{ fontWeight: 500 }}>{TRINKETS[t]?.name ?? t}.</b> <i>{TRINKETS[t]?.line}</i></span></li>)}
        {j.drink && <li>An empty cup that once held <i>{j.drink}</i>.</li>}{j.letters.length > 0 && <li>{j.letters.length === 1 ? "One posted letter" : `${j.letters.length} posted letters`}, sealed. They have not left this device.</li>}
        {j.biscuits.map((b, i) => <li key={i}><i>{b.name}</i>, gingerbread{b.escaped ? ", last seen running north" : ""}.</li>)}
      </ul> : <Empty>Lint, optimism, and one glove.</Empty>}
      {j.secrets.length > 0 && <p style={{ marginTop: "1.2rem", textAlign: "center", fontStyle: "italic", color: "#6b4438" }}>The lining of the case rattles. {j.secrets.length === 1 ? "One secret is" : `${j.secrets.length} secrets are`} sewn into it.</p>}
    </Folio>
  );
}
const Empty = ({ children }: { children: React.ReactNode }) => <p style={{ fontStyle: "italic", color: "#8a6a4c", fontSize: "1.08rem" }}>{children}</p>;

function Wireless({ onClose }: { onClose(): void }) {
  const { volume, set, scene } = useJourney(), [on, setOn] = useState<ScoreId | null>(null), [held, setHeld] = useState(false), back = useRef(STOPS[scene].music);
  const stopHere = () => { if (on && back.current) engine.play(back.current, { when: "now" }); setOn(null); };
  useEffect(() => () => { engine.setPaused(false); }, []);
  return (
    <Folio title="The Wireless" onClose={() => { stopHere(); onClose(); }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(15rem,1fr))", gap: "1rem 2.2rem", marginTop: "1rem", fontSize: "1.1rem" }}>
        {(["music", "fx"] as const).map((k) => <label key={k}><span className="signage" style={{ fontSize: "0.88rem", color: "#3b5149" }}>{k === "music" ? "The band" : "Doors, spoons & steam"}</span><input type="range" className="range" min={0} max={1} step={0.05} value={volume[k]} onChange={(e) => { set({ volume: { ...volume, [k]: Number(e.target.value) } }); if (k === "fx") engine.fx("bell", { v: 0.3 }); }} /></label>)}
      </div>
      <div style={{ display: "flex", gap: "0.8rem", marginTop: "1rem", flexWrap: "wrap" }}>
        <button className="key red" aria-pressed={volume.mute} onClick={() => set({ volume: { ...volume, mute: !volume.mute } })}>{volume.mute ? "Unmute" : "Mute everything"}</button>
        <button className="key" aria-pressed={held} onClick={() => { engine.setPaused(!held); setHeld(!held); }}>{held ? "Resume the band" : "Pause the band"}</button>
      </div>
      <h3 className="signage" style={{ color: "#3b5149", fontSize: "0.9rem", margin: "1.6rem 0 0.4rem", borderBottom: "1px solid #b9996a", paddingBottom: 3 }}>Programme of music</h3>
      <ol style={{ columns: "19rem 2", columnGap: "2.4rem" }}>{PROGRAMME.map((id, i) => { const s = SCORES[id], me = on === id; return <li key={id} style={{ breakInside: "avoid" }}><button onClick={() => { if (me) { stopHere(); return; } setOn(id); setHeld(false); engine.setPaused(false); void engine.wake(); engine.play(id, { when: "now" }); }} aria-pressed={me} style={{ display: "flex", width: "100%", textAlign: "left", gap: "0.8rem", padding: "0.4rem 0", alignItems: "baseline" }}><span className="display" style={{ color: "#a44843", fontSize: "1.3rem", width: "1.4rem", fontWeight: 700 }}>{me ? "♪" : i + 1}</span><span><span className="display" style={{ fontSize: "1.3rem", fontWeight: 700, color: me ? "#a44843" : undefined }}>{s.title}</span><span style={{ display: "block", fontStyle: "italic", lineHeight: 1.1 }}>{s.subtitle}</span></span></button></li>; })}</ol>
      <p style={{ marginTop: "1rem", fontStyle: "italic", color: "#6b4438" }}>Every note is written for this railway and played by instruments built inside your browser. Press M to mute at any time.</p>
    </Folio>
  );
}

const Rule = ({ on, flip, title, text }: { on: boolean; flip(): void; title: string; text: string }) => (
    <li style={{ display: "flex", gap: "1.1rem", alignItems: "center", padding: "0.7rem 0", borderBottom: "1px dotted #b9996a" }}>
      <button role="switch" aria-checked={on} aria-label={title} onClick={() => { flip(); engine.fx("click"); }} style={{ flex: "none", width: 44, height: 76 }}><svg viewBox="0 0 44 76" aria-hidden><rect x="3" y="3" width="38" height="70" rx="6" fill="#c6a36c" stroke="#7d6238" strokeWidth="2.500" /><rect x="16" y="18" width="12" height="40" rx="6" fill="#4a302c" /><path d={on ? "M22 38L22 14" : "M22 38L22 62"} stroke="#e8d8b9" strokeWidth="7" strokeLinecap="round" /><circle cx="22" cy={on ? 14 : 62} r="8" fill={on ? "#728a73" : "#a44843"} /></svg></button>
      <div><b className="display" style={{ fontSize: "1.35rem", fontWeight: 700 }}>{title}</b><p style={{ lineHeight: 1.25, fontSize: "1.08rem" }}>{text}</p></div></li>);
function Handbook({ onClose }: { onClose(): void }) {
  const { calm, hints, set, forget } = useJourney(), [sure, setSure] = useState(false), travel = useTravel();
  return (
    <Folio title="The Conductor's Handbook" onClose={onClose}>
      <ul>
        <Rule on={calm} flip={() => set({ calm: !calm })} title="Calm travel" text="Stills the snow, the swaying and the page turns. The music is unaffected." />
        <Rule on={hints} flip={() => set({ hints: !hints })} title="Label everything" text="Paper tags appear on whatever can be touched. No shame in it." />
      </ul>
      <p style={{ margin: "1rem 0", fontSize: "1.1rem", lineHeight: 1.4 }}><b style={{ fontWeight: 500 }}>Finding one&apos;s way.</b> Everything that glows when approached can be touched. On a small window, drag the scenery sideways. Tab and Enter work throughout, arrow keys turn every dial, and M mutes the band.</p>
      <p style={{ margin: "1rem 0", fontSize: "1.1rem", lineHeight: 1.4 }}><b style={{ fontWeight: 500 }}>Privacy of passengers.</b> Names, letters and luggage are kept on this device only.</p>
      <button className="key red" onClick={() => { if (!sure) { setSure(true); return; } forget(); onClose(); void travel("station"); }}>{sure ? "Yes, empty the suitcase" : "Begin again from nothing"}</button>
      {sure && <span style={{ marginLeft: "1rem", fontStyle: "italic" }}>This discards every souvenir.</span>}
    </Folio>
  );
}
