import { forwardRef } from "react";
import { passenger } from "@/store/journey";
import { Emblem, star4 } from "./Emblem";
const D = "Cormorant Garamond", S = "Barlow Condensed", ink = "#5a3226", red = "#8d3a36", green = "#2f4a42";
const Corner = ({ t }: { t: string }) => <g transform={t} fill="none" stroke={red} strokeWidth="2.2"><path d="M0 46Q0 0 46 0M9 46Q9 9 46 9M0 46Q2 68 18 66Q29 62 22 53Q15 48 13 57M46 0Q68 2 66 18Q62 29 53 22Q48 15 57 13M16 16Q34 18 39 39" /><circle cx="40" cy="40" r="3" fill={red} stroke="none" /><circle cx="16" cy="16" r="2.6" fill={red} stroke="none" /></g>;
/** Letterpress on gilded card. 960 x 440. */
export const Ticket = forwardRef<SVGSVGElement, { name: string; number: number; punched?: boolean; className?: string; style?: React.CSSProperties }>(function Ticket({ name, number, punched, className, style }, ref) {
  const who = passenger(name), size = who.length > 20 ? 42 : who.length > 14 ? 50 : 60;
  const guilloche = Array.from({ length: 26 }, (_, i) => `M${214 + i * 26} 372q13 -14 26 0t26 0M${214 + i * 26} 372q13 14 26 0t26 0`).join("");
  return (
    <svg ref={ref} viewBox="0 0 960 440" className={className} style={style} role="img" aria-label={`Golden ticket number ${number}. Passenger ${who}. Departure midnight. Destination Somewhere Wonderful. Class Imagination.`}>
      <defs>
        <linearGradient id="tk-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6e4b4" /><stop offset=".3" stopColor="#e6c582" /><stop offset=".5" stopColor="#f9ebc4" /><stop offset=".72" stopColor="#dcb66f" /><stop offset="1" stopColor="#efd59b" /></linearGradient>
        <mask id="tk-cut"><rect width="960" height="440" fill="#fff" />{Array.from({ length: 13 }, (_, i) => <g key={i}><circle cx="0" cy={20 + i * 33.4} r="8" /><circle cx="960" cy={20 + i * 33.4} r="8" /></g>)}
          {punched && <><path d={star4(866, 92, 30)} /><circle cx="888" cy="348" r="13" /></>}</mask>
        <pattern id="tk-stars" width="46" height="46" patternUnits="userSpaceOnUse"><path d={star4(11, 11, 6)} fill="#b98d4a" opacity=".3" /><path d={star4(34, 34, 4)} fill="#b98d4a" opacity=".3" /></pattern>
      </defs>
      <g mask="url(#tk-cut)">
        <rect width="960" height="440" fill="url(#tk-gold)" /><rect width="960" height="440" fill="url(#tk-stars)" />
        <rect x="24" y="20" width="912" height="400" fill="none" stroke={red} strokeWidth="5" /><rect x="34" y="30" width="892" height="380" fill="none" stroke={red} strokeWidth="1.4" />
        <Corner t="translate(42 38)" /><Corner t="translate(918 38) scale(-1 1)" /><Corner t="translate(42 402) scale(1 -1)" /><Corner t="translate(918 402) scale(-1 -1)" />
        <path d="M196 52V388M772 52V388" stroke={red} strokeWidth="1.6" strokeDasharray="1.5 7" strokeLinecap="round" />
        <g transform="translate(58 96) scale(.62)"><Emblem c={green} /></g>
        <text x="120" y="262" textAnchor="middle" fontFamily={S} fontWeight="600" fontSize="17" letterSpacing="3" fill={green}>ADMIT ONE</text>
        <text x="120" y="288" textAnchor="middle" fontFamily={D} fontStyle="italic" fontWeight="500" fontSize="23" fill={ink}>of any age</text>
        <text x="120" y="322" textAnchor="middle" fontFamily={S} fontWeight="600" fontSize="13" letterSpacing="2.4" fill={red}>ESTABLISHED</text><text x="120" y="343" textAnchor="middle" fontFamily={D} fontWeight="600" fontSize="20" fill={ink}>Christmas 2026</text>
        <text x="484" y="92" textAnchor="middle" fontFamily={D} fontWeight="700" fontSize="44" letterSpacing="2" fill={red}>THE DECEMBER EXPRESS</text>
        <path d="M250 112H440M528 112H718" stroke={red} strokeWidth="1.6" /><path d={star4(484, 112, 13)} fill={red} /><path d={star4(458, 112, 6)} fill={red} /><path d={star4(510, 112, 6)} fill={red} />
        <text x="484" y="146" textAnchor="middle" fontFamily={S} fontWeight="600" fontSize="15" letterSpacing="5" fill={green}>PASSENGER</text>
        <text x="484" y="202" textAnchor="middle" fontFamily={D} fontStyle="italic" fontWeight="500" fontSize={size} fill={ink}>{who}</text>
        <path d="M250 222H718" stroke={ink} strokeWidth="1.4" strokeDasharray="1.5 6" strokeLinecap="round" />
        {([["DEPARTURE", "Midnight", 278], ["DESTINATION", "Somewhere Wonderful", 474], ["CLASS", "Imagination", 682]] as const).map(([a, b, x]) => <g key={a} textAnchor="middle"><text x={x} y="260" fontFamily={S} fontWeight="600" fontSize="14" letterSpacing="3.4" fill={green}>{a}</text><text x={x} y="294" fontFamily={D} fontWeight="700" fontSize="26" fill={ink}>{b}</text></g>)}
        <text x="484" y="342" textAnchor="middle" fontFamily={D} fontStyle="italic" fontWeight="500" fontSize="21" fill={ink}>Not transferable to more sensible persons</text>
        <path d={guilloche} fill="none" stroke={red} strokeWidth="1" opacity=".55" />
        <text transform="translate(846 224) rotate(90)" textAnchor="middle" fontFamily={S} fontWeight="600" fontSize="34" letterSpacing="5" fill={red}>No. {number}</text>
        <text transform="translate(806 220) rotate(90)" textAnchor="middle" fontFamily={S} fontWeight="600" fontSize="13" letterSpacing="2.6" fill={green}>GOOD FOR ONE JOURNEY AND ANY RETURNS</text>
      </g>
    </svg>
  );
});
