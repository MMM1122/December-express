/** Small deterministic generator, so a seed always tells the same story. */
export type Rand = (() => number) & { range(lo: number, hi: number): number; pick<T>(a: readonly T[]): T; int(lo: number, hi: number): number };

export function rand(seed: number): Rand {
  let a = seed >>> 0;
  const f = (() => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }) as Rand;
  f.range = (lo, hi) => lo + f() * (hi - lo);
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.int = (lo, hi) => Math.floor(lo + f() * (hi - lo + 1));
  return f;
}
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
