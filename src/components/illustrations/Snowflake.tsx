import { forwardRef, useMemo } from "react";
import type { Crystal } from "@/audio/scores";
import { grow } from "@/lib/geometry/snowflake";
export function FlakeShape({ c, color = "#eef3ec" }: { c: Crystal; color?: string }) {
  const f = useMemo(() => grow(c), [c]);
  const draw = (s: (typeof f.arm)[number], i: number) => <path key={i} d={s.d} strokeWidth={s.w} opacity={s.o} fill={s.fill ? color : "none"} fillOpacity={s.fill} />;
  return <g transform={`rotate(${f.spin.toFixed(1)})`} stroke={color} strokeLinecap="round" strokeLinejoin="round" fill="none">{Array.from({ length: f.fold }, (_, k) => <g key={k} transform={`rotate(${((360 / f.fold) * k).toFixed(3)})`}>{f.arm.map(draw)}</g>)}{f.whole.map(draw)}</g>;
}
export const Snowflake = forwardRef<SVGSVGElement, { c: Crystal; size?: number | string; color?: string; className?: string; style?: React.CSSProperties; label?: string }>(function Snowflake({ c, size = 200, color, className, style, label }, ref) {
  return <svg ref={ref} viewBox="-110 -110 220 220" width={size} height={size} className={className} style={style} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}><FlakeShape c={c} color={color} /></svg>;
});
