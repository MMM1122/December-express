"use client";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { Ticket } from "@/components/railway/Ticket";
import { Train } from "@/components/railway/Train";
import { Snow, Steam } from "@/components/theatre/Snow";
import { Art, Bench, Hot, Layer, Stage, usePortrait } from "@/components/theatre/Stage";
import { useTravel } from "@/components/theatre/travel";
import { art } from "@/lib/art";
import { award, discover } from "@/lib/award";
import { useJourney } from "@/store/journey";

type Step = "title" | "letter" | "name" | "ticket" | "depart";
const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, t), 3);
export function Station({ idle }: { idle?: boolean }) {
  const { ticket, punched, name, calm } = useJourney(), portrait = usePortrait(), travel = useTravel();
  const [step, setStep] = useState<Step>("title"), [draft, setDraft] = useState(""), [sneeze, setSneeze] = useState(0), taps = useRef(0), gone = useRef<number | null>(null), left = useRef(false);
  useEffect(() => { engine.warm(["ticket", "aboard"], ["paper", "punch", "whistle", "steam", "door", "wheels"]); }, []);

  // the engine draws in gently from the left while the title is read, and waits
  const place = useCallback((t: number) => {
    if (gone.current !== null) { const d = (performance.now() - gone.current) / 1000; return 0 + 34 * d * d * d * 0.55; }
    return calm ? 0 : -1500 + 1500 * ease((t + 3) / 19);
  }, [calm]);

  const openLetter = async () => { await engine.wake(); engine.fx("paper"); engine.fx("stationbell", { v: 0.25, delay: 0.5 }); setStep("letter"); setTimeout(() => { engine.fx("wax", { v: 0.6 }); setStep("name"); setDraft(name); }, calm ? 200 : 1300); };
  const print = (n: string) => { useJourney.getState().board(n); engine.fx("gears", { v: 0.45 }); setStep("ticket"); };
  const board = useCallback(() => { if (left.current) return; left.current = true; engine.bed("wheels", 0.35); void travel("carriage"); }, [travel]);
  const punch = () => {
    if (punched && step === "depart") return;
    engine.fx("punch", { v: 0.95 }); useJourney.getState().set({ punched: true });
    setTimeout(() => { engine.fx("whistle", { v: 0.6 }); engine.fx("steam", { v: 0.4, delay: 1.7 }); }, 900);
    setTimeout(() => { setStep("depart"); gone.current = performance.now(); engine.play("aboard"); engine.bed("wheels", 0.3); award("boarded"); }, calm ? 700 : 2300);
    setTimeout(board, calm ? 1500 : 8600);
  };
  const moon = () => { taps.current++; void engine.wake(); engine.pluck("celesta", 72 + [0, 2, 4, 6, 7][taps.current % 5], 0.4); if (taps.current >= 5) { taps.current = 0; engine.fx("sneeze", { v: 0.8 }); setSneeze((s) => s + 1); discover("moon", "Bless you, moon."); } };

  // on a phone the title needs the top of the sky, so the moon waits beside the clock tower
  const titleUp = step === "title", moonAt = portrait ? [838, 248] : [1085, 95];
  return (
    <>
      <Stage focus={portrait ? 1060 : 800}>
        <Layer depth={6}><Art name="station-sky" eager /></Layer>
        <Layer depth={9}>{portrait && <i style={{ position: "absolute", left: moonAt[0] - 60, top: moonAt[1] - 60, width: 310, height: 310, borderRadius: "50%", background: "radial-gradient(circle,rgba(217,217,203,.34),transparent 66%)" }} />}<Hot x={moonAt[0]} y={moonAt[1]} w={190} h={190} label="The moon" hint={false} onClick={moon} style={{ borderRadius: "50%" }}><div key={sneeze} className="moon" style={sneeze ? { animation: "achoo 1.3s both" } : undefined}><Art name="station-moon" x={-15} y={-15} eager /></div></Hot>
          {sneeze > 0 && <div key={`s${sneeze}`}>{Array.from({ length: 14 }, (_, i) => <i key={i} className="shard" style={{ left: moonAt[0] + 75, top: moonAt[1] + 125, "--sx": `${-60 - i * 22}px`, "--sy": `${60 + ((i * 47) % 160)}px`, animationDelay: `${0.5 + (i % 4) * 0.03}s` } as React.CSSProperties} />)}</div>}</Layer>
        <Layer depth={14}><Art name="station-far" eager /></Layer>
        <Layer depth={24}><Art name="station-near" eager /></Layer>
        <Layer depth={36}><Art name="station-halt" eager /><StationClock /><Steam2 /></Layer>
        <Layer depth={44}><Art name="station-track" eager /><Train place={place} /></Layer>
        <Snow amount={0.75} wind={0.5} near={false} />
        <Layer depth={74}><Art name="station-front" eager /></Layer>
        <Snow amount={0.5} wind={0.9} />
      </Stage>
      <AnimatePresence>
        {titleUp && !idle && (
          <motion.div key="t" className="title-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.9 }}>
            <h1><span>The</span> <b>December</b> <b>Express</b></h1>
            <p className="sub">A Christmas Nobody Outgrows.</p>
            <div className="calls"><p>Attention, passengers.</p><p>The December Express is now boarding.</p><p>Adults are welcome.</p><p>Growing up is optional.</p></div>
          </motion.div>
        )}
      </AnimatePresence>
      {!idle && (step === "title" || step === "letter") && (
        <motion.button className="letter" aria-label="Open the sealed envelope" onClick={openLetter} disabled={step === "letter"} initial={{ opacity: 0, y: 60 }} animate={step === "letter" ? { opacity: 0, scale: 2.1, y: -140, rotate: 0 } : { opacity: 1, y: 0 }} transition={step === "letter" ? { duration: 1.2, ease: [0.3, 0, 0.2, 1] } : { delay: calm ? 0 : 1.6, duration: 1 }}>
          <span className="bob" style={{ "--b": "-7px", "--t": "3.6s", display: "block" } as React.CSSProperties}><Envelope /></span>
          <span className="letter-tag">{ticket && punched ? "Your ticket is still good. Open it." : "A letter, addressed to you"}</span>
        </motion.button>
      )}
      <AnimatePresence>
        {step === "name" && (
          <motion.form key="n" className="booking sheet" style={{ backgroundImage: `url(${art("parchment").src})` }} initial={{ opacity: 0, y: 80, rotateX: -50 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, y: -60 }} transition={{ duration: 0.6 }} onSubmit={(e) => { e.preventDefault(); print(draft); }}>
            <p className="signage" style={{ color: "#3b5149", fontSize: "0.86rem" }}>The December Express · Booking Office</p>
            <p className="display" style={{ fontSize: "clamp(1.6rem,4.4vw,2.3rem)", lineHeight: 1.12, margin: "0.6rem 0 0.3rem", color: "#8d3a36" }}>We have been keeping a seat for you.</p>
            <label htmlFor="pname" style={{ fontStyle: "italic", fontSize: "1.2rem" }}>To whom shall we make out the ticket?</label>
            <input id="pname" className="field" autoComplete="off" autoFocus maxLength={28} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Your name, or a better one" style={{ fontSize: "1.7rem", width: "100%", margin: "0.7rem 0 1.3rem" }} />
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.8rem 1.4rem", justifyContent: "center", alignItems: "center" }}><button className="key red" type="submit">Print my ticket</button><button type="button" className="link" style={{ fontSize: "1.15rem" }} onClick={() => print("")}>travel anonymously</button></div>
          </motion.form>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {step === "ticket" && (
          <motion.div key="k" exit={{ opacity: 0, y: -90 }} transition={{ duration: 0.8 }} style={{ position: "absolute", inset: 0 }}>
            <Bench land={[1260, 800]} port={[1020, 1180]}>{(p) => (
              <div style={{ position: "absolute", left: p ? 30 : 150, top: p ? 260 : 130 }}>
                <motion.div initial={{ y: 420, opacity: 0, rotate: 3 }} animate={{ y: 0, opacity: 1, rotate: -1.4 }} transition={{ duration: calm ? 0.1 : 1.5, ease: [0.2, 0.8, 0.2, 1] }}><Ticket name={name} number={ticket} punched={punched} style={{ width: 960, display: "block", filter: "drop-shadow(0 24px 34px rgba(6,8,18,.6))" }} /></motion.div>
                <motion.button className="hot hot-hint" aria-label="Punch the ticket" disabled={punched} onClick={punch} initial={{ opacity: 0, x: 120 }} animate={punched ? { x: [0, -30, 160], rotate: [0, -7, 10], opacity: [1, 1, 0] } : { opacity: 1, x: 0 }} transition={punched ? { duration: 1.1, times: [0, 0.16, 1] } : { delay: calm ? 0 : 1.4, duration: 0.7 }} style={{ left: 760, top: -8, width: 330, height: 220 }}>
                  <span style={{ position: "absolute", inset: 0 }}><Art name="puncher" x={300} y={30} s={1.36} flip /></span>
                </motion.button>
                {!punched && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }} style={{ position: "absolute", top: 470, left: 0, width: 960, textAlign: "center" }}><button className="key red" style={{ fontSize: 30 }} onClick={punch}>Punch the ticket</button></motion.p>}
              </div>)}</Bench>
          </motion.div>
        )}
      </AnimatePresence>
      {step === "depart" && <button className="key cream homeward rise" style={{ top: "auto", bottom: "1.4rem", left: "auto", right: "1.4rem" }} onClick={board}>Skip ahead</button>}
    </>
  );
}
function Envelope() { const a = art("envelope");   return <img src={a.src} alt="" style={{ width: "100%", display: "block", filter: "drop-shadow(0 10px 16px rgba(6,8,18,.6)) drop-shadow(0 0 34px rgba(243,223,182,.35))" }} />; }
function StationClock() { return <svg style={{ position: "absolute", left: 1060, top: 369, width: 50, height: 50 }} viewBox="-25 -25 50 50" aria-hidden><path d="M0 2V-14" stroke="#352026" strokeWidth="2" strokeLinecap="round" transform="rotate(-10)" /><path d="M0 2V-9" stroke="#352026" strokeWidth="3" strokeLinecap="round" transform="rotate(-4)" /><circle r="2" fill="#352026" /></svg>; }
const Steam2 = () => <Steam x={1249} y={478} n={4} t={6} dx={60} dy={-120} s={0.5} o={0.6} />;
