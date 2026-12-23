export const star4 = (x: number, y: number, r: number, k = 0.28) => `M${x} ${y - r}Q${x + r * k * 0.5} ${y - r * k * 0.5} ${x + r} ${y}Q${x + r * k * 0.5} ${y + r * k * 0.5} ${x} ${y + r}Q${x - r * k * 0.5} ${y + r * k * 0.5} ${x - r} ${y}Q${x - r * k * 0.5} ${y - r * k * 0.5} ${x} ${y - r}Z`;
const f = (n: number) => Math.round(n * 100) / 100;
/** The railway's crest: an engine seen head-on, inside a bell, under a star. */
export function Emblem({ c = "currentColor", bg = "none", rim = true, title }: { c?: string; bg?: string; rim?: boolean; title?: string }) {
  return (
    <g role={title ? "img" : undefined} aria-label={title}>
      <circle cx="100" cy="100" r="96" fill={bg} />
      {rim && <><circle cx="100" cy="100" r="92" fill="none" stroke={c} strokeWidth="3" /><circle cx="100" cy="100" r="82" fill="none" stroke={c} strokeWidth="1.2" />
        {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={f(100 + 87 * Math.cos((i / 12) * Math.PI))} cy={f(100 + 87 * Math.sin((i / 12) * Math.PI))} r="1.6" fill={c} />)}</>}
      <path d={star4(100, 38, 20)} fill={c} /><path d={star4(62, 56, 8)} fill={c} /><path d={star4(138, 56, 8)} fill={c} />
      <path d="M56 142Q66 128 68 104Q70 66 100 66Q130 66 132 104Q134 128 144 142Z" fill="none" stroke={c} strokeWidth="4" />
      <circle cx="100" cy="108" r="21" fill="none" stroke={c} strokeWidth="4" /><circle cx="100" cy="108" r="8" fill={c} /><rect x="94" y="70" width="12" height="14" fill={c} />
      <path d="M48 142H152" stroke={c} strokeWidth="5" strokeLinecap="round" /><path d="M86 145L75 164M100 145V166M114 145L125 164" stroke={c} strokeWidth="4" strokeLinecap="round" /><circle cx="74" cy="134" r="4" fill={c} /><circle cx="126" cy="134" r="4" fill={c} />
    </g>
  );
}
