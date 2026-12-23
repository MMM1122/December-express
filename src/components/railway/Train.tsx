"use client";
import { useEffect, useRef } from "react";
import { Art } from "@/components/theatre/Stage";
import { Steam } from "@/components/theatre/Snow";
const DRIVERS = [1070, 1146, 1222], SMALL = [58, 118, 272, 332, 450, 510, 664, 724, 816, 902, 1302];
/** The engine and its coaches: 1370 long, rails at y = 222. `place` is asked every frame where the front of the world is. */
export function Train({ place, steam = true, y = 582 }: { place: (t: number) => number; steam?: boolean; y?: number }) {
  const ref = useRef<HTMLDivElement>(null), fn = useRef(place);
  useEffect(() => { fn.current = place; }, [place]);
  useEffect(() => {
    let raf = 0; const t0 = performance.now();
    const loop = (now: number) => { const x = fn.current((now - t0) / 1000), el = ref.current; if (el) { el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; el.style.setProperty("--big", `${((x / 36) * 57.3).toFixed(1)}deg`); el.style.setProperty("--sml", `${((x / 22) * 57.3).toFixed(1)}deg`); const a = x / 36; el.style.setProperty("--rx", `${(Math.cos(a) * 19).toFixed(1)}px`); el.style.setProperty("--ry", `${(Math.sin(a) * 19).toFixed(1)}px`); } raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div ref={ref} style={{ position: "absolute", left: 0, top: y, willChange: "transform" }}>
      {steam && <Steam x={1297} y={6} n={7} t={4.6} dx={-150} dy={-190} s={0.95} />}
      {SMALL.map((x) => <div key={x} style={{ position: "absolute", left: x, top: 200, rotate: "var(--sml)" }}><Art name="wheel-small" /></div>)}
      <Art name="train" eager />
      {DRIVERS.map((x) => <div key={x} style={{ position: "absolute", left: x, top: 186, rotate: "var(--big)" }}><Art name="wheel-big" /></div>)}
      <div style={{ position: "absolute", left: 1064, top: 180, width: 164, height: 11, borderRadius: 6, background: "linear-gradient(#e8d8b9,#8b8f8c)", translate: "var(--rx) var(--ry)", boxShadow: "0 1px 2px rgba(0,0,0,.4)" }} />
      <div style={{ position: "absolute", left: 1216, top: 176, width: 82, height: 7, borderRadius: 4, background: "#b9bfc0", translate: "var(--rx) 0" }} />
      {steam && <Steam x={1286} y={192} n={3} t={2.8} dx={70} dy={-24} s={0.42} o={0.6} />}
    </div>
  );
}
