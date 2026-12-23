"use client";
import { useEffect, useRef } from "react";
import { engine } from "@/audio/engine";
import { art } from "@/lib/art";
/** Anything one unfolds: maps, handbooks, luggage. Escape, or the brass plate, folds it up again. */
export function Folio({ title, onClose, children, wide }: { title: string; onClose(): void; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null), close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null, el = ref.current!; el.focus(); engine.fx("paper", { v: 0.5 });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); close.current(); }
      if (e.key !== "Tab") return;
      const f = [...el.querySelectorAll<HTMLElement>("button:not(:disabled),input,textarea,a[href],[tabindex='0']")]; if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === a || document.activeElement === el)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener("keydown", key, true);
    return () => { document.removeEventListener("keydown", key, true); back?.focus?.(); };
  }, []);
  return (
    <div className="folio" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} role="dialog" aria-modal aria-label={title} tabIndex={-1} className="sheet" style={{ backgroundImage: `url(${art("parchment").src})`, ...(wide ? { width: "min(76rem,100%)" } : {}) }}>
        <button className="key shut" onClick={onClose}>Fold away</button>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}
