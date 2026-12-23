import type { Rand } from "@/lib/random";
import { midi } from "./harmony";
import type { Hit, Tuned } from "./dsp";

export type Voice = Tuned | Hit;
/** t and d are in beats from the top of the pass; v is 0..1; l names the layer (a player, or a part) */
export interface Note { t: number; d: number; m: number; v: number; i: Voice; l: string }
export interface Pass { bars: number; notes: Note[] }
export interface Score {
  id: string;
  title: string;
  subtitle: string;
  bpm: number;
  beats: number;
  swing: number;
  /** wet level of the room for this piece */
  room: number;
  /** each time round the arrangement is written afresh from its seed */
  compose(pass: number, seed: number): Pass;
}

export interface LineOpts { at?: number; v?: number; l: string; up?: number; leg?: number }
/** "G4:1 C5:.5 r:1 [C4 E4]:2" ; suffix ! accents, ~ softens, . detaches */
export function line(i: Voice, src: string, o: LineOpts): Note[] {
  const out: Note[] = [];
  let t = o.at ?? 0;
  for (const tok of src.replace(/\|/g, " ").match(/\[[^\]]+\]:[\d.]+[!~']*|\S+/g) ?? []) {
    const m = /^(\[[^\]]+\]|[^:]+):([\d.]+)([!~']*)$/.exec(tok);
    if (!m) throw new Error(`Unreadable token ${tok}`);
    const d = Number(m[2]);
    if (m[1] !== "r") for (const p of m[1].replace(/[[\]]/g, "").split(/\s+/)) {
      out.push({ t, d: d * (m[3].includes("'") ? 0.4 : (o.leg ?? 0.94)), m: midi(p) + (o.up ?? 0), v: (o.v ?? 0.6) * (m[3].includes("!") ? 1.22 : m[3].includes("~") ? 0.74 : 1), i, l: o.l });
    }
    t += d;
  }
  return out;
}
/** Phrase shaping: swell toward the middle of each phrase, lean on downbeats, land slightly off the grid. */
const BASSES = new Set(["bass", "bassoon", "timpani"]);
/** An accompanying note that would grind a semitone against something louder politely sits out. */
export function courteous(notes: Note[]): Note[] {
  const s = [...notes].sort((a, b) => a.t - b.t), out = new Set<Note>();
  for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length && s[j].t < s[i].t + s[i].d; j++) {
    const a = s[i], b = s[j], iv = Math.abs(a.m - b.m);
    if ((iv !== 1 && iv !== 13) || a.l === b.l || Math.min(a.t + a.d, b.t + b.d) - b.t < 0.42) continue;
    const quiet = a.v < b.v ? a : b;
    if (!BASSES.has(quiet.i)) out.add(quiet);
  }
  return out.size ? s.filter((n) => !out.has(n)) : s;
}
export function human(notes: Note[], r: Rand, { phrase = 16, swell = 0.16, time = 0.012, beats = 4 } = {}): Note[] {
  return courteous(notes).map((n) => {
    const arc = Math.sin((((n.t % phrase) + 0.5) / phrase) * Math.PI);
    const down = n.t % beats < 0.01 ? 0.05 : 0;
    return { ...n, t: Math.max(0, n.t + r.range(-time, time)), v: Math.min(1, Math.max(0.05, n.v * (1 - swell / 2 + swell * arc) + down + r.range(-0.035, 0.035))) };
  });
}
export const shift = (n: Note[], beats: number, up = 0): Note[] => n.map((x) => ({ ...x, t: x.t + beats, m: x.m + up }));
export const as = (n: Note[], i: Voice, l: string, v = 1, up = 0): Note[] => n.map((x) => ({ ...x, i, l, v: x.v * v, m: x.m + up }));
export const slice = (n: Note[], a: number, b: number): Note[] => n.filter((x) => x.t >= a - 0.05 && x.t < b - 0.05);
export const drum = (i: Hit, l: string, hits: [number, number][]): Note[] => hits.map(([t, v]) => ({ t, d: 0.5, m: 60, v, i, l }));
