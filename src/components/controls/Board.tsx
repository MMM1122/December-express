"use client";
import { engine } from "@/audio/engine";
/** A painted signboard for controls to be screwed on to. */
export function Board({ w, h }: { w: number; h: number }) {
  return <svg viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }} aria-hidden>{w < 500 && <path d={`M50 ${h - 10}V${h + 50}M${w - 50} ${h - 10}V${h + 50}`} stroke="#4a302c" strokeWidth="20" />}<rect width={w} height={h} rx="8" fill="#4a302c" /><rect x="4" y="3" width={w - 8} height={h - 10} rx="7" fill="#6a4236" />{Array.from({ length: Math.floor(h / 74) }, (_, i) => <path key={i} d={`M4 ${(i + 1) * 74}H${w - 4}`} stroke="#4a302c" strokeWidth="3" />)}<rect x="13" y="12" width={w - 26} height={h - 28} rx="4" fill="none" stroke="#c6a36c" strokeWidth="2.500" />{[[24, 24], [w - 24, 24], [24, h - 28], [w - 24, h - 28]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill="#ddbf82" />)}</svg>;
}
export const Tri = ({ left }: { left?: boolean }) => <svg viewBox="0 0 66 50" style={{ position: "absolute", inset: 0 }} aria-hidden><path d={left ? "M46 8L16 25L46 42Z" : "M20 8L50 25L20 42Z"} fill="#ddbf82" stroke="#5a3226" strokeWidth="3" strokeLinejoin="round" /></svg>;
/** One line of the board: a name, a value, and a brass arrow either side. */
export function Chooser({ label, value, onTurn, width = 330 }: { label: string; value: string; onTurn(by: 1 | -1): void; width?: number }) {
  const go = (by: 1 | -1) => { onTurn(by); engine.fx("ratchet", { v: 0.4, rate: by > 0 ? 1.05 : 0.95 }); };
  return (
    <div role="group" aria-label={label} style={{ position: "relative", width, height: 74 }}>
      <button className="hot hot-hint" aria-label={`Previous ${label.toLowerCase()}`} onClick={() => go(-1)} style={{ left: 0, top: 14, width: 60, height: 50 }}><Tri left /></button>
      <button className="hot hot-hint" aria-label={`Next ${label.toLowerCase()}`} onClick={() => go(1)} style={{ right: 0, top: 14, width: 60, height: 50 }}><Tri /></button>
      <div style={{ position: "absolute", left: 62, right: 62, top: 2, textAlign: "center" }}><p className="signage" style={{ fontSize: 16, color: "#ddbf82" }}>{label}</p><p className="display" aria-live="polite" style={{ fontSize: 29, lineHeight: 1.02, color: "#f3e3c2", whiteSpace: "nowrap" }}>{value}</p></div>
    </div>
  );
}
