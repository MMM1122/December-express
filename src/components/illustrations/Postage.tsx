import { star4 } from "@/components/railway/Emblem";
export const STAMP_NAMES = ["The engine", "The moon", "The penguin", "The pine"];
/** Four issues of the North Pole post, 84 x 100, perforated by hand. */
export function Postage({ kind, x = 0, y = 0, s = 1 }: { kind: number; x?: number; y?: number; s?: number }) {
  const bg = ["#a44843", "#24425c", "#5f8390", "#3b5149"][kind];
  const teeth = [...Array.from({ length: 8 }, (_, i) => [6 + i * 10.3, 0]), ...Array.from({ length: 8 }, (_, i) => [6 + i * 10.3, 100]), ...Array.from({ length: 10 }, (_, i) => [0, 5 + i * 10]), ...Array.from({ length: 10 }, (_, i) => [84, 5 + i * 10])];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}><rect width="84" height="100" fill="#f6ecd3" />{teeth.map(([a, b], i) => <circle key={i} cx={a} cy={b} r="3.200" fill="#f6ecd3" />)}<rect x="7" y="7" width="70" height="86" fill={bg} />
      {kind === 0 && <g><path d="M14 66H70V71H14Z" fill="#4a302c" /><path d="M18 60V38H34V46H56V38H62V60Z" fill="#ddbf82" /><circle cx="28" cy="62" r="7" fill="#f3dfb6" /><circle cx="46" cy="62" r="7" fill="#f3dfb6" /><circle cx="60" cy="64" r="5" fill="#f3dfb6" /><path d="M56 34q-2 -12 -14 -10q-10 -8 -16 2" fill="none" stroke="#f3dfb6" strokeWidth="6" strokeLinecap="round" /></g>}
      {kind === 1 && <g><circle cx="42" cy="44" r="22" fill="#f3ead2" /><path d="M32 42q4 -4 8 0M46 42q4 -4 8 0M36 53q7 6 13 0" stroke="#24425c" strokeWidth="2.200" fill="none" strokeLinecap="round" /><path d={star4(18, 20, 6)} fill="#ddbf82" /><path d={star4(66, 70, 5)} fill="#ddbf82" /></g>}
      {kind === 2 && <g><path d="M24 74Q20 26 42 24Q64 26 60 74Z" fill="#1f2a3c" /><path d="M31 74Q28 46 42 44Q56 46 53 74Z" fill="#f3ead2" /><circle cx="36" cy="38" r="5" fill="#f3ead2" /><circle cx="48" cy="38" r="5" fill="#f3ead2" /><circle cx="37" cy="38" r="2" fill="#1f2a3c" /><circle cx="47" cy="38" r="2" fill="#1f2a3c" /><path d="M39 43h6l-3 5Z" fill="#dcae5a" /></g>}
      {kind === 3 && <g><path d="M42 16L56 36H49L62 54H53L66 72H18L31 54H22L35 36H28Z" fill="#8fb79a" /><path d="M38 72H46V78H38Z" fill="#4a302c" /><path d={star4(42, 14, 8)} fill="#ddbf82" /></g>}
      <text x="42" y="89" textAnchor="middle" fontFamily="Barlow Condensed" fontWeight="600" fontSize="9" letterSpacing="1.200" fill="#f6ecd3">NORTH POLE</text></g>
  );
}
