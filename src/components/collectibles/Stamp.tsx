import { star4 } from "@/components/railway/Emblem";
import { STAMPS } from "@/lib/route";
import type { StampId } from "@/store/journey";
const INKS = ["#a44843", "#3b5149", "#3f647b", "#7a4a63"];
const ICON: Record<string, string> = {
  engine: "M-22 14H22V2H8V-14H-6V-2H-22ZM-15 14a6 6 0 1 0 12 0M3 14a6 6 0 1 0 12 0M14 2V-9M10 -9H18", cup: "M-16 -8H12L8 16H-12ZM12 -4q12 0 8 9t-11 5M-8 -14q4 -5 0 -10M3 -14q4 -5 0 -10", horn: "M-20 -4L10 -20Q18 0 10 20L-20 4ZM-20 -4V4M-2 13V22", wave: "M-24 0Q-18 -20 -12 0T0 0T12 0T24 0M-24 14H24",
  flake: "M0 -22V22M-19 -11L19 11M-19 11L19 -11M-6 -18L0 -11L6 -18M-6 18L0 11L6 18M-19 -3L-11 -6L-13 -15M19 3L11 6L13 15M-19 3L-11 6L-13 15M19 -3L11 -6L13 -15", house: "M-20 18V-2L0 -20L20 -2V18ZM-5 18V6H5V18M-14 4h6M8 4h6", box: "M-18 -6H18V18H-18ZM0 -6V18M0 -6Q-16 -24 -12 -10T0 -6Q16 -24 12 -10T0 -6", baton: "M-18 18L16 -16M-20 20a4 4 0 1 0 6 -4M2 12q10 2 14 -8M8 18q14 0 16 -16",
  tree: "M0 -22L14 -2H6L18 16H-18L-6 -2H-14ZM0 16V24", globe: "M-13 10A18 18 0 1 1 13 10ZM-17 10H17L20 20H-20ZM-8 6L0 -8L8 6", letter: "M-22 -13H22V15H-22ZM-22 -13L0 4L22 -13", key: "M-14 0a8 8 0 1 0 0 0.1ZM-2 0H22M14 0V8M20 0V7", man: "M0 -20a7 7 0 1 0 0.1 0M-18 -2H18M0 -6V6L-10 20M0 6L10 20", clock: "M0 -20a20 20 0 1 0 0.1 0M0 -12V0L0 -13M0 0L0 -9",
};
export function Stamp({ id, size = 130, blank }: { id: StampId; size?: number; blank?: boolean }) {
  const s = STAMPS[id], i = Object.keys(STAMPS).indexOf(id), c = blank ? "#c9b38a" : INKS[i % 4], shape = i % 3, tilt = [-7, 5, -3, 8, -5][i % 5];
  return (
    <svg viewBox="-70 -70 140 140" width={size} height={size} role="img" aria-label={blank ? `An empty space for ${s.place}` : `${s.title}, ${s.place}`} style={{ rotate: `${tilt}deg`, mixBlendMode: "multiply" }}>
      <defs><path id={`arc-${id}`} d="M-47 0A47 47 0 0 1 47 0" /><path id={`arb-${id}`} d="M-53 0A53 53 0 0 0 53 0" /></defs>
      <g fill="none" stroke={c} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" opacity={blank ? 0.55 : 0.9} strokeDasharray={blank ? "2 7" : undefined}>
        {shape === 0 && <><circle r="64" /><circle r="58" strokeWidth="1.4" /></>}{shape === 1 && <><rect x="-62" y="-62" width="124" height="124" rx="10" /><rect x="-56" y="-56" width="112" height="112" rx="6" strokeWidth="1.4" /></>}{shape === 2 && <><path d="M0 -66L62 -30V32L0 66L-62 32V-30Z" /><path d="M0 -58L55 -26V28L0 58L-55 28V-26Z" strokeWidth="1.4" /></>}
        {!blank && <path d={ICON[s.icon]} strokeWidth="3.2" transform="translate(0 2) scale(.92)" />}
      </g>
      {!blank && <g transform={shape === 2 ? "scale(.86)" : undefined} fill={c} opacity=".92" fontFamily="Barlow Condensed" fontWeight="600" textAnchor="middle"><text fontSize="13" letterSpacing="2.6"><textPath href={`#arc-${id}`} startOffset="50%">{s.title.toUpperCase()}</textPath></text><text fontSize="9.500" letterSpacing="1"><textPath href={`#arb-${id}`} startOffset="50%">{s.place.toUpperCase()}</textPath></text><path d={star4(-40, 10, 5)} /><path d={star4(40, 10, 5)} /></g>}
    </svg>
  );
}
