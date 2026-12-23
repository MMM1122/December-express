"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { type Crystal, giftSong } from "@/audio/scores";
import { Souvenir } from "@/components/collectibles/Souvenir";
import { Stamp } from "@/components/collectibles/Stamp";
import { GiftArt } from "@/components/illustrations/GiftArt";
import { Snowflake } from "@/components/illustrations/Snowflake";
import { star4 } from "@/components/railway/Emblem";
import { Ticket } from "@/components/railway/Ticket";
import { CloseUp } from "@/components/theatre/CloseUp";
import { Snow } from "@/components/theatre/Snow";
import { Art, Bench, Hot, Layer, Stage } from "@/components/theatre/Stage";
import { useTravel } from "@/components/theatre/travel";
import { art } from "@/lib/art";
import { hand, takePng, takeSvg } from "@/lib/exporting";
import { giftLine, giftTitle } from "@/lib/gifts";
import { FOLDS } from "@/lib/geometry/snowflake";
import { toMidi } from "@/lib/midi";
import { playCrystal } from "@/lib/playCrystal";
import { rand } from "@/lib/random";
import { say } from "@/lib/say";
import { passenger, useJourney } from "@/store/journey";

type Slot = [x: number, y: number, w: number, tilt: number];
const LAND: Record<string, Slot> = { ticket: [30, 150, 420, -7], crystal: [462, 40, 210, 0], gift: [654, 6, 250, 3], bell: [906, 60, 130, 0], poster: [1080, 64, 236, 6], tune: [150, 430, 300, 0], passport: [1040, 470, 320, -5] };
const PORT: Record<string, Slot> = { ticket: [24, 30, 440, -5], poster: [500, 24, 226, 5], gift: [30, 268, 260, -3], crystal: [288, 280, 190, 0], bell: [560, 380, 130, 0], tune: [30, 580, 270, 0], passport: [420, 610, 310, -4] };
const VOICE: Record<string, string> = { celesta: "celesta", musicbox: "musical box", vibes: "vibraphone", piano: "piano" };

export function FirstGift() {
  const j = useJourney(), travel = useTravel(), who = passenger(j.name), poster = useRef<SVGSVGElement>(null), stop = useRef<(() => void) | null>(null), turn = useRef(0);
  const [phase, setPhase] = useState<"shut" | "untied" | "open">("shut"), [view, setView] = useState<"poster" | "card" | null>(null), [playing, setPlaying] = useState(false), [busy, setBusy] = useState(false), [rung, setRung] = useState(0);
  // whatever was not collected on the way, the railway has thoughtfully supplied
  const mine = useMemo(() => {
    const r = rand(j.seed), crystal: Crystal = j.crystals[j.crystals.length - 1] ?? { symmetry: r.pick(FOLDS.slice(1)), depth: r.int(2, 4), rotation: r.range(-0.4, 0.4), complexity: r.range(0.35, 0.8), form: r.int(0, 3), size: r.range(0.3, 0.9), seed: j.seed };
    const g = j.gifts[j.gifts.length - 1] ?? (() => { const material = r.int(0, 7), property = r.int(0, 7), purpose = r.int(0, 7); return { material, property, purpose, seed: j.seed, name: giftTitle({ material, property }) }; })();
    const items = j.crystals.length + j.gifts.length + j.trinkets.length + (j.globe ? 1 : 0) + j.letters.length;
    return { crystal, gift: g, stamps: j.stamps.length ? j.stamps : (["boarded"] as const).slice(), song: giftSong(j.seed + items * 7, Math.min(6, items)) };
  }, [j.seed, j.crystals, j.gifts, j.trinkets, j.globe, j.letters, j.stamps]);
  const tune = `“Somewhere Wonderful”, arranged for ${VOICE[mine.song.voice]} in ${mine.song.key}, and nobody else`, no = j.ticket || 100000 + (j.seed % 899999);
  useEffect(() => { engine.warm(["wonderful"], ["ribbon", "sparkle", "bell"]); return () => { turn.current++; stop.current?.(); }; }, []);

  const open = () => {
    if (phase === "shut") { setPhase("untied"); engine.fx("ribbon", { v: 0.7 }); engine.pluck("celesta", 67, 0.4, 1.5); engine.pluck("celesta", 72, 0.4, 1.5, 0.25); return; }
    if (phase === "untied") { setPhase("open"); engine.fx("paper", { v: 0.7 }); engine.fx("sparkle", { v: 0.6, delay: 0.3 }); [67, 72, 74, 79, 78, 76, 72, 74, 84].forEach((m, i) => engine.pluck(i === 8 ? "chime" : "celesta", m, 0.42, 2, 0.3 + i * 0.17)); say("With the compliments of the railway. You packed most of it yourself."); }
  };
  const play = async () => {
    const me = ++turn.current; stop.current?.(); stop.current = null; if (playing) { setPlaying(false); return; }
    setPlaying(true); await engine.wake(); const off = await engine.phrase(mine.song, { dip: 0.0001, gain: 1.25 });
    if (turn.current !== me) { off(); return; }
    stop.current = off; setTimeout(() => { if (turn.current === me) { setPlaying(false); stop.current = null; } }, (mine.song.beats * 60000) / mine.song.bpm + 800);
  };
  const take = async (kind: "png" | "svg") => { if (!poster.current || busy) return; setBusy(true); try { await (kind === "png" ? takePng(poster.current, "december-express-souvenir", 2) : takeSvg(poster.current, "december-express-souvenir")); say("Rolled, tied and handed over. It should be with your other papers."); } catch { say("The printing press has sneezed. Please try once more."); } setBusy(false); };
  const leave = (to: "village" | "station") => { turn.current++; stop.current?.(); if (to === "station") { j.set({ punched: false }); void travel("station").then(() => useJourney.getState().again()); } else void travel("village"); };
  const souvenir = { name: j.name, ticket: no, crystal: mine.crystal, gift: mine.gift.name, stamps: [...mine.stamps], tree: j.tree, tune };

  const things: { id: string; label: string; h: number; go(): void; art: (w: number) => React.ReactNode }[] = [
    { id: "ticket", label: `Your ticket, number ${no}`, h: 0.458, go: () => { engine.fx("paper"); say("One golden ticket, used once, beautifully. Good for any returns."); }, art: (w) => <Ticket name={j.name} number={no} punched style={{ width: w }} /> },
    { id: "crystal", label: "Your snowflake. Touch it to hear it", h: 1, go: () => { void playCrystal(mine.crystal); }, art: (w) => <Snowflake c={mine.crystal} size={w} style={{ overflow: "visible" }} /> },
    { id: "gift", label: mine.gift.name, h: 1, go: () => { engine.fx("spring", { v: 0.4 }); say(`${mine.gift.name}. ${giftLine(mine.gift)}`); }, art: (w) => <GiftArt {...mine.gift} size={w} /> },
    { id: "bell", label: "A small Christmas bell", h: 1.15, go: () => { setRung(rung + 1); engine.fx("bell", { v: 0.45, rate: 1.25 }); j.keep("bell"); say("Rings only for people who are listening. So: yes."); }, art: (w) => <svg key={rung} viewBox="-60 -20 120 138" width={w} style={{ transformOrigin: "50% 8%", animation: rung ? "rung .9s both" : undefined, overflow: "visible" }} aria-hidden><path d="M0 -4Q-34 -30 -36 -8T0 0Q34 -30 36 -8T0 0" fill="#a44843" /><circle cy="92" r="11" fill="#7d5c34" /><path d="M-46 84Q-32 74 -30 44Q-28 6 0 6Q28 6 30 44Q32 74 46 84Q0 98 -46 84Z" fill="#ddbf82" /><path d="M-46 84Q0 98 46 84L42 77Q0 90 -42 77Z" fill="#a67c45" /><path d="M-18 60Q-18 24 -4 16" stroke="#fbf0cf" strokeWidth="6" fill="none" strokeLinecap="round" /><path d={star4(8, 48, 11)} fill="#a67c45" /></svg> },
    { id: "poster", label: "Your travel souvenir", h: 1.4, go: () => { engine.fx("paper"); setView("poster"); }, art: (w) => <Souvenir {...souvenir} style={{ width: w, height: w * 1.4 }} /> },
    { id: "tune", label: playing ? "Your musical box, playing" : "Your musical box. Wind it up", h: 0.72, go: () => void play(), art: (w) => <MusicBox w={w} on={playing} voice={mine.song.voice} /> },
    { id: "passport", label: "Your passport", h: 0.66, go: () => { engine.fx("paper"); say(j.stamps.length ? `${j.stamps.length} stamp${j.stamps.length === 1 ? "" : "s"}, all of them genuine, one of them slightly sideways.` : "The first stamp is always free."); }, art: (w) => <div className="sheet" style={{ position: "absolute", width: w, height: w * 0.66, backgroundImage: `url(${art("parchment").src})`, display: "flex", flexWrap: "wrap", justifyContent: "center", alignContent: "center", gap: 2, padding: 8 }}>{mine.stamps.slice(-8).map((s) => <Stamp key={s} id={s} size={mine.stamps.length > 6 ? w * 0.23 : mine.stamps.length > 3 ? w * 0.29 : w * 0.42} />)}</div> },
  ];

  return (
    <>
      <Stage pan={false} backdrop="#3a2d48"><Layer depth={5}><Art name="gala" eager /></Layer>
        <Layer depth={9}><motion.i initial={false} animate={{ opacity: phase === "open" ? 1 : 0 }} transition={{ duration: 1.4 }} style={{ position: "absolute", left: 200, top: -200, width: 1200, height: 1100, background: "radial-gradient(ellipse at 50% 74%,rgba(255,226,160,.62),rgba(243,200,130,.2) 40%,transparent 66%)" }} /></Layer><Snow amount={0.45} wind={0.1} near={false} /></Stage>
      <Bench land={[1500, 860]} port={[760, 1420]}>{(p) => {
        const S = p ? PORT : LAND, k = p ? 0.96 : 0.84, bx = (p ? 380 : 750) - 250 * k, by = p ? 850 : 478;
        return <>
          <i style={{ position: "absolute", left: bx - 20, top: by + 388 * k, width: 540 * k, height: 50, borderRadius: "50%", background: "radial-gradient(rgba(20,10,20,.6),transparent 68%)" }} />
          <button className="bauble" aria-label={phase === "shut" ? `A present for ${who}. Untie the ribbon` : phase === "untied" ? "Lift the lid" : "The box, open"} disabled={phase === "open"} onClick={open} style={{ left: bx, top: by - 20, width: 500 * k, height: 450 * k }}>
            <div className={phase === "untied" ? "tremble" : ""} style={{ position: "absolute", left: 0, top: 20, transform: `scale(${k})`, transformOrigin: "0 0" }}>
              {phase === "open" && <svg viewBox="0 0 500 90" width="500" height="90" style={{ position: "absolute", top: 34 }} aria-hidden><path d="M12 40L40 8H460L488 40Z" fill="#5b2230" /><path d="M20 40Q250 -30 480 40Z" fill="#f6d489" opacity=".85" /></svg>}
              <Art name="gift-body" eager />
              <motion.div initial={false} animate={phase === "open" ? { y: -640, x: 240, rotate: 38, opacity: 0 } : phase === "untied" ? { y: -14, rotate: -2 } : { y: 0, rotate: 0 }} transition={phase === "open" ? { duration: 1.1, ease: [0.2, 0.6, 0.4, 1] } : { type: "spring", stiffness: 200, damping: 10 }} style={{ position: "absolute", left: 0, top: 0 }}><Art name="gift-lid" eager /></motion.div>
              {phase !== "open" && <svg className="sway" viewBox="0 0 220 130" width="220" height="130" style={{ position: "absolute", left: 290, top: 170, transformOrigin: "0 0", "--a": "2deg" } as React.CSSProperties} aria-hidden><path d="M-30 -36Q-6 -8 16 16" stroke="#ddbf82" strokeWidth="4" fill="none" /><path d="M8 20L34 4H210V104H34L8 86Z" fill="#f3e6c8" /><path d="M16 24L38 11H203V97H38L16 82Z" fill="none" stroke="#a44843" strokeWidth="2" /><circle cx="26" cy="34" r="5" fill="#a44843" /><text x="120" y="42" textAnchor="middle" fontFamily="Barlow Condensed" fontWeight="600" fontSize="15" letterSpacing="3" fill="#3b5149">FOR</text><text x="120" y="76" textAnchor="middle" fontFamily="Cormorant Garamond" fontStyle="italic" fontWeight="500" fontSize={who.length > 16 ? 20 : who.length > 10 ? 26 : 35} fill="#8d3a36">{who}</text></svg>}
            </div>
          </button>
          {phase !== "open" && <p className="printed" style={{ position: "absolute", left: 0, right: 0, top: by - (p ? 160 : 100), textAlign: "center", fontSize: p ? 38 : 33 }}>{phase === "shut" ? "It has your name on it. It has had it for quite some time." : "Go on. The lid."}</p>}
          <AnimatePresence>{phase === "open" && things.map((t, i) => { const [x, y, w, tilt] = S[t.id], h = w * t.h; return (
            <motion.div key={t.id} initial={{ x: (p ? 380 : 750) - w / 2, y: by + 40, scale: 0.1, rotate: 0, opacity: 0 }} animate={{ x, y, scale: 1, rotate: tilt, opacity: 1 }} transition={{ delay: 0.5 + i * 0.22, type: "spring", stiffness: 60, damping: 12 }} style={{ position: "absolute", left: 0, top: 0, width: w, height: h }}>
              <div className="bob" style={{ position: "absolute", inset: 0, "--b": "-7px", "--t": `${4 + (i % 4) * 0.6}s` } as React.CSSProperties}><Hot x={0} y={0} w={w} h={h} label={t.label} onClick={t.go}><div style={{ filter: "drop-shadow(0 12px 12px rgba(20,10,24,.5))" }}>{t.art(w)}</div></Hot></div>
            </motion.div>); })}</AnimatePresence>
          {phase === "open" && <motion.button initial={{ y: 0, opacity: 0 }} animate={{ y: -96 * k, opacity: 1 }} transition={{ delay: 2.4, type: "spring", stiffness: 70, damping: 11 }} className="bauble" aria-label="Read the card" onClick={() => { engine.fx("paper"); setView("card"); }} style={{ left: (p ? 380 : 750) - 105, top: by + 60 * k, width: 210, height: 130 }}><div className="sheet" style={{ position: "absolute", inset: 0, backgroundImage: `url(${art("parchment").src})`, rotate: "-3deg", display: "grid", placeItems: "center", outline: "2px solid #a44843", outlineOffset: -9 }}><span className="display" style={{ fontSize: 31, color: "#8d3a36" }}>Read the card</span></div></motion.button>}
        </>;
      }}</Bench>
      {view === "poster" && (
        <CloseUp label="Your travel souvenir" onClose={() => setView(null)} back="Back to the box" land={[1300, 860]} port={[760, 1420]}>{(p) => <>
          <motion.div initial={{ rotateY: 40, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} style={{ position: "absolute", left: p ? 40 : 90, top: p ? 0 : 12, boxShadow: "0 24px 50px rgba(8,6,16,.6)" }}><Souvenir ref={poster} {...souvenir} style={{ display: "block", width: p ? 680 : 597, height: p ? 952 : 836 }} /></motion.div>
          <div style={{ position: "absolute", left: p ? 40 : 770, top: p ? 990 : 210, width: p ? 680 : 440, display: "grid", gap: p ? 16 : 20, justifyItems: p ? "center" : "start", textAlign: p ? "center" : "left" }}>
            {!p && <p className="display" style={{ fontSize: 50, lineHeight: 1.05, color: "#f3dfb6" }}>For the wall, or the back of a drawer</p>}
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: p ? "center" : "start" }}><button className="key red" disabled={busy} style={{ fontSize: 24 }} onClick={() => void take("png")}>Take the print</button><button className="key" disabled={busy} style={{ fontSize: 24 }} onClick={() => void take("svg")}>Take the plate</button></div>
            <p style={{ fontStyle: "italic", fontSize: p ? 27 : 23, color: "#e8d8b9" }}>The print is a PNG. The plate is an SVG, and never goes blurry.</p>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 6, justifyContent: p ? "center" : "start" }}><button className="key cream" style={{ fontSize: 22 }} aria-pressed={playing} onClick={() => void play()}>{playing ? "Hush" : "Hear your tune"}</button><button className="key cream" style={{ fontSize: 22 }} onClick={() => { hand(toMidi(mine.song, `Somewhere Wonderful, for ${who}`), "december-express-tune.mid"); say("The notes, on paper that instruments can read."); }}>Take the notes</button></div>
          </div></>}</CloseUp>)}
      {view === "card" && (
        <CloseUp label="The card" onClose={() => setView(null)} back="Back to the box" land={[1200, 820]} port={[760, 1300]}>{(p) => (
          <motion.div initial={{ rotateX: -70, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ duration: 0.8 }} className="sheet" style={{ position: "absolute", left: p ? 30 : 130, top: p ? 100 : 60, width: p ? 700 : 940, height: p ? 1060 : 700, transformOrigin: "50% 0", backgroundImage: `url(${art("parchment").src})`, textAlign: "center", padding: p ? "110px 60px" : "84px 120px", outline: "3px double #a44843", outlineOffset: -26 }}>
            <Line d={0.7}><p className="display" style={{ fontSize: p ? 54 : 50, lineHeight: 1.16 }}>Some journeys take us somewhere new.</p></Line>
            <Line d={3.2}><p className="display" style={{ fontSize: p ? 46 : 41, lineHeight: 1.2, marginTop: p ? 44 : 28, fontStyle: "italic", fontWeight: 500 }}>Others take us back to a part of ourselves we thought we had outgrown.</p></Line>
            <Line d={6.4}><svg viewBox="-200 -20 400 40" width="400" height="40" style={{ margin: p ? "50px auto 20px" : "30px auto 10px", display: "block" }} aria-hidden><path d="M-180 0H-34M34 0H180" stroke="#a44843" strokeWidth="2" /><path d={star4(0, 0, 18)} fill="#a44843" /></svg><p className="display" style={{ fontSize: p ? 66 : 64, fontWeight: 700, color: "#8d3a36", lineHeight: 1.05 }}>Merry Christmas, traveller.</p></Line>
            <Line d={8}><div style={{ display: "flex", flexDirection: p ? "column" : "row", gap: 20, justifyContent: "center", alignItems: "center", marginTop: p ? 70 : 44 }}><button className="key" style={{ fontSize: 25 }} onClick={() => leave("village")}>Back to the village</button><button className="key red" style={{ fontSize: 25 }} onClick={() => leave("station")}>Ride again</button></div></Line>
          </motion.div>)}</CloseUp>)}
    </>
  );
}
const Line = ({ d, children }: { d: number; children: React.ReactNode }) => <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: useJourney.getState().calm ? d * 0.15 : d, duration: 1.1 }}>{children}</motion.div>;
function MusicBox({ w, on, voice }: { w: number; on: boolean; voice: string }) {
  return (
    <svg viewBox="0 0 300 216" width={w} style={{ overflow: "visible" }} aria-hidden>
      <path d="M22 96L46 6H254L278 96Z" fill="#5b2f3a" /><path d="M36 90L56 16H244L264 90Z" fill="#a44843" /><path d={star4(150, 54, 26)} fill="#ddbf82" /><path d={star4(94, 60, 11)} fill="#ddbf82" /><path d={star4(206, 60, 11)} fill="#ddbf82" />
      <path d="M12 96H288V206H12Z" fill="#6a4236" /><path d="M12 96H288V108H12Z" fill="#8a5a43" /><path d="M26 118H274V194H26Z" fill="#2a1a24" />
      <clipPath id="mb-c"><rect x="44" y="130" width="150" height="50" rx="6" /></clipPath><rect x="44" y="130" width="150" height="50" rx="6" fill="#c6a36c" />
      <g clipPath="url(#mb-c)"><g className={on ? "drumpins" : ""} fill="#6e4f2a">{Array.from({ length: 42 }, (_, i) => <circle key={i} cx={52 + ((i * 37) % 136)} cy={84 + i * 2.38} r="2.600" />)}{Array.from({ length: 42 }, (_, i) => <circle key={`b${i}`} cx={52 + ((i * 37) % 136)} cy={184 + i * 2.38} r="2.600" />)}</g></g><path d="M44 134H194V143H44Z" fill="#fff" opacity=".28" />
      {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${50 + i * 9.6} 188V${176 - (i % 3)}`} stroke="#c9d0cc" strokeWidth="6" />)}
      <g transform="translate(236 156)"><circle r="24" fill="#7d5c34" /><circle r="19" fill="#ddbf82" /><text y="8" textAnchor="middle" fontFamily="Cormorant Garamond" fontStyle="italic" fontWeight="700" fontSize="24" fill="#5a3226">{voice[0].toUpperCase()}</text></g>
      <g transform="translate(288 150)"><g className={on ? "spin" : ""} style={{ "--t": "2.200s" } as React.CSSProperties}><path d="M0 0V-34" stroke="#a67c45" strokeWidth="8" strokeLinecap="round" /><circle cy="-38" r="9" fill="#a44843" /></g><circle r="8" fill="#e7c98d" /></g>
    </svg>
  );
}
