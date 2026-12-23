import type { Note } from "@/audio/score";
/** A standard MIDI file (type 0) of a traveller's own tune, so that it can be played on something with real strings. */
const PROGRAM: Record<string, number> = { celesta: 8, glock: 9, musicbox: 10, vibes: 11, piano: 0, pizz: 45, strings: 48, bass: 32, accordion: 21, clarinet: 71, flute: 73 };
const varlen = (n: number) => { const out = [n & 127]; while ((n >>= 7)) out.unshift((n & 127) | 128); return out; };
export function toMidi({ notes, bpm }: { notes: Note[]; bpm: number }, title: string) {
  const voices = [...new Set(notes.map((n) => n.i))], ev: { t: number; b: number[] }[] = [], text = [...new TextEncoder().encode(title)], us = Math.round(6e7 / bpm);
  ev.push({ t: 0, b: [0xff, 0x03, ...varlen(text.length), ...text] }, { t: 0, b: [0xff, 0x51, 3, us >> 16, (us >> 8) & 255, us & 255] });
  voices.forEach((v, c) => ev.push({ t: 0, b: [0xc0 | c, PROGRAM[v] ?? 8] }));
  for (const n of notes) { const c = voices.indexOf(n.i), m = Math.round(n.m) & 127, on = Math.max(1, Math.round(n.t * 480) + 1); ev.push({ t: on, b: [0x90 | c, m, Math.max(1, Math.min(127, Math.round(28 + n.v * 100)))] }, { t: on + Math.max(24, Math.round(n.d * 470)), b: [0x80 | c, m, 0] }); }
  ev.sort((a, b) => a.t - b.t || a.b[0] - b.b[0]);
  let last = 0; const body: number[] = [];
  for (const e of ev) { body.push(...varlen(e.t - last), ...e.b); last = e.t; }
  body.push(0, 0xff, 0x2f, 0);
  const len = body.length;
  return new Blob([new Uint8Array([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 1, 0xe0, 0x4d, 0x54, 0x72, 0x6b, len >>> 24, (len >> 16) & 255, (len >> 8) & 255, len & 255, ...body])], { type: "audio/midi" });
}
