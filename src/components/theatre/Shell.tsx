"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { engine } from "@/audio/engine";
import { Kit } from "@/components/controls/Kit";
import { Stamp } from "@/components/collectibles/Stamp";
import { Station } from "@/components/scenes/Station";
import { art, preload } from "@/lib/art";
import { STOPS } from "@/lib/route";
import { hush, useSay } from "@/lib/say";
import { type SceneId, type StampId, useJourney } from "@/store/journey";
import { TravelContext } from "./travel";

const SCENES: Record<SceneId, React.ComponentType> = {
  station: Station,
  carriage: dynamic(() => import("@/components/scenes/Carriage").then((m) => m.Carriage)),
  chocolate: dynamic(() => import("@/components/scenes/Chocolate").then((m) => m.Chocolate)),
  wonderland: dynamic(() => import("@/components/scenes/Wonderland").then((m) => m.Wonderland)),
  village: dynamic(() => import("@/components/scenes/Village").then((m) => m.Village)),
  gifts: dynamic(() => import("@/components/scenes/Gifts").then((m) => m.Gifts)),
  orchestra: dynamic(() => import("@/components/scenes/Orchestra").then((m) => m.Orchestra)),
  tree: dynamic(() => import("@/components/scenes/TreeWorkshop").then((m) => m.TreeWorkshop)),
  globes: dynamic(() => import("@/components/scenes/Globes").then((m) => m.Globes)),
  post: dynamic(() => import("@/components/scenes/PostOffice").then((m) => m.PostOffice)),
  lost: dynamic(() => import("@/components/scenes/LostFound").then((m) => m.LostFound)),
  bakery: dynamic(() => import("@/components/scenes/Bakery").then((m) => m.Bakery)),
  clock: dynamic(() => import("@/components/scenes/Clock").then((m) => m.Clock)),
  finale: dynamic(() => import("@/components/scenes/Finale").then((m) => m.Finale)),
  gift: dynamic(() => import("@/components/scenes/FirstGift").then((m) => m.FirstGift)),
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
type Cover = { kind: "door" | "page"; phase: "in" | "hold" | "out"; to: SceneId } | null;

export function Shell() {
  const { scene, hydrated, calm, hints, volume } = useJourney();
  const [cover, setCover] = useState<Cover>(null), busy = useRef(false);
  useEffect(() => { void useJourney.persist.rehydrate(); }, []);
  useEffect(() => { if (hydrated && matchMedia("(prefers-reduced-motion: reduce)").matches && !localStorage.getItem("de-calm-asked")) { localStorage.setItem("de-calm-asked", "1"); useJourney.getState().set({ calm: true }); } }, [hydrated]);
  useEffect(() => { engine.setVolumes(volume); }, [volume]);
  useEffect(() => { document.documentElement.classList.toggle("calm", calm); document.documentElement.classList.toggle("hints", hints); }, [calm, hints]);

  // each scene has its own music; a returning visitor is woken by their first touch
  useEffect(() => {
    if (!hydrated) return;
    const m = STOPS[scene].music; if (m) engine.play(m);
    const wake = () => { void engine.wake(); };
    window.addEventListener("pointerdown", wake); window.addEventListener("keydown", wake);
    return () => { window.removeEventListener("pointerdown", wake); window.removeEventListener("keydown", wake); };
  }, [scene, hydrated]);

  const travel = useCallback(async (to: SceneId, kind?: "door" | "page") => {
    if (busy.current) return; busy.current = true;
    const from = useJourney.getState().scene, k = kind ?? (STOPS[to].home === from ? STOPS[to].via : STOPS[from].home === to ? STOPS[from].via : STOPS[to].via), quick = useJourney.getState().calm;
    hush(); engine.fx(k === "door" ? "door" : "paper", { v: 0.55 });
    setCover({ kind: k, phase: "in", to });
    const pics = Promise.race([preload(STOPS[to].art), wait(6000)]);
    await wait(quick ? 160 : 720); await pics;
    setCover({ kind: k, phase: "hold", to });
    useJourney.getState().go(to);
    await wait(quick ? 60 : 420);
    setCover({ kind: k, phase: "out", to });
    if (k === "door") engine.fx("thud", { v: 0.3 });
    await wait(quick ? 160 : 760);
    setCover(null); busy.current = false;
  }, []);

  const Scene = SCENES[scene];
  return (
    <TravelContext.Provider value={travel}>
      <main aria-label={`The December Express: ${STOPS[scene].name}`}>
        {hydrated ? <Scene key={scene} /> : <Station idle />}
        <div className="vignette" /><div className="grain" style={{ backgroundImage: `url(${art("grain").src})` }} />
        {hydrated && scene !== "finale" && <Kit />}
        <Ticker />
        {cover && <CoverSheet cover={cover} />}
      </main>
    </TravelContext.Provider>
  );
}
function CoverSheet({ cover }: { cover: NonNullable<Cover> }) {
  const s = STOPS[cover.to];
  return (
    <div className={`cover ${cover.kind} ${cover.phase}`} role="status" aria-label={`Next stop: ${s.name}`}>
      {cover.kind === "door" ? <><div className="leaf l"><i /><b /></div><div className="leaf r"><i /><b /></div></> : <div className="leafpage" style={{ backgroundImage: `url(${art("parchment").src})` }}><div className="plate"><p className="signage">Next stop</p><p className="display">{s.name}</p><p className="note">{s.note}</p></div></div>}
    </div>
  );
}
function Ticker() {
  const { line, key, stamp, stampKey } = useSay();
  return (
    <>
      <div className="ticker" aria-live="polite">{line && <p key={key} className="rise sheet" style={{ backgroundImage: `url(${art("parchment").src})` }}>{line}</p>}</div>
      {stamp && <div key={stampKey} className="thump" aria-live="polite"><div className="sheet" style={{ backgroundImage: `url(${art("parchment").src})` }}><Stamp id={stamp as StampId} size={132} /></div></div>}
    </>
  );
}
