"use client";
import { useRef } from "react";
import { engine } from "@/audio/engine";
import { Art } from "@/components/theatre/Stage";
/** A brass knob. Drag round or up and down, scroll, or use the arrow keys. */
export function Dial({ x = 0, y = 0, size = 110, value, min, max, step = 1, onChange, label, text, sweep = 270, silent, tag = true, dark }: { x?: number; y?: number; size?: number; value: number; min: number; max: number; step?: number; onChange(v: number): void; label: string; text?: string; sweep?: number; silent?: boolean; tag?: boolean; dark?: boolean }) {
  const drag = useRef<{ x: number; y: number; v: number } | null>(null), last = useRef(value);
  const put = (v: number) => {
    const q = Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min)), c = Number(q.toFixed(4));
    if (c !== last.current) { last.current = c; if (!silent) engine.fx("ratchet", { v: 0.25, rate: 0.9 + ((c - min) / (max - min)) * 0.4 }); onChange(c); }
  };
  const k = (value - min) / (max - min || 1), a = -sweep / 2 + k * sweep;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size }}>
      <svg viewBox="-60 -60 120 120" style={{ position: "absolute", inset: -size * 0.17, width: size * 1.34, height: size * 1.34, overflow: "visible" }} aria-hidden>
        {Array.from({ length: 11 }, (_, i) => { const t = ((-sweep / 2 + (i / 10) * sweep - 90) * Math.PI) / 180, on = i / 10 <= k + 0.001, c = Math.cos(t), s = Math.sin(t); return <line key={i} x1={(50 * c).toFixed(2)} y1={(50 * s).toFixed(2)} x2={(57 * c).toFixed(2)} y2={(57 * s).toFixed(2)} stroke={on ? "#f3dfb6" : dark ? "#8a6a4c" : "#94795a"} strokeWidth={i % 5 ? 2.2 : 3.6} strokeLinecap="round" />; })}
      </svg>
      <div role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={text} data-hold data-x={x} className="key-dial" style={{ position: "absolute", inset: 0, borderRadius: "50%", cursor: "grab", touchAction: "none", outlineOffset: 8 }}
        onPointerDown={(e) => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, v: value }; last.current = value; }}
        onPointerMove={(e) => { const d = drag.current; if (d) put(d.v + ((e.clientX - d.x + (d.y - e.clientY)) / 170) * (max - min)); }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        onWheel={(e) => put(value + (e.deltaY < 0 ? 1 : -1) * step)}
        onKeyDown={(e) => { const s = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key]; if (s) { e.preventDefault(); put(value + s * step); } else if (e.key === "Home") put(min); else if (e.key === "End") put(max); }}>
        <div style={{ position: "absolute", inset: 0, transform: `rotate(${a}deg)`, pointerEvents: "none" }}><Art name="knob" s={size / 120} style={{ transformOrigin: "0 0" }} /></div>
      </div>
      {tag && <div className="signage" style={{ position: "absolute", left: "50%", top: size * 1.14, transform: "translateX(-50%)", whiteSpace: "nowrap", textAlign: "center", fontSize: Math.max(15, size * 0.17), color: "#f3dfb6", lineHeight: 1.15, pointerEvents: "none" }}>{label}{text && <div style={{ fontFamily: "var(--read)", fontStyle: "italic", textTransform: "none", letterSpacing: 0, fontSize: "1.12em", color: "#ddbf82" }}>{text}</div>}</div>}
    </div>
  );
}
