"use client";
import { forwardRef } from "react";
import { Art } from "@/components/theatre/Stage";
export type Who = "waddles" | "flippers" | "pip" | "tux" | "bell" | "hare";
export type Mood = "calm" | "glee" | "cross" | "asleep" | "stare" | "wide" | "aside" | "bliss";
/** neck height, head size, shoulder width and height */
const BUILD: Record<Who, [number, number, number, number]> = { waddles: [176, 37, 38, 146], flippers: [150, 45, 62, 118], pip: [128, 34, 34, 100], tux: [128, 40, 50, 98], bell: [88, 30, 38, 66], hare: [104, 32, 28, 82] };
/**
 * A jointed paper puppet, feet at the origin. A conductor can animate it by writing
 * --body, --lift, --head, --nod, --wl and --wr on the root element.
 */
export const Penguin = forwardRef<HTMLDivElement, { who: Who; x?: number; y?: number; s?: number; flip?: boolean; lean?: number; mood?: Mood; wl?: number; wr?: number; look?: number; children?: React.ReactNode; front?: React.ReactNode; className?: string }>(function Penguin({ who, x = 0, y = 0, s = 1, flip, lean = 0, mood = "calm", wl = 12, wr = -12, look = 0, children, front, className = "" }, ref) {
  const [h, q, sw, sh] = BUILD[who], pt = (px: number, py: number): React.CSSProperties => ({ position: "absolute", left: px, top: py, width: 0, height: 0 });
  return (
    <div ref={ref} className={`penguin ${className}`} aria-hidden style={{ ...pt(x, y), transform: `scale(${flip ? -s : s},${s})` }}>
      <div style={{ ...pt(0, 0), transform: `translateY(calc(var(--lift, 0) * 1px)) rotate(calc(var(--body, 0) * 1deg + ${lean}deg))` }}>
        <Art name={`${who}-body`} />
        {children}
        <div style={{ ...pt(0, -h), transform: "translateY(calc(var(--nod, 0) * 1px)) rotate(calc(var(--head, 0) * 1deg))" }}><Art name={`${who}-head`} /><Eyes q={q} mood={mood} look={look} hare={who === "hare"} /></div>
        {front}
        <div style={{ ...pt(-sw, -sh), transform: `rotate(calc(var(--wl, ${wl}) * 1deg))` }}><Art name={`${who}-wing`} /></div>
        <div style={{ ...pt(sw, -sh), transform: `rotate(calc(var(--wr, ${wr}) * 1deg)) scaleX(-1)` }}><Art name={`${who}-wing`} /></div>
      </div>
    </div>
  );
});
function Eyes({ q, mood, look, hare }: { q: number; mood: Mood; look: number; hare?: boolean }) {
  const ex = q * (hare ? 0.42 : 0.38), ey = -q * (hare ? 1.12 : 0.98), ink = "#1a1c28", dx = mood === "aside" ? 4.4 : look, r = mood === "wide" ? 5.4 : mood === "stare" ? 3.4 : 4.3;
  const lid = (i: number) => i ? 1 : -1;
  return (
    <svg className="eyes" style={{ position: "absolute", left: -50, top: -100, width: 100, height: 100, overflow: "visible" }} viewBox="-50 -100 100 100">
      {[0, 1].map((i) => { const x = lid(i) * ex; return mood === "asleep" || mood === "bliss" ? <path key={i} d={mood === "asleep" ? `M${x - 6} ${ey}q6 5 12 0` : `M${x - 6} ${ey + 2}q6 -8 12 0`} stroke={ink} strokeWidth="2.800" fill="none" strokeLinecap="round" /> : (
        <g key={i}>
          <g className="blink" style={{ transformOrigin: `${x}px ${ey}px` }}><circle cx={x + dx} cy={ey} r={r} fill={ink} /><circle cx={x + dx + 1.4} cy={ey - 1.6} r="1.300" fill="#fff6e0" /></g>
          {mood === "cross" && <path d={`M${x - lid(i) * 8} ${ey - 5}L${x + lid(i) * 7} ${ey - 11}`} stroke={ink} strokeWidth="3" strokeLinecap="round" />}
          {mood === "wide" && <path d={`M${x - 6} ${ey - 12}q6 -5 12 0`} stroke={ink} strokeWidth="2.400" fill="none" strokeLinecap="round" />}
          {mood === "glee" && <path d={`M${x - 7} ${ey + 8}q7 -4 14 0`} stroke={ink} strokeWidth="1.800" fill="none" strokeLinecap="round" opacity=".6" />}
        </g>); })}
    </svg>
  );
}
