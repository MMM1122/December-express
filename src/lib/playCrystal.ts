import { engine } from "@/audio/engine";
import { type Crystal, crystalSong } from "@/audio/scores";
let off: (() => void) | null = null;
export async function playCrystal(c: Crystal) { await engine.wake(); off?.(); off = await engine.phrase(crystalSong(c)); }
