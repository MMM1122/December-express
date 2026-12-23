"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { Bench } from "./Stage";
/** Leaning in to look at one object. The scene carries on, dimly, behind. */
export function CloseUp({ label, onClose, children, land, port, back = "Step back", tone = "" }: { label: string; onClose(): void; children: (portrait: boolean) => ReactNode; land?: [number, number]; port?: [number, number]; back?: string; tone?: string }) {
  const ref = useRef<HTMLDivElement>(null), close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null; ref.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector(".folio")) close.current(); };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); was?.focus?.(); };
  }, []);
  return (
    <div ref={ref} className={`closeup ${tone}`} role="dialog" aria-label={label} tabIndex={-1}>
      <Bench land={land} port={port}>{children}</Bench>
      <button className="key homeward" onClick={onClose}>← {back}</button>
    </div>
  );
}
export function Onward({ children, onClick, red = true }: { children: ReactNode; onClick(): void; red?: boolean }) {
  return <button className={`key onward ${red ? "red" : "cream"}`} onClick={onClick}>{children} →</button>;
}
