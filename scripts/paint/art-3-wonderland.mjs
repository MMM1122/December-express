// Act III. The frozen country, the long viaduct, and a brass instrument that grows snowflakes.
import * as K from "./kit.mjs";
const { rng, mix, lit, dim, path, line, circle, ellipse, rect, g, at, poly, lin, rad, glow, paint, n, PAL, clip } = K;
const [deep, blue, ice, pale, white] = PAL.frost;
const L = { x: -80, y: -30, w: 1760, h: 960 };
const brass = "#C6A36C";

const sky = () => paint("sky", rect(-120, -60, 1840, 1040, lin([[0, dim(deep, 0.42)], [0.4, deep], [0.62, "#29506a"], [1, blue]]))) +
  paint("wash", g([120, 200, 300, 420].map((q, i) => circle(380, 180, q, pale, { opacity: [0.13, 0.09, 0.06, 0.04][i] })))) + glow(380, 180, 360, white, 0.3) +
  paint("wash", circle(380, 180, 50, "#f1ecd9") + clip(`<circle cx="380" cy="180" r="50"/>`, circle(410, 196, 52, "#b4c9c8", { opacity: 0.35 }) + circle(362, 166, 9, "#d5d6c6") + circle(384, 200, 12, "#d5d6c6") + circle(398, 160, 6, "#d5d6c6"))) + K.stars(rng(33), 260, -70, 1670, -20, 480, "#eef0e2");

// Curtains of light: vertical strokes hung from a wandering line
const aurora = (seed, c1, c2) => () => {
  const r = rng(seed); let s = "";
  const f = (x) => 250 + 54 * Math.sin(x / 190 + seed) + 30 * Math.sin(x / 83 + seed * 2);
  for (let x = 30; x < 1370; x += 5) {
    const env = Math.sin(((x - 30) / 1340) * Math.PI), y = f(x), h = (90 + 110 * (0.5 + 0.5 * Math.sin(x / 47 + seed)) + r.r(0, 40)) * (0.35 + 0.65 * env);
    s += rect(x, y - h, 7, h + 14, lin([[0, c2, 0], [0.55, c2, 0.2 * env], [0.9, c1, 0.62 * env], [1, c1, 0]]));
  }
  let ed = ""; for (let x = 60; x < 1340; x += 14) ed += `${ed ? "L" : "M"}${x} ${n(f(x))}`;
  return g(s, { filter: "url(#blur2)" }) + line(ed, lit(c1, 0.35), 7, { opacity: 0.28, filter: "url(#blur6)" });
};
const far = () => paint("wash", K.mountains(rng(61), { peaks: [[-120, 520], [70, 380], [220, 480], [420, 300], [600, 470], [760, 400], [930, 490], [1140, 280], [1340, 460], [1510, 350], [1720, 480]], floor: 640, body: "#3c6179", light: ice, snow: "#d3ddd7", mist: "#8db0b8", dir: -1, amp: 34 }));

function viaduct() {
  const stone = "#5b7888", r = rng(4);
  let s = paint("paper2", K.forest(rng(41), -100, 520, (x) => 640 + x * 0.01, 26, [50, 110], { dark: "#1c3a4e", mid: "#2d5166", light: "#527688", snow: pale, snowy: 0.7, dir: -1 }) + K.forest(rng(42), 1090, 1720, () => 640, 26, [50, 118], { dark: "#1c3a4e", mid: "#2d5166", light: "#527688", snow: pale, snowy: 0.7, dir: -1 }));
  let v = rect(-120, 505, 1840, 22, stone);
  let holes = "";
  for (let i = 0; i < 21; i++) { const x = -110 + i * 88; holes += `M${x} 700V566Q${x + 34} 524 ${x + 68} 566V700Z`; }
  v = `<path d="M-120 505H1720V700H-120Z${holes}" fill="${lin([[0, lit(stone, 0.12)], [1, dim(stone, 0.25)]])}" fill-rule="evenodd"/>`;
  for (let i = 0; i < 230; i++) { const x = r.r(-100, 1700), y = 512 + Math.floor(r.r(0, 3)) * 7; v += line(`M${n(x)} ${y}h${n(r.r(8, 20))}`, dim(stone, 0.3), 1, { opacity: 0.6 }); }
  for (let i = 0; i < 22; i++) { const x = -132 + i * 88; v += rect(x, 512, 22, 188, lit(stone, 0.06)) + rect(x + 15, 512, 7, 188, dim(stone, 0.3)); }
  v += rect(-120, 498, 1840, 9, lit(stone, 0.2)) + path("M-120 499Q0 488 120 497T400 495T700 498T1000 494T1300 498T1720 495V500H-120Z", white);
  return s + paint("paper2", v);
}
function lake() {
  let s = paint("sky", rect(-120, 640, 1840, 360, lin([[0, "#7ea3ae"], [0.35, "#4a7389"], [1, "#24475f"]])));
  // reflections: soft vertical smears of mountains and moon
  let r = rng(71), rf = "";
  for (let i = 0; i < 130; i++) { const x = r.r(-100, 1700); rf += rect(x, 650 + r.r(0, 20), r.r(6, 30), r.r(30, 150), r() > 0.5 ? "#b4c9c8" : "#1f4058", { opacity: r.r(0.05, 0.16) }); }
  s += g(rf, { filter: "url(#blur6)" });
  for (let i = 0; i < 26; i++) { const y = 655 + i * 9, w = 26 + i * 3 + r.r(0, 40); s += rect(380 - w / 2 + r.r(-14, 14), y, w, 3.4, "#f1ecd9", { rx: 2, opacity: n(0.62 - i * 0.018) }); }
  // cracks and skating traces in the ice
  for (let i = 0; i < 20; i++) s += line(`M${n(r.r(-60, 1600))} ${n(r.r(670, 860))}q${n(r.r(40, 120))} ${n(r.r(-14, 14))} ${n(r.r(120, 260))} ${n(r.r(-8, 8))}l${n(r.r(20, 50))} ${n(r.r(-10, 10))}`, white, r.r(0.8, 1.8), { opacity: 0.34 });
  return s + paint("paper2", K.snowbank(rng(72), -120, 1720, 650, 6, 668, pale, { bumps: 13 }));
}
function shore() {
  const o = { dark: "#122a3c", mid: "#22465a", light: "#4b7184", snow: "#dfe5dd", snowy: 1, dir: -1 };
  let s = paint("paper", K.pine(rng(81), 90, 900, 520, { ...o, tiers: 10 }) + K.pine(rng(82), 1530, 900, 600, { ...o, tiers: 11 }) + K.pine(rng(83), 250, 896, 270, { ...o, tiers: 8 }) + K.pine(rng(84), 1360, 900, 300, { ...o, tiers: 8 }));
  s += paint("drift", K.snowbank(rng(85), -120, 1720, 846, 22, 1000, "#cfdbd8", { bumps: 5, shade: ice, light: white }));
  return s;
}
const deer = (pose) => () => {
  const c = "#1b3448";
  let s = path("M30 118Q20 92 36 84Q60 74 104 80Q124 82 132 72Q142 58 150 50Q150 38 162 36L182 44Q188 48 184 52L168 56Q164 76 150 96Q146 108 144 118Z", c);
  s += pose ? line("M42 110L34 168M56 112L64 166M126 112L112 164M142 108L156 160", c, 7) : line("M42 110L40 170M54 112L54 170M130 112L130 170M142 108L144 170", c, 7);
  s += line("M160 38Q150 18 164 2M156 22L142 12M160 12L172 4M164 38Q170 22 186 12M172 24L188 26M178 17L180 6", c, 3.4) + path("M30 92Q20 88 22 100Z", c) + path("M156 40l-12 -5l8 10Z", c);
  s += line("M60 80Q100 74 128 76Q140 64 148 52", "#86A9B1", 2, { opacity: 0.7 });
  return paint("ink", s);
};
const owl = () => paint("puppet", path("M20 100Q8 50 34 28Q32 14 28 6Q44 12 50 14Q56 12 72 6Q68 14 66 28Q92 50 80 100Q50 116 20 100Z", "#8fa3a4") + path("M30 98Q24 62 50 58Q76 62 70 98Q50 108 30 98Z", white) + g(Array.from({ length: 9 }, (_, i) => line(`M${38 + (i % 3) * 9} ${70 + Math.floor(i / 3) * 10}q3 5 6 0`, "#8fa3a4", 2))) + circle(38, 36, 11, white) + circle(62, 36, 11, white) + path("M46 42h8l-4 9Z", brass) + line("M40 106v8M46 107v8M56 107v8M62 106v8", brass, 3));

// The Crystallograph: a lens of cold glass held in a brass ring, on a clockwork plinth
export function machine() {
  const wood = "#5d3b33";
  let s = "";
  const cx = 380, cy = 290;
  s += paint("brass", path("M300 560L330 500H430L460 560Z", lin([[0, lit(brass, 0.3)], [1, dim(brass, 0.4)]], 0, 0, 1, 0)));
  // side arms and little orbs
  s += paint("brass", line(`M116 640Q60 460 ${cx - 236} ${cy}M644 640Q700 460 ${cx + 236} ${cy}`, dim(brass, 0.12), 17) + line(`M112 636Q56 460 ${cx - 240} ${cy}M640 636Q696 460 ${cx + 232} ${cy}`, lit(brass, 0.55), 3.5));
  s += paint("brass", g([[140, 290], [620, 290]].map(([x, y]) => circle(x, y, 30, brass) + circle(x, y, 21, dim(brass, 0.35)) + circle(x, y, 12, lit(brass, 0.3)))));
  // ring
  let ring = `<path d="M${cx - 246} ${cy}a246 246 0 1 0 492 0a246 246 0 1 0 -492 0ZM${cx - 200} ${cy}a200 200 0 1 1 400 0a200 200 0 1 1 -400 0Z" fill="${lin([[0, lit(brass, 0.55)], [0.4, brass], [0.7, dim(brass, 0.25)], [1, lit(brass, 0.1)]], 0, 0, 1, 1)}" fill-rule="evenodd"/>`;
  ring += circle(cx, cy, 236, "none", { stroke: dim(brass, 0.45), "stroke-width": 2 }) + circle(cx, cy, 209, "none", { stroke: dim(brass, 0.45), "stroke-width": 3 }) + circle(cx, cy, 242, "none", { stroke: lit(brass, 0.6), "stroke-width": 2 });
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, q = i % 6 ? 226 : 219; ring += line(`M${n(cx + 233 * Math.cos(a))} ${n(cy + 233 * Math.sin(a))}L${n(cx + q * Math.cos(a))} ${n(cy + q * Math.sin(a))}`, dim(brass, 0.6), i % 6 ? 1.4 : 3); }
  s += paint("brass", ring);
  s += paint("brass", K.gear(cx, cy - 250, 34, 14, lit(brass, 0.1)) + path(K.star4(cx, cy - 306, 26, 0.28), lit(brass, 0.4)) + line(`M${cx} ${cy - 286}v10`, brass, 5));
  // plinth
  s += paint("wood", path("M60 610H700L724 830H36Z", lin([[0, lit(wood, 0.14)], [1, dim(wood, 0.25)]])) + rect(40, 592, 680, 26, lit(wood, 0.2), { rx: 6 }) + rect(24, 822, 712, 28, dim(wood, 0.08), { rx: 6 }));
  s += paint("brass", rect(236, 556, 288, 42, brass, { rx: 6 }) + rect(242, 562, 276, 30, "#23394a", { rx: 4 }) + line("M78 632H682L702 808H58Z", brass, 3));
  s += paint("ink", K.text(380, 584, "THE CRYSTALLOGRAPH", 21, lit(brass, 0.4), { "letter-spacing": 4 }));
  s += paint("ink", K.filigree(74, 640, 0.8, brass, 2) + g(K.filigree(74, 640, 0.8, brass, 2), { transform: "translate(760 0) scale(-1 1)" }));
  return s;
}
// Cold glass, drawn separately so crystals can grow behind its reflections
const glass = () => circle(210, 210, 206, rad([[0, "#24506c", 0.94], [0.7, "#173850", 0.96], [1, "#0f2738", 1]])) + paint("sky", circle(210, 210, 204, "#24506c", { opacity: 0.35 }));
const shine = () => path("M54 130A176 176 0 0 1 176 38Q110 90 88 176Q60 170 54 130Z", "#ffffff", { opacity: 0.17 }) + path("M340 300A170 170 0 0 1 262 368Q316 330 326 288Z", "#ffffff", { opacity: 0.12 });

export default [
  { name: "wonder-sky", ...L, draw: sky, quality: 74 },
  { name: "aurora-1", w: 1400, h: 330, scale: 1, draw: aurora(1.3, "#9fd0b8", "#6f8fb5") },
  { name: "aurora-2", w: 1400, h: 330, scale: 1, draw: aurora(4.1, "#b4d6c8", "#8f7fa8") },
  { name: "wonder-far", ...L, draw: far, quality: 76 },
  { name: "wonder-viaduct", ...L, y: 470, h: 250, draw: viaduct },
  { name: "wonder-lake", ...L, y: 620, h: 310, draw: lake, quality: 78 },
  { name: "wonder-shore", ...L, draw: shore },
  { name: "deer-1", x: 10, y: -6, w: 190, h: 184, draw: deer(0), scale: 1.5 },
  { name: "deer-2", x: 10, y: -6, w: 190, h: 184, draw: deer(1), scale: 1.5 },
  { name: "owl", w: 100, h: 120, draw: owl, scale: 2 },
  { name: "crystallograph", x: 10, y: -50, w: 740, h: 910, scale: 1.4, draw: machine },
  { name: "lens-glass", w: 420, h: 420, scale: 1.2, draw: glass },
  { name: "lens-shine", w: 420, h: 420, scale: 1, draw: shine },
];
