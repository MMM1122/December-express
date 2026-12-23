/** The orchestra pit: buses, room, and a voice that plays one note. Works live or offline. */
import { isHit, isTuned, rootsOf, SR, type Rendered, type Tuned } from "./dsp";
import type { Voice } from "./score";

interface Seat { gain: number; pan: number; send: number; /** low-pass at pianissimo and fortissimo */ dark?: [number, number]; release?: number }
export const SEATS: Record<Voice, Seat> = {
  piano: { gain: 0.6, pan: -0.24, send: 0.55, dark: [1500, 9000], release: 0.22 },
  celesta: { gain: 0.4, pan: 0.22, send: 0.9, dark: [3000, 12000], release: 0.7 },
  musicbox: { gain: 0.36, pan: 0.08, send: 0.75, dark: [3200, 12000], release: 0.7 },
  glock: { gain: 0.25, pan: 0.36, send: 0.9, dark: [4000, 14000], release: 0.8 },
  vibes: { gain: 0.42, pan: 0.3, send: 0.6, dark: [2200, 8000], release: 0.35 },
  bass: { gain: 0.72, pan: -0.1, send: 0.16, dark: [900, 3600], release: 0.1 },
  pizz: { gain: 0.4, pan: 0.26, send: 0.6, dark: [1700, 6500], release: 0.2 },
  chime: { gain: 0.32, pan: -0.36, send: 1, release: 2 },
  strings: { gain: 0.4, pan: 0.05, send: 0.95, dark: [1300, 5200], release: 0.5 },
  clarinet: { gain: 0.36, pan: 0.14, send: 0.55, dark: [1500, 6200], release: 0.09 },
  flute: { gain: 0.38, pan: -0.32, send: 0.75, dark: [2200, 8000], release: 0.1 },
  bassoon: { gain: 0.42, pan: 0.32, send: 0.5, dark: [1100, 4200], release: 0.08 },
  horn: { gain: 0.42, pan: -0.2, send: 0.85, dark: [800, 4600], release: 0.16 },
  accordion: { gain: 0.27, pan: 0.1, send: 0.45, dark: [1700, 6000], release: 0.08 },
  kick: { gain: 0.6, pan: 0, send: 0.1 }, snare: { gain: 0.34, pan: 0.05, send: 0.3 }, brush: { gain: 0.26, pan: 0.1, send: 0.2 }, ride: { gain: 0.24, pan: 0.3, send: 0.22 },
  hat: { gain: 0.16, pan: -0.2, send: 0.12 }, crash: { gain: 0.3, pan: -0.25, send: 0.5 }, sleigh: { gain: 0.26, pan: 0.4, send: 0.45 }, triangle: { gain: 0.14, pan: -0.4, send: 0.6 },
  block: { gain: 0.3, pan: 0.35, send: 0.4 }, tick: { gain: 0.3, pan: -0.3, send: 0.3 }, tock: { gain: 0.3, pan: 0.3, send: 0.3 }, timpani: { gain: 0.6, pan: 0.12, send: 0.6 }, chuff: { gain: 0.32, pan: -0.15, send: 0.35 },
};

export interface Sample { buffer: AudioBuffer; loop?: [number, number] }
export class Bank {
  private store = new Map<string, Sample>();
  private roots = new Map<string, number[]>();
  has = (k: string) => this.store.has(k);
  get = (k: string) => this.store.get(k);
  put(kind: string, m: number, r: Rendered) {
    const buffer = new AudioBuffer({ length: r.data.length, sampleRate: SR, numberOfChannels: 1 });
    buffer.copyToChannel(r.data, 0);
    this.store.set(`${kind}:${m}`, { buffer, loop: r.loop });
    if (isTuned(kind)) this.roots.set(kind, [...(this.roots.get(kind) ?? []), m]);
  }
  nearest(kind: Tuned, m: number): [Sample, number] | null {
    let best = -1, d = 99;
    for (const r of this.roots.get(kind) ?? []) if (Math.abs(r - m) < d) { d = Math.abs(r - m); best = r; }
    return best < 0 || d > 14 ? null : [this.store.get(`${kind}:${best}`)!, best];
  }
}
export const keyFor = (i: string, m: number): [string, number] => {
  if (!isTuned(i)) return [i, 60];
  let best = 0, d = 99;
  for (const r of rootsOf(i)) if (Math.abs(r - m) < d) { d = Math.abs(r - m); best = r; }
  return [i, best];
};

export class Graph {
  readonly master: GainNode; readonly music: GainNode; readonly fx: GainNode; readonly wet: GainNode;
  private room: ConvolverNode; private duck: GainNode; private radioDry: GainNode; private radioWet: GainNode;
  live = 0;
  constructor(readonly ctx: BaseAudioContext, readonly bank: Bank, impulse?: AudioBuffer) {
    const lim = ctx.createDynamicsCompressor(); Object.assign(lim.threshold, { value: -5 }); lim.ratio.value = 14; lim.knee.value = 5; lim.attack.value = 0.003; lim.release.value = 0.16;
    const glue = ctx.createDynamicsCompressor(); glue.threshold.value = -20; glue.ratio.value = 2; glue.knee.value = 18; glue.attack.value = 0.02; glue.release.value = 0.25;
    const air = ctx.createBiquadFilter(); air.type = "highshelf"; air.frequency.value = 7800; air.gain.value = -2.5;
    const rumble = ctx.createBiquadFilter(); rumble.type = "highpass"; rumble.frequency.value = 34;
    this.master = ctx.createGain(); this.master.gain.value = 0.9;
    this.music = ctx.createGain(); this.fx = ctx.createGain(); this.duck = ctx.createGain(); this.wet = ctx.createGain();
    this.radioDry = ctx.createGain(); this.radioWet = ctx.createGain(); this.radioWet.gain.value = 0;
    const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 330; const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3300; const honk = ctx.createBiquadFilter(); honk.type = "peaking"; honk.frequency.value = 1250; honk.gain.value = 5; honk.Q.value = 0.8;
    this.room = ctx.createConvolver(); this.room.normalize = false;
    if (impulse) this.room.buffer = impulse;
    const wetTrim = ctx.createGain(); wetTrim.gain.value = 0.5;
    this.wet.connect(this.room).connect(wetTrim).connect(this.duck);
    this.duck.connect(this.radioDry).connect(this.music); this.duck.connect(hp).connect(honk).connect(lp).connect(this.radioWet).connect(this.music);
    this.music.connect(glue); this.fx.connect(glue);
    glue.connect(air).connect(rumble).connect(lim).connect(this.master).connect(ctx.destination);
  }
  setRoom(b: AudioBuffer) { this.room.buffer = b; }
  radio(on: boolean) { const t = this.ctx.currentTime; this.radioDry.gain.setTargetAtTime(on ? 0 : 1, t, 0.15); this.radioWet.gain.setTargetAtTime(on ? 1.15 : 0, t, 0.15); }
  /** lower the band while something small and close is singing */
  dip(to: number, from: number, until: number) { this.duck.gain.setTargetAtTime(to, from, 0.25); this.duck.gain.setTargetAtTime(1, until, 0.7); }
  /** a place for one piece of music to play, so it can be faded as a whole */
  deck(room: number) {
    const dry = this.ctx.createGain(), send = this.ctx.createGain();
    send.gain.value = room; dry.connect(this.duck); dry.connect(send); send.connect(this.wet);
    // each instrument sends for itself, so the shared path stays quiet
    dry.disconnect(send);
    return { dry, send };
  }
  voice(out: { dry: AudioNode; send: AudioNode }, i: Voice, m: number, v: number, at: number, dur: number): boolean {
    const seat = SEATS[i], ctx = this.ctx;
    if (this.live > 72) return false;
    let s: Sample | undefined, rate = 1;
    if (isHit(i)) s = this.bank.get(`${i}:60`);
    else { const hit = this.bank.nearest(i, m); if (hit) { s = hit[0]; rate = Math.pow(2, (m - hit[1]) / 12); } }
    if (!s) return false;
    const src = ctx.createBufferSource(); src.buffer = s.buffer; src.playbackRate.value = rate;
    const g = ctx.createGain(), pan = ctx.createStereoPanner(), send = ctx.createGain();
    pan.pan.value = seat.pan; send.gain.value = seat.send;
    const level = seat.gain * Math.pow(v, 1.35), end = at + dur, rel = seat.release ?? 0;
    g.gain.setValueAtTime(level, at);
    let stop = at + s.buffer.duration / rate;
    if (isTuned(i)) {
      if (s.loop) {
        src.loop = true; [src.loopStart, src.loopEnd] = s.loop;
        const soft = i === "strings" ? Math.min(0.5, dur * 0.35) * (1.2 - v) : 0.012;
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level, at + soft);
        if (dur > 0.9) { g.gain.linearRampToValueAtTime(level * 1.12, at + Math.max(soft + 0.01, dur * 0.45)); g.gain.linearRampToValueAtTime(level * 0.86, end); }
        stop = end + rel * 5;
      } else stop = Math.min(stop, end + rel * 5);
      g.gain.setTargetAtTime(0, Math.max(at + 0.02, end), rel);
    }
    let node: AudioNode = src;
    if (seat.dark) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 0.3; f.frequency.value = seat.dark[0] + (seat.dark[1] - seat.dark[0]) * Math.pow(Math.min(1, v), 1.3); node = src.connect(f); }
    node.connect(g).connect(pan); pan.connect(out.dry); pan.connect(send).connect(out.send);
    this.live++;
    src.onended = () => { this.live--; src.disconnect(); g.disconnect(); pan.disconnect(); send.disconnect(); if (node !== src) node.disconnect(); };
    src.start(at); src.stop(Math.max(at + 0.05, stop));
    return true;
  }
}
/** Swing bends time inside the beat: 0 is straight, 1 is a full triplet lilt */
export const swung = (t: number, amt: number) => { const b = Math.floor(t), x = t - b, s = 0.5 + amt * 0.1667; return b + (x < 0.5 ? (x / 0.5) * s : s + ((x - 0.5) / 0.5) * (1 - s)); };
