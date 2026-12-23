import { star4 } from "@/components/railway/Emblem";
import { rand } from "@/lib/random";
const PAPERS = [["#a44843", "#ddbf82", "#f0e4ce"], ["#3b5149", "#d4a66a", "#e8d8b9"], ["#3f647b", "#f0e4ce", "#a44843"], ["#67516b", "#f3dfb6", "#dbaf70"], ["#e8d8b9", "#a65846", "#3b5149"]];
/** A wrapped present in printed paper, 200 x 200, sitting on its base line at y = 194. */
export function Parcel({ seed, size, name, wrapping, style, className }: { seed: number; size: number; name?: string; wrapping?: boolean; style?: React.CSSProperties; className?: string }) {
  const r = rand(seed), [a, b, c] = PAPERS[seed % PAPERS.length], kind = seed % 4, id = `pp${seed}`;
  const w = wrapping ? "wrapping" : "";
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{ overflow: "visible", ...style }} className={`${w} ${className ?? ""}`} aria-hidden>
      <defs><pattern id={id} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform={`rotate(${kind === 1 ? 45 : r.int(-6, 6)})`}><rect width="26" height="26" fill={a} />
        {kind === 0 && <><path d={star4(7, 7, 6)} fill={b} /><circle cx="20" cy="20" r="2" fill={c} /></>}{kind === 1 && <><rect width="9" height="26" fill={b} opacity=".85" /><rect x="14" width="2.500" height="26" fill={c} opacity=".7" /></>}
        {kind === 2 && <><path d="M7 18V4M2 9L7 13L12 9M3 5L7 8L11 5" stroke={b} strokeWidth="1.700" fill="none" /><circle cx="20" cy="18" r="2.200" fill={c} /></>}{kind === 3 && <><circle cx="7" cy="8" r="3" fill={b} /><circle cx="20" cy="20" r="3" fill={c} /></>}</pattern></defs>
      <ellipse cx="100" cy="195" rx="88" ry="6" fill="#0e121e" opacity=".3" />
      <g className="pp-body"><path d="M24 82L30 194H170L176 82Z" fill={`url(#${id})`} /><path d="M118 82H176L170 194H112Z" fill="#141826" opacity=".16" /><path d="M24 82H176L175 96H25Z" fill="#141826" opacity=".22" /></g>
      <g className="pp-lid"><path d="M14 58Q100 52 186 58L184 88Q100 92 16 88Z" fill={`url(#${id})`} /><path d="M14 58Q100 52 186 58L185 66Q100 60 15 66Z" fill="#fff6dc" opacity=".25" /></g>
      <g className="pp-bow"><path d="M89 57H111L113 194H87Z" fill={b} /><path d="M105 57H111L113 194H106Z" fill="#141826" opacity=".15" /><path d="M100 58Q48 4 40 34Q36 62 100 58Q164 62 160 34Q152 4 100 58Z" fill={b} /><path d="M92 54Q58 22 52 38Q52 52 92 54ZM108 54Q142 22 148 38Q148 52 108 54Z" fill="#141826" opacity=".22" /><path d="M96 58L70 84L82 84L88 92L104 60ZM104 58L130 84L118 84L112 92L98 60Z" fill={b} /><rect x="90" y="46" width="20" height="20" rx="6" fill={b} stroke="#141826" strokeOpacity=".2" strokeWidth="1.500" />
        {name && <g transform="translate(142 104) rotate(9)"><path d="M-30 -30L0 -14" stroke="#e8d8b9" strokeWidth="1.500" /><path d="M-8 -16H44V12H-8L-16 -2Z" fill="#f3e3c2" stroke="#b9996a" /><text x="17" y="3" textAnchor="middle" fontFamily="Cormorant Garamond" fontStyle="italic" fontWeight="600" fontSize={name.length > 9 ? 9 : 13} fill="#4a302c">{name.length > 14 ? `${name.slice(0, 13)}.` : name}</text></g>}</g>
    </svg>
  );
}
