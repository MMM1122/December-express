/** One audio context, one transport. Everything on the train keeps time with this file. */
import { SR, type Fx, type Rendered } from "./dsp";
import { Bank, Graph, keyFor, swung } from "./graph";
import type { Note, Score } from "./score";
import { SCORES, type ScoreId } from "./scores";

interface Deck { score: Score; bus: { dry: GainNode; send: GainNode }; pass: number; notes: Note[]; bars: number; idx: number; pos: number; time: number; bpm: number }
export type Heard = Note & { at: number; score: string };
export interface PlayOpts { when?: "bar" | "now"; radio?: boolean; seed?: number; onBar?: () => void }
const STEP = 0.25, LOOK = 0.24;

class Engine {
  private ctx: AudioContext | null = null;
  private graph: Graph | null = null;
  private bank = new Bank();
  private workers: Worker[] = [];
  private waiting = new Map<number, (r: Rendered & { l?: Float32Array<ArrayBuffer>; r?: Float32Array<ArrayBuffer> }) => void>();
  private asked = new Map<string, Promise<void>>();
  private nextId = 1;
  private deck: Deck | null = null;
  private next: { score: Score; opts: PlayOpts } | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private heard: Heard[] = [];
  private listeners = new Set<(n: Heard) => void>();
  private barListeners = new Set<(bar: number) => void>();
  private marks: { time: number; pos: number; bpm: number }[] = [];
  private beds = new Map<string, { src: AudioBufferSourceNode; gain: GainNode; rate?: number }>();
  private muted = new Map<string, boolean>();
  private wantMuted = new Map<string, boolean>();
  private raf = 0;
  private vol = { music: 0.8, fx: 0.8, mute: false };
  private paused = false;
  tempo = 1; bpmOverride: number | null = null; swingOverride: number | null = null; dynamics = 1;
  current: ScoreId | null = null;

  get ready() { return !!this.ctx; }
  get now() { return this.ctx?.currentTime ?? 0; }

  /** Begin rendering instruments early; needs no gesture because nothing sounds yet. */
  warm(ids: ScoreId[], fx: Fx[] = []) {
    if (typeof window === "undefined") return;
    for (const f of fx) void this.need(f, 0);
    for (const id of ids) void this.prepare(SCORES[id]);
  }
  private post(kind: string, m: number) {
    if (!this.workers.length) {
      const n = Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 2) - 1));
      for (let i = 0; i < n; i++) {
        const w = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
        w.onmessage = (e) => { this.waiting.get(e.data.id)?.(e.data); this.waiting.delete(e.data.id); };
        this.workers.push(w);
      }
    }
    const id = this.nextId++;
    return new Promise<Rendered & { l?: Float32Array<ArrayBuffer>; r?: Float32Array<ArrayBuffer> }>((res) => { this.waiting.set(id, res); this.workers[id % this.workers.length].postMessage({ id, kind, m }); });
  }
  private need(kind: string, m: number): Promise<void> {
    const k = `${kind}:${m}`;
    let p = this.asked.get(k);
    if (!p) { p = this.post(kind, m).then((r) => this.bank.put(kind, m, r)); this.asked.set(k, p); }
    return p;
  }
  private prepareNotes(notes: Note[]) { const ks = new Map<string, [string, number]>(); for (const n of notes) { const k = keyFor(n.i, n.m); ks.set(k.join(), k); } return Promise.all([...ks.values()].map(([i, m]) => this.need(i, m))); }
  private async prepare(s: Score) { await this.prepareNotes(s.compose(0, this.seed).notes); void this.prepareNotes(s.compose(1, this.seed).notes); }
  seed = 2026;

  /** Must be called from a tap, click or key press. */
  async wake() {
    if (this.ctx) { if (this.ctx.state !== "running" && !this.paused) await this.ctx.resume(); return; }
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new Ctx({ latencyHint: "interactive" });
    this.graph = new Graph(this.ctx, this.bank);
    this.applyVolumes(0);
    void this.post("room", 0).then(({ l, r }) => { const b = new AudioBuffer({ length: l!.length, numberOfChannels: 2, sampleRate: SR }); b.copyToChannel(l!, 0); b.copyToChannel(r!, 1); this.graph!.setRoom(b); });
    this.timer = setInterval(() => this.tick(), 40);
    document.addEventListener("visibilitychange", () => { if (document.hidden) void this.ctx?.suspend(); else if (!this.paused) void this.ctx?.resume(); });
    const spin = () => { this.flush(); this.raf = requestAnimationFrame(spin); };
    spin();
    await this.ctx.resume();
  }
  setPaused(p: boolean) { this.paused = p; if (p) void this.ctx?.suspend(); else void this.ctx?.resume(); }
  setVolumes(v: Partial<Engine["vol"]>) { Object.assign(this.vol, v); this.applyVolumes(0.08); }
  private applyVolumes(tc: number) {
    if (!this.graph || !this.ctx) return;
    const t = this.ctx.currentTime, set = (p: AudioParam, v: number) => (tc ? p.setTargetAtTime(v, t, tc) : p.setValueAtTime(v, t));
    set(this.graph.music.gain, Math.pow(this.vol.music, 1.6) * 1.3); set(this.graph.fx.gain, Math.pow(this.vol.fx, 1.6) * 0.9); set(this.graph.master.gain, this.vol.mute ? 0 : 0.92);
  }

  // ---------- music ----------
  play(id: ScoreId, opts: PlayOpts = {}) {
    if (this.current === id && opts.when !== "now") { this.next = null; opts.onBar?.(); return; }
    this.current = id;
    const score = SCORES[id];
    void this.prepare(score).then(() => { if (this.current === id) this.next = { score, opts }; });
  }
  /** Same piece, new arrangement, from the next bar line */
  recompose() { if (this.deck) this.next = { score: this.deck.score, opts: {} }; }
  stop(fade = 0.8) { this.current = null; this.next = null; this.fadeDeck(fade); this.deck = null; }
  private fadeDeck(tc: number, at = this.now) {
    const d = this.deck; if (!d) return;
    d.bus.dry.gain.setTargetAtTime(0, at, tc); d.bus.send.gain.setTargetAtTime(0, at + tc * 2, tc * 2);
    setTimeout(() => { d.bus.dry.disconnect(); d.bus.send.disconnect(); }, (tc * 14 + 4) * 1000);
  }
  private begin(at: number) {
    const { score, opts } = this.next!; this.next = null;
    const same = this.deck?.score === score && opts.when !== "now";
    if (this.deck) this.fadeDeck(same ? 0.5 : 0.75, at);
    this.graph!.radio(!!opts.radio);
    const p = score.compose(same ? this.deck!.pass : 0, opts.seed ?? this.seed);
    this.deck = { score, bus: this.graph!.deck(score.room * 1.6), pass: same ? this.deck!.pass : 0, notes: p.notes.sort((a, b) => a.t - b.t), bars: p.bars, idx: 0, pos: 0, time: at, bpm: this.bpmOverride ?? score.bpm * this.tempo };
    this.muted = new Map(this.wantMuted);
    opts.onBar?.();
    for (const [k, b] of this.beds) if (b.rate) this.tuneBed(k);
  }
  private tick() {
    const ctx = this.ctx, graph = this.graph;
    if (!ctx || !graph || ctx.state !== "running") return;
    if (!this.deck) { if (this.next) this.begin(ctx.currentTime + 0.12); else return; }
    if (this.next?.opts.when === "now") this.begin(ctx.currentTime + 0.1);
    let guard = 0;
    while (this.deck!.time < ctx.currentTime + LOOK && guard++ < 200) {
      const d = this.deck!;
      if (d.time < ctx.currentTime - 0.3) d.time = ctx.currentTime + 0.05; // woke from a long sleep
      const inBar = d.pos % d.score.beats;
      if (inBar === 0) {
        if (this.next) { this.begin(d.time); continue; }
        if (d.pos >= d.bars * d.score.beats) { d.pass++; const p = d.score.compose(d.pass, this.seed); Object.assign(d, { notes: p.notes.sort((a, b) => a.t - b.t), bars: p.bars, idx: 0, pos: 0 }); }
        this.muted = new Map(this.wantMuted);
        const bar = d.pos / d.score.beats; const delay = Math.max(0, (d.time - ctx.currentTime) * 1000);
        setTimeout(() => this.barListeners.forEach((f) => f(bar)), delay);
      }
      const target = this.bpmOverride ?? d.score.bpm * this.tempo;
      d.bpm += (target - d.bpm) * 0.25;
      const spb = 60 / d.bpm, sw = this.swingOverride ?? d.score.swing;
      this.marks.push({ time: d.time, pos: d.pos, bpm: d.bpm }); if (this.marks.length > 40) this.marks.shift();
      while (d.idx < d.notes.length && d.notes[d.idx].t < d.pos + STEP) {
        const n = d.notes[d.idx++];
        if (this.muted.get(n.l)) continue;
        const at = Math.max(ctx.currentTime + 0.004, d.time + (swung(n.t, sw) - swung(d.pos, sw)) * spb), v = Math.min(1, n.v * this.dynamics);
        if (graph.voice(d.bus, n.i, n.m, v, at, n.d * spb) && this.listeners.size) this.heard.push({ ...n, at, score: d.score.id });
      }
      d.time += (swung(d.pos + STEP, sw) - swung(d.pos, sw)) * spb;
      d.pos += STEP;
    }
  }
  /** Silence or wake a player; it takes effect on the next bar line, as manners require. */
  setPlayer(layer: string, on: boolean, now = false) { this.wantMuted.set(layer, !on); if (now) this.muted.set(layer, !on); }
  resetPlayers() { this.wantMuted.clear(); this.muted.clear(); this.bpmOverride = null; this.swingOverride = null; this.dynamics = 1; this.tempo = 1; }

  /** Where the baton is right now */
  beat(): { pos: number; bpm: number; beats: number } | null {
    if (!this.deck || !this.ctx || this.ctx.state !== "running") return null;
    const t = this.ctx.currentTime; let m = this.marks[0];
    for (const x of this.marks) if (x.time <= t) m = x;
    return m ? { pos: m.pos + Math.max(0, Math.min(STEP * 1.4, ((t - m.time) * m.bpm) / 60)), bpm: m.bpm, beats: this.deck.score.beats } : null;
  }
  onNote(f: (n: Heard) => void) { this.listeners.add(f); return () => void this.listeners.delete(f); }
  onBar(f: (bar: number) => void) { this.barListeners.add(f); return () => void this.barListeners.delete(f); }
  private flush() { if (!this.ctx) return; const t = this.ctx.currentTime; if (!this.heard.length) return; this.heard = this.heard.filter((n) => { if (n.at > t) return true; this.listeners.forEach((f) => f(n)); return false; }); }

  /** A short piece played over (and gently above) whatever is going on. Resolves when it has finished. */
  async phrase(p: { notes: Note[]; bpm: number; beats: number }, { dip = 0.22, gain = 1.15 } = {}): Promise<() => void> {
    if (!this.ctx || !this.graph) return () => {};
    await this.prepareNotes(p.notes);
    const g = this.graph, bus = { dry: this.ctx.createGain(), send: this.ctx.createGain() }, at = this.now + 0.1, spb = 60 / p.bpm, end = at + p.beats * spb;
    bus.dry.gain.value = gain; bus.send.gain.value = 0.7; bus.dry.connect(g.music); bus.send.connect(g.wet);
    g.dip(dip, at - 0.1, end);
    for (const n of p.notes) if (g.voice(bus, n.i, n.m, n.v, at + n.t * spb, n.d * spb)) this.heard.push({ ...n, at: at + n.t * spb, score: "phrase" });
    const off = () => { bus.dry.gain.setTargetAtTime(0, this.now, 0.15); bus.send.gain.setTargetAtTime(0, this.now, 0.3); g.dip(1, this.now, this.now + 0.05); };
    setTimeout(() => { bus.dry.disconnect(); bus.send.disconnect(); }, (end - at + 6) * 1000);
    return off;
  }
  /** Play single notes by hand (ornaments, keys, hidden instruments) */
  pluck(i: Note["i"], m: number, v = 0.6, d = 1.2, delay = 0) {
    if (!this.ctx || !this.graph) return;
    const go = () => { const g = this.graph!, bus = this.hand ??= (() => { const b = { dry: this.ctx!.createGain(), send: this.ctx!.createGain() }; b.dry.connect(g.music); b.send.connect(g.wet); b.send.gain.value = 0.7; return b; })(); g.voice(bus, i, m, v, this.now + 0.01 + delay, d); };
    const [k, r] = keyFor(i, m);
    if (this.bank.has(`${k}:${r}`)) go(); else void this.need(k, r).then(go);
  }
  private hand: { dry: GainNode; send: GainNode } | null = null;

  // ---------- tactile sounds ----------
  fx(name: Fx, { v = 0.7, rate = 1, delay = 0, pan = 0 } = {}) {
    if (!this.ctx || !this.graph) return;
    const go = () => {
      const c = this.ctx!, s = this.bank.get(`${name}:0`)!, src = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(), send = c.createGain();
      src.buffer = s.buffer; src.playbackRate.value = rate; g.gain.value = v; p.pan.value = pan; send.gain.value = 0.3;
      src.connect(g).connect(p).connect(this.graph!.fx); p.connect(send).connect(this.graph!.wet); src.start(c.currentTime + delay);
      src.onended = () => { src.disconnect(); g.disconnect(); p.disconnect(); send.disconnect(); };
    };
    if (this.bank.has(`${name}:0`)) go(); else void this.need(name, 0).then(go);
  }
  /** Continuous beds: rails underfoot, wind outside. Rails are geared to the tempo. */
  bed(name: "wheels" | "wind", level: number) {
    if (!this.ctx || !this.graph) return;
    void this.need(name, 0).then(() => {
      const c = this.ctx!, b = this.beds.get(name);
      if (b) { b.gain.gain.setTargetAtTime(level, c.currentTime, 0.9); return; }
      if (!level) return;
      const s = this.bank.get(`${name}:0`)!, src = c.createBufferSource(), gain = c.createGain();
      src.buffer = s.buffer; src.loop = true; if (s.loop) [src.loopStart, src.loopEnd] = s.loop;
      gain.gain.value = 0; gain.gain.setTargetAtTime(level, c.currentTime, 0.9);
      src.connect(gain).connect(this.graph!.fx); src.start();
      this.beds.set(name, { src, gain, rate: name === "wheels" ? 1 : undefined }); this.tuneBed(name);
    });
  }
  private tuneBed(name: string) { const b = this.beds.get(name); if (b?.rate && this.deck) b.src.playbackRate.setTargetAtTime(Math.min(1.5, Math.max(0.7, this.deck.bpm / 120)), this.now, 0.6); }
}
export const engine = new Engine();
if (typeof window !== "undefined") (window as unknown as { __engine: Engine }).__engine = engine;

/** Bounce a piece to a buffer, for previews and for listening tests. */
export async function bounce(id: ScoreId, seconds: number, passes = 1, seed = 2026, from = 0): Promise<AudioBuffer> {
  const dsp = await import("./dsp"), score = SCORES[id], bank = new Bank(), ctx = new OfflineAudioContext(2, Math.ceil(seconds * SR), SR);
  const [l, r] = dsp.theatreImpulse(), imp = new AudioBuffer({ length: l.length, numberOfChannels: 2, sampleRate: SR }); imp.copyToChannel(l, 0); imp.copyToChannel(r, 1);
  const g = new Graph(ctx, bank, imp); g.music.gain.value = 0.91; g.master.gain.value = 0.92;
  const bus = g.deck(score.room * 1.6), spb = 60 / score.bpm; let t0 = 0.05;
  for (let p = from; p < from + passes; p++) {
    const { notes, bars } = score.compose(p, seed);
    for (const n of notes) {
      const [k, m] = keyFor(n.i, n.m); if (!bank.has(`${k}:${m}`)) bank.put(k, m, dsp.render(k, m));
      const at = t0 + swung(n.t, score.swing) * spb; if (at > seconds - 0.1) continue;
      g.live = 0; g.voice(bus, n.i, n.m, Math.min(1, n.v), Math.max(0, at), n.d * spb);
    }
    t0 += bars * score.beats * spb;
  }
  return ctx.startRendering();
}
