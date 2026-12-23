/** The programme: eight pieces, the wireless stations, and a few private arrangements. */
import { rand, type Rand } from "@/lib/random";
import { changes, chordAt, near, voice, type Chord } from "./harmony";
import { arp, comp, pad, solo, stride, swingKit, walk } from "./jazz";
import { as, drum, human, line, shift, slice, type Note, type Score, type Voice } from "./score";
import { ABOARD, COCOA, LIGHTS, PENGUINS, TOYS, WONDER } from "./themes";

const waltzBass = (cs: Chord[], from: number, to: number, { bass = "pizz" as Voice, off = "pizz" as Voice, l = "waltz", v = 0.4, centre = 62, low = 46 } = {}): Note[] => {
  const out: Note[] = []; let prev: number[] | undefined;
  for (let b = from; b < to; b += 3) {
    const c = chordAt(cs, b), bar = Math.round(b / 3);
    out.push({ t: b, d: bass === "pizz" || bass === "bass" ? 0.9 : 1, m: near(bar % 2 && c === chordAt(cs, b - 3) ? (c.root + 7) % 12 : c.bass, low), v: v * 1.15, i: bass, l });
    prev = voice(chordAt(cs, b + 1), centre, prev, 3);
    for (const k of [1, 2]) prev.forEach((m, j) => out.push({ t: b + k + j * 0.008, d: 0.5, m, v: v * (k === 1 ? 0.72 : 0.6), i: off, l }));
  }
  return out;
};
/** The train's own percussion: rails, pistons, and steam on the two and four */
const rails = (r: Rand, from: number, to: number, l = "train", v = 0.5): Note[] => {
  const out: Note[] = [];
  for (let b = from; b < to; b++) {
    for (const [t, a] of [[0, 1], [0.25, 0.32], [0.5, 0.62], [0.75, 0.4]] as const) out.push({ t: b + t, d: 0.2, m: 60, v: v * a * r.range(0.85, 1.1) * 0.7, i: "brush", l });
    out.push({ t: b, d: 0.4, m: 60, v: v * (b % 2 ? 0.75 : 0.45), i: "chuff", l });
    if (b % 2 === 0) out.push({ t: b, d: 0.4, m: 60, v: v * 0.6, i: "kick", l });
  }
  return out;
};
const sleighs = (from: number, to: number, v = 0.3, l = "bells"): Note[] => { const o: Note[] = []; for (let b = from; b < to; b++) { o.push({ t: b, d: 0.4, m: 60, v: v * (b % 2 ? 1 : 0.75), i: "sleigh", l }, { t: b + 0.5, d: 0.4, m: 60, v: v * 0.42, i: "sleigh", l }); } return o; };
const gliss = (at: number, i: Voice, l: string, v = 0.4, lo = 72): Note[] => [0, 2, 4, 6, 7, 9, 11, 12, 14, 16].map((s, k) => ({ t: at + k * 0.1, d: 1, m: lo + s, v: v * (0.5 + k * 0.05), i, l }));

const ticket: Score = {
  id: "ticket", title: "A Ticket to Wonderland", subtitle: "for celesta and a music box somebody left running", bpm: 78, beats: 4, swing: 0, room: 0.4,
  compose(pass, seed) {
    const r = rand(seed + pass * 31), A = changes(WONDER.chordsA, 4), B = changes(WONDER.chordsB, 4), intro = changes("Cmaj9 | D7/C | Cmaj9 | G7sus", 4);
    const n: Note[] = [];
    n.push(...arp(intro, { to: 16, i: "musicbox", l: "box", v: 0.3, centre: 76, shape: [1, 3, 2, 4, 3, 5, 4, 3], ring: 1.4, bassAt: 60 }));
    if (pass) n.push(...pad(intro, { to: 16, v: 0.2, centre: 60 }));
    const mel = [...line("celesta", WONDER.a, { l: "tune", v: 0.68 }), ...line("celesta", WONDER.b, { at: 32, l: "tune", v: 0.64 })];
    const body = [
      ...mel, ...arp(A, { to: 32, i: "musicbox", l: "box", v: 0.21, centre: 72, shape: [0, 2, 3, 4, 3, 2, 4, 3], bassAt: 55 }),
      ...pad(A, { from: 16, to: 32, v: 0.17, centre: 60 }), ...shift(pad(B, { to: 32, v: 0.24, centre: 60 }), 32), ...shift(arp(B, { to: 32, i: "piano", l: "piano", v: 0.26, centre: 64, shape: [0, 2, 3, 4], every: 1, ring: 2.6 }), 32),
    ];
    n.push(...shift(body, 16));
    // return: the box answers the celesta two bars late, strings fully awake
    const again = [
      ...line("celesta", WONDER.a, { l: "tune", v: 0.7, up: 12 }), ...as(slice(mel, 0, 32), "clarinet", "wind", 0.52), ...pad(A, { to: 32, v: 0.28, centre: 59 }),
      ...shift(as(slice(mel, 0, 8), "musicbox", "box", 0.5, 12), 4), ...shift(as(slice(mel, 16, 24), "musicbox", "box", 0.45, 12), 4),
      ...arp(A, { to: 32, i: "piano", l: "piano", v: 0.27, centre: 64, shape: [0, 2, 3, 4], every: 1, ring: 2.6 }), ...gliss(30.4, "celesta", "tune", 0.3, 84),
    ];
    n.push(...shift(again, 80));
    return { bars: 28, notes: human(n, r, { time: 0.02, swell: 0.22 }) };
  },
};
const aboard: Score = {
  id: "aboard", title: "All Aboard!", subtitle: "in which the train joins the band", bpm: 132, beats: 4, swing: 0, room: 0.24,
  compose(pass, seed) {
    const r = rand(seed + pass * 17), A = changes(ABOARD.chordsA, 4), B = changes(ABOARD.chordsB, 4), up = pass % 2 ? 3 : 0;
    const a = line("clarinet", ABOARD.a, { l: "wind", v: 0.6 }), b = line("flute", ABOARD.b, { l: "wind", v: 0.52 });
    const boom = (cs: Chord[], v = 0.6): Note[] => { const o: Note[] = []; for (let t = 0; t < 32; t++) { const c = chordAt(cs, t); if (t % 2 === 0) o.push({ t, d: 0.8, m: near(t % 4 ? (c.root + 7) % 12 : c.bass, 42), v, i: "bass", l: "bass" }); else voice(c, 63, undefined, 3).forEach((m) => o.push({ t, d: 0.35, m, v: v * 0.58, i: "pizz", l: "strings" })); } return o; };
    const n = [
      ...a, ...boom(A), ...as(slice(a, 16, 32), "glock", "bells", 0.42, 12),
      ...shift([...b, ...boom(B, 0.5), ...pad(B, { to: 32, v: 0.3, centre: 62 }), ...as(slice(b, 0, 24), "horn", "brass", 0.5, -12)], 32),
      ...shift([...as(a, "horn", "brass", 0.82), ...as(a, "flute", "wind", 0.62, 12), ...boom(A, 0.66), ...pad(A, { to: 32, v: 0.27, centre: 66 }), ...line("clarinet", "r:4 r:1 B4:.5 D5:.5 G#5:1 F#5:1 | r:4 r:1 E5:.5 G5:.5 C#6:1 B5:1 | r:4 r:2 D5:1 E5:1 | F#5:2 G5:1 E5:1 | r:.5 A5:.5' A5:.5' A5:.5' D6:1' r:1", { l: "wind", v: 0.42 })], 64),
      ...rails(r, 0, 96), ...sleighs(32, 96, 0.24), ...drum("triangle", "bells", [[0, 0.3], [32, 0.35], [64, 0.4]]), ...drum("crash", "train", [[64, 0.26]]),
    ];
    return { bars: 24, notes: human(shift(n, 0, 0).map((x) => (["brush", "chuff", "kick", "sleigh", "triangle", "crash"].includes(x.i) ? x : { ...x, m: x.m + up })), r, { swell: 0.12 }) };
  },
};
const cocoa: Score = {
  id: "cocoa", title: "Chocolate & Marshmallows", subtitle: "warm swing, stirred clockwise", bpm: 118, beats: 4, swing: 0.92, room: 0.2,
  compose(pass, seed) {
    const r = rand(seed + pass * 101), A = COCOA.chordsA, B = COCOA.chordsB, cs = changes([A, A, B, A].join("|"), 4);
    const a = line("clarinet", COCOA.a, { l: "wind", v: 0.6 }), b = line("vibes", COCOA.b, { l: "vibes", v: 0.55 });
    const chorus = pass % 3, n: Note[] = [];
    if (chorus !== 1) {
      const lead = chorus ? as(a, "vibes", "vibes", 0.95) : a;
      n.push(...lead, ...shift(lead, 32), ...shift(b, 64), ...shift(a, 96));
      n.push(...shift(line("vibes", "r:4 | r:2.5 D5:.5 F5:.5 A5:.5 | r:4 | r:2.5 E5:.5 G5:.5 Bb5:.5 | r:8 | r:4 | r:.5 [E5 A5]:.5' r:1 [E5 Bb5]:.5' r:1.5", { l: "vibes", v: 0.36 }), 32));
      if (chorus) n.push(...shift(as(b, "clarinet", "wind", 0.42, -12), 64));
    } else n.push(...solo(cs, r, { from: 0, to: 64, i: "piano", l: "solo", fire: 0.6, v: 0.6 }), ...solo(cs, r, { from: 64, to: 96, i: "vibes", l: "vibes", fire: 0.4, v: 0.52 }), ...solo(cs, r, { from: 96, to: 126, i: "clarinet", l: "wind", fire: 0.75, v: 0.55, lo: 60, hi: 88 }));
    n.push(...walk(cs, r, { to: 128, two: chorus === 0 }), ...comp(cs, r, { to: 128, busy: chorus === 1 ? 0.6 : 0.8 }), ...swingKit(r, { to: 128, v: 0.42, kit: chorus === 1 ? "ride" : "brush", wild: chorus === 1 ? 0.25 : 0.05 }));
    return { bars: 32, notes: human(n, r, { time: 0.016, swell: 0.1 }) };
  },
};
const lights: Score = {
  id: "lights", title: "Dancing Northern Lights", subtitle: "piano, strings and a great deal of sky", bpm: 60, beats: 4, swing: 0, room: 0.52,
  compose(pass, seed) {
    const r = rand(seed + pass * 7), A = changes(LIGHTS.chordsA, 4), B = changes(LIGHTS.chordsB, 4);
    const roll = (cs: Chord[], v: number, shape = [0, 2, 3, 4, 5, 4, 3, 2]) => arp(cs, { to: 32, i: "piano", l: "piano", v, centre: 60, shape, every: 0.5, ring: 2.8, bassAt: 43 });
    const a = line("piano", LIGHTS.a, { l: "tune", v: 0.6, leg: 1.2 }), b = line("strings", LIGHTS.b, { l: "strings", v: 0.44, leg: 1.04 });
    const n = [
      ...(pass % 2 ? as(a, "celesta", "tune", 0.9) : a), ...roll(A, 0.27), ...pad(A, { from: 8, to: 32, v: 0.17, centre: 57 }),
      ...shift([...b, ...roll(B, 0.3), ...pad(B, { to: 32, v: 0.22, centre: 55 }), ...line("celesta", "r:2 E6:.5 C6:.5 A5:1 | r:2 D6:.5 B5:.5 G5:1 | r:2 B5:.5 G5:.5 E5:1 | r:2 C6:.5 B5:.5 A5:1 | r:8 | r:2 B5:.5 E6:.5 G6:1 | r:4", { l: "bells", v: 0.3 })], 32),
      ...shift([...as(a, "strings", "strings", 0.72), ...as(slice(a, 16, 32), "flute", "wind", 0.42, 12), ...roll(A, 0.33, [0, 2, 3, 4, 5, 6, 5, 4]), ...pad(A, { to: 32, v: 0.24, centre: 55 }), ...as(slice(a, 0, 16), "celesta", "bells", 0.42, 12)], 64),
    ];
    return { bars: 24, notes: human(n, r, { time: 0.03, swell: 0.3 }) };
  },
};

/** The orchestra's book. Layers are the players: piano, bass, clarinet, drums, glock (and flute, if you find it). */
export type Mood = "dignified" | "mischief" | "snowbound";
export interface OrchestraDials { mood: Mood; improv: number }
export const orchestraDials: OrchestraDials = { mood: "dignified", improv: 0.35 };
function dignified(r: Rand, pass: number, improv: number): Note[] {
  const A = changes(PENGUINS.chordsA, 4), B = changes(PENGUINS.chordsB, 4), a = line("clarinet", PENGUINS.a, { l: "clarinet", v: 0.6 }), b = line("piano", PENGUINS.b, { l: "piano", v: 0.6 });
  const drums = swingKit(r, { to: 96, v: 0.42, kit: "brush", wild: improv * 0.4 });
  const jam = improv > 0.12 && pass % 2 === 1;
  return [
    ...(jam ? solo(A, r, { from: 0, to: 30, i: "clarinet", l: "clarinet", fire: improv, lo: 60, hi: 86 }) : a), ...stride(A, { to: 32, v: 0.36 }), ...walk(A, r, { to: 32, two: true }),
    ...(jam ? line("glock", "r:8 r:8 r:8 r:4 G5:.5 Bb5:.5 D6:.5 C#6:.5 D6:1' G6:1'", { l: "glock", v: 0.42 }) : line("glock", PENGUINS.answerA, { l: "glock", v: 0.44 })),
    ...shift([...b, ...comp(B, r, { to: 32, v: 0.26, centre: 57, busy: 0.7 }), ...walk(B, r, { to: 32 }), ...as(slice(b, 16, 32), "clarinet", "clarinet", 0.6, -12), ...line("glock", "r:6 [D6 G6]:.5' r:1.5 | r:6 [C6 Eb6]:.5' r:1.5 | r:6 [Bb5 D6]:.5' r:1.5 | r:4 F#6:.5 D6:.5 C6:.5 A5:.5 r:2", { l: "glock", v: 0.38 })], 32),
    ...shift([...a, ...as(a, "glock", "glock", 0.5, 12), ...stride(A, { to: 32, v: 0.4 }), ...walk(A, r, { to: 32 }), ...line("flute", "r:4 D6:1 Bb5:1 G5:2 | r:4 C6:1 A5:1 F#5:2 | r:4 G6:1 Eb6:1 Bb5:2 | r:4 r:1 G5:.5 Bb5:.5 D6:.5 G6:.5' r:1", { l: "flute", v: 0.5 })], 64),
    ...line("flute", "r:32 r:4 Bb5:2 A5:2 | r:4 G5:2 A5:2 | F5:4 | G5:4 | Gb5:4 | F#5:2 D5:2", { l: "flute", v: 0.42 }), ...drums,
  ];
}
function mischief(r: Rand, pass: number, improv: number): Note[] {
  const cs = changes(PENGUINS.chordsRomp, 4), two = [...cs, ...cs.map((c) => ({ ...c, at: c.at + 48 }))], a = line("clarinet", PENGUINS.romp, { l: "clarinet", v: 0.64 });
  const second = improv > 0.12 ? [...solo(two, r, { from: 48, to: 72, i: r() > 0.4 ? "clarinet" : "clarinet", l: "clarinet", fire: improv + 0.2, lo: 62, hi: 89, v: 0.62 }), ...solo(two, r, { from: 72, to: 94, i: "piano", l: "piano", fire: improv + 0.2, v: 0.6, lo: 65, hi: 89 })] : shift(a, 48);
  return [...a, ...second, ...as(slice(a, 0, 16), "glock", "glock", 0.5), ...shift(line("glock", "r:.5 [F5 A5]:.5' r:3 | r:.5 [F5 Ab5]:.5' r:3 | r:.5 [F5 A5]:.5' r:2 C6:.5 D6:.5 | F6:1' r:3", { l: "glock", v: 0.44 }), 48), ...walk(two, r, { to: 96, v: 0.76 }), ...comp(two, r, { to: 96, v: 0.42, busy: 0.9 }), ...swingKit(r, { to: 96, v: 0.52, wild: 0.2 + improv * 0.5 }), ...as(slice(a, 32, 48), "flute", "flute", 0.7, 0), ...shift(as(slice(a, 0, 32), "flute", "flute", 0.6, 0), 48)].map((n) => (void pass, n));
}
function snowbound(r: Rand, pass: number, improv: number): Note[] {
  const k = -2, A = changes(WONDER.chordsA, 4, k), B = changes(WONDER.chordsB, 4, k);
  const mel = [...line("clarinet", WONDER.a, { l: "clarinet", v: 0.52, up: k }), ...line("clarinet", WONDER.b, { at: 32, l: "clarinet", v: 0.5, up: k })], cs = [...A, ...B.map((c) => ({ ...c, at: c.at + 32 }))];
  return [
    ...(pass % 2 && improv > 0.12 ? [...solo(cs, r, { from: 0, to: 32, i: "piano", l: "piano", fire: improv * 0.6, v: 0.5 }), ...slice(mel, 32, 64)] : mel),
    ...arp(cs, { to: 64, i: "piano", l: "piano", v: 0.3, centre: 60, shape: [1, 3, 2, 4], every: 1, ring: 2.2 }), ...walk(cs, r, { to: 64, two: true, v: 0.6 }), ...swingKit(r, { to: 64, v: 0.28, kit: "brush", wild: 0 }),
    ...as(slice(mel, 0, 8), "glock", "glock", 0.55, 12).map((n) => ({ ...n, t: n.t + 8 })), ...as(slice(mel, 32, 48), "glock", "glock", 0.5, 12), ...as(mel, "flute", "flute", 0.55, 4).filter((n) => { const c = chordAt(cs, n.t); return c.scale.includes((((n.m - c.root) % 12) + 12) % 12); }),
  ];
}
const penguins: Score = {
  id: "penguins", title: "The Terribly Serious Penguins", subtitle: "chamber jazz, performed without smiling", bpm: 112, beats: 4, swing: 0.75, room: 0.24,
  compose(pass, seed) {
    const r = rand(seed + pass * 53), { mood, improv } = orchestraDials;
    const n = mood === "mischief" ? mischief(r, pass, improv) : mood === "snowbound" ? snowbound(r, pass, improv) : dignified(r, pass, improv);
    return { bars: mood === "snowbound" ? 16 : 24, notes: human(n, r, { time: 0.014, swell: 0.12 }) };
  },
};
const toys: Score = {
  id: "toys", title: "The Waltz of Impossible Toys", subtitle: "wound up tightly, let go all at once", bpm: 168, beats: 3, swing: 0, room: 0.3,
  compose(pass, seed) {
    const r = rand(seed + pass * 13), A = changes(TOYS.chordsA, 3), B = changes(TOYS.chordsB, 3), a = line("musicbox", TOYS.a, { l: "box", v: 0.66 }), b = line("flute", TOYS.b, { l: "wind", v: 0.56 });
    const clock = (from: number, to: number): Note[] => { const o: Note[] = []; for (let t = from; t < to; t++) o.push({ t, d: 0.2, m: 60, v: t % 3 ? 0.13 : 0.24, i: t % 2 ? "tock" : "tick", l: "clockwork" }); return o; };
    const n = [
      ...a, ...waltzBass(A, 0, 48, { v: 0.4 }), ...line("bassoon", "D3:2 r:1 | r:3 | C#3:2 r:1 | r:3 | Bb2:2 r:1 | r:3 | B2:1' G#2:1' E2:1' | A2:2 r:1 | r:15 r:9 | r:1 A2:1' C#3:1' | D3:1' r:2", { l: "wind", v: 0.55 }),
      ...shift([...b, ...as(slice(b, 24, 48), "strings", "strings", 0.6, -12), ...waltzBass(B, 0, 48, { v: 0.42 }), ...pad(B, { to: 48, v: 0.2, centre: 60 }), ...line("glock", "r:3 | r:1 F6:1' G6:1' | r:3 | r:1 G6:1' E6:1' | r:6 | r:3 | r:1 E6:1' G6:1' | r:3 | r:1 A6:1' F6:1' | r:6 | r:3 | r:9", { l: "bells", v: 0.34 })], 48),
      ...shift([...as(a, "clarinet", "wind", 0.9), ...as(a, "musicbox", "box", 0.7, 12), ...waltzBass(A, 0, 48, { v: 0.46, bass: "bass", low: 40 }), ...pad(A, { to: 48, v: 0.24, centre: 62 }), ...line("bassoon", "D3:1' A2:1' D3:1' | F3:2 D3:1 | C#3:1' A2:1' E3:1' | G3:2 E3:1 | Bb2:1' D3:1' G3:1' | A3:2 F3:1 | G#3:1' E3:1' B2:1' | A2:2 r:1", { l: "wind", v: 0.5 }), ...sleighs(0, 48, 0.16).filter((x) => x.t % 3 === 0)], 96),
      ...clock(0, 144), ...drum("triangle", "bells", [[48, 0.3], [96, 0.3]]),
    ];
    return { bars: 48, notes: human(n, r, { phrase: 24, beats: 3, time: 0.012 }) };
  },
};
const midnight: Score = {
  id: "midnight", title: "Twelve O'Clock", subtitle: "everybody, at once, on purpose", bpm: 138, beats: 4, swing: 0, room: 0.36,
  compose(pass, seed) {
    const r = rand(seed + pass * 3), A = changes(WONDER.chordsA, 4), B = changes(WONDER.chordsB, 4), Dn = changes(WONDER.chordsA, 4, 2);
    const a = line("horn", WONDER.a, { l: "brass", v: 0.68 }), b = line("strings", WONDER.b, { l: "strings", v: 0.6 }), run = line("flute", ABOARD.a, { l: "wind", v: 0.46, up: -2 });
    const oom = (cs: Chord[], v = 0.6): Note[] => { const o: Note[] = []; for (let t = 0; t < 32; t++) { const c = chordAt(cs, t); if (t % 2 === 0) o.push({ t, d: 0.9, m: near(t % 4 ? (c.root + 7) % 12 : c.bass, 40), v, i: "bass", l: "bass" }); else voice(c, 64, undefined, 4).forEach((m) => o.push({ t, d: 0.4, m, v: v * 0.5, i: "piano", l: "piano" })); } return o; };
    const timp = (beats: number[], v = 0.55) => drum("timpani", "drums", beats.map((t) => [t, v] as [number, number]));
    const beat = (from: number, to: number): Note[] => { const o: Note[] = []; for (let t = from; t < to; t++) { if (t % 2) o.push({ t, d: 0.3, m: 60, v: 0.34, i: "snare", l: "drums" }); else o.push({ t, d: 0.3, m: 60, v: 0.5, i: "kick", l: "drums" }); o.push({ t: t + 0.5, d: 0.2, m: 60, v: 0.18, i: "hat", l: "drums" }); if (t % 8 === 7) o.push({ t: t + 0.5, d: 0.2, m: 60, v: 0.26, i: "snare", l: "drums" }, { t: t + 0.75, d: 0.2, m: 60, v: 0.3, i: "snare", l: "drums" }); } return o; };
    const runs = run.filter((x) => { const c = chordAt(A, Math.min(31.9, x.t)); return c.scale.includes((((x.m - c.root) % 12) + 12) % 12); });
    const intro = pass ? [] : [...drum("crash", "drums", [[0, 0.4]]), ...line("chime", "C5:4 G4:4 | C5:4 D5:4", { l: "bells", v: 0.5 }), ...pad(changes("Cmaj9 | D7/C | Fmaj9 | G7sus", 4), { to: 16, v: 0.34, centre: 64 }), ...line("horn", "G3:2 C4:2 | D4:4 | C4:2 E4:2 | [D4 F4 G4]:4", { l: "brass", v: 0.55 }), ...timp([0, 8, 12, 13, 14, 14.5, 15, 15.25, 15.5, 15.75], 0.4), ...gliss(14.6, "glock", "bells", 0.4, 79)];
    const at = pass ? 0 : 16;
    const n = [
      ...intro,
      ...shift([...a, ...as(a, "strings", "strings", 0.66, 12), ...runs, ...oom(A), ...beat(0, 32), ...as(slice(a, 0, 32), "glock", "bells", 0.42, 24), ...sleighs(0, 32, 0.3), ...timp([0, 8, 16, 24]), ...drum("crash", "drums", [[0, 0.36], [16, 0.24]])], at),
      ...shift([...b, ...as(b, "clarinet", "wind", 0.6), ...oom(B, 0.5), ...pad(B, { to: 32, i: "horn", l: "brass", v: 0.24, centre: 57, count: 3 }), ...beat(0, 32), ...sleighs(0, 32, 0.26), ...arp(B, { to: 28, i: "celesta", l: "bells", v: 0.26, centre: 76, shape: [1, 2, 3, 4], every: 0.5, ring: 1 }), ...timp([28, 29, 30, 30.5, 31, 31.25, 31.5, 31.75], 0.42)], at + 32),
      ...shift([...as(a, "horn", "brass", 1.05, 2), ...as(a, "strings", "strings", 0.75, 14), ...as(a, "flute", "wind", 0.55, 14), ...as(runs, "clarinet", "wind", 0.8, 2), ...oom(Dn, 0.66), ...beat(0, 32), ...sleighs(0, 32, 0.34), ...as(a, "glock", "bells", 0.46, 26), ...line("chime", "D5:8 | A4:8 | D5:8 | D5:8", { l: "bells", v: 0.42 }), ...timp([0, 4, 8, 16, 20, 24, 28, 28.5, 29]), ...drum("crash", "drums", [[0, 0.42], [16, 0.3], [28, 0.34]])], at + 64),
    ];
    return { bars: pass ? 24 : 28, notes: human(n, r, { swell: 0.12 }) };
  },
};
const wonderful: Score = {
  id: "wonderful", title: "Somewhere Wonderful", subtitle: "for the walk home", bpm: 66, beats: 4, swing: 0, room: 0.42,
  compose(pass, seed) {
    const r = rand(seed + pass * 5), A = changes(WONDER.chordsA, 4), B = changes(WONDER.chordsB, 4), a = line("piano", WONDER.a, { l: "tune", v: 0.6, leg: 1.15 }), b = line("piano", WONDER.b, { l: "tune", v: 0.58, leg: 1.15 });
    const left = (cs: Chord[], v = 0.3) => arp(cs, { to: 32, i: "piano", l: "piano", v, centre: 57, shape: [0, 2, 3, 4, 3, 2, 3, 2], every: 0.5, ring: 2, bassAt: 43 });
    const n = [
      ...a, ...left(A), ...pad(A, { from: 16, to: 32, v: 0.16, centre: 57 }), ...shift([...b, ...left(B, 0.32), ...pad(B, { to: 32, v: 0.23, centre: 57 }), ...line("clarinet", "r:4 | r:2 F4:1 Ab4:1 | G4:3 r:1 | r:2 E4:1 G4:1 | F4:4 | F4:2 Ab4:2 | G4:2 F4:2 | E4:3 r:1", { l: "wind", v: 0.4 })], 32),
      ...shift([...as(a, "strings", "strings", 0.75, 0), ...as(a, "celesta", "bells", 0.46, 12), ...left(A, 0.34), ...pad(A, { to: 32, v: 0.25, centre: 57 }), ...line("clarinet", "E4:4 | F#4:3 r:1 | E4:4 | F4:2 F4:2 | G4:2 G4:2 | F4:4 | F4:4 | E4:3 r:1", { l: "wind", v: 0.38 })], 64),
    ];
    return { bars: 24, notes: human(n, r, { time: 0.03, swell: 0.28 }) };
  },
};
const village: Score = {
  id: "village", title: "North Pole, Population: Busy", subtitle: "for woodwinds, bells and small boots", bpm: 122, beats: 4, swing: 0.25, room: 0.26,
  compose(pass, seed) {
    const r = rand(seed + pass * 29), k = 3, A = changes(ABOARD.chordsA, 4, k), W = changes(WONDER.chordsA, 4, 5), B = changes(ABOARD.chordsB, 4, k);
    const a = line("flute", ABOARD.a, { l: "wind", v: 0.56, up: k }), w = line("clarinet", WONDER.a, { l: "wind", v: 0.56, up: 5 }), b = line("glock", ABOARD.b, { l: "bells", v: 0.42, up: k });
    const oom = (cs: Chord[]): Note[] => { const o: Note[] = []; for (let t = 0; t < 32; t++) { const c = chordAt(cs, t); if (t % 2 === 0) o.push({ t, d: 0.7, m: near(t % 4 ? (c.root + 7) % 12 : c.bass, 43), v: 0.5, i: t % 8 === 0 ? "bassoon" : "bass", l: "bass" }); else voice(c, 65, undefined, 3).forEach((m) => o.push({ t, d: 0.3, m, v: 0.3, i: "pizz", l: "strings" })); } return o; };
    const answers = line("bassoon", "r:4 | r:2.5 F3:.5' G#3:.5' B3:.5' | r:4 | r:2.5 G3:.5' Bb3:.5' C4:.5' | r:8 | r:4 | r:2 F3:.5' C3:.5' F2:1'", { l: "wind", v: 0.5 });
    const n = [
      ...a, ...oom(A), ...answers, ...shift([...w, ...as(slice(w, 0, 32), "musicbox", "bells", 0.44, 12), ...oom(W), ...pad(W, { to: 32, v: 0.17, centre: 62 })], 32), ...shift([...b, ...as(b, "clarinet", "wind", 0.95), ...oom(B), ...pad(B, { to: 32, v: 0.19, centre: 62 })], 64),
      ...shift([...as(a, "clarinet", "wind", 0.95), ...as(a, "glock", "bells", 0.5, 12), ...oom(A), ...answers], 96), ...sleighs(0, 128, 0.2), ...drum("block", "clockwork", Array.from({ length: 32 }, (_, i) => [i * 4 + 3.5, 0.15] as [number, number])), ...drum("brush", "clockwork", Array.from({ length: 128 }, (_, i) => [i, i % 2 ? 0.2 : 0.1] as [number, number])),
    ];
    return { bars: 32, notes: human(n, r, { swell: 0.12 }) };
  },
};
const waltzStation: Score = {
  id: "midnight-waltz", title: "Midnight Waltz", subtitle: "00.00 FM", bpm: 150, beats: 3, swing: 0, room: 0.26,
  compose(pass, seed) {
    const r = rand(seed + pass), k = pass % 2 ? 5 : 0, cs = changes(WONDER.waltzChords, 3, k), m = line("accordion", WONDER.waltz, { l: "tune", v: 0.5, up: k });
    return { bars: 32, notes: human([...m, ...waltzBass(cs, 0, 48, { bass: "bass", low: 40, v: 0.44 }), ...shift([...as(m, "strings", "strings", 0.8, 12), ...as(m, "accordion", "tune", 0.72), ...waltzBass(cs, 0, 48, { bass: "bass", low: 40, v: 0.46 }), ...arp(cs, { to: 45, i: "celesta", l: "bells", v: 0.24, centre: 74, shape: [1, 2, 3, 4, 3, 2], every: 0.5, ring: 1 })], 48)], r, { phrase: 12, beats: 3, swell: 0.3, time: 0.02 }) };
  },
};
const boxStation: Score = {
  id: "mechanical-box", title: "The Mechanical Music Box", subtitle: "19.25 FM", bpm: 92, beats: 4, swing: 0, room: 0.3,
  compose(pass, seed) {
    const r = rand(seed + pass), A = changes(WONDER.chordsA, 4, 5), B = changes(WONDER.chordsB, 4, 5), a = line("musicbox", WONDER.a, { l: "box", v: 0.62, up: 17 }), b = line("musicbox", WONDER.b, { l: "box", v: 0.6, up: 17 });
    const deco = a.filter((n) => n.d > 1.2).flatMap((n) => [{ ...n, t: n.t + 0.75, m: n.m + 2, d: 0.2, v: n.v * 0.45 }, { ...n, t: n.t + 1, d: 0.4, v: n.v * 0.5 }]);
    return { bars: 16, notes: human([...a, ...deco, ...arp(A, { to: 32, i: "musicbox", l: "box", v: 0.27, centre: 70, shape: [0, 3, 2, 4, 1, 4, 3, 2], bassAt: 60 }), ...shift([...b, ...arp(B, { to: 32, i: "musicbox", l: "box", v: 0.27, centre: 70, shape: [0, 2, 3, 4, 3, 2], bassAt: 60 })], 32)], r, { time: 0.008, swell: 0.14 }) };
  },
};
/** Euclidean rhythms and a Thue–Morse contour over slowly turning harmony */
const mathStation: Score = {
  id: "mathematics", title: "Euclid Goes Sledging", subtitle: "88.88 FM", bpm: 104, beats: 4, swing: 0.15, room: 0.34,
  compose(pass, seed) {
    const r = rand(seed + pass * 41), cs = changes("Dmaj9 | Dmaj9 | Bm9 | Bm9 | Gmaj9 | Gmaj9 | A7sus | A7sus | Fmaj9 | Fmaj9 | Gmaj9 | Em9 | Dmaj9 | Dmaj9 | A7sus | A7sus", 4), n: Note[] = [];
    const euclid = (k: number, m: number, rot: number) => Array.from({ length: m }, (_, i) => (((i + rot) * k) % m) < k);
    const morse = (i: number) => { let c = 0; while (i) { c ^= i & 1; i >>= 1; } return c; };
    const parts: [Voice, string, number, number, number, number][] = [["vibes", "vibes", 5, 8, 0, 76], ["celesta", "bells", 7, 16, 3, 84], ["pizz", "strings", 3, 8, 1, 62]];
    parts.forEach(([i, l, k, m, rot, ctr], p) => { let c2 = 0; for (let s = 0; s < 128; s++) { if (p === 1 && s < 32) continue; if (!euclid(k, m, rot + Math.floor(s / 64))[s % m]) continue; const c = chordAt(cs, s / 2), v = voice(c, ctr); const idx = (morse(c2) * 2 + morse(c2 * 3 + p)) % 4; c2++; n.push({ t: s / 2, d: 0.8, m: v[idx], v: (p ? 0.36 : 0.46) * (s % 8 === 0 ? 1.15 : 0.9), i, l }); } });
    for (let b = 0; b < 64; b += 4) { const c = chordAt(cs, b); n.push({ t: b, d: 2.5, m: near(c.bass, 40), v: 0.55, i: "bass", l: "bass" }, { t: b + 2.5, d: 1, m: near((c.root + 7) % 12, 42), v: 0.42, i: "bass", l: "bass" }); }
    n.push(...line("strings", "r:16 | F#5:6 A5:2 | B5:8 | E6:6 D6:2 | A5:8 | B5:4 G5:4 | F#5:8 | E5:4 D5:4", { l: "strings", v: 0.24 }), ...drum("block", "clockwork", Array.from({ length: 128 }, (_, s) => s).filter((s) => euclid(3, 8, 0)[s % 8]).map((s) => [s / 2, 0.16] as [number, number])));
    return { bars: 16, notes: human(n, r, { time: 0.008 }) };
  },
};

export const SCORES = { ticket, aboard, cocoa, lights, penguins, toys, midnight, wonderful, village, "midnight-waltz": waltzStation, "mechanical-box": boxStation, mathematics: mathStation } satisfies Record<string, Score>;
export type ScoreId = keyof typeof SCORES;
/** The eight pieces printed in the programme */
export const PROGRAMME: ScoreId[] = ["ticket", "aboard", "cocoa", "lights", "penguins", "toys", "midnight", "wonderful"];

// ---------- one-off miniatures ----------
export interface Crystal { symmetry: number; depth: number; rotation: number; complexity: number; form: number; size: number; seed: number }
const MODES: Record<number, number[]> = { 4: [0, 5, 7, 12], 5: [0, 2, 4, 7, 9], 6: [0, 2, 4, 7, 9, 11], 7: [0, 2, 4, 6, 7, 9, 11], 8: [0, 2, 3, 5, 7, 8, 10, 11], 12: [0, 2, 4, 6, 8, 10] };
/** A crystal sings itself: symmetry is its scale, depth its harmony, rotation its direction, complexity its rhythm, size its register. */
export function crystalSong(c: Crystal): { notes: Note[]; bpm: number; beats: number } {
  const r = rand(c.seed ^ 0x51f0), scale = MODES[c.symmetry] ?? MODES[6], base = 60 + r.pick([0, 2, 4, 5, 7]) + (c.size > 0.66 ? 0 : c.size > 0.33 ? 7 : 12), n: Note[] = [];
  const deg = (d: number) => base + scale[((d % scale.length) + scale.length) % scale.length] + 12 * Math.floor(d / scale.length);
  const every = c.complexity > 0.75 ? 0.25 : c.complexity > 0.35 ? 0.5 : 1, up = c.rotation >= 0, i: Voice = (["celesta", "musicbox", "vibes", "glock"] as const)[c.form % 4];
  let d = up ? 0 : scale.length;
  for (let t = 0; t < 12; t += every) {
    const strong = t % 2 === 0;
    if (!strong && r() < 0.22) continue;
    n.push({ t, d: 1.6, m: deg(d), v: (strong ? 0.6 : 0.42) * (0.7 + 0.3 * Math.sin((t / 12) * Math.PI)), i, l: "crystal" });
    d += (up ? 1 : -1) * r.pick([1, 1, 2, -1]);
    if (d > scale.length + 4) d -= 5; if (d < -2) d += 5;
  }
  for (let b = 0; b < 12; b += 4) for (let k = 0; k < Math.min(4, 1 + c.depth); k++) n.push({ t: b, d: 4.2, m: deg([0, 3, 1][b / 4] + k * 2) - 12, v: 0.2, i: "strings", l: "crystal" });
  n.push({ t: 12, d: 3, m: deg(0), v: 0.6, i, l: "crystal" }, { t: 12.12, d: 3, m: deg(2), v: 0.45, i, l: "crystal" }, { t: 12.24, d: 3, m: deg(scale.length), v: 0.5, i, l: "crystal" });
  return { notes: n, bpm: 84 + c.complexity * 34, beats: 16 };
}
/** The musical gift: the leitmotif in a tempo, key, voice and mood that belong to one ticket only. */
export function giftSong(seed: number, items: number): { notes: Note[]; bpm: number; beats: number; key: string; voice: string } {
  const r = rand(seed), k = r.pick([-5, -3, -2, 0, 2, 3, 5]), reg = r.pick([0, 12]), lead = r.pick(["celesta", "musicbox", "vibes", "piano"] as const), under = r.pick(["piano", "strings", "pizz"] as const), minorish = r() < 0.25, waltz = r() < 0.4, bpm = waltz ? r.int(116, 150) : r.int(70, 98);
  const chA = minorish ? WONDER.chordsA.replace("Cmaj9", "Am9").replace("C69", "Am7") : WONDER.chordsA;
  const beats = waltz ? 3 : 4, cs = changes(waltz ? WONDER.waltzChords : chA, beats, k), len = waltz ? 48 : 32;
  let mel = line(lead, waltz ? WONDER.waltz : WONDER.a, { l: "tune", v: 0.64, up: k + reg });
  // every collected souvenir adds a little ornament
  mel = mel.flatMap((n) => (n.d > 1.3 && r() < 0.25 + items * 0.1 ? [n, { ...n, t: n.t + 0.5, d: 0.2, m: n.m + 2, v: n.v * 0.4 }, { ...n, t: n.t + 0.66, d: 0.6, v: n.v * 0.5 }] : [n]));
  const bed = waltz ? waltzBass(cs, 0, len, { v: 0.36, bass: "bass", off: under === "strings" ? "pizz" : under, low: 42 }) : under === "strings" ? [...pad(cs, { to: len, v: 0.24, centre: 60 }), ...arp(cs, { to: len, i: "piano", l: "bed", v: 0.24, centre: 60, shape: [0, 2, 3, 4], every: 1, ring: 2 })] : arp(cs, { to: len, i: under, l: "bed", v: 0.32, centre: 62, shape: r.pick([[0, 2, 3, 4], [0, 3, 2, 4], [0, 4, 3, 2]]), every: under === "pizz" ? 0.5 : 1, ring: 2 });
  const end = near((k + 120) % 12, 72);
  const tail: Note[] = [0, 7, 12, 14, 19].map((s, j) => ({ t: len + j * 0.18, d: 3, m: end + s, v: 0.42, i: "celesta", l: "tune" }));
  return { notes: human([...mel, ...bed, ...tail], r, { beats, phrase: beats * 4, swell: 0.24, time: 0.018 }), bpm, beats: len + 4, key: ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"][((k % 12) + 12) % 12], voice: lead };
}
