import { engine } from "@/audio/engine";
import { type StampId, useJourney } from "@/store/journey";
import { say, thump } from "./say";
/** First visit to anything worthwhile earns a passport stamp, never points. */
export function award(id: StampId) {
  const s = useJourney.getState();
  if (s.stamps.includes(id)) return;
  s.stamp(id);
  setTimeout(() => { engine.fx("wax", { v: 0.7 }); thump(id); }, 500);
}
/** Returns true the first time a secret is found. */
export function discover(id: string, line?: string) {
  const s = useJourney.getState(), first = !s.secrets.includes(id);
  if (first) { s.secret(id); engine.fx("sparkle", { v: 0.5 }); }
  if (line) say(line);
  return first;
}
