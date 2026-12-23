import data from "./artwork.json";
export interface Piece { src: string; x: number; y: number; w: number; h: number }
export const ART = data as unknown as Record<string, Piece>;
export type ArtName = keyof typeof data;
export const art = (n: ArtName | string): Piece => { const p = ART[n]; if (!p) throw new Error(`No artwork called ${n}`); return p; };
export function preload(names: string[]): Promise<void> {
  return Promise.all(names.map((n) => new Promise<void>((res) => { const i = new Image(); i.onload = i.onerror = () => res(); i.src = art(n).src; if (i.decode) i.decode().then(() => res(), () => res()); }))).then(() => undefined);
}
