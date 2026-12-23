/// <reference lib="webworker" />
import { render, theatreImpulse } from "./dsp";
self.onmessage = (e: MessageEvent<{ id: number; kind: string; m: number }>) => {
  const { id, kind, m } = e.data;
  if (kind === "room") { const [l, r] = theatreImpulse(); self.postMessage({ id, l, r }, { transfer: [l.buffer, r.buffer] }); return; }
  const { data, loop } = render(kind, m);
  self.postMessage({ id, data, loop }, { transfer: [data.buffer] });
};
