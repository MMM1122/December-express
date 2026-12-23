import { star4 } from "@/components/railway/Emblem";
import type { TreeState } from "@/store/journey";
import { Ornament } from "./Ornament";
/** Half-width of the great tree at a height; y runs from 0 at the snow to -650 at the tip. */
export const reach = (y: number) => 0.31 * (y + 664);
const SWAGS: [number, number][] = [[-505, -470], [-400, -350], [-286, -226], [-165, -96]];
const COLORS = ["#f6d489", "#d9786a", "#8fb79a", "#f3ead2", "#7fb0c0"];
export const LIGHTS = ["Candlelight", "Twinkling", "Chasing", "Waltzing"];
const swag = ([a, b]: [number, number]) => { const l = -reach(a) * 0.9, r = reach(b) * 0.92; return { l, r, a, b, m: (a + b) / 2 + 66 }; };
const pt = (i: number, t: number) => { const s = swag(SWAGS[i]), u = 1 - t; return [u * u * s.l + 2 * u * t * 0 + t * t * s.r, u * u * s.a + 2 * u * t * s.m + t * t * s.b] as const; };
export const BULBS = SWAGS.flatMap((_, i) => Array.from({ length: 9 + i * 4 }, (_, k) => { const n = 9 + i * 4, [x, y] = pt(i, (k + 0.5) / n); return { x, y: y - 26, row: i, k }; }));
/** Everything a passenger has hung on the tree, in the tree's own coordinates. */
export function TreeDressing({ tree, bare, ring }: { tree: TreeState; bare?: boolean; ring?: number }) {
  return (
    <svg viewBox="-260 -720 520 740" style={{ position: "absolute", left: -260, top: -720, width: 520, height: 740, overflow: "visible", pointerEvents: "none" }} aria-hidden>
      <radialGradient id="tree-glow"><stop offset="0" stopColor="#ffdf9a" stopOpacity=".42" /><stop offset=".6" stopColor="#ffcf80" stopOpacity=".14" /><stop offset="1" stopColor="#ffcf80" stopOpacity="0" /></radialGradient>{tree.lit && <ellipse cy="-300" rx="430" ry="470" fill="url(#tree-glow)" style={{ mixBlendMode: "screen" }} opacity=".7" />}
      {SWAGS.slice(0, tree.garlands).map((s, i) => { const q = swag(s), d = `M${q.l} ${q.a}Q0 ${q.m} ${q.r} ${q.b}`; return <g key={i} fill="none" strokeLinecap="round">{i % 2 ? <><path d={d} stroke="#83363a" strokeWidth="12" /><path d={d} stroke="#b4544c" strokeWidth="7" /></> : <path d={d} stroke="#e7c98d" strokeWidth="9" strokeDasharray="0.1 14" />}</g>; })}
      {BULBS.map((b, i) => { const c = COLORS[tree.lights === 0 ? 0 : (i * 2 + b.row) % 5]; return <g key={i} style={{ transition: "opacity .6s", transitionDelay: tree.lit ? `${((b.y + 560) / 560) * 2.2}s` : "0s", opacity: tree.lit ? 1 : 0 }}>
        <g className={tree.lights === 0 ? "flicker" : "bulb"} style={{ animationDuration: tree.lights === 1 ? "2.1s" : tree.lights === 2 ? "1.6s" : "1.5s", animationDelay: tree.lights === 1 ? `${-((i * 7) % 11) * 0.31}s` : tree.lights === 2 ? `${b.k * 0.14 - 3}s` : `${(b.k % 3) * 0.5 - 3}s` }}><circle cx={b.x} cy={b.y} r="13" fill={c} opacity=".28" /><circle cx={b.x} cy={b.y} r="5.200" fill={c} /><circle cx={b.x - 1} cy={b.y - 1.500} r="1.800" fill="#fffaf0" /></g></g>; })}
      {!bare && tree.ornaments.map((o) => <g key={o.id} transform={`translate(${o.x} ${o.y})`}><g className="sway" style={{ "--a": `${2 + (o.id % 3)}deg`, "--t": `${3.4 + (o.id % 5) * 0.4}s`, transformOrigin: "0 0" } as React.CSSProperties}><Ornament kind={o.kind} /></g>{ring === o.id && <circle cy="28" r="34" fill="none" stroke="#f3dfb6" strokeWidth="3" />}</g>)}
      {tree.star && <g transform="translate(0 -668)">{tree.lit && <circle r="96" fill="url(#tree-glow)" className="flicker" />}<path d={star4(0, 0, 44)} fill="#e7c98d" /><path d={star4(0, 0, 26)} transform="rotate(45)" fill="#c6a36c" /><circle r="8" fill="#fff6dc" /></g>}
    </svg>
  );
}
