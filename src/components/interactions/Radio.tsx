"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BROADCASTS } from "@/audio/broadcasts";
import { engine } from "@/audio/engine";
import type { ScoreId } from "@/audio/scores";
import { Dial } from "@/components/controls/Dial";
import { CloseUp } from "@/components/theatre/CloseUp";
import { Art } from "@/components/theatre/Stage";
import { award, discover } from "@/lib/award";
import { useJourney } from "@/store/journey";
interface Band { at: number; freq: string; name: string; score: ScoreId | null }
const BANDS: Band[] = [
  { at: 8, freq: "00.00", name: "Midnight Waltz", score: "midnight-waltz" }, { at: 30, freq: "19.25", name: "Mechanical Music Box", score: "mechanical-box" },
  { at: 50, freq: "24.12", name: "Christmas Jazz", score: "penguins" }, { at: 73, freq: "???", name: "The Other Station", score: null }, { at: 94, freq: "88.88", name: "Mathematical Music", score: "mathematics" },
];
const near = (v: number) => BANDS.find((b) => Math.abs(b.at - v) <= (b.score ? 3 : 2));
/** Four stations on the glass and one that is not. */
export function Radio({ onClose }: { onClose(): void }) {
  const { volume, set, seed } = useJourney(), [tune, setTune] = useState(40), [news, setNews] = useState(seed % BROADCASTS.length), [aloud, setAloud] = useState(false), band = near(tune), key = band?.freq ?? "static", first = useRef(true);
  const speak = useCallback((text: string) => { if (!("speechSynthesis" in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = 0.92; u.pitch = 0.8; u.volume = useJourney.getState().volume.mute ? 0 : useJourney.getState().volume.fx; const v = speechSynthesis.getVoices().find((x) => /en-GB/i.test(x.lang)) ?? speechSynthesis.getVoices().find((x) => /^en/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); }, []);
  useEffect(() => {
    if (first.current) { first.current = false; if (key === "static") return; }
    if (key === "static") { engine.stop(0.25); const hiss = () => engine.fx("crackle", { v: 0.5, rate: 0.8 + Math.random() * 0.5 }); hiss(); const t = setInterval(hiss, 1100); return () => clearInterval(t); }
    const b = BANDS.find((x) => x.freq === key)!;
    if (b.score) { engine.fx("click", { v: 0.3 }); engine.play(b.score, { when: "now", radio: true }); award("radio"); return; }
    engine.stop(0.2); engine.fx("crackle", { v: 0.35 }); discover("radio"); award("radio");
    const t = setInterval(() => setNews((n) => (n + 1) % BROADCASTS.length), 9000);
    return () => { clearInterval(t); if ("speechSynthesis" in window) speechSynthesis.cancel(); };
  }, [key]);
  useEffect(() => { if (key === "???") { engine.pluck("celesta", 84, 0.3, 0.3); engine.pluck("celesta", 79, 0.3, 0.5, 0.18); if (aloud) speak(BROADCASTS[news]); } }, [news, key, aloud, speak]);
  const leave = () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); if (!near(tune)?.score && tune !== 40) engine.play("cocoa", { when: "now" }); onClose(); };
  return (
    <CloseUp label="The wireless" onClose={leave} land={[1300, 830]} port={[800, 1130]}>{(p) => {
      const k = p ? 1.36 : 1.44, ox = p ? 4 : 232, oy = p ? 60 : 40, X = (v: number) => ox + (v - 6) * k, Y = (v: number) => oy + (v - 6) * k;
      return <>
        <Art name="radio" x={ox - 6 * k} y={oy - 6 * k} s={k} />
        <svg viewBox="0 0 212 108" style={{ position: "absolute", left: X(286), top: Y(110), width: 212 * k, height: 108 * k }} aria-hidden>
          <rect width="212" height="108" fill="#f3cf86" opacity=".35" className="flicker" />
          <path d="M12 60H200" stroke="#5a3226" strokeWidth="1.200" />{Array.from({ length: 48 }, (_, i) => <path key={i} d={`M${12 + i * 4} 60v${i % 6 ? -5 : -10}`} stroke="#5a3226" strokeWidth=".9" />)}
          {BANDS.filter((b) => b.score).map((b) => <text key={b.freq} x={12 + b.at * 1.88} y="40" textAnchor="middle" fontFamily="Barlow Condensed" fontWeight="600" fontSize="12" fill={key === b.freq ? "#a44843" : "#5a3226"}>{b.freq}</text>)}
          <text x="106" y="22" textAnchor="middle" fontFamily="Cormorant Garamond" fontStyle="italic" fontWeight="600" fontSize="12" fill="#5a3226">Wintermere · Moon · Elsewhere</text>
          <path d={`M${12 + tune * 1.88} 26V84`} stroke="#a44843" strokeWidth="2.200" />
          <text x="106" y="98" textAnchor="middle" fontFamily="EB Garamond" fontStyle="italic" fontWeight="500" fontSize="13.500" fill="#4a302c">{band ? (band.score ? `${band.freq} FM, ${band.name}` : "??? FM") : "only weather"}</text>
        </svg>
        <Dial x={X(338)} y={Y(292)} size={104 * k * 0.62} value={tune} min={0} max={100} step={1} onChange={setTune} label="Tuning" text={band ? `${band.freq} FM` : "between stations"} silent tag={false} />
        <Dial x={X(446)} y={Y(292)} size={104 * k * 0.62} value={Math.round(volume.music * 10)} min={0} max={10} onChange={(v) => set({ volume: { ...volume, music: v / 10, mute: false } })} label="Volume" text={`${Math.round(volume.music * 10)} of 10`} tag={false} />
        <p className="signage" style={{ position: "absolute", left: X(338) - 90, width: 180, textAlign: "center", top: Y(346), color: "#ddbf82", fontSize: 21 }}>Tuning</p><p className="signage" style={{ position: "absolute", left: X(446) - 90, width: 180, textAlign: "center", top: Y(346), color: "#ddbf82", fontSize: 21 }}>Volume</p>
        <div style={{ position: "absolute", left: p ? 40 : 100, width: p ? 720 : 1100, top: p ? 670 : 640, textAlign: "center" }}>
          {key === "???" ? <><p key={news} className="printed rise" aria-live="polite" style={{ fontSize: p ? 40 : 34, color: "#f3e3c2" }}>“{BROADCASTS[news]}”</p>
            <div style={{ marginTop: 14, display: "flex", gap: 20, justifyContent: "center" }}><button className="key" style={{ fontSize: 22 }} onClick={() => setNews((n) => (n + 1) % BROADCASTS.length)}>More news</button><button className="key" style={{ fontSize: 22 }} aria-pressed={aloud} onClick={() => setAloud((v) => !v)}>{aloud ? "Silence the announcer" : "Read it aloud"}</button></div></>
            : <p className="printed" style={{ fontSize: 32 }}>{band ? "Reception is excellent. The valves are in good spirits." : "Turn the left knob. There are four stations on the glass, and a gap where nobody has marked one."}</p>}
        </div>
      </>;
    }}</CloseUp>
  );
}
