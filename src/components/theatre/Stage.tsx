"use client";
/**
 * The miniature theatre. Scenes are drawn in a 1600 x 900 world:
 *   <Stage>   covers the window; narrow windows pan across it by drag or arrow keys
 *   <Layer>   a sheet of painted scenery at some depth, sliding with the pointer
 *   <Bench>   a fitted worktable (always fully visible) with a landscape and a portrait plan
 */
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { art } from "@/lib/art";
import { say } from "@/lib/say";
import { useJourney } from "@/store/journey";

export const W = 1600, H = 900;
interface View { w: number; h: number; scale: number; portrait: boolean; maxPan: number }
interface StageCtx { view: View; panTo(x: number): void; root: React.RefObject<HTMLDivElement | null> }
const Ctx = createContext<StageCtx | null>(null);
export const useStage = () => useContext(Ctx)!;
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function useView() {
  const [v, set] = useState({ w: 1600, h: 900 });
  useIso(() => {
    const f = () => set({ w: window.innerWidth, h: window.innerHeight });
    f(); window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return v;
}
export const usePortrait = () => { const v = useView(); return v.w / v.h < 0.95; };

export function Stage({ children, focus = 800, className = "", pan = true, backdrop = "#182637" }: { children: ReactNode; focus?: number; className?: string; pan?: boolean; backdrop?: string }) {
  const v = useView(), root = useRef<HTMLDivElement>(null), world = useRef<HTMLDivElement>(null);
  const calm = useJourney((s) => s.calm);
  const scale = Math.max(v.w / W, v.h / H), maxPan = Math.max(0, (W * scale - v.w) / 2);
  const view = useMemo<View>(() => ({ ...v, scale, portrait: v.w / v.h < 0.95, maxPan }), [v, scale, maxPan]);
  const st = useRef({ pan: 0, want: 0, px: 0, py: 0, tx: 0, ty: 0, drag: null as null | { x: number; pan: number; moved: boolean; id: number } });
  const lim = useCallback((x: number) => Math.max(-maxPan, Math.min(maxPan, x)), [maxPan]);
  const panTo = useCallback((x: number) => { if (pan) st.current.want = lim((W / 2 - x) * scale); }, [lim, scale, pan]);
  useIso(() => { const s = st.current; s.want = s.pan = lim((W / 2 - focus) * scale); }, [focus, lim, scale]);

  useEffect(() => {
    let raf = 0, last = "";
    const loop = () => {
      const s = st.current, el = world.current;
      s.pan += (s.want - s.pan) * (s.drag ? 0.5 : 0.09);
      s.px += (s.tx - s.px) * 0.06; s.py += (s.ty - s.py) * 0.06;
      if (el) {
        const k = `${s.pan.toFixed(1)}|${s.px.toFixed(3)}|${s.py.toFixed(3)}`;
        if (k !== last) { last = k; el.style.setProperty("--pan", `${s.pan.toFixed(2)}px`); el.style.setProperty("--px", (s.px + (maxPan ? s.pan / maxPan : 0) * 0.8).toFixed(4)); el.style.setProperty("--py", s.py.toFixed(4)); }
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [maxPan]);

  // narrow windows only see part of the set; mention it once, and never again after the first push
  useEffect(() => {
    if (!pan || maxPan < 90 || localStorage.getItem("de-slid") || useJourney.getState().scene === "station") return;
    const t = setTimeout(() => { if (!document.querySelector(".closeup,.folio")) { localStorage.setItem("de-slid", "1"); say("There is more of this to either side. Push the scenery along with a finger."); } }, 7500);
    return () => clearTimeout(t);
  }, [pan, maxPan]);

  const move = (e: React.PointerEvent) => {
    const s = st.current;
    if (e.pointerType === "mouse" && !calm) { s.tx = 1 - (2 * e.clientX) / v.w; s.ty = 1 - (2 * e.clientY) / v.h; }
    if (s.drag && s.drag.id === e.pointerId) {
      const dx = e.clientX - s.drag.x;
      if (Math.abs(dx) > 7 && !s.drag.moved) { s.drag.moved = true; localStorage.setItem("de-slid", "1"); }
      if (s.drag.moved) s.want = lim(s.drag.pan + dx * 1.15);
    }
  };
  const down = (e: React.PointerEvent) => { if (pan && maxPan > 4 && !(e.target as HTMLElement).closest("[data-hold],input,textarea")) st.current.drag = { x: e.clientX, pan: st.current.want, moved: false, id: e.pointerId }; };
  const up = () => { const d = st.current.drag; if (d?.moved) { const stop = (ev: Event) => { ev.stopPropagation(); ev.preventDefault(); }; window.addEventListener("click", stop, { capture: true, once: true }); setTimeout(() => window.removeEventListener("click", stop, { capture: true }), 60); } st.current.drag = null; };
  // when the keyboard reaches something off to one side, slide over to it
  const focusIn = (e: React.FocusEvent) => { const x = (e.target as HTMLElement).closest<HTMLElement>("[data-x]")?.dataset.x; if (x && maxPan > 4 && (e.target as HTMLElement).matches(":focus-visible")) panTo(Number(x)); };

  return (
    <Ctx.Provider value={useMemo(() => ({ view, panTo, root }), [view, panTo])}>
      <div ref={root} className={`stage ${className}`} style={{ background: backdrop }} onPointerMove={move} onPointerDown={down} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => { st.current.tx = 0; st.current.ty = 0; }} onFocus={focusIn}>
        <div ref={world} className="world" style={{ "--s": scale } as CSSProperties}>{children}</div>
      </div>
    </Ctx.Provider>
  );
}

export function Layer({ depth = 0, children, className = "", style }: { depth?: number; children?: ReactNode; className?: string; style?: CSSProperties }) {
  return <div className={`layer ${className}`} style={{ "--d": depth, ...style } as CSSProperties}>{children}</div>;
}
/** A painted piece placed so that its own drawn origin lands on (x, y). */
export function Art({ name, x = 0, y = 0, s = 1, r = 0, flip, className = "", style, alt = "", eager }: { name: string; x?: number; y?: number; s?: number; r?: number; flip?: boolean; className?: string; style?: CSSProperties; alt?: string; eager?: boolean }) {
  const a = art(name);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized painted sheets; the optimiser would only re-encode them
    <img src={a.src} alt={alt} draggable={false} decoding="async" loading={eager ? "eager" : undefined} className={`art ${className}`}
      style={{ left: x + a.x, top: y + a.y, width: a.w, height: a.h, transformOrigin: `${-a.x}px ${-a.y}px`, transform: `${r ? `rotate(${r}deg) ` : ""}${s !== 1 || flip ? `scale(${flip ? -s : s}, ${s})` : ""}` || undefined, ...style }} />
  );
}
/** Something that can be touched. Real button, real label, invisible edges. */
export function Hot({ x, y, w, h, label, onClick, children, className = "", hint, style, disabled, pressed, hold }: { x: number; y: number; w: number; h: number; label: string; onClick?: (e: React.MouseEvent) => void; children?: ReactNode; className?: string; hint?: boolean; style?: CSSProperties; disabled?: boolean; pressed?: boolean; hold?: boolean }) {
  return (
    <button type="button" aria-label={label} aria-pressed={pressed} title={undefined} disabled={disabled} data-x={x + w / 2} data-hold={hold || undefined} className={`hot ${hint === false ? "" : "hot-hint"} ${className}`} style={{ left: x, top: y, width: w, height: h, ...style }} onClick={onClick}>
      {children}
      <span className={`hot-tag ${x + w / 2 < 150 ? "edge-l" : x + w / 2 > 1430 ? "edge-r" : ""}`} aria-hidden>{label}</span>
    </button>
  );
}
/** A worktable scaled to fit whole inside the window, with room left for the travelling kit in the corners. */
export function Bench({ land = [1500, 860], port = [760, 1420], children, className = "", align = "center" }: { land?: [number, number]; port?: [number, number]; children: (portrait: boolean) => ReactNode; className?: string; align?: "center" | "end" }) {
  const v = useView(), portrait = v.w / v.h < 0.95, [bw, bh] = portrait ? port : land, padY = portrait ? 74 : 8;
  const s = Math.min(v.w / bw, (v.h - padY) / bh), top = align === "end" ? v.h - bh * s : padY + (v.h - padY - bh * s) / (portrait ? 3 : 2);
  return <div className={`bench ${className}`} style={{ width: bw, height: bh, left: (v.w - bw * s) / 2, top, transform: `scale(${s})` }}>{children(portrait)}</div>;
}
