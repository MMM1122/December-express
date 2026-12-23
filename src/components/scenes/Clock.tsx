"use client";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { Snow } from "@/components/theatre/Snow";
import { Art, Bench, Layer, Stage } from "@/components/theatre/Stage";
import { useTravel } from "@/components/theatre/travel";
import { art } from "@/lib/art";
import { award } from "@/lib/award";
import { useJourney } from "@/store/journey";

/** The going train, in the cabinet's own coordinates. Pitch radius r, one tooth to every 4. Three wheels are missing. */
const TRAIN: { r: number; dy: number; loose?: boolean }[] = [{ r: 72, dy: 12 }, { r: 40, dy: -40, loose: true }, { r: 64, dy: 12 }, { r: 56, dy: -40, loose: true }, { r: 48, dy: 22 }, { r: 80, dy: -20, loose: true }, { r: 56, dy: 22 }];
const WHEELS = TRAIN.reduce<{ r: number; x: number; y: number; loose: boolean; ratio: number; phase: number }[]>((all, g) => {
  const y = 169 + g.dy, p = all[all.length - 1], n = g.r / 4, tau = Math.PI * 2;
  if (!p) return [{ r: g.r, x: 160, y, loose: false, ratio: 1, phase: 0 }];
  // a tooth of one has to land in a gap of the next, wherever the pair happens to touch
  const d = p.r + g.r, x = p.x + Math.sqrt(d * d - (y - p.y) ** 2), a = Math.atan2(y - p.y, x - p.x), u = ((a - p.phase) * (p.r / 4)) / tau;
  return [...all, { r: g.r, x, y, loose: !!g.loose, ratio: (-p.ratio * p.r) / g.r, phase: a + Math.PI - ((0.5 - u) * tau) / n }];
}, []);
const PEGS = WHEELS.flatMap((w, i) => (w.loose ? [i] : [])), LOOSE = [80, 56, 40];
const HOME = { land: [[1120, 196], [1330, 150], [1290, 356]], port: [[150, 1190], [400, 1200], [610, 1190]] } as const;
type Face = "sulk" | "tickle" | "unsure" | "hopeful" | "joy";
const MUTTER = ["If I strike, it becomes tomorrow. Have you seen tomorrow? It is full of thank-you letters.", "I took out three wheels so that nobody could make me. They are over there. Kindly do not look at them.", "I am not sulking. This is simply my face.", "Eleven fifty-nine is the best minute of the year. Everybody in it is still hoping."];
const FITTED = ["Stop that. Oh. That rather tickles.", "I can see what you are doing. You are being kind to me in instalments.", "There. Everything turns. But nobody can wind a clock into wanting to. Go on, then. Tell me why."];
const REASONS = [["Christmas comes back", "It does? Every year? And nobody thought to mention it to the clock?"], ["They are waiting to dance", "For me? I only know the one tune. But I do play it extremely well, twelve times."], ["You can keep this minute", "Keep it. Yes. Behind the six, I think, where nobody dusts."]] as const;

export function Clock() {
  const done = useJourney((s) => s.midnight), travel = useTravel();
  const [fit, setFit] = useState<(number | null)[]>(() => (done ? PEGS.map((p) => LOOSE.indexOf(WHEELS[p].r)) : PEGS.map(() => null))), [held, setHeld] = useState<number | null>(null), [drag, setDrag] = useState<{ g: number; x: number; y: number } | null>(null), [face, setFace] = useState<Face>(done ? "joy" : "sulk"), [says, setSays] = useState(done ? "Twelve times, and not one of them wrong. Would you like to hear it again?" : "It is one minute to twelve. It has been one minute to twelve since Tuesday. I would like it left that way."), [ready, setReady] = useState(done), [struck, setStruck] = useState(false), [taps, setTaps] = useState(0);
  const grab = useRef<{ g: number; sx: number; sy: number; moved: boolean; x: number; y: number } | null>(null), origin = useRef<HTMLDivElement>(null), wheels = useRef<Record<number, HTMLDivElement | null>>({}), timers = useRef<ReturnType<typeof setTimeout>[]>([]), full = fit.every((g) => g !== null);
  useEffect(() => { engine.warm(["midnight"], ["bell", "bloom", "firework", "whistle"]); const t = timers.current; return () => t.forEach(clearTimeout); }, []);
  const later = (f: () => void, ms: number) => { timers.current.push(setTimeout(f, ms)); };
  const live = useRef({ fit, struck });
  useEffect(() => { live.current = { fit, struck }; }, [fit, struck]);

  useEffect(() => {
    let raf = 0, a = 0, last = performance.now(), v = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000), { fit, struck } = live.current; last = now;
      const calm = useJourney.getState().calm, want = calm ? 0 : struck ? 3.2 : fit.every((g) => g !== null) ? 0.7 : 0.3; v += (want - v) * 0.04; a += v * dt;
      let joined = true;
      WHEELS.forEach((w, i) => { const peg = PEGS.indexOf(i); if (peg >= 0 && fit[peg] === null) joined = false; const el = wheels.current[i]; if (!el) return; if (joined) el.dataset.a = String(a); const at = Number(el.dataset.a ?? 0); el.style.transform = `rotate(${w.phase + w.ratio * at}rad)`; });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, []);

  const place = useCallback((g: number, peg: number) => {
    if (live.current.fit[peg] !== null || struck) return;
    const want = WHEELS[PEGS[peg]].r, r = LOOSE[g]; setHeld(null);
    if (r !== want) { engine.fx("spring", { v: 0.5 }); setFace("tickle"); setSays(r < want ? "Too small. It turns beautifully, but only for itself." : "Too large. It has its elbow in the neighbours."); later(() => setFace("sulk"), 1800); return; }
    const next = live.current.fit.map((f, i) => (i === peg ? g : f)), n = next.filter((f) => f !== null).length; setFit(next);
    engine.fx("ratchet", { v: 0.6 }); engine.fx("gears", { v: 0.4, delay: 0.25 }); [[74, 78], [76, 81], [78, 86, 90]][n - 1].forEach((m, i) => engine.pluck("glock", m, 0.35, 1.2, 0.15 + i * 0.12));
    setFace(n === 1 ? "tickle" : n === 2 ? "unsure" : "hopeful"); setSays(FITTED[n - 1]);
  }, [struck]);
  const local = (e: { clientX: number; clientY: number }) => { const b = origin.current!.getBoundingClientRect(), s = b.width / 100; return { x: (e.clientX - b.left) / s, y: (e.clientY - b.top) / s }; };
  const strike = () => {
    if (struck) return; setStruck(true); setFace("joy"); setSays("Stand back. I have been saving this."); engine.fx("spring", { v: 0.5 }); engine.fx("gears", { v: 0.7, delay: 0.2 }); engine.pluck("timpani", 43, 0.5, 2, 0.4); engine.pluck("chime", 67, 0.5, 5, 1.5);
    useJourney.getState().set({ midnight: true }); award("midnight"); later(() => void travel("finale", "page"), 2500);
  };
  const poke = () => { if (struck || full) return; setSays(MUTTER[taps % MUTTER.length]); setTaps(taps + 1); setFace(taps % 2 ? "sulk" : "unsure"); engine.pluck("bassoon", 50 - (taps % 3), 0.3, 0.3); };

  return (
    <>
      <Stage pan={false} backdrop="#4a4258"><Layer depth={6}><Art name="loft" eager /></Layer><Snow amount={0.2} near={false} /></Stage>
      <Bench land={[1500, 860]} port={[760, 1420]}>{(p) => {
        const k = p ? 0.77 : 0.92, cx = p ? 13 : 316, cy = p ? 742 : 480, fs = p ? 0.92 : 0.86, fx = p ? 150 : 535, fy = p ? 14 : 14, home = p ? HOME.port : HOME.land, look = drag ? { x: Math.max(-1, Math.min(1, (drag.x - (fx + 250 * fs)) / 400)), y: Math.max(-1, Math.min(1, (drag.y - (fy + 220 * fs)) / 400)) } : { x: 0, y: 0 };
        const drop = () => {
          const d = grab.current; grab.current = null; setDrag(null); if (!d?.moved) return;
          const near = PEGS.map((w, i) => ({ i, d: Math.hypot(cx + WHEELS[w].x * k - d.x, cy + WHEELS[w].y * k - d.y) })).filter((o) => live.current.fit[o.i] === null).sort((a, b) => a.d - b.d)[0];
          if (near && near.d < 110) place(d.g, near.i); else engine.fx("plop", { v: 0.2 });
        };
        return <>
          <div ref={origin} style={{ position: "absolute", width: 100, height: 0 }} />
          <button className="bauble" aria-label="The clock. Ask it why" onClick={poke} style={{ left: fx, top: fy, width: 500 * fs, height: 500 * fs, borderRadius: "50%" }}>
            <div className={face === "tickle" ? "rattle" : ""} style={{ position: "absolute", left: 0, top: 0, width: 500, height: 500, transform: `scale(${fs})`, transformOrigin: "0 0" }}>
              <Art name="clock-face" eager /><Expression face={face} look={look} />
              <div className={full || done ? "" : "refuse"} style={{ position: "absolute", left: 250, top: 250, width: 0, height: 0 }}><Art name="hand-hour" r={struck || (done && !struck) ? 0 : -3} style={{ transition: "transform 1.1s cubic-bezier(.5,0,.3,1.5)" }} /><Art name="hand-minute" r={struck || done ? 0 : -9} style={{ transition: "transform 1.1s cubic-bezier(.5,0,.3,1.5)" }} /></div>
              <svg viewBox="-20 -20 40 40" width="40" height="40" style={{ position: "absolute", left: 230, top: 230 }} aria-hidden><circle r="14" fill="#7d5c34" /><circle r="10" fill="#e7c98d" /></svg>
            </div>
          </button>
          <motion.div layout className="sheet" style={{ position: "absolute", left: p ? 40 : 30, top: p ? 494 : 116, width: p ? 680 : 430, padding: p ? "22px 34px" : "24px 30px 28px", backgroundImage: `url(${art("parchment").src})`, rotate: p ? "0deg" : "-1.500deg" }}>
            <p aria-live="polite" style={{ fontStyle: "italic", fontSize: p ? 32 : 29, lineHeight: 1.22 }}>“{says}”</p>
            <AnimatePresence>{full && !ready && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} style={{ display: "grid", gap: 10, marginTop: 16 }}>{REASONS.map(([a, b]) => <button key={a} className="key cream" style={{ fontSize: p ? 23 : 21 }} onClick={() => { setReady(true); setFace("joy"); setSays(`${b} Very well. Together, then.`); engine.fx("sparkle", { v: 0.4 }); [67, 72, 74, 79].forEach((m, i) => engine.pluck("celesta", m, 0.45, 1.4, i * 0.18)); }}>{a}</button>)}</motion.div>}</AnimatePresence>
            {ready && !struck && <button className="key red" style={{ fontSize: p ? 27 : 25, marginTop: 16 }} onClick={strike}>{done ? "Strike it again" : "Pull the rope"}</button>}
          </motion.div>
          {ready && <motion.button className="bauble" aria-label="Pull the bell rope" onClick={strike} initial={{ y: -420 }} animate={{ y: struck ? 40 : 0 }} transition={{ type: "spring", stiffness: 120, damping: 11 }} style={{ left: p ? 634 : 1070, top: -20, width: 120, height: p ? 330 : 420 }}><svg viewBox="0 0 120 420" width="120" height="420" style={{ position: "absolute", left: 0, top: p ? -90 : 0 }} aria-hidden><path d="M60 -400V330" stroke="#5a3226" strokeWidth="15" /><path d="M60 -400V330" stroke="#c6a36c" strokeWidth="10" strokeDasharray="13 5" /><path d="M36 322H84L90 408Q60 420 30 408Z" fill="#a44843" /><path d="M46 340L42 404M60 338V408M74 340L78 404" stroke="#83363a" strokeWidth="3" /><ellipse cx="60" cy="320" rx="28" ry="15" fill="#ddbf82" stroke="#7d5c34" strokeWidth="3" /></svg></motion.button>}

          <div style={{ position: "absolute", left: cx, top: cy, transform: `scale(${k})`, transformOrigin: "0 0" }}>
            <Art name="clock-cabinet" eager />
            {WHEELS.map((w, i) => { const peg = PEGS.indexOf(i), there = peg < 0 || fit[peg] !== null; return (
              <div key={i} style={{ position: "absolute", left: w.x, top: w.y }}>
                {there ? <div ref={(el) => { wheels.current[i] = el; }} style={{ position: "absolute", filter: "drop-shadow(0 6px 5px rgba(12,8,20,.55))" }}><Art name={`gear-${w.r}`} /></div> : <svg viewBox="-100 -100 200 200" width="200" height="200" style={{ position: "absolute", left: -100, top: -100 }} aria-hidden><circle r={w.r} fill="none" stroke="#c6a36c" strokeWidth="2.500" strokeDasharray="3 9" opacity={held !== null || drag ? 0.95 : 0.55} strokeLinecap="round" /></svg>}
                <svg viewBox="-14 -14 28 28" width="28" height="28" style={{ position: "absolute", left: -14, top: -14 }} aria-hidden><circle r="9" fill="#7d5c34" /><circle r="6.500" fill="#e7c98d" /><path d="M-4 0H4" stroke="#7d5c34" strokeWidth="2" /></svg>
                {!there && <button className="bauble" aria-label={`An empty axle, ${["the first", "the second", "the third"][peg]}${held !== null ? ". Fit the wheel here" : ""}`} onClick={() => { if (held !== null) place(held, peg); else setSays("That is where a wheel goes. I would not trouble yourself."); }} style={{ left: -w.r, top: -w.r, width: w.r * 2, height: w.r * 2, borderRadius: "50%" }} />}
              </div>); })}
          </div>
          {LOOSE.map((r, g) => { if (fit.includes(g)) return null; const at = drag?.g === g ? drag : { x: home[g][0], y: home[g][1] }; return (
            <div key={g}>
              {!p && <svg viewBox="0 0 10 10" width="10" height="10" style={{ position: "absolute", left: home[g][0], top: home[g][1], overflow: "visible" }} aria-hidden><path d={`M0 ${-r * 0.2}V-420`} stroke="#5a3226" strokeWidth="5" opacity={drag?.g === g ? 0.3 : 1} /></svg>}
              <button data-hold className="bauble" aria-label={`A loose wheel, ${["the large one", "the middling one", "the small one"][g]}`} aria-pressed={held === g} style={{ left: at.x - r * k, top: at.y - r * k, width: r * 2 * k, height: r * 2 * k, borderRadius: "50%", zIndex: drag?.g === g ? 9 : 2, transition: drag?.g === g ? "none" : "left .35s, top .35s, filter .2s", filter: held === g ? "drop-shadow(0 0 16px #f6d489) brightness(1.12)" : "drop-shadow(0 7px 6px rgba(12,8,20,.5))" }}
                onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); const q = local(e); grab.current = { g, sx: q.x, sy: q.y, moved: false, ...q }; }}
                onPointerMove={(e) => { const d = grab.current; if (!d) return; const q = local(e); if (!d.moved && Math.hypot(q.x - d.sx, q.y - d.sy) < 8) return; d.moved = true; d.x = q.x; d.y = q.y; setHeld(null); setDrag({ g, ...q }); }} onPointerUp={drop} onPointerCancel={drop}
                onClick={(e) => { if (e.detail && drag) return; setHeld(held === g ? null : g); engine.fx("click", { v: 0.35 }); }}>
                <div className="sway" style={{ position: "absolute", left: r * k, top: r * k, "--a": "5deg" } as React.CSSProperties}><Art name={`gear-${r}`} s={k} /></div>
              </button>
            </div>); })}
          {!full && <p className="printed" style={{ position: "absolute", left: p ? 40 : 1030, width: p ? 680 : 440, top: p ? 1320 : 432, textAlign: "center", fontSize: p ? 31 : 25, textShadow: "0 2px 8px #1d1628" }}>{held !== null ? "Now choose an empty axle." : "Three wheels, three empty axles."}</p>}
        </>;
      }}</Bench>
    </>
  );
}
function Expression({ face, look }: { face: Face; look: { x: number; y: number } }) {
  const ink = "#4a302c", lid = { sulk: 0.52, tickle: 1, unsure: 0.22, hopeful: 0.05, joy: 0 }[face], brow = { sulk: 11, tickle: -9, unsure: -10, hopeful: -16, joy: -7 }[face], up = { sulk: 0, tickle: -9, unsure: -4, hopeful: -10, joy: -12 }[face];
  const mouth = { sulk: "M206 344Q250 320 294 344Q250 331 206 344Z", tickle: "M204 330Q250 338 296 326Q270 362 232 356Q212 350 204 330Z", unsure: "M214 340Q236 330 252 340T290 336Q270 347 252 345T214 340Z", hopeful: "M212 330Q250 352 288 330Q250 366 212 330Z", joy: "M198 322Q250 336 302 322Q296 380 250 382Q204 380 198 322Z" }[face];
  return (
    <svg viewBox="0 0 500 500" width="500" height="500" style={{ position: "absolute", left: 0, top: 0 }} aria-hidden>
      {[190, 310].map((x, i) => <g key={x}>
        {face === "tickle" ? <path d={`M${x - 24} 232Q${x} 206 ${x + 24} 232`} stroke={ink} strokeWidth="8" fill="none" strokeLinecap="round" /> : <g className="blink" style={{ transformOrigin: `${x}px 226px` }}><ellipse cx={x} cy="226" rx="25" ry="29" fill="#fffaf0" stroke={ink} strokeWidth="4" /><circle cx={x + look.x * 11 + (face === "sulk" ? 6 : 0)} cy={228 + look.y * 13 + (face === "sulk" ? 6 : 0)} r="13" fill={ink} /><circle cx={x + look.x * 11 - 4 + (face === "sulk" ? 6 : 0)} cy={223 + look.y * 13 + (face === "sulk" ? 6 : 0)} r="4" fill="#fffaf0" />
          <clipPath id={`lid${i}`}><ellipse cx={x} cy="226" rx="27" ry="31" /></clipPath><rect x={x - 28} y="194" width="56" height={64 * lid} fill="#d8bd8a" clipPath={`url(#lid${i})`} stroke={ink} strokeWidth="4" style={{ transition: "height .4s" }} /></g>}
        <path d={`M${x - 28} 0Q${x} -13 ${x + 28} 0`} stroke={ink} strokeWidth="9" fill="none" strokeLinecap="round" style={{ transform: `translateY(${184 + up}px) rotate(${i ? -brow : brow}deg)`, transformOrigin: `${x}px 0`, transition: "transform .4s" }} />
      </g>)}
      <path d={mouth} fill={ink} stroke={ink} strokeWidth="6" strokeLinejoin="round" />{face === "joy" && <path d="M216 362Q250 346 284 362Q270 378 250 378Q230 378 216 362Z" fill="#b4544c" />}
      <path d="M172 306" />
    </svg>
  );
}
