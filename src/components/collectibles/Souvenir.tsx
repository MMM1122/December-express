import { forwardRef } from "react";
import type { Crystal } from "@/audio/scores";
import { FlakeShape } from "@/components/illustrations/Snowflake";
import { TreeDressing } from "@/components/illustrations/TreeDressing";
import { Emblem, star4 } from "@/components/railway/Emblem";
import { art } from "@/lib/art";
import { passenger, type StampId, type TreeState } from "@/store/journey";
import { Stamp } from "./Stamp";
const D = "Cormorant Garamond", S = "Barlow Condensed", red = "#8d3a36", green = "#2f4a42", ink = "#4a302c";
const Piece = ({ name, x = 0, y = 0, s = 1 }: { name: string; x?: number; y?: number; s?: number }) => { const a = art(name); return <image href={a.src} x={x + a.x * s} y={y + a.y * s} width={a.w * s} height={a.h * s} />; };
/** The leitmotif, as it goes: G C D G, F# E C D. Steps up from the bottom line, and how long to hold them. */
const TUNE: [number, number, boolean?][] = [[2, 1], [5, 1], [6, 0.5], [9, 1.5], [8, 1, true], [7, 0.5], [5, 0.5], [6, 2]];
/** A railway poster for one passenger and one journey. 1000 x 1400. */
export const Souvenir = forwardRef<SVGSVGElement, { name: string; ticket: number; crystal: Crystal; gift: string; stamps: StampId[]; tree: TreeState; tune: string; style?: React.CSSProperties }>(function Souvenir({ name, ticket, crystal, gift, stamps, tree, tune, style }, ref) {
  const who = passenger(name), per = stamps.length > 7 ? Math.ceil(stamps.length / 2) : 7, rows = [stamps.slice(0, per), stamps.slice(per)].filter((r) => r.length), size = 108, arch = "M100 700V350Q100 118 500 118Q900 118 900 350V700Z";
  return (
    <svg ref={ref} viewBox="0 0 1000 1400" style={style} role="img" aria-label={`A travel souvenir for ${who}, December Express, Christmas 2026`}>
      <defs><clipPath id="sv-arch"><path d={arch} /></clipPath><linearGradient id="sv-paper" x2="0" y2="1"><stop offset="0" stopColor="#f6ecd3" /><stop offset="1" stopColor="#ead8b2" /></linearGradient><linearGradient id="sv-dusk" x2="0" y2="1"><stop offset="0" stopColor="#1d2540" stopOpacity=".62" /><stop offset=".55" stopColor="#1d2540" stopOpacity="0" /></linearGradient><radialGradient id="sv-glow"><stop offset="0" stopColor="#f3dfb6" stopOpacity=".5" /><stop offset="1" stopColor="#f3dfb6" stopOpacity="0" /></radialGradient></defs>
      <rect width="1000" height="1400" fill="url(#sv-paper)" /><rect x="30" y="30" width="940" height="1340" fill="none" stroke={red} strokeWidth="7" /><rect x="44" y="44" width="912" height="1312" fill="none" stroke={red} strokeWidth="1.800" />
      {[[70, 70], [930, 70], [70, 1330], [930, 1330]].map(([x, y]) => <path key={`${x}${y}`} d={star4(x, y, 17)} fill={red} />)}
      <text x="500" y="95" textAnchor="middle" fontFamily={S} fontWeight="600" fontSize="23" letterSpacing="9" fill={green}>NEXT STOP: SOMEWHERE WONDERFUL</text>
      <g clipPath="url(#sv-arch)"><g transform="translate(100 60) scale(.92) translate(-410 -20)">
        <Piece name="village-sky" /><rect x="380" y="0" width="900" height="800" fill="url(#sv-dusk)" />
        <g transform="translate(640 232)"><circle r="190" fill="url(#sv-glow)" /><g transform="scale(1.180)"><FlakeShape c={crystal} color="#f6f0dc" /></g></g>
        <Piece name="village-hills" /><Piece name="b-lost" x={530} y={514} s={0.6} /><Piece name="b-tower" x={1060} y={514} s={0.82} /><path d="M1060 232V203M1060 232V212" stroke="#352026" strokeWidth="4" strokeLinecap="round" /><Piece name="village-back" /><Piece name="b-post" x={575} y={604} s={0.72} /><Piece name="b-bakery" x={1130} y={604} s={0.74} /><Piece name="village-mid" />
        <g transform="translate(850 724) scale(.82)"><Piece name="great-tree" /><g transform="translate(-260 -720)"><TreeDressing tree={{ ...tree, lit: true, star: true }} /></g></g>
      </g></g>
      <path d={arch} fill="none" stroke={red} strokeWidth="7" /><path d="M86 714V350Q86 104 500 104Q914 104 914 350V714Z" fill="none" stroke={red} strokeWidth="1.800" />
      <text x="500" y="800" textAnchor="middle" fontFamily={D} fontWeight="700" fontSize="70" letterSpacing="1" fill={red}>THE DECEMBER EXPRESS</text>
      <text x="500" y="838" textAnchor="middle" fontFamily={D} fontStyle="italic" fontWeight="500" fontSize="31" fill={ink}>carried, with every possible care,</text>
      <text x="500" y={who.length > 18 ? 904 : 912} textAnchor="middle" fontFamily={D} fontStyle="italic" fontWeight="500" fontSize={who.length > 18 ? 58 : 76} fill={green}>{who}</text>
      <path d="M250 936H462M538 936H750" stroke={red} strokeWidth="2" /><path d={star4(500, 936, 15)} fill={red} />
      <text x="500" y="976" textAnchor="middle" fontFamily={D} fontStyle="italic" fontWeight="500" fontSize="29" fill={ink}>there, and very nearly back again, with</text>
      <text x="500" y="1012" textAnchor="middle" fontFamily={D} fontWeight="700" fontSize={gift.length > 44 ? 27 : 33} fill={ink}>{gift}</text>
      {rows.map((r, j) => r.map((id, i) => { const z = rows.length > 1 ? size * 0.92 : size * 1.2, gap = Math.min(z * 1.1, 860 / r.length); return <g key={id} transform={`translate(${500 + (i - (r.length - 1) / 2) * gap - z / 2} ${1030 + j * z * 1.02})`}><Stamp id={id} size={z} /></g>; }))}
      <g transform="translate(262 1254)" stroke={ink} fill={ink}>{[0, 1, 2, 3, 4].map((l) => <path key={l} d={`M0 ${l * 9}H476`} strokeWidth="1.200" />)}
        {TUNE.map(([p, d, sharp], i) => { const x = 40 + TUNE.slice(0, i).reduce((s, n) => s + 26 + n[1] * 24, 0), y = 45 - p * 4.5, up = p < 5; return <g key={i}><ellipse cx={x} cy={y} rx="6.200" ry="4.500" transform={`rotate(-20 ${x} ${y})`} strokeWidth="1.800" fill={d === 2 ? "none" : ink} /><path d={up ? `M${x + 6} ${y}V${y - 32}` : `M${x - 6} ${y}V${y + 32}`} strokeWidth="1.800" />{d === 0.5 && <path d={up ? `M${x + 6} ${y - 32}q12 9 8 20` : `M${x - 6} ${y + 32}q12 -9 8 -20`} fill="none" strokeWidth="2.200" />}{d === 1.5 && <circle cx={x + 13} cy={y - 2} r="1.800" stroke="none" />}{sharp && <path d={`M${x - 18} ${y - 9}V${y + 10}M${x - 13} ${y - 10}V${y + 9}M${x - 21} ${y - 2}L${x - 10} ${y - 5}M${x - 21} ${y + 5}L${x - 10} ${y + 2}`} fill="none" strokeWidth="1.600" />}</g>; })}
        <path d="M476 0V36M469 0V36" strokeWidth="2" /></g>
      <text x="500" y="1330" textAnchor="middle" fontFamily={D} fontStyle="italic" fontWeight="500" fontSize="21" fill={ink} stroke="none">{tune}</text>
      <g transform="translate(92 1192) scale(.62)"><Emblem c={green} /></g>
      <g textAnchor="middle" fontFamily={S} fontWeight="600" fill={green}><text x="846" y="1262" fontSize="17" letterSpacing="3">TICKET NO.</text><text x="846" y="1296" fontSize="33" letterSpacing="2" fill={red}>{ticket}</text><text x="846" y="1322" fontSize="15" letterSpacing="2.500">CHRISTMAS 2026</text></g>
    </svg>
  );
});
