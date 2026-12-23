/**
 * The instrument workshop. Every voice is built here from first principles
 * (struck modes, reeds and bowed ensembles as wavetables, shaped noise) and
 * rendered to a buffer once, in a worker. Nothing is a recording.
 */
import { rand } from "@/lib/random";

export const SR = 44100;
const TAU = Math.PI * 2;
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
export interface Rendered { data: Float32Array<ArrayBuffer>; loop?: [number, number] }

const buf = (sec: number) => new Float32Array(Math.ceil(sec * SR));
/** One decaying mode, by recurrence. t60 is the time to fall 60 dB. */
function mode(out: Float32Array, f: number, amp: number, t60: number, at = 0, phase = 0) {
  if (f > SR * 0.42 || amp === 0) return;
  const w = (TAU * f) / SR, r = Math.exp(-6.91 / (t60 * SR)), c = 2 * r * Math.cos(w), r2 = r * r;
  let y1 = amp * Math.sin(phase - w) / r, y2 = amp * Math.sin(phase - 2 * w) / r2;
  for (let i = Math.floor(at * SR); i < out.length; i++) {
    const y = c * y1 - r2 * y2;
    out[i] += y; y2 = y1; y1 = y;
  }
}
/** Shaped noise through a resonant state-variable filter; f and env may move over time. */
function noise(out: Float32Array, seed: number, { f, q = 1, amp, type = "band", at = 0, dur }: { f: number | ((t: number) => number); q?: number; amp: (t: number) => number; type?: "band" | "low" | "high"; at?: number; dur?: number }) {
  const r = rand(seed);
  let lo = 0, bd = 0;
  const s = Math.floor(at * SR), e = Math.min(out.length, dur ? s + Math.floor(dur * SR) : out.length);
  for (let i = s; i < e; i++) {
    const t = (i - s) / SR, fc = Math.min(typeof f === "number" ? f : f(t), 15000);
    const g = Math.tan((Math.PI * fc) / SR), k = 1 / q, x = r() * 2 - 1;
    const hi = (x - lo - (k + g) * bd) / (1 + g * (g + k));
    const b = g * hi + bd; bd = g * hi + b;
    const l = g * b + lo; lo = g * b + l;
    out[i] += (type === "band" ? b * k : type === "low" ? l : hi) * amp(t);
  }
}
const ad = (a: number, d: number) => (t: number) => (t < a ? t / a : Math.exp(-(t - a) / d));
function finish(out: Float32Array, peak = 0.9, fade = 0.03) {
  let m = 1e-9, dc = 0;
  for (const v of out) dc += v;
  dc /= out.length;
  for (let i = 0; i < out.length; i++) { out[i] -= dc; m = Math.max(m, Math.abs(out[i])); }
  const g = peak / m, n = Math.floor(fade * SR);
  for (let i = 0; i < out.length; i++) out[i] *= g * Math.min(1, i / 32) * Math.min(1, (out.length - i) / n);
  return out as Float32Array<ArrayBuffer>;
}
function table(h: number[]): Float32Array {
  const N = 2048, t = new Float32Array(N + 1);
  h.forEach((a, k) => { if (a) for (let i = 0; i <= N; i++) t[i] += a * Math.sin((TAU * (k + 1) * i) / N); });
  return t;
}
/** Sustained voices: a dark and a bright table blended by an envelope, with drift, vibrato and breath, then a seamless loop. */
function sustained(m: number, seed: number, o: {
  dark: (k: number, f: number) => number; bright: (k: number, f: number) => number; voices?: number; detune?: number; vib?: number; vibRate?: number; vibIn?: number; attack: number; breath?: number; breathF?: number; swell?: number;
}): Rendered {
  const LEN = 5.2, L0 = 1.6, XF = 0.6, out = buf(LEN), r = rand(seed + m * 7), f0 = hz(m);
  const H = Math.min(48, Math.floor(11000 / f0));
  const mk = (fn: (k: number, f: number) => number) => table(Array.from({ length: H }, (_, i) => fn(i + 1, f0 * (i + 1))));
  const A = mk(o.dark), B = mk(o.bright), V = o.voices ?? 1;
  for (let v = 0; v < V; v++) {
    const det = V > 1 ? ((v / (V - 1)) * 2 - 1) * (o.detune ?? 0) + r.range(-1, 1) : 0;
    const rate = (o.vibRate ?? 5) * r.range(0.9, 1.1), dr = r.range(0.2, 0.5), dp = r() * TAU, vp = r() * TAU, late = V > 1 ? r.range(0, 0.05) : 0;
    let ph = r();
    for (let i = 0; i < out.length; i++) {
      const t = i / SR - late;
      if (t < 0) continue;
      const vi = Math.min(1, Math.max(0, (t - (o.vibIn ?? 0.2)) / 0.5));
      const cents = det + 2 * Math.sin(TAU * dr * t + dp) + (o.vib ?? 0) * vi * Math.sin(TAU * rate * t + vp);
      ph += (f0 * Math.pow(2, cents / 1200)) / SR; ph -= Math.floor(ph);
      const x = ph * 2048, j = Math.floor(x), fr = x - j;
      const br = Math.min(1, t / (o.swell ?? 0.12));
      const s = (A[j] + (A[j + 1] - A[j]) * fr) * (1 - br) + (B[j] + (B[j + 1] - B[j]) * fr) * br;
      out[i] += s * Math.min(1, t / o.attack) / Math.sqrt(V);
    }
  }
  if (o.breath) noise(out, seed + m, { f: o.breathF ?? Math.min(5000, f0 * 3), q: 1.2, amp: (t) => o.breath! * (0.5 + 1.6 * Math.exp(-t / 0.06)) * Math.min(1, t / 0.02) });
  // crossfade the tail into the loop start
  const a = Math.floor(L0 * SR), b = Math.floor((LEN - 0.02) * SR), n = Math.floor(XF * SR);
  for (let i = 0; i < n; i++) { const u = i / n; out[b - n + i] = out[b - n + i] * Math.cos((u * Math.PI) / 2) + out[a - n + i] * Math.sin((u * Math.PI) / 2); }
  let pk = 1e-9; for (const v of out) pk = Math.max(pk, Math.abs(v));
  for (let i = 0; i < out.length; i++) out[i] *= 0.8 / pk;
  return { data: out, loop: [a / SR, b / SR] };
}
const formant = (f: number, c: number, w: number) => Math.exp(-Math.pow((f - c) / w, 2));

export type Tuned = "piano" | "celesta" | "musicbox" | "glock" | "vibes" | "bass" | "pizz" | "chime" | "strings" | "clarinet" | "flute" | "bassoon" | "horn" | "accordion";
export type Hit = "kick" | "snare" | "brush" | "ride" | "hat" | "crash" | "sleigh" | "triangle" | "block" | "tick" | "tock" | "timpani" | "chuff";

const TUNED: Record<Tuned, { lo: number; hi: number; every: number; render(m: number): Rendered }> = {
  piano: { lo: 33, hi: 96, every: 4, render(m) {
    const f = hz(m), out = buf(m < 50 ? 4.6 : m < 74 ? 3.8 : 2.4), r = rand(m), B = 0.00022 * Math.pow(2, (m - 50) / 14);
    const N = Math.min(26, Math.floor(8200 / f)), T = 11 * Math.pow(2, -(m - 36) / 19);
    for (let k = 1; k <= N; k++) {
      const fk = f * k * Math.sqrt(1 + B * k * k);
      const a = (Math.abs(Math.sin((Math.PI * k) / 7.6)) + 0.08) * Math.exp(-k * (0.16 + (m - 36) * 0.004)) / Math.pow(k, 0.35);
      const t = T / (1 + 0.22 * (k - 1));
      mode(out, fk * 0.99985, a * 0.62, t * 0.38, 0, r() * 0.6);
      mode(out, fk * 1.00022, a * 0.4, t, 0, r() * 0.6);
    }
    mode(out, 96, 0.1, 0.12); mode(out, 173, 0.07, 0.09);
    noise(out, m, { f: 900 + m * 18, q: 0.8, amp: (t) => 0.16 * Math.exp(-t / 0.008), dur: 0.08 });
    return { data: finish(out) };
  } },
  celesta: { lo: 60, hi: 108, every: 4, render(m) {
    const f = hz(m), out = buf(2.6), T = 3.4 * Math.pow(2, -(m - 72) / 26);
    mode(out, f, 1, T); mode(out, f * 1.0012, 0.35, T * 0.8); mode(out, f * 2.003, 0.1, T * 0.5); mode(out, f * 4.01, 0.2, T * 0.22); mode(out, f * 6.7, 0.05, 0.12);
    mode(out, 410, 0.09, 0.05); noise(out, m, { f: 2600, q: 1, amp: (t) => 0.09 * Math.exp(-t / 0.005), dur: 0.05 });
    return { data: finish(out) };
  } },
  musicbox: { lo: 60, hi: 112, every: 4, render(m) {
    const f = hz(m), out = buf(2.4), T = 2.9 * Math.pow(2, -(m - 72) / 24);
    mode(out, f, 1, T); mode(out, f * 0.9992, 0.3, T * 1.2); mode(out, f * 2.01, 0.13, T * 0.45); mode(out, f * 3.02, 0.07, T * 0.3); mode(out, f * 6.27, 0.17, 0.2); mode(out, f * 9.1, 0.05, 0.07);
    noise(out, m + 5, { f: 5200, q: 2, amp: (t) => 0.13 * Math.exp(-t / 0.0025), dur: 0.03 }); mode(out, 720, 0.05, 0.04);
    return { data: finish(out) };
  } },
  glock: { lo: 72, hi: 112, every: 4, render(m) {
    const f = hz(m), out = buf(3), T = 4 * Math.pow(2, -(m - 84) / 22);
    mode(out, f, 1, T); mode(out, f * 2.756, 0.26, T * 0.32); mode(out, f * 5.404, 0.15, T * 0.13); mode(out, f * 8.93, 0.05, 0.08);
    noise(out, m, { f: 6000, q: 1, amp: (t) => 0.08 * Math.exp(-t / 0.003), dur: 0.03 });
    return { data: finish(out) };
  } },
  vibes: { lo: 52, hi: 96, every: 4, render(m) {
    const f = hz(m), out = buf(3.6), T = 5.5 * Math.pow(2, -(m - 60) / 26);
    mode(out, f, 1, T); mode(out, f * 3.99, 0.17, T * 0.22); mode(out, f * 9.9, 0.04, 0.09); mode(out, 260, 0.08, 0.06);
    for (let i = 0; i < out.length; i++) out[i] *= 0.84 + 0.16 * Math.sin((TAU * 4.6 * i) / SR);
    return { data: finish(out) };
  } },
  bass: { lo: 28, hi: 62, every: 3, render(m) {
    const f = hz(m), out = buf(2.2), T = 2.7 * Math.pow(2, -(m - 34) / 20);
    for (let k = 1; k <= 16; k++) {
      const fk = f * k * (1 + 0.00012 * k * k), body = 1 + 1.3 * formant(fk, 98, 34) + 1.1 * formant(fk, 210, 60) + 0.5 * formant(fk, 640, 180);
      mode(out, fk, (Math.abs(Math.sin(Math.PI * k * 0.21)) / Math.pow(k, 1.12)) * body * Math.exp(-k * 0.05), T / (1 + 0.42 * (k - 1)), 0, 0.3);
    }
    mode(out, 74, 0.16, 0.09); noise(out, m, { f: 1300, q: 0.9, amp: (t) => 0.09 * Math.exp(-t / 0.012), dur: 0.1 });
    return { data: finish(out) };
  } },
  pizz: { lo: 45, hi: 90, every: 4, render(m) {
    const f = hz(m), out = buf(0.9), r = rand(m), T = 0.72 * Math.pow(2, -(m - 55) / 26);
    for (let v = 0; v < 3; v++) for (let k = 1; k <= Math.min(12, 7500 / f); k++) mode(out, f * k * (1 + (v - 1) * 0.0022), (Math.abs(Math.sin(k * 0.9)) + 0.12) / Math.pow(k, 1.3), T / (1 + 0.35 * (k - 1)), v * r.range(0.002, 0.007), r());
    mode(out, 290, 0.12, 0.05); noise(out, m, { f: 2000, q: 0.8, amp: (t) => 0.1 * Math.exp(-t / 0.006), dur: 0.06 });
    return { data: finish(out) };
  } },
  chime: { lo: 48, hi: 84, every: 6, render(m) {
    const f = hz(m), out = buf(6.5);
    [[0.5, 0.5, 7], [1, 1, 6], [1.19, 0.28, 3.4], [1.506, 0.34, 3], [2.0, 0.7, 3.2], [2.514, 0.2, 1.8], [2.662, 0.16, 1.6], [3.011, 0.26, 1.3], [4.166, 0.15, 0.9], [5.43, 0.08, 0.5]].forEach(([q, a, t], i) => { mode(out, f * q, a, t, 0, i); mode(out, f * q * 1.0015, a * 0.4, t * 0.9, 0, i); });
    noise(out, m, { f: 2200, q: 0.7, amp: (t) => 0.14 * Math.exp(-t / 0.01), dur: 0.1 });
    return { data: finish(out, 0.9, 0.4) };
  } },
  strings: { lo: 40, hi: 92, every: 4, render: (m) => sustained(m, 11, {
    voices: 6, detune: 9, vib: 9, vibRate: 5.3, vibIn: 0.1, attack: 0.06, swell: 0.5, breath: 0.012, breathF: 3000,
    dark: (k, f) => (1 / k) * Math.exp(-f / 1400), bright: (k, f) => (1 / k) * Math.exp(-f / 3000) * (1 + 0.8 * formant(f, 480, 180) + 0.7 * formant(f, 1150, 400)) }) },
  clarinet: { lo: 50, hi: 92, every: 4, render: (m) => sustained(m, 23, {
    vib: 7, vibRate: 4.9, vibIn: 0.35, attack: 0.028, swell: 0.09, breath: 0.022,
    dark: (k, f) => (k % 2 ? 1 : 0.05) / Math.pow(k, 1.5) * Math.exp(-f / 2200), bright: (k, f) => (k % 2 ? 1 : 0.09 + 0.02 * k) / Math.pow(k, 0.95) * Math.exp(-f / 2700) * (1 + 0.6 * formant(f, 1500, 420)) }) },
  flute: { lo: 60, hi: 100, every: 4, render: (m) => sustained(m, 31, {
    vib: 13, vibRate: 5.2, vibIn: 0.18, attack: 0.045, swell: 0.12, breath: 0.075,
    dark: (k) => [1, 0.2, 0.05, 0.02][k - 1] ?? 0, bright: (k) => [1, 0.42, 0.17, 0.06, 0.03, 0.012][k - 1] ?? 0 }) },
  bassoon: { lo: 36, hi: 70, every: 4, render: (m) => sustained(m, 41, {
    vib: 6, vibRate: 4.6, vibIn: 0.3, attack: 0.03, swell: 0.07, breath: 0.014, breathF: 1400,
    dark: (k, f) => Math.exp(-f / 700) / Math.sqrt(k), bright: (k, f) => (0.3 + 1.6 * formant(f, 440, 150) + 0.7 * formant(f, 1180, 260)) * Math.exp(-f / 1700) / Math.pow(k, 0.3) }) },
  horn: { lo: 43, hi: 84, every: 4, render: (m) => sustained(m, 53, {
    voices: 3, detune: 6, vib: 4, vibRate: 5, vibIn: 0.4, attack: 0.045, swell: 0.16, breath: 0.01,
    dark: (k, f) => Math.exp(-f / 520) / Math.pow(k, 0.7), bright: (k, f) => Math.exp(-f / 1500) / Math.pow(k, 0.55) * (1 + 0.5 * formant(f, 620, 220)) }) },
  accordion: { lo: 48, hi: 90, every: 4, render: (m) => sustained(m, 61, {
    voices: 2, detune: 7, vib: 0, attack: 0.03, swell: 0.08, breath: 0.006,
    dark: (k, f) => Math.exp(-f / 1800) / k, bright: (k, f) => Math.exp(-f / 3400) / Math.pow(k, 0.72) * (k % 2 ? 1 : 0.7) }) },
};
const HITS: Record<Hit, () => Float32Array<ArrayBuffer>> = {
  kick() { const o = buf(0.45); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += (TAU * (46 + 62 * Math.exp(-t / 0.022))) / SR; o[i] = Math.sin(p) * Math.exp(-t / 0.11); } noise(o, 1, { f: 1500, q: 0.7, amp: (t) => 0.1 * Math.exp(-t / 0.005), dur: 0.04 }); return finish(o); },
  snare() { const o = buf(0.4); mode(o, 186, 0.5, 0.2); mode(o, 331, 0.28, 0.13); noise(o, 2, { f: 3100, q: 0.5, amp: ad(0.001, 0.055) }); noise(o, 3, { f: 6800, q: 0.7, amp: (t) => 0.4 * Math.exp(-t / 0.08) }); return finish(o); },
  brush() { const o = buf(0.42); noise(o, 4, { f: 4200, q: 0.5, amp: (t) => Math.sin(Math.min(1, t / 0.4) * Math.PI) ** 1.4 * 0.5 + 0.7 * Math.exp(-t / 0.02) }); return finish(o, 0.8); },
  ride() { const o = buf(1.9), r = rand(5); for (let i = 0; i < 46; i++) mode(o, 520 * Math.pow(1.066, i) * r.range(0.98, 1.02), r.range(0.3, 1) / (1 + i * 0.04), r.range(0.6, 1.9), 0, r() * 6); noise(o, 6, { f: 8200, q: 0.6, amp: (t) => 5 * Math.exp(-t / 0.012) + 0.7 * Math.exp(-t / 0.35), type: "high" }); return finish(o, 0.8, 0.3); },
  hat() { const o = buf(0.16), r = rand(7); for (let i = 0; i < 26; i++) mode(o, 2600 * Math.pow(1.065, i), r.range(0.3, 1), 0.09, 0, r() * 6); noise(o, 8, { f: 7600, type: "high", amp: (t) => 5 * Math.exp(-t / 0.018) }); return finish(o, 0.8); },
  crash() { const o = buf(3), r = rand(9); for (let i = 0; i < 70; i++) mode(o, 330 * Math.pow(1.055, i) * r.range(0.98, 1.02), r.range(0.3, 1), r.range(0.8, 3), 0, r() * 6); noise(o, 10, { f: 6000, type: "high", amp: (t) => 7 * Math.min(1, t / 0.01) * Math.exp(-t / 0.5) }); return finish(o, 0.8, 0.8); },
  sleigh() { const o = buf(0.5), r = rand(11); for (let b = 0; b < 26; b++) { const at = r.range(0, 0.07) + (b % 3 === 0 ? 0.045 : 0), f = r.range(3700, 7200), a = r.range(0.3, 1); mode(o, f, a, r.range(0.12, 0.34), at, r() * 6); mode(o, f * 1.51, a * 0.4, 0.12, at, r() * 6); } return finish(o, 0.8); },
  triangle() { const o = buf(2.4); [[1, 1, 3], [1.43, 0.5, 2], [2.09, 0.6, 1.8], [2.75, 0.4, 1.1], [3.71, 0.3, 0.8]].forEach(([q, a, t], i) => mode(o, 2690 * q, a, t, 0, i)); return finish(o, 0.7, 0.4); },
  block() { const o = buf(0.2); mode(o, 880, 1, 0.09); mode(o, 1540, 0.5, 0.06); mode(o, 2700, 0.2, 0.03); return finish(o); },
  tick() { const o = buf(0.12); mode(o, 2300, 0.7, 0.045); mode(o, 3900, 0.5, 0.03); noise(o, 12, { f: 5000, amp: (t) => Math.exp(-t / 0.002), dur: 0.02 }); return finish(o, 0.8); },
  tock() { const o = buf(0.14); mode(o, 1500, 0.7, 0.06); mode(o, 2650, 0.4, 0.04); noise(o, 13, { f: 3200, amp: (t) => Math.exp(-t / 0.002), dur: 0.02 }); return finish(o, 0.8); },
  timpani() { const o = buf(2.2), f = 98; [[1, 1, 2.2], [1.5, 0.6, 1.5], [1.98, 0.4, 1.1], [2.44, 0.25, 0.8]].forEach(([q, a, t], i) => mode(o, f * q, a, t, 0, i)); noise(o, 14, { f: 300, amp: (t) => 0.5 * Math.exp(-t / 0.02), type: "low" }); return finish(o, 0.9, 0.4); },
  chuff() { const o = buf(0.36); noise(o, 15, { f: (t) => 900 + 1500 * Math.exp(-t / 0.05), q: 0.7, amp: ad(0.014, 0.08) }); noise(o, 16, { f: 220, q: 0.8, amp: ad(0.01, 0.06) }); return finish(o, 0.8); },
};

// ---------- sound effects ----------
export type Fx = "whistle" | "steam" | "punch" | "paper" | "wax" | "door" | "gears" | "ratchet" | "step" | "pour" | "plop" | "sprinkle" | "whip" | "stir" | "ribbon" | "firework" | "bloom" | "bell" | "stationbell" | "sneeze" | "squeak" | "crackle" | "swoosh" | "click" | "spring" | "wheels" | "wind" | "thud" | "sparkle" | "shake";
const FX: Record<Fx, () => Rendered> = {
  whistle() { // three pipes a whisper out of tune, speaking one after another
    const o = buf(3), r = rand(1); [[466, 0], [587, 0.03], [698.5, 0.05], [880, 0.07]].forEach(([f, at], v) => { let p = 0; for (let i = 0; i < o.length; i++) { const t = i / SR - at; if (t < 0) continue; const e = Math.min(1, t / 0.09) * (t < 0.62 ? 1 : t < 0.8 ? 0.16 : t < 0.9 ? 0.16 + (t - 0.8) * 8.4 : Math.min(1, Math.max(0, (2.75 - t) / 0.7))); const bend = 1 - 0.035 * Math.exp(-t / 0.07) - 0.03 * Math.max(0, t - 2.05); p += (TAU * f * bend * (1 + 0.002 * Math.sin(TAU * 6 * t + v))) / SR; o[i] += (Math.sin(p) + 0.22 * Math.sin(2 * p) + 0.09 * Math.sin(3 * p)) * e * 0.3; } }); void r; noise(o, 2, { f: 2300, q: 0.8, amp: (t) => 0.16 * Math.min(1, t / 0.05) * Math.max(0, 1 - t / 2.7) }); return { data: finish(o, 0.7, 0.2) }; },
  steam() { const o = buf(2.2); noise(o, 3, { f: (t) => 5200 - 2600 * Math.min(1, t / 1.6), q: 0.5, amp: (t) => Math.min(1, t / 0.07) * Math.exp(-t / 0.55) }); return { data: finish(o, 0.7, 0.3) }; },
  punch() { const o = buf(0.5); mode(o, 1900, 0.5, 0.05); mode(o, 3240, 0.4, 0.04); noise(o, 4, { f: 2600, q: 0.7, amp: (t) => 1.3 * Math.exp(-t / 0.006), dur: 0.05 }); mode(o, 150, 0.9, 0.09, 0.05); noise(o, 5, { f: 1200, q: 0.6, amp: (t) => 1.6 * Math.exp(-t / 0.012), at: 0.05, dur: 0.1 }); mode(o, 2540, 0.6, 0.22, 0.16); mode(o, 4100, 0.3, 0.14, 0.16); return { data: finish(o) }; },
  paper() { const o = buf(0.75), r = rand(6); for (let i = 0; i < 34; i++) { const at = r.range(0, 0.55), a = r.range(0.2, 1) * Math.sin((at / 0.6) * Math.PI); noise(o, 100 + i, { f: r.range(2200, 7000), q: 0.9, at, dur: 0.05, amp: (t) => a * Math.exp(-t / 0.009) }); } noise(o, 7, { f: 3600, q: 0.4, amp: (t) => 0.22 * Math.sin(Math.min(1, t / 0.7) * Math.PI) }); return { data: finish(o, 0.7) }; },
  wax() { const o = buf(0.6); mode(o, 110, 1, 0.14); noise(o, 8, { f: 700, q: 0.6, amp: ad(0.004, 0.05) }); noise(o, 9, { f: 3500, q: 1, at: 0.22, amp: (t) => 0.22 * Math.exp(-t / 0.04) }); return { data: finish(o) }; },
  door() { const o = buf(1.3), r = rand(10); let p = 0; for (let i = 0; i < SR * 0.7; i++) { const t = i / SR, f = 150 + 90 * Math.sin(t * 5) + 26 * Math.sin(t * 31); p += f / SR; const saw = (p % 1) * 2 - 1; o[i] += saw * 0.13 * Math.sin((t / 0.7) * Math.PI) * (0.5 + 0.5 * r()); } mode(o, 92, 1, 0.24, 0.78); mode(o, 210, 0.5, 0.13, 0.78); noise(o, 11, { f: 800, q: 0.6, at: 0.78, amp: (t) => 1.1 * Math.exp(-t / 0.02) }); mode(o, 1900, 0.18, 0.09, 0.86); return { data: finish(o, 0.8) }; },
  gears() { const o = buf(1.5), r = rand(12); for (let i = 0; i < 13; i++) { const at = i * 0.108 + r.range(0, 0.008), a = 0.6 + 0.4 * (i % 2); mode(o, 1240 * r.range(0.95, 1.05), a * 0.5, 0.05, at); mode(o, 2380, a * 0.3, 0.04, at); mode(o, 300, a * 0.5, 0.05, at); noise(o, 200 + i, { f: 2500, at, dur: 0.03, amp: (t) => a * Math.exp(-t / 0.004) }); } return { data: finish(o, 0.7) }; },
  ratchet() { const o = buf(0.12); mode(o, 1800, 0.6, 0.03); mode(o, 640, 0.6, 0.04); noise(o, 13, { f: 3000, amp: (t) => Math.exp(-t / 0.003), dur: 0.02 }); return { data: finish(o, 0.7) }; },
  step() { const o = buf(0.3), r = rand(14); for (let i = 0; i < 16; i++) { const at = r.range(0, 0.13); noise(o, 300 + i, { f: r.range(1200, 4200), q: 1.2, at, dur: 0.04, amp: (t) => r.range(0.4, 1) * Math.exp(-t / 0.008) }); } noise(o, 15, { f: 500, q: 0.7, amp: ad(0.01, 0.04) }); return { data: finish(o, 0.6) }; },
  pour() { const o = buf(1.9), r = rand(16); noise(o, 17, { f: (t) => 700 + 500 * t, q: 1.4, amp: (t) => 0.35 * Math.min(1, t / 0.1) * Math.min(1, Math.max(0, (1.7 - t) / 0.2)) }); for (let i = 0; i < 46; i++) { const at = 0.06 + r.range(0, 1.55), f0 = 330 + at * 330 + r.range(0, 300); let p = 0; const n = Math.floor(0.05 * SR), s = Math.floor(at * SR), a = r.range(0.15, 0.5); for (let k = 0; k < n && s + k < o.length; k++) { const t = k / SR; p += (TAU * f0 * (1 + t * 9)) / SR; o[s + k] += Math.sin(p) * a * Math.sin((k / n) * Math.PI); } } return { data: finish(o, 0.7) }; },
  plop() { const o = buf(0.3); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += (TAU * (260 + 900 * Math.min(1, t / 0.07))) / SR; o[i] = Math.sin(p) * Math.exp(-t / 0.035) * Math.min(1, t / 0.004); } noise(o, 18, { f: 1400, amp: (t) => 0.3 * Math.exp(-t / 0.01), dur: 0.05 }); return { data: finish(o, 0.7) }; },
  sprinkle() { const o = buf(0.6), r = rand(19); for (let i = 0; i < 60; i++) noise(o, 400 + i, { f: r.range(4200, 10000), q: 1.6, at: r.range(0, 0.45), dur: 0.02, amp: (t) => 0.7 * Math.exp(-t / 0.004) }); return { data: finish(o, 0.5) }; },
  whip() { const o = buf(0.9); noise(o, 20, { f: (t) => 1500 + 700 * Math.sin(t * 18), q: 0.9, amp: (t) => Math.sin(Math.min(1, t / 0.85) * Math.PI) * (0.7 + 0.3 * Math.sin(t * 90)) }); return { data: finish(o, 0.5) }; },
  stir() { const o = buf(1.5), r = rand(21); for (let i = 0; i < 6; i++) { const at = i * 0.24 + r.range(0, 0.03); mode(o, 2050 * r.range(0.98, 1.02), 0.7, 0.4, at); mode(o, 4730, 0.3, 0.2, at); mode(o, 7300, 0.12, 0.1, at); } noise(o, 22, { f: 900, q: 0.8, amp: (t) => 0.12 * (0.5 + 0.5 * Math.sin(t * 26)) * Math.max(0, 1 - t / 1.4) }); return { data: finish(o, 0.6, 0.2) }; },
  ribbon() { const o = buf(0.6); noise(o, 23, { f: (t) => 1800 + 6500 * (t / 0.5), q: 1.1, amp: (t) => Math.min(1, t / 0.2) * Math.max(0, 1 - Math.max(0, t - 0.42) / 0.05) }); return { data: finish(o, 0.5) }; },
  firework() { const o = buf(1); let p = 0; for (let i = 0; i < SR * 0.8; i++) { const t = i / SR; p += (TAU * (620 + 900 * t)) / SR; o[i] += Math.sin(p + 3 * Math.sin(TAU * 23 * t)) * 0.22 * Math.min(1, t / 0.1) * Math.max(0, 1 - t / 0.8); } noise(o, 24, { f: 3000, amp: (t) => 0.12 * Math.max(0, 1 - t / 0.8) }); return { data: finish(o, 0.4) }; },
  bloom() { const o = buf(2.6), r = rand(25); mode(o, 62, 1.5, 0.7); mode(o, 41, 1, 0.9); noise(o, 26, { f: (t) => 260 + 1200 * Math.exp(-t / 0.05), type: "low", q: 0.7, amp: (t) => 1.1 * Math.exp(-t / 0.16) }); for (let i = 0; i < 60; i++) noise(o, 500 + i, { f: r.range(3000, 8000), q: 2, at: r.range(0.2, 2), dur: 0.03, amp: (t) => 0.13 * Math.exp(-t / 0.004) }); return { data: finish(o, 0.75, 0.3) }; },
  bell() { const o = buf(2.2); [[1, 1, 2.4], [2.02, 0.6, 1.6], [2.98, 0.45, 1], [4.1, 0.3, 0.6], [5.4, 0.2, 0.4]].forEach(([q, a, t], i) => { mode(o, 1175 * q, a, t, 0, i); mode(o, 1175 * q * 1.002, a * 0.5, t, 0, i); }); return { data: finish(o, 0.7, 0.3) }; },
  stationbell() { const o = buf(3.4); for (const at of [0, 0.42, 0.84]) [[1, 1, 2.2], [2.4, 0.5, 1.2], [3.9, 0.3, 0.6]].forEach(([q, a, t], i) => mode(o, 784 * q, a, t, at, i)); return { data: finish(o, 0.6, 0.4) }; },
  sneeze() { const o = buf(1.2); let p = 0; for (let i = 0; i < SR * 0.45; i++) { const t = i / SR; p += (TAU * (190 + 160 * t)) / SR; o[i] += (Math.sin(p) + 0.4 * Math.sin(2 * p)) * 0.25 * Math.sin((t / 0.45) * Math.PI); } noise(o, 27, { f: (t) => 3800 - 2600 * Math.min(1, t / 0.3), q: 0.8, at: 0.5, amp: ad(0.01, 0.12) }); mode(o, 170, 0.6, 0.2, 0.5); return { data: finish(o, 0.7) }; },
  squeak() { const o = buf(0.5); for (const at of [0, 0.17]) { let p = 0; const s = Math.floor(at * SR); for (let i = 0; i < SR * 0.12; i++) { const t = i / SR; p += (TAU * (2100 + 1100 * Math.sin((t / 0.12) * Math.PI))) / SR; o[s + i] += Math.sin(p) * Math.sin((t / 0.12) * Math.PI) * 0.6; } } return { data: finish(o, 0.35) }; },
  crackle() { const o = buf(1.4), r = rand(28); noise(o, 29, { f: 2200, q: 0.6, amp: (t) => 0.3 * (0.6 + 0.4 * Math.sin(t * 40)) * Math.max(0, 1 - t / 1.4) }); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += (TAU * (900 + 700 * Math.sin(t * 7) + 300 * Math.sin(t * 23))) / SR; o[i] += Math.sin(p) * 0.12 * Math.max(0, 1 - t / 1.3); } for (let i = 0; i < 40; i++) noise(o, 600 + i, { f: r.range(1500, 5000), at: r.range(0, 1.2), dur: 0.02, amp: (t) => Math.exp(-t / 0.002) }); return { data: finish(o, 0.45) }; },
  swoosh() { const o = buf(0.9); noise(o, 30, { f: (t) => 500 + 2400 * Math.sin(Math.min(1, t / 0.8) * Math.PI), q: 0.8, amp: (t) => Math.sin(Math.min(1, t / 0.85) * Math.PI) ** 2 }); return { data: finish(o, 0.45) }; },
  click() { const o = buf(0.12); mode(o, 1200, 0.7, 0.035); mode(o, 380, 0.7, 0.05); noise(o, 31, { f: 2400, amp: (t) => 0.8 * Math.exp(-t / 0.003), dur: 0.02 }); return { data: finish(o, 0.6) }; },
  spring() { const o = buf(1.1); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += (TAU * (230 + 120 * Math.sin(TAU * 15 * t) * Math.exp(-t / 0.4) + 60 * t)) / SR; o[i] = (Math.sin(p) + 0.5 * Math.sin(2.7 * p)) * Math.exp(-t / 0.28); } return { data: finish(o, 0.5) }; },
  wheels() { // one bar of rail joints, four pairs, loopable
    const L = 2, o = buf(L), r = rand(32); for (let b = 0; b < 4; b++) for (const [d, a] of [[0, 1], [0.115, 0.7]]) { const at = b * 0.5 + d + 0.01; mode(o, 86, a * 0.8, 0.12, at); mode(o, 210, a * 0.3, 0.07, at); noise(o, 700 + b, { f: 900, q: 0.7, at, dur: 0.1, amp: (t) => a * 0.7 * Math.exp(-t / 0.016) }); } void r; const w = buf(L); noise(w, 33, { f: 260, q: 0.6, type: "low", amp: () => 0.16 }); for (let i = 0; i < o.length; i++) o[i] += w[i]; const n = 2000; for (let i = 0; i < n; i++) o[o.length - n + i] *= 1 - i / n; return { data: finish(o, 0.7, 0.01), loop: [0, L] }; },
  wind() { const L = 8, o = buf(L); noise(o, 34, { f: (t) => 420 + 230 * Math.sin((TAU * t) / 4) + 120 * Math.sin((TAU * t * 3) / 8), q: 2.2, amp: (t) => 0.6 + 0.35 * Math.sin((TAU * t) / 8) }); const n = SR; for (let i = 0; i < n; i++) { const u = i / n; o[o.length - n + i] = o[o.length - n + i] * (1 - u) + o[i] * u; } return { data: finish(o, 0.5, 0.001), loop: [1, L] }; },
  thud() { const o = buf(0.4); mode(o, 78, 1, 0.2); mode(o, 150, 0.4, 0.1); noise(o, 35, { f: 600, q: 0.6, amp: (t) => 0.7 * Math.exp(-t / 0.015) }); return { data: finish(o, 0.8) }; },
  sparkle() { const o = buf(1.8), r = rand(36), sc = [0, 2, 4, 7, 9]; for (let i = 0; i < 16; i++) mode(o, hz(84 + sc[i % 5] + 12 * Math.floor(i / 5)), 0.5 * (1 - i / 22), 0.7, i * 0.042 + r.range(0, 0.02), 0); return { data: finish(o, 0.45, 0.4) }; },
  shake() { const o = buf(1.1), r = rand(37); noise(o, 38, { f: (t) => 1600 + 800 * Math.sin(t * 30), q: 0.7, amp: (t) => 0.5 * Math.sin(Math.min(1, t / 1) * Math.PI) }); for (let i = 0; i < 10; i++) mode(o, r.range(2600, 5200), 0.16, 0.5, r.range(0, 0.7), 0); return { data: finish(o, 0.5) }; },
};

export const rootsOf = (i: Tuned) => { const t = TUNED[i], out: number[] = []; for (let m = t.lo; m <= t.hi; m += t.every) out.push(m); return out; };
export const isTuned = (i: string): i is Tuned => i in TUNED;
export const isHit = (i: string): i is Hit => i in HITS;
export function render(kind: string, m: number): Rendered {
  if (isTuned(kind)) return TUNED[kind].render(m);
  if (isHit(kind)) return { data: HITS[kind]() };
  return FX[kind as Fx]();
}
/** The room everything is heard in: a small wooden theatre with a snow-damped top. */
export function theatreImpulse(): [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] {
  const mk = (seed: number) => {
    const L = 2.3, o = buf(L), r = rand(seed); let lp = 0;
    for (let i = 0; i < o.length; i++) { const t = i / SR, k = 0.12 + 0.5 * Math.exp(-t / 0.5); lp += ((r() * 2 - 1) - lp) * k; o[i] = lp * Math.exp(-t / 0.42) * Math.min(1, t / 0.012); }
    for (let i = 0; i < 9; i++) { const at = Math.floor((0.009 + r.range(0, 0.06)) * SR); o[at] += (r() > 0.5 ? 1 : -1) * r.range(0.2, 0.5); }
    let e = 0; for (const v of o) e += v * v;
    const g = 1 / Math.sqrt(e); for (let i = 0; i < o.length; i++) o[i] *= g;
    return o as Float32Array<ArrayBuffer>;
  };
  return [mk(71), mk(72)];
}
