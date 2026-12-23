import { create } from "zustand";
/** The stationmaster's voice: one line at a time, printed on a strip of ticker paper. */
interface Say { line: string | null; key: number; stamp: string | null; stampKey: number }
export const useSay = create<Say>(() => ({ line: null, key: 0, stamp: null, stampKey: 0 }));
let t: ReturnType<typeof setTimeout> | undefined, t2: ReturnType<typeof setTimeout> | undefined;
export function say(line: string, ms = Math.max(3400, line.length * 74)) {
  clearTimeout(t);
  useSay.setState((s) => ({ line, key: s.key + 1 }));
  t = setTimeout(() => useSay.setState({ line: null }), ms);
}
export const hush = () => { clearTimeout(t); useSay.setState({ line: null }); };
export function thump(stamp: string) {
  clearTimeout(t2);
  useSay.setState((s) => ({ stamp, stampKey: s.stampKey + 1 }));
  t2 = setTimeout(() => useSay.setState({ stamp: null }), 3000);
}
