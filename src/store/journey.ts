"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Crystal } from "@/audio/scores";
import { hash } from "@/lib/random";

export type SceneId = "station" | "carriage" | "chocolate" | "wonderland" | "village" | "gifts" | "orchestra" | "tree" | "globes" | "post" | "lost" | "bakery" | "clock" | "finale" | "gift";
export type StampId = "boarded" | "chocolate" | "gramophone" | "radio" | "snowflake" | "village" | "gifts" | "orchestra" | "tree" | "globes" | "post" | "lost" | "bakery" | "midnight";
export interface Gift { material: number; property: number; purpose: number; seed: number; name: string }
export interface Ornament { id: number; kind: number; x: number; y: number; r?: number }
export interface TreeState { ornaments: Ornament[]; garlands: number; star: boolean; lights: number; lit: boolean; mode: number }
export interface Globe { land: number; building: number; snow: number; time: number; base: number }
export interface Letter { to: number; text: string; paper: number; stamp: number; at: number }

export const EMPTY_TREE: TreeState = { ornaments: [], garlands: 0, star: false, lights: 0, lit: false, mode: 0 };
interface Journey {
  hydrated: boolean;
  scene: SceneId;
  name: string;
  seed: number;
  ticket: number;
  punched: boolean;
  visited: SceneId[];
  stamps: StampId[];
  trinkets: string[];
  secrets: string[];
  crystals: Crystal[];
  gifts: Gift[];
  drink: string | null;
  tree: TreeState;
  globe: Globe | null;
  letters: Letter[];
  biscuits: { name: string; escaped: boolean }[];
  midnight: boolean;
  journeys: number;
  volume: { music: number; fx: number; mute: boolean };
  calm: boolean;
  hints: boolean;
  go(s: SceneId): void;
  board(name: string): void;
  stamp(s: StampId): void;
  secret(s: string): void;
  keep(t: string): void;
  set(p: Partial<Journey>): void;
  again(): void;
  forget(): void;
}
const fresh = { scene: "station" as SceneId, name: "", seed: 1224, ticket: 0, punched: false, visited: [], stamps: [], trinkets: [], secrets: [], crystals: [], gifts: [], drink: null, tree: EMPTY_TREE, globe: null, letters: [], biscuits: [], midnight: false, journeys: 0 };
const add = <T,>(a: T[], x: T) => (a.includes(x) ? a : [...a, x]);
export const useJourney = create<Journey>()(
  persist(
    (set) => ({
      hydrated: false, ...fresh, volume: { music: 0.8, fx: 0.75, mute: false }, calm: false, hints: false,
      go: (scene) => set((s) => ({ scene, visited: add(s.visited, scene) })),
      board: (name) => set(() => { const n = name.trim().slice(0, 28), seed = hash(`${n || "A Traveller"}/${Date.now()}`); return { name: n, seed, ticket: 100000 + (seed % 899999), punched: false }; }),
      stamp: (x) => set((s) => ({ stamps: add(s.stamps, x) })),
      secret: (x) => set((s) => ({ secrets: add(s.secrets, x) })),
      keep: (x) => set((s) => ({ trinkets: add(s.trinkets, x) })),
      set: (p) => set(p),
      again: () => set((s) => ({ scene: "station", punched: false, ticket: 0, midnight: false, journeys: s.journeys + 1, visited: [] })),
      forget: () => set({ ...fresh }),
    }),
    {
      name: "december-express", version: 1, storage: createJSONStorage(() => localStorage), skipHydration: true,
      partialize: (s) => { const { hydrated, ...rest } = s; void hydrated; return Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== "function")) as unknown as Journey; },
      // the finale is a performance, so a reload returns to the square rather than halfway through a firework
      onRehydrateStorage: () => (s) => { s?.set({ hydrated: true, ...(s.scene === "finale" ? { scene: "village" as SceneId } : {}) }); },
    },
  ),
);
/** Collected things, counted once for the suitcase and the final gift */
export const passenger = (n: string) => n || "A Traveller";
