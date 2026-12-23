import type { SceneId, StampId } from "@/store/journey";
import type { ScoreId } from "@/audio/scores";
/** The line, stop by stop. `via` is how one gets in: a carriage door or a turned page. */
export interface Stop { id: SceneId; name: string; note: string; act: number; via: "door" | "page"; music: ScoreId | null; art: string[]; home?: SceneId }
export const STOPS: Record<SceneId, Stop> = {
  station: { id: "station", name: "Wintermere Halt", note: "where the letter was waiting", act: 1, via: "page", music: "ticket", art: ["station-sky", "station-far", "station-near", "station-halt", "station-track", "station-front", "station-moon", "train"] },
  carriage: { id: "carriage", name: "Carriage No. 7", note: "velvet, brass, one mouse", act: 2, via: "door", music: "cocoa", art: ["carriage-wall", "carriage-front", "carriage-sky", "carriage-far", "carriage-mid", "carriage-near", "seat", "gramophone"] },
  chocolate: { id: "chocolate", name: "The Chocolate Trolley", note: "stirred clockwise", act: 2, via: "page", music: "cocoa", art: ["choc-room", "choc-pot"], home: "carriage" },
  wonderland: { id: "wonderland", name: "The Frozen Wonderland", note: "please do not lick the scenery", act: 3, via: "page", music: "lights", art: ["wonder-sky", "wonder-far", "wonder-viaduct", "wonder-lake", "wonder-shore", "crystallograph"] },
  village: { id: "village", name: "North Pole", note: "population: busy", act: 4, via: "page", music: "village", art: ["village-sky", "village-hills", "village-back", "village-mid", "village-ground", "village-front", "b-factory", "b-theatre", "b-tower", "great-tree"] },
  gifts: { id: "gifts", name: "The Department of Impossible Gifts", note: "forms in triplicate, joy in bulk", act: 4, via: "door", music: "toys", art: ["gifts-room", "gift-machine", "conveyor"], home: "village" },
  orchestra: { id: "orchestra", name: "The Terribly Serious Orchestra", note: "no smiling during the overture", act: 4, via: "door", music: "penguins", art: ["theatre-stage", "theatre-front", "i-piano", "i-drums", "i-bass"], home: "village" },
  tree: { id: "tree", name: "The Christmas Tree", note: "it hums if you ask nicely", act: 4, via: "page", music: "village", art: ["square", "great-tree"], home: "village" },
  globes: { id: "globes", name: "The Snow Globe Shop", note: "weather, by the pint", act: 4, via: "door", music: "mechanical-box", art: ["globes-room"], home: "village" },
  post: { id: "post", name: "The Christmas Post Office", note: "deliveries to any year", act: 4, via: "door", music: "ticket", art: ["post-room"], home: "village" },
  lost: { id: "lost", name: "Lost & Found", note: "mostly lost", act: 4, via: "door", music: "midnight-waltz", art: ["lost-room"], home: "village" },
  bakery: { id: "bakery", name: "The Gingerbread Bakery", note: "mind the runners", act: 4, via: "door", music: "cocoa", art: ["bakery-room"], home: "village" },
  clock: { id: "clock", name: "The Clock That Refused Midnight", note: "it has its reasons", act: 5, via: "door", music: "toys", art: ["loft", "clock-face", "clock-cabinet"], home: "village" },
  finale: { id: "finale", name: "Twelve O'Clock", note: "everybody, at once", act: 5, via: "page", music: null, art: ["village-sky", "village-ground", "b-tower"], home: "village" },
  gift: { id: "gift", name: "The First Gift", note: "it has your name on it", act: 5, via: "page", music: "wonderful", art: ["gala", "gift-body", "gift-lid"] },
};
export const MAIN: SceneId[] = ["station", "carriage", "wonderland", "village", "clock", "gift"];
export const STAMPS: Record<StampId, { title: string; place: string; icon: string }> = {
  boarded: { title: "Boarded", place: "Wintermere Halt", icon: "engine" }, chocolate: { title: "Stirred", place: "Chocolate Trolley", icon: "cup" }, gramophone: { title: "Wound", place: "Carriage No. 7", icon: "horn" }, radio: { title: "Tuned", place: "The Wireless", icon: "wave" },
  snowflake: { title: "Frozen", place: "The Wonderland", icon: "flake" }, village: { title: "Arrived", place: "North Pole", icon: "house" }, gifts: { title: "Invented", place: "Impossible Gifts", icon: "box" }, orchestra: { title: "Conducted", place: "The Orchestra", icon: "baton" },
  tree: { title: "Lit", place: "The Great Tree", icon: "tree" }, globes: { title: "Shaken", place: "Snow Globes", icon: "globe" }, post: { title: "Posted", place: "The Post Office", icon: "letter" }, lost: { title: "Reclaimed", place: "Lost & Found", icon: "key" }, bakery: { title: "Iced", place: "The Bakery", icon: "man" }, midnight: { title: "Struck", place: "The Clock Tower", icon: "clock" },
};
