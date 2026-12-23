// The rooms behind the village doors.
import * as K from "./kit.mjs";
import { tree } from "./art-4-village.mjs";
const { rng, mix, lit, dim, path, line, circle, ellipse, rect, g, at, poly, lin, rad, glow, paint, n, PAL, clip } = K;
const [red, clay, honey, sage, milk] = PAL.pole;
const L = { x: -80, y: -30, w: 1760, h: 960 };
const brass = "#C6A36C", wood = "#7a4d3a", woodD = "#4a302c", pine = "#54705f";

// A stage-set room: papered wall, panelling, boards, and a corniced ceiling
export function room({ wall, motif, motifC, panel = wood, floor = wood, floorY = 700, dado = 540, seed = 1, warm = honey, glowAt = [[800, 300]] }) {
  const r = rng(seed); let s = "";
  let m = "";
  for (let row = 0; row < 13; row++) for (let c = 0; c < 32; c++) m += at(-100 + c * 60 + (row % 2) * 30, 40 + row * 46, motif((row * 7 + c) % 5), 1, r.r(-4, 4));
  s += paint("wash", rect(-120, -60, 1840, dado + 80, lin([[0, dim(wall, 0.35)], [0.4, wall], [1, dim(wall, 0.12)]])) + g(m, { fill: motifC, stroke: motifC, opacity: 0.55 }));
  for (const [x, y] of glowAt) s += glow(x, y, 560, warm, 0.42, 420);
  let p = rect(-120, dado, 1840, floorY - dado, dim(panel, 0.1));
  for (let i = 0; i < 16; i++) { const x = -110 + i * 116; p += rect(x, dado + 24, 100, floorY - dado - 42, lit(panel, 0.06), { rx: 3 }) + rect(x + 10, dado + 34, 80, floorY - dado - 62, dim(panel, 0.2), { rx: 3 }) + line(`M${x + 10} ${floorY - 28}V${dado + 34}H${x + 90}`, dim(panel, 0.55), 2); }
  p += rect(-120, dado - 6, 1840, 16, lit(panel, 0.2)) + line(`M-120 ${dado - 4}H1720`, lit(panel, 0.5), 2);
  s += paint("wood", p);
  s += paint("wood", rect(-120, floorY, 1840, 300, dim(floor, 0.22)) + g(Array.from({ length: 31 }, (_, i) => line(`M${800 + (i - 15) * 74} ${floorY}L${800 + (i - 15) * 134} 960`, dim(floor, 0.55), 2.6))) + g(Array.from({ length: 26 }, () => { const x = r.r(-60, 1660), y = r.r(floorY + 20, 900); return line(`M${n(x)} ${n(y)}h${n(r.r(16, 40))}`, dim(floor, 0.55), 2.2); })) + rect(-120, floorY - 12, 1840, 16, dim(panel, 0.35)));
  s += paint("wood", rect(-120, -60, 1840, 88, dim(panel, 0.35)) + rect(-120, 24, 1840, 12, lit(panel, 0.1)));
  return s;
}
const tri = (k) => k % 5 === 0 ? path(K.star4(0, 0, 9, 0.28), "inherit") : line("M0 9V-9M-6 -2L0 -8L6 -2M-6 5L0 -1L6 5", "inherit", 2).replaceAll('stroke="inherit"', "").replaceAll('fill="inherit"', "");
export const motifStar = (k) => `<path d="${k % 2 ? K.star4(0, 0, 9, 0.28) : "M0 -4a4 4 0 1 0 0.1 0Z"}" stroke="none"/>`;
export const motifPine = (k) => k % 5 ? `<path d="M0 11V-11M-7 4L0 -3L7 4M-6 -3L0 -9L6 -3" fill="none" stroke-width="2.2" stroke-linecap="round"/>` : `<path d="${K.star4(0, 0, 9, 0.28)}" stroke="none"/>`;
const motifDrop = (k) => `<path d="M0 -8Q6 2 0 7Q-6 2 0 -8Z" stroke="none"/>` + (k % 3 ? "" : `<path d="M-14 0h6M8 0h6" stroke-width="2"/>`);
void tri;
export const nightWindow = (x, y, w, h, fr = woodD) => paint("wood", rect(x - 16, y - 16, w + 32, h + 32, lit(fr, 0.15), { rx: 4 })) + paint("wash", rect(x, y, w, h, lin([[0, "#22364c"], [0.7, "#4f7186"], [1, "#9db4b7"]])) + clip(rect(x, y, w, h, "#000"), K.mountains(rng(x), { peaks: [[x - 40, y + h * 0.75], [x + w * 0.3, y + h * 0.42], [x + w * 0.55, y + h * 0.7], [x + w * 0.8, y + h * 0.5], [x + w + 40, y + h * 0.8]], floor: y + h, body: "#46657b", light: "#9db4b7", snow: milk, amp: 10, steps: 3 }) + K.pine(rng(3), x + w * 0.2, y + h, h * 0.45, { tiers: 5 }) + K.pine(rng(4), x + w * 0.86, y + h, h * 0.56, { tiers: 5 }) + K.stars(rng(x), 18, x, x + w, y, y + h * 0.4))) + paint("ink", line(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h * 0.42}H${x + w}`, fr, 8) + path(`M${x - 18} ${y + h + 2}q${w * 0.3} -16 ${w * 0.6} -6t${w * 0.4 + 36} 6Z`, milk));
export const shelf = (x, y, w) => paint("wood", rect(x, y, w, 13, lit(wood, 0.14), { rx: 3 }) + rect(x + 4, y + 13, w - 8, 5, dim(wood, 0.45), { opacity: 0.7 }) + path(`M${x + 24} ${y + 13}q0 26 26 26l-26 6ZM${x + w - 24} ${y + 13}q0 26 -26 26l26 6Z`, wood));
export const pendant = (x, y, c = pine) => paint("brass", line(`M${x} -30V${y - 40}`, woodD, 4)) + glow(x, y + 10, 220, "#F3DFB6", 0.5) + paint("brass", path(`M${x - 58} ${y}Q${x - 50} ${y - 42} ${x - 12} ${y - 48}H${x + 12}Q${x + 50} ${y - 42} ${x + 58} ${y}Z`, lin([[0, lit(c, 0.3)], [1, dim(c, 0.2)]])) + rect(x - 60, y - 3, 120, 7, brass, { rx: 3 })) + ellipse(x, y + 7, 26, 11, "#fff6dd");

// ---- The Department of Impossible Gifts ----
function gifts() {
  let s = room({ wall: "#c58a68", motif: motifStar, motifC: "#f0d3a8", dado: 470, floorY: 640, seed: 3, glowAt: [[420, 260], [1180, 260]] });
  // pipework and slow wheels on the wall
  s += paint("brass", line("M-90 130H300Q330 130 330 160V240M1690 110H1330Q1300 110 1300 140V240M-90 170H210V330M1690 160H1420V320", dim(brass, 0.1), 20) + line("M-90 125H300Q334 125 335 160M1690 105H1330Q1296 105 1295 140M-90 165H214M1690 155H1416", lit(brass, 0.45), 4) + g([[120, 130], [330, 200], [210, 260], [1500, 110], [1300, 200], [1420, 250]].map(([x, y]) => circle(x, y, 17, brass) + circle(x, y, 7, dim(brass, 0.4)))));
  s += paint("brass", K.gear(96, 330, 84, 20, "#a9774c") + K.gear(1510, 340, 92, 22, "#a9774c") + K.gear(1390, 416, 44, 12, "#c69a62"));
  s += shelf(470, 150, 240) + shelf(890, 150, 240);
  s += paint("paper2", at(510, 150, K.giftBox(0, 0, 50, 44, red, milk, { pattern: 2 })) + at(576, 150, K.giftBox(0, 0, 42, 62, pine, honey, { pattern: 3 })) + at(640, 150, K.giftBox(0, 0, 56, 36, honey, red)) + at(940, 150, K.giftBox(0, 0, 58, 50, "#5d6f80", milk, { pattern: 1 })) + at(1010, 150, K.giftBox(0, 0, 40, 40, clay, pine)) + at(1080, 150, K.giftBox(0, 0, 50, 56, red, honey, { pattern: 3 })));
  s += pendant(420, 90) + pendant(1180, 90);
  return s;
}
// The machine itself, 900 x 470. Three little windows for the drums, a hopper and a chute.
export const GIFT_WINDOWS = [[110, 190], [345, 190], [580, 190]];
function giftMachine() {
  const c = "#7e3b3c"; let s = "";
  s += paint("brass", path("M390 60L350 -34H550L510 60Z", lin([[0, dim(brass, 0.3)], [0.4, lit(brass, 0.4)], [1, dim(brass, 0.35)]], 0, 0, 1, 0)) + rect(340, -44, 220, 16, lit(brass, 0.2), { rx: 6 }) + line("M160 84V20Q160 -6 190 -6H240M740 84V20Q740 -6 710 -6H660", dim(brass, 0.1), 18) + line("M155 84V20Q155 -11 190 -11H240", lit(brass, 0.5), 3.5));
  s += paint("woodv", path("M60 90Q60 60 90 60H810Q840 60 840 90V420H60Z", lin([[0, lit(c, 0.2)], [0.5, c], [1, dim(c, 0.3)]])));
  s += paint("brass", line("M78 104Q78 78 102 78H798Q822 78 822 104V404H78Z", brass, 4) + rect(40, 412, 820, 26, brass, { rx: 6 }) + g(Array.from({ length: 26 }, (_, i) => circle(62 + i * 31, 425, 4, dim(brass, 0.45)))));
  s += paint("brass", rect(290, 88, 320, 56, brass, { rx: 8 }) + rect(296, 94, 308, 44, "#2e4a40", { rx: 6 })) + paint("ink", K.text(450, 113, "THE DEPARTMENT OF", 14, milk, { "letter-spacing": 3 }) + K.text(450, 131, "IMPOSSIBLE GIFTS", 17, honey, { "letter-spacing": 3 }));
  for (const [x, y] of GIFT_WINDOWS) s += paint("brass", rect(x - 10, y - 10, 230, 120, brass, { rx: 12 }) + rect(x, y, 210, 100, "#f3e3c2", { rx: 6 }) + rect(x, y, 210, 100, lin([[0, "#3a2622", 0.75], [0.25, "#3a2622", 0], [0.75, "#3a2622", 0], [1, "#3a2622", 0.75]]), { rx: 6 }));
  s += paint("brass", K.gear(110, 356, 40, 14, "#c69a62") + K.gear(170, 378, 26, 10, "#a9774c") + K.gear(790, 356, 40, 14, "#c69a62") + K.gear(730, 378, 26, 10, "#a9774c"));
  return s;
}
const conveyor = () => {
  let s = paint("brass", rect(0, 0, 1700, 20, "#3a302e", { rx: 10 }) + line("M10 3H1690", "#7d6a5e", 3) + g(Array.from({ length: 35 }, (_, i) => circle(24 + i * 48.6, 22, 13, brass) + circle(24 + i * 48.6, 22, 5, dim(brass, 0.5)))) + rect(0, 36, 1700, 12, dim(brass, 0.2)) + g([90, 480, 1210, 1610].map((x) => rect(x - 10, 46, 20, 170, "#4a302c") + rect(x - 24, 206, 48, 12, "#4a302c"))));
  return s;
};

// ---- The theatre ----
function theatre() {
  let s = paint("sky", rect(-120, -60, 1840, 1040, lin([[0, "#24304a"], [0.55, "#4c5a78"], [0.75, "#b98a78"]])));
  // painted backcloth: a paper moon and hills
  s += paint("wash", circle(800, 236, 140, "#f3dfb6") + circle(800, 236, 126, "#f9ecca") + circle(760, 210, 16, "#ead3a0") + circle(846, 268, 24, "#ead3a0") + circle(828, 186, 10, "#ead3a0") + path("M716 250q22 14 40 0M836 236q16 10 30 0M770 296q34 22 66 -2", "none", { stroke: "#c98d6a", "stroke-width": 5, "stroke-linecap": "round" }));
  s += glow(800, 236, 330, honey, 0.4) + K.stars(rng(7), 70, 240, 1360, 60, 330, "#f3dfb6");
  s += paint("ink", g([[360, 150, 18], [520, 96, 12], [1080, 110, 14], [1250, 180, 19], [470, 250, 10], [1160, 270, 11]].map(([x, y, q]) => line(`M${x} -40V${y - q}`, "#9b8a78", 1.4) + path(K.starN(x, y, q, 0.45), honey))));
  s += paint("paper2", K.snowbank(rng(8), -120, 1720, 474, 26, 700, "#6f7f97", { bumps: 5, shade: "#56657f" }) + K.forest(rng(9), 200, 1400, () => 500, 22, [50, 110], { dark: "#34455c", mid: "#46597a", light: "#6f84a0", snow: "#cfd3d3", snowy: 0.7 }) + K.snowbank(rng(10), -120, 1720, 512, 14, 700, "#a9b3c0", { bumps: 7, shade: "#8593a8" }));
  // boards and risers
  s += paint("wood", poly([[60, 560], [1540, 560], [1720, 780], [-120, 780]], "#9a6547") + g(Array.from({ length: 27 }, (_, i) => line(`M${800 + (i - 13) * 58} 560L${800 + (i - 13) * 74} 780`, dim("#9a6547", 0.45), 2.4))));
  s += paint("wood", rect(452, 520, 696, 62, "#83523d") + rect(440, 508, 720, 16, "#b57c58", { rx: 3 }) + line("M452 552H1148", brass, 2.4) + g(Array.from({ length: 15 }, (_, i) => path(K.star4(480 + i * 46, 552, 10, 0.3), honey))));
  s += glow(800, 640, 620, "#F3DFB6", 0.42, 150);
  // apron with footlights
  s += paint("wood", path("M-120 776Q800 826 1720 776V960H-120Z", "#6b3a37") + path("M-120 772Q800 822 1720 772V788Q800 838 -120 788Z", brass));
  return s;
}
function theatreFront() {
  const c = "#8d2f38"; let s = "";
  const one = K.drape(rng(11), -110, -40, 330, 900, c, { folds: 8, trim: honey, tie: 0.6, side: -1 });
  s += paint("velvet", one + g(one, { transform: "translate(1600 0) scale(-1 1)" }));
  s += paint("velvet", path("M-120 -60H1720V60" + Array.from({ length: 10 }, (_, i) => `Q${n(1720 - (i + 0.5) * 184)} 168 ${n(1720 - (i + 1) * 184)} 60`).join("") + "Z", lin([[0, dim(c, 0.55)], [1, lit(c, 0.05)]])) + line("M1720 60" + Array.from({ length: 10 }, (_, i) => `Q${n(1720 - (i + 0.5) * 184)} 168 ${n(1720 - (i + 1) * 184)} 60`).join(""), honey, 7) + g(Array.from({ length: 10 }, (_, i) => line(`M${1628 - i * 184} -40Q${1628 - i * 184 + 30} 60 ${1628 - i * 184} 110M${1600 - i * 184} -40Q${1570 - i * 184} 50 ${1582 - i * 184} 96`, dim(c, 0.4), 3, { opacity: 0.6 }))));
  s += paint("brass", at(800, 66, circle(0, 0, 46, brass) + circle(0, 0, 38, "#2e4a40") + path(K.star4(0, 0, 32, 0.28), honey) + line("M-60 0Q-110 -30 -150 6Q-120 26 -100 6M60 0Q110 -30 150 6Q120 26 100 6", brass, 7)));
  // footlight shells
  for (let i = 0; i < 9; i++) { const x = 320 + i * 120, y = 806 - Math.pow((x - 800) / 920, 2) * 34; s += glow(x, y - 20, 66, "#fff0c9", 0.55) + paint("brass", path(`M${x - 25} ${y + 14}Q${x - 28} ${y - 18} ${x} ${y - 20}Q${x + 28} ${y - 18} ${x + 25} ${y + 14}Z`, brass) + line(`M${x} ${y + 12}V${y - 18}M${x - 10} ${y + 12}L${x - 14} ${y - 14}M${x + 10} ${y + 12}L${x + 14} ${y - 14}`, dim(brass, 0.45), 2)); }
  return s;
}

// ---- The square at tree height ----
const square = () => {
  let s = paint("sky", rect(-120, -60, 1840, 1040, lin([[0, "#1f2c44"], [0.35, "#46506a"], [0.6, "#a9807c"], [0.8, "#e0b088"]]))) + K.stars(rng(15), 140, -60, 1660, -20, 420, "#f3e8cf") + glow(800, 560, 620, honey, 0.4);
  s += g(paint("ink", K.forest(rng(16), -100, 1700, () => 690, 40, [110, 240], { dark: "#3a4a55", mid: "#526570", light: "#7d8f90", snow: "#d9cdb9", snowy: 0.7 })), { opacity: 0.9 });
  // rooftops with lit windows, low on both sides
  const house = (x, y, w, h, c, seed) => rect(x, y - h, w, h, c) + poly([[x - 14, y - h], [x + w / 2, y - h - w * 0.6], [x + w + 14, y - h]], "#3d4a58") + K.roofSnow(rng(seed), [x - 14, y - h], [x + w / 2, y - h - w * 0.62], [x + w + 14, y - h], 13, "#F0E9DA", "#c3cfcd") + K.sash(x + w * 0.16, y - h * 0.8, w * 0.24, h * 0.36, { frame: woodD, snow: milk }) + K.sash(x + w * 0.6, y - h * 0.8, w * 0.24, h * 0.36, { frame: woodD, snow: milk, person: 1 });
  s += paint("paper2", house(-60, 760, 200, 170, "#8a564a", 1) + house(170, 760, 150, 130, "#6d7f72", 2) + house(1290, 760, 160, 140, "#a9693f", 3) + house(1480, 760, 200, 180, "#7d5348", 4));
  s += paint("drift", K.snowbank(rng(17), -120, 1720, 752, 10, 1000, "#f0e4d0", { bumps: 6, shade: "#cfc7bb", light: "#fff8e8" })) + glow(800, 800, 520, honey, 0.4, 90);
  return s;
};
const bigTree = () => tree();
const crate = () => paint("wood", rect(0, 30, 420, 150, "#8a5a43") + rect(0, 30, 420, 34, lit("#8a5a43", 0.12)) + rect(0, 82, 420, 34, lit("#8a5a43", 0.05)) + rect(0, 134, 420, 40, dim("#8a5a43", 0.05)) + rect(6, 26, 22, 152, dim("#8a5a43", 0.2)) + rect(392, 26, 22, 152, dim("#8a5a43", 0.2)) + line("M4 80H416M4 132H416", dim("#8a5a43", 0.55), 3));

// ---- Snow globe shop ----
function globes() {
  let s = room({ wall: "#7d93a0", motif: motifStar, motifC: "#c9d8d6", panel: "#5d4a48", floor: "#6b5148", dado: 560, floorY: 720, seed: 21, glowAt: [[800, 360]] });
  s += nightWindow(1210, 130, 250, 270);
  for (const [x, y, w] of [[90, 210, 360], [90, 360, 360], [90, 500, 360], [1160, 500, 360]]) s += shelf(x, y, w);
  const tiny = (x, y, q, i) => circle(x, y - q * 1.05, q, rad([[0, "#e7efea", 0.95], [0.7, "#9fbcc2", 0.95], [1, "#6d8f9c", 1]], 0.4, 0.35, 0.7)) + clip(`<circle cx="${x}" cy="${y - q * 1.05}" r="${q - 2}"/>`, ellipse(x, y - q * 0.2, q, q * 0.4, milk) + [K.pine(rng(i), x - q * 0.2, y - q * 0.5, q * 1.0, { tiers: 4 }), rect(x - q * 0.35, y - q * 1.0, q * 0.6, q * 0.5, red) + poly([[x - q * 0.45, y - q], [x - q * 0.05, y - q * 1.4], [x + q * 0.35, y - q]], "#3d4a58"), path(K.starN(x, y - q * 1.0, q * 0.4), honey)][i % 3]) + path(`M${x - q * 0.6} ${y - q * 1.3}A${q * 0.72} ${q * 0.72} 0 0 1 ${x - q * 0.1} ${y - q * 1.78}`, "none", { stroke: "#fff", "stroke-width": q * 0.1, opacity: 0.7, "stroke-linecap": "round" }) + path(`M${x - q * 0.8} ${y - q * 0.38}H${x + q * 0.8}L${x + q * 0.95} ${y}H${x - q * 0.95}Z`, [red, pine, brass, "#5d4a48"][i % 4]);
  const r = rng(23); let t = "", i = 0;
  for (const [x, y, w] of [[90, 210, 360], [90, 360, 360], [90, 500, 360], [1160, 500, 360]]) for (let xx = x + 50; xx < x + w - 20; xx += r.r(74, 92)) t += tiny(xx, y, r.r(26, 40), i++);
  s += paint("ink", t);
  s += pendant(300, 80, "#a44843") + pendant(1335, 70, "#a44843");
  s += paint("wood", rect(-120, 800, 1840, 180, "#6b4438") + rect(-120, 786, 1840, 26, lit("#6b4438", 0.22)) + line("M-120 850H1720", dim("#6b4438", 0.4), 3));
  return s;
}
// ---- Post office ----
function postRoom() {
  let s = room({ wall: "#93a288", motif: motifDrop, motifC: "#d9ddc0", panel: wood, dado: 560, floorY: 720, seed: 31, glowAt: [[520, 330], [1200, 330]] });
  // a wall of pigeonholes, most of them already occupied
  const r = rng(33); let p = rect(60, 110, 520, 420, dim(wood, 0.1));
  for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) {
    const x = 72 + i * 63, y = 122 + j * 67; p += rect(x, y, 55, 58, dim(wood, 0.55));
    if (r() > 0.25) p += poly([[x + 6, y + 56], [x + 10 + r.r(0, 8), y + r.r(14, 28)], [x + 44 + r.r(0, 6), y + r.r(12, 26)], [x + 48, y + 56]], r.pick([milk, "#e3cfa8", "#d8b7a0", "#c9d3c4"])) + (r() > 0.5 ? rect(x + 34, y + 30, 9, 10, r.pick([red, pine, "#5d6f80"])) : "");
  }
  s += paint("wood", p + line("M54 104H586V536H54Z", lit(wood, 0.25), 10));
  s += nightWindow(660, 130, 230, 270);
  s += pendant(520, 84, "#54705f") + pendant(1200, 84, "#54705f");
  // the sorting engine
  s += paint("woodv", path("M1010 700V190Q1010 130 1070 130H1450Q1510 130 1510 190V700Z", lin([[0, lit(red, 0.12)], [1, dim(red, 0.35)]])));
  s += paint("brass", line("M1026 690V196Q1026 146 1076 146H1444Q1494 146 1494 196V690", brass, 5) + K.gear(1140, 250, 66, 18, "#c69a62") + K.gear(1246, 296, 46, 13, "#a9774c") + K.gear(1370, 250, 74, 20, "#c69a62") + rect(1090, 396, 340, 60, brass, { rx: 8 }) + rect(1104, 412, 312, 26, "#241a1e", { rx: 5 }) + g([0, 1, 2, 3, 4].map((i) => rect(1066 + i * 80, 500, 68, 110, brass, { rx: 5 }) + rect(1073 + i * 80, 507, 54, 80, "#2c2226", { rx: 3 }))));
  s += paint("ink", K.text(1260, 382, "DROP LETTERS, NOT HINTS", 19, honey, { "letter-spacing": 2.4 }) + g(["SANTA", "THEN", "FRIEND", "LATER", "WHO?"].map((t, i) => K.text(1100 + i * 80, 604, t, 15, woodD, { "letter-spacing": 1 }))));
  s += paint("wood", rect(-120, 800, 1840, 180, "#6b4438") + rect(-120, 784, 1840, 28, lit("#6b4438", 0.25)));
  return s;
}
// ---- Lost & Found ----
function lostRoom() {
  let s = room({ wall: "#a98a94", motif: motifPine, motifC: "#dcc3bb", panel: "#5a4654", floor: "#6b4a4e", dado: 640, floorY: 740, seed: 41, glowAt: [[800, 330]] });
  // great cabinet, 3 x 2 lit niches
  const c = "#6d4a42"; let p = rect(300, 96, 1000, 590, c) + rect(280, 70, 1040, 36, lit(c, 0.2), { rx: 6 }) + rect(284, 676, 1032, 30, lit(c, 0.1), { rx: 6 });
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const x = 330 + i * 322, y = 130 + j * 276; p += rect(x, y, 296, 250, "#2e2028", { rx: 6 }) + rect(x + 8, y + 8, 280, 200, rad([[0, "#a9765c"], [1, "#4a2f34"]], 0.5, 0.7, 0.75), { rx: 4 }) + rect(x + 78, y + 214, 140, 28, brass, { rx: 4 }); }
  s += paint("wood", p) + paint("brass", line("M316 112H1284V668H316Z", brass, 3) + at(800, 60, path(K.star4(0, 0, 34, 0.28), brass)));
  // drifts of unclaimed umbrellas, keys, hats
  s += paint("paper2", at(170, 700, line("M-40 0L-10 -250M0 0L10 -270M40 0L30 -240", woodD, 6) + path("M-24 -240Q-40 -120 -34 -40L-10 -238ZM4 -262Q-12 -120 0 -50L16 -262ZM36 -232Q18 -130 28 -50L42 -230Z", red) + path("M4 -262Q-12 -120 0 -50L16 -262Z", pine) + path("M-70 0L-58 -110H58L70 0Z", "#8a5a43") + line("M-62 -70H62M-66 -36H66", dim("#8a5a43", 0.4), 4)));
  s += paint("paper2", at(1430, 720, ellipse(0, -14, 86, 15, "#2c2a34") + rect(-46, -92, 92, 80, "#2c2a34") + rect(-46, -34, 92, 14, red) + ellipse(10, -104, 70, 13, "#8a5a43") + path("M-34 -106Q-30 -160 10 -160Q50 -160 54 -106Z", "#8a5a43") + rect(-32, -120, 86, 10, honey)));
  s += pendant(170, 100, "#5a4654") + pendant(1430, 100, "#5a4654");
  return s;
}
// ---- Bakery ----
function bakeryRoom() {
  let s = room({ wall: "#e0c199", motif: motifDrop, motifC: "#f8ead0", panel: "#8a5a43", dado: 520, floorY: 700, seed: 51, glowAt: [[330, 420], [900, 260]] });
  // range oven in tiles
  let o = ""; for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) o += rect(120 + i * 46, 190 + j * 46, 43, 43, (i + j) % 2 ? "#5d7f86" : "#769aa0", { rx: 2 });
  s += paint("paper2", rect(110, 180, 432, 520, "#3f5d64") + o + path("M150 180L200 -40H452L502 180Z", "#769aa0") + rect(100, 168, 452, 20, brass));
  s += paint("brass", path("M190 640V430Q326 330 462 430V640Z", "#2c2226") + path("M210 630V440Q326 356 442 440V630Z", rad([[0, "#ffe2a0"], [0.45, "#e08a4c"], [1, "#6b2a28"]], 0.5, 0.9, 0.9)) + line("M190 640V430Q326 330 462 430V640Z", brass, 7)) + glow(326, 560, 260, "#f0a860", 0.45);
  s += shelf(640, 210, 420) + shelf(640, 350, 420);
  s += paint("ink", g([0, 1, 2, 3, 4].map((i) => rect(664 + i * 78, 142, 54, 68, "#cfe0dc", { rx: 7, opacity: 0.75 }) + rect(666 + i * 78, 142 + 18 + (i % 3) * 8, 50, 48 - (i % 3) * 8, [red, honey, sage, clay, milk][i], { rx: 5 }) + rect(662 + i * 78, 132, 58, 14, woodD, { rx: 4 }))) + g([0, 1, 2, 3].map((i) => at(690 + i * 100, 350, ellipse(0, -8, 38, 8, milk) + path("M-28 -12Q-26 -46 0 -48Q26 -46 28 -12Z", ["#c98d5c", "#a9693f", "#d9a877", "#8a4a34"][i]) + path("M-24 -28Q-10 -40 0 -30T24 -28Q20 -48 0 -50Q-20 -48 -24 -28Z", milk)))));
  s += nightWindow(1180, 140, 280, 270) + pendant(860, 78) ;
  s += paint("wood", rect(-120, 800, 1840, 180, "#9a6547") + rect(-120, 780, 1840, 32, lit("#9a6547", 0.25))) + g(Array.from({ length: 70 }, (_, i) => circle(400 + ((i * 97) % 800), 786 + ((i * 31) % 20), 1.6 + (i % 3), "#fff8ea", { opacity: 0.75 })));
  return s;
}
export default [
  { name: "gifts-room", ...L, draw: gifts, quality: 80 },
  { name: "gift-machine", x: 30, y: -56, w: 840, h: 506, draw: giftMachine, scale: 1.5 },
  { name: "conveyor", x: -4, y: -4, w: 1708, h: 228, draw: conveyor, scale: 1.1 },
  { name: "theatre-stage", ...L, draw: theatre, quality: 80 },
  { name: "theatre-front", ...L, draw: theatreFront },
  { name: "square", ...L, draw: square, quality: 78 },
  { name: "crate", x: -4, y: 20, w: 430, h: 166, draw: crate, scale: 1.4 },
  { name: "globes-room", ...L, draw: globes, quality: 80 },
  { name: "post-room", ...L, draw: postRoom, quality: 80 },
  { name: "lost-room", ...L, draw: lostRoom, quality: 80 },
  { name: "bakery-room", ...L, draw: bakeryRoom, quality: 80 },
];
void bigTree;
