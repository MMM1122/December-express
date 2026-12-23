// Act II. Inside carriage no. 7: velvet, brass and a wallpaper of pine sprigs.
import * as K from "./kit.mjs";
const { rng, mix, lit, dim, path, line, circle, ellipse, rect, g, at, poly, lin, glow, paint, n, PAL, clip } = K;
const [burg, terra, gold, cream, green] = PAL.carriage;
const L = { x: -80, y: -30, w: 1760, h: 960 };
const wood = "#6e4334", woodD = "#472a24", brass = "#C99B5C";

export const WINDOWS = [[160, 226, 280, 280], [610, 196, 380, 310], [1160, 226, 280, 280]];

function wall() {
  const r = rng(2);
  let s = "";
  // wallpaper with printed pine sprigs and tiny bells, windows cut out with even-odd
  const holes = WINDOWS.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h${-w}Z`).join("");
  let paper = `<path d="M-120 60H1720V640H-120Z${holes}" fill="${lin([[0, "#c9a883"], [0.35, "#dcc7a0"], [1, "#b98f68"]])}" fill-rule="evenodd"/>`;
  let motif = "";
  for (let row = 0; row < 12; row++) for (let c = 0; c < 36; c++) {
    const x = -100 + c * 52 + (row % 2) * 26, y = 90 + row * 46;
    if (WINDOWS.some(([a, b, w, h]) => x > a - 30 && x < a + w + 30 && y > b - 30 && y < b + h + 34)) continue;
    motif += at(x, y, (row + c) % 3 ? line("M0 14V-12M0 6l-9 -7M0 6l9 -7M0 -1l-7 -6M0 -1l7 -6M0 -8l-4 -4M0 -8l4 -4", mix(green, "#dcc7a0", 0.35), 2.2) : path(K.star4(0, 0, 8, 0.25), mix(terra, "#dcc7a0", 0.25)), 0.86, r.r(-3, 3));
  }
  s += paint("wash", paper + motif);
  s += glow(520, 270, 300, "#F3DFB6", 0.5) + glow(1080, 270, 300, "#F3DFB6", 0.5);
  // ceiling: coved panels and ribs
  let c = path("M-120 -60H1720V96Q800 36 -120 96Z", lin([[0, dim(wood, 0.45)], [1, lit(wood, 0.04)]]));
  for (let i = 0; i <= 10; i++) { const x = -40 + i * 168; c += path(`M${x - 9} -60h18l${n((800 - x) * -0.03)} ${n(148 - Math.abs(800 - x) * 0.025)}h-18Z`, dim(wood, 0.25)) + line(`M${x - 9} -60l${n((800 - x) * -0.03)} ${n(148 - Math.abs(800 - x) * 0.025)}`, lit(wood, 0.25), 1.5); }
  s += paint("wood", c);
  s += paint("brass", path("M-120 92Q800 32 1720 92V106Q800 46 -120 106Z", brass) + line("M-120 95Q800 35 1720 95", lit(brass, 0.6), 2) + g(Array.from({ length: 44 }, (_, i) => { const x = -100 + i * 42; return path(`M${x} ${n(103 - 60 * (1 - Math.pow((x - 800) / 920, 2)) + 3)}q21 26 42 0Z`, brass) + circle(x + 21, n(118 - 60 * (1 - Math.pow((x + 21 - 800) / 920, 2)) + 5), 3, lit(brass, 0.3)); })));
  // window surrounds
  for (const [x, y, w, h] of WINDOWS) {
    s += paint("wood", `<path d="M${x - 26} ${y + h + 30}V${y - 14}Q${x + w / 2} ${y - 58} ${x + w + 26} ${y - 14}V${y + h + 30}Z M${x} ${y}h${w}v${h}h${-w}Z" fill="${lin([[0, lit(wood, 0.16)], [1, dim(wood, 0.12)]])}" fill-rule="evenodd"/>` + rect(x - 40, y + h + 18, w + 80, 20, lit(wood, 0.12), { rx: 4 }));
    s += paint("ink", line(`M${x - 15} ${y + h + 18}V${y - 8}Q${x + w / 2} ${y - 44} ${x + w + 15} ${y - 8}V${y + h + 18}`, brass, 2.4) + line(`M${x - 1} ${y - 1}h${w + 2}v${h + 2}h${-w - 2}Z`, dim(brass, 0.15), 5) + line(`M${x + w / 2} ${y}V${y + h}M${x} ${y + 74}H${x + w}`, woodD, 9) + line(`M${x + w / 2 - 3} ${y}V${y + h}M${x} ${y + 71}H${x + w}`, lit(wood, 0.3), 1.6));
    s += paint("ink", at(x + w / 2, y - 26, path(K.star4(0, 0, 13, 0.3), lit(brass, 0.4))));
    // frost gathering in the corners of the glass
    for (const [cx, cy, a] of [[x + 4, y + h - 3, 1], [x + w - 4, y + h - 3, -1]]) s += path(`M${cx} ${cy}h${a * 66}q${-a * 20} -16 ${-a * 38} -14q${a * 2} -22 ${-a * 14} -26q${-a * 6} -22 ${-a * 14} -26Z`, "#E7E8DF", { opacity: 0.5, filter: "url(#wash)" });
  }
  // wainscot
  let w2 = rect(-120, 560, 1840, 220, dim(wood, 0.12));
  for (let i = 0; i < 14; i++) { const x = -110 + i * 132; w2 += rect(x, 582, 116, 150, lit(wood, 0.05), { rx: 3 }) + rect(x + 12, 594, 92, 126, dim(wood, 0.18), { rx: 3 }) + line(`M${x + 12} 720V594H${x + 104}`, dim(wood, 0.55), 2) + line(`M${x + 12} 720H${x + 104}V594`, lit(wood, 0.3), 1.6); }
  w2 += rect(-120, 552, 1840, 16, lit(wood, 0.2)) + line("M-120 554H1720", lit(wood, 0.5), 2);
  s += paint("wood", w2);
  // floor and carpet runner
  s += paint("wood", rect(-120, 756, 1840, 220, dim(wood, 0.35)) + g(Array.from({ length: 27 }, (_, i) => line(`M${800 + (i - 13) * 82} 756L${800 + (i - 13) * 150} 960`, dim(wood, 0.62), 3))) + rect(-120, 748, 1840, 14, woodD));
  s += paint("velvet", poly([[430, 772], [1170, 772], [1400, 960], [200, 960]], burg) + poly([[456, 780], [1144, 780], [1352, 960], [248, 960]], "none", { stroke: gold, "stroke-width": 5 }) + g(Array.from({ length: 7 }, (_, i) => path(K.star4(530 + i * 90 - (i - 3) * 0, 846, 22, 0.35), i % 2 ? gold : terra, { opacity: 0.8 }))));
  return s;
}
// Velvet bench, 420 wide
function seat() {
  const r = rng(5);
  let s = "";
  s += paint("woodv", rect(-214, 12, 26, 262, wood, { rx: 8 }) + rect(188, 12, 26, 262, wood, { rx: 8 }) + path("M-206 16Q0 -44 206 16V44H-206Z", wood));
  s += paint("velvet", path("M-190 40Q0 -14 190 40V176H-190Z", lin([[0, lit(burg, 0.2)], [0.5, burg], [1, dim(burg, 0.4)]])));
  let t = "";
  for (let y = 0; y < 4; y++) for (let i = 0; i < 8 + (y % 2 ? 1 : 0); i++) {
    const x = -168 + i * 48 - (y % 2 ? 24 : 0), yy = 56 + y * 34 - (1 - Math.pow(x / 190, 2)) * 22;
    if (Math.abs(x) > 180) continue;
    t += line(`M${x} ${n(yy)}q12 10 24 34M${x} ${n(yy)}q-12 10 -24 34`, dim(burg, 0.5), 2.4, { opacity: 0.7 }) + line(`M${x + 3} ${n(yy + 1)}q12 10 24 34`, lit(burg, 0.35), 1.2, { opacity: 0.5 }) + circle(x, yy, 4, dim(burg, 0.2)) + circle(x - 1, yy - 1, 1.6, lit(burg, 0.5));
  }
  s += clip(`<path d="M-190 40Q0 -14 190 40V176H-190Z"/>`, t);
  s += paint("velvet", path("M-202 176Q-206 160 -190 160H190Q206 160 202 176L206 214Q0 226 -206 214Z", lin([[0, lit(burg, 0.32)], [0.4, lit(burg, 0.06)], [1, dim(burg, 0.35)]])) + rect(-200, 212, 400, 40, dim(burg, 0.35)));
  s += paint("ink", line("M-202 214Q0 226 202 214", gold, 3) + line(Array.from({ length: 50 }, (_, i) => `M${-198 + i * 8.1} 250v12`).join(""), gold, 3));
  s += paint("woodv", rect(-210, 100, 22, 90, lit(wood, 0.12), { rx: 9 }) + rect(188, 100, 22, 90, lit(wood, 0.12), { rx: 9 }) + rect(-206, 262, 16, 26, woodD) + rect(190, 262, 16, 26, woodD));
  return s;
}
function rack() {
  const r = rng(9);
  let b = "";
  // parcels first, brass rail over them
  b += paint("paper2", rect(-140, -46, 92, 46, "#7d5348", { rx: 5 }) + line("M-122 -46V0M-68 -46V0", gold, 4) + rect(-104, -53, 22, 8, "none", { stroke: "#472a24", "stroke-width": 4, rx: 4 }));
  b += paint("paper2", at(4, 0, K.giftBox(0, 0, 62, 48, green, gold, { pattern: 3 })) + at(80, 0, K.giftBox(0, 0, 50, 36, terra, cream, { pattern: 2 })) + ellipse(130, -13, 30, 14, "#b98f68") + line("M104 -13q26 14 52 0", "#6e4334", 2));
  b += paint("woodv", rect(-176, 0, 352, 9, lit(wood, 0.15), { rx: 3 }));
  b += paint("brass", line("M-172 -24H172", brass, 4) + g(Array.from({ length: 13 }, (_, i) => line(`M${-168 + i * 28} -24V4`, brass, 2.4))) + line("M-150 8q0 22 26 30M150 8q0 22 -26 30", brass, 5));
  return b;
}
export function curtain() {
  return paint("velvet", K.drape(rng(3), 0, 0, 200, 324, burg, { folds: 6, trim: gold }));
}
const pelmet = (w) => () => paint("velvet", path(`M0 0H${w}V30` + Array.from({ length: Math.round(w / 50) }, (_, i, a) => `Q${n(w - (i + 0.5) * (w / Math.round(w / 50)))} 66 ${n(w - (i + 1) * (w / Math.round(w / 50)))} 30`).join("") + "Z", lin([[0, dim(burg, 0.3)], [1, lit(burg, 0.12)]])) + line(`M${w} 30` + Array.from({ length: Math.round(w / 50) }, (_, i) => `Q${n(w - (i + 0.5) * (w / Math.round(w / 50)))} 66 ${n(w - (i + 1) * (w / Math.round(w / 50)))} 30`).join(""), gold, 3.5) + rect(-4, -4, w + 8, 12, brass, { rx: 5 }));

// ---- props, drawn at close-up size ----
export function gramophone({ horn = true } = {}) {
  const r = rng(4);
  let s = "";
  // cabinet
  s += paint("wood", path("M60 400H400V500H60Z", lin([[0, lit(wood, 0.12)], [1, dim(wood, 0.2)]])) + rect(46, 384, 368, 22, lit(wood, 0.22), { rx: 5 }) + rect(40, 494, 380, 24, dim(wood, 0.1), { rx: 6 }) + rect(84, 420, 292, 62, dim(wood, 0.22), { rx: 4 }));
  s += paint("brass", K.line("M96 432H364V470H96Z", brass, 2) + at(230, 451, path(K.star4(0, 0, 18, 0.3), brass) + line("M-90 0H-30M90 0H30M-60 -7l-8 7l8 7M60 -7l8 7l-8 7", brass, 2)) + rect(52, 514, 24, 14, brass, { rx: 4 }) + rect(384, 514, 24, 14, brass, { rx: 4 }));
  // turntable, seen from slightly above
  s += paint("brass", ellipse(200, 384, 138, 26, dim(brass, 0.25)) + ellipse(200, 379, 134, 24, "#1d1a22"));
  if (horn) s += hornArt();
  return s;
}
function hornArt() {
  let s = "";
  const cx = 292, cy = 130;
  s += paint("brass", line("M366 372Q398 372 398 330Q398 276 340 214", dim(brass, 0.1), 17) + line("M364 368Q393 368 393 330Q393 280 338 218", lit(brass, 0.5), 4) + rect(352, 360, 34, 26, brass, { rx: 6 }));
  const petals = 10, R = 146;
  let p = "", hl = "";
  for (let i = 0; i < petals; i++) {
    const a0 = (i / petals) * Math.PI * 2, a1 = ((i + 1) / petals) * Math.PI * 2, am = (a0 + a1) / 2;
    const q = (rr, a) => [cx + rr * Math.cos(a) * 1.0, cy + rr * Math.sin(a) * 0.86];
    const f = (v) => v.map(n).join(" ");
    const shade = 0.5 + 0.5 * Math.cos(am + 2.3);
    p += path(`M${cx} ${cy}L${f(q(R * 0.92, a0))}Q${f(q(R * 1.16, am))} ${f(q(R * 0.92, a1))}Z`, mix(lit(burg, 0.32), dim(burg, 0.35), 1 - shade));
    hl += line(`M${f(q(24, a0))}L${f(q(R * 0.92, a0))}`, lit(gold, 0.35), 1.8, { opacity: 0.75 });
    hl += line(`M${f(q(R * 0.92, a0))}Q${f(q(R * 1.16, am))} ${f(q(R * 0.92, a1))}`, gold, 4.5);
    hl += at(...q(R * 0.72, am), path(K.star4(0, 0, 7, 0.3), lit(gold, 0.3)), 1);
  }
  s += paint("brass", p + ellipse(cx, cy, 62, 54, K.rad([[0, "#160c10"], [0.6, "#2a1318"], [1, dim(burg, 0.35)]])) + hl);
  return s;
}
export const record = () => {
  let s = circle(130, 130, 128, "#1b1820");
  for (let i = 0; i < 12; i++) s += circle(130, 130, 120 - i * 6, "none", { stroke: i % 3 ? "#322c38" : "#4a4250", "stroke-width": 1.4 });
  s += path("M130 130L236 62A126 126 0 0 1 252 98Z", "#f0e4ce", { opacity: 0.13 }) + path("M130 130L24 198A126 126 0 0 1 8 162Z", "#f0e4ce", { opacity: 0.13 });
  s += circle(130, 130, 42, terra) + circle(130, 130, 36, "none", { stroke: gold, "stroke-width": 2 }) + path(K.star4(130, 112, 11, 0.3), gold) + K.text(130, 156, "DECEMBER", 11, cream, { "letter-spacing": 1.5 }) + circle(130, 130, 5, "#1b1820");
  return s;
};
export function radio() {
  let s = "";
  s += paint("woodv", path("M30 372V150Q30 24 290 20Q550 24 550 150V372Z", lin([[0, lit(wood, 0.24)], [0.6, wood], [1, dim(wood, 0.25)]])) + path("M52 356V156Q56 48 290 44Q524 48 528 156V356Z", dim(wood, 0.16)));
  s += paint("wood", rect(16, 366, 548, 26, lit(wood, 0.12), { rx: 7 }) + rect(46, 390, 44, 14, woodD, { rx: 4 }) + rect(490, 390, 44, 14, woodD, { rx: 4 }));
  s += paint("ink", line("M44 360V154Q48 40 290 36Q532 40 536 154V360", brass, 3));
  // speaker cloth behind fretwork
  const cl = "M84 336V172Q90 92 250 84V336Z";
  let weave = ""; for (let i = 0; i < 60; i++) weave += line(`M80 ${84 + i * 4.4}H256`, i % 2 ? "#a98457" : "#d0ae7c", 1.2) + line(`M${80 + i * 4.4} 80V340`, "#8d6a48", 0.9, { opacity: 0.7 });
  s += paint("velvet", path(cl, "#b9945f") + clip(`<path d="${cl}"/>`, weave));
  s += paint("woodv", line("M168 336V210M168 216Q120 210 112 160M168 216Q216 210 224 150M168 262Q124 258 100 226M168 262Q214 258 244 226M168 306Q128 302 92 286M168 306Q210 302 248 286", woodD, 9) + path("M168 118l12 26l26 4l-19 18l5 27l-24 -13l-24 13l5 -27l-19 -18l26 -4Z", woodD) + `<path d="${cl}" fill="none" stroke="${woodD}" stroke-width="9"/>`);
  // tuning window
  s += paint("brass", rect(276, 100, 232, 128, brass, { rx: 12 }) + rect(286, 110, 212, 108, "#f3dfb6", { rx: 7 }) + rect(286, 110, 212, 108, K.rad([[0, "#ffe9b8", 0.9], [1, "#c98d4c", 0.75]], 0.5, 1, 0.9), { rx: 7 }));
  return s;
}
export const knob = () => {
  let s = circle(60, 62, 56, "#20151a", { opacity: 0.35 }) + circle(60, 60, 54, dim(brass, 0.25));
  for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; s += line(`M${n(60 + 46 * Math.cos(a))} ${n(60 + 46 * Math.sin(a))}L${n(60 + 54 * Math.cos(a))} ${n(60 + 54 * Math.sin(a))}`, i % 2 ? dim(brass, 0.55) : lit(brass, 0.5), 3); }
  return s + circle(60, 60, 44, lin([[0, lit(brass, 0.6)], [0.5, brass], [1, dim(brass, 0.4)]], 0, 0, 1, 1)) + circle(60, 60, 32, lin([[0, dim(brass, 0.25)], [1, lit(brass, 0.35)]], 0, 0, 1, 1)) + rect(57, 10, 6, 26, burg, { rx: 3 }) + circle(60, 60, 5, dim(brass, 0.5));
};
const leather = "#8a5140";
function caseBase() {
  let s = path("M20 90H500V276Q500 296 480 296H40Q20 296 20 276Z", lin([[0, lit(leather, 0.14)], [1, dim(leather, 0.35)]]));
  s += path("M20 90H500V112H20Z", dim(leather, 0.5), { opacity: 0.5 });
  for (const x of [96, 404]) s += rect(x, 90, 28, 206, dim(leather, 0.35)) + line(`M${x + 4} 94V292M${x + 24} 94V292`, gold, 1.6, { "stroke-dasharray": "6 5" });
  for (const [x, y] of [[20, 252], [456, 252]]) s += path(x < 100 ? "M20 246Q58 252 64 296H40Q20 296 20 276Z" : "M500 246Q462 252 456 296H480Q500 296 500 276Z", dim(leather, 0.45));
  s += line("M30 120V282M490 120V282", dim(leather, 0.5), 1.4, { "stroke-dasharray": "7 5" });
  // travel labels
  s += at(196, 214, circle(0, 0, 38, cream) + circle(0, 0, 33, "none", { stroke: burg, "stroke-width": 2 }) + path("M-22 14L-6 -14L4 2L10 -7L24 14Z", green) + K.text(0, 26, "NORTH", 9, burg, { "letter-spacing": 2 }), 1, -12);
  s += at(316, 210, rect(-44, -26, 88, 52, "#c98d4c") + rect(-39, -21, 78, 42, "none", { stroke: cream, "stroke-width": 1.6 }) + K.text(0, -2, "HANDLE WITH", 11, cream, { "letter-spacing": 1.4 }) + K.text(0, 13, "WONDER", 14, cream, { "letter-spacing": 2 }), 1, 7);
  return s;
}
const latch = (x, y) => rect(x - 13, y - 9, 26, 22, brass, { rx: 3 }) + circle(x, y + 2, 4, dim(brass, 0.6)) + line(`M${x - 10} ${y - 6}H${x + 10}`, lit(brass, 0.6), 2);
export const suitcase = () => paint("paper2", line("M210 34V20Q210 6 226 6H294Q310 6 310 20V34", dim(leather, 0.5), 11) + path("M40 32H480Q500 32 500 52V92H20V52Q20 32 40 32Z", lin([[0, lit(leather, 0.26)], [1, leather]])) + rect(96, 32, 28, 60, dim(leather, 0.25)) + rect(404, 32, 28, 60, dim(leather, 0.25)) + caseBase() + latch(160, 92) + latch(360, 92));
export const suitcaseOpen = () => paint("paper2", path("M44 232L70 26Q74 8 92 8H428Q446 8 450 26L476 232Z", dim(leather, 0.2)) + path("M66 232L88 36Q90 26 100 26H420Q430 26 432 36L454 232Z", "#c9a883") + clip(`<path d="M66 232L88 36Q90 26 100 26H420Q430 26 432 36L454 232Z"/>`, g(Array.from({ length: 60 }, (_, i) => { const x = 80 + (i % 12) * 34 + (Math.floor(i / 12) % 2) * 17, y = 44 + Math.floor(i / 12) * 40; return path(K.star4(x, y, 6, 0.3), i % 2 ? terra : green, { opacity: 0.6 }); }))) + path("M96 160Q260 190 424 160L432 232H88Z", dim("#c9a883", 0.25)) + line("M96 160Q260 190 424 160", brass, 3) + at(0, 140, rect(20, 84, 480, 22, "#2a1318") + caseBase()));
// The trolley as it stands in the aisle
function trolley() {
  let s = "";
  s += paint("brass", line("M-128 30V236M128 30V236M-128 20Q-160 10 -160 -14", brass, 7) + rect(-144, 26, 288, 12, brass, { rx: 5 }) + rect(-136, 152, 272, 10, brass, { rx: 4 }));
  s += paint("woodv", rect(-138, 34, 276, 12, wood) + rect(-130, 158, 260, 10, wood));
  // samovar of chocolate
  s += paint("brass", path("M-78 28Q-88 -44 -44 -70Q0 -44 -10 28Z", lin([[0, dim("#b9683f", 0.35)], [0.35, lit("#b9683f", 0.6)], [0.6, "#b9683f"], [1, dim("#b9683f", 0.4)]], 0, 0, 1, 0)) + path("M-66 -58Q-44 -84 -22 -58Z", brass) + circle(-44, -80, 5, brass) + line("M-80 -4h-14v20", brass, 6) + rect(-82, 16, 76, 10, brass, { rx: 3 }));
  s += paint("paper2", path("M18 -4H62L56 28H24Z", cream) + line("M62 2q16 2 12 14t-16 6", cream, 5) + ellipse(40, -4, 22, 5, "#4a2a20") + path("M22 -6q8 -12 18 -6q12 -10 20 6Z", "#fff6e4") + path("M80 2H112L108 28H84Z", terra) + line("M80 6H112", gold, 2));
  s += paint("paper2", rect(-110, 122, 60, 30, cream, { rx: 3 }) + line("M-110 130H-50", burg, 3) + at(6, 152, K.giftBox(0, 0, 44, 30, green, gold)) + g([0, 1, 2].map((i) => ellipse(74, 149 - i * 7, 28, 5, i % 2 ? "#dcc7a0" : cream))));
  for (const x of [-104, 104]) s += paint("puppet", at(x, 252, circle(0, 0, 24, "#1d1a22") + circle(0, 0, 18, "none", { stroke: brass, "stroke-width": 4 }) + g([0, 1, 2, 3, 4, 5].map((i) => line(`M0 0L${n(18 * Math.cos(i * 1.047))} ${n(18 * Math.sin(i * 1.047))}`, brass, 2.5))) + circle(0, 0, 5, brass)));
  return s;
}
const table = () => paint("woodv", rect(-116, 0, 232, 14, lit(wood, 0.2), { rx: 5 }) + path("M-100 14H100L92 30H-92Z", wood) + path("M-14 30H14L20 150H-20Z", wood) + path("M-70 196Q-20 150 0 150Q20 150 70 196L54 200Q20 172 0 172Q-20 172 -54 200Z", dim(wood, 0.12)));
const clock = () => paint("brass", path("M0 58Q0 0 70 0Q140 0 140 58L150 112H-10Z", lit(wood, 0.1)) + circle(70, 60, 46, brass) + circle(70, 60, 40, "#f7ecd0") + g(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return line(`M${n(70 + 31 * Math.sin(a))} ${n(60 - 31 * Math.cos(a))}L${n(70 + 37 * Math.sin(a))} ${n(60 - 37 * Math.cos(a))}`, "#352026", i % 3 ? 1.5 : 3.2); })) + line("M4 108H136", gold, 3));
const lampArt = () => paint("puppet", K.lamp(80, 90, 1.25, { brass }));
const bellArt = () => paint("brass", line("M40 0V26", dim(brass, 0.2), 4) + K.bell(40, 62, 1.15, brass) + line("M40 92V152", burg, 5) + path("M32 152H48L52 184H28Z", gold) + line("M31 184v8M36 184v9M41 184v9M46 184v9M50 184v8", gold, 2.4));
export function mouse() {
  const c = "#9c8b7c";
  return paint("puppet", line("M20 58Q-2 62 6 44Q10 34 2 28", "#c79a8c", 3.4) + path("M16 62Q14 30 44 28Q70 28 82 46L98 56Q100 62 92 64H20Z", c) + ellipse(70, 30, 12, 13, dim(c, 0.2)) + ellipse(71, 31, 8, 9, "#d8a99a") + ellipse(56, 30, 11, 12, c) + ellipse(56, 31, 7, 8, "#d8a99a") + circle(98, 57, 3, "#5d3238") + path("M20 60Q44 50 66 62V66H20Z", lit(c, 0.3)) + line("M88 58l14 -5M88 60l15 2", lit(c, 0.6), 1) + path("M34 66q8 -4 14 0ZM66 66q8 -4 14 0Z", "#d8a99a"));
}
function fore() {
  let s = paint("velvet", K.drape(rng(6), -110, -40, 216, 990, dim(burg, 0.28), { folds: 6, trim: gold, tie: 0.62, side: -1 }) + g(K.drape(rng(6), -110, -40, 216, 990, dim(burg, 0.28), { folds: 6, trim: gold, tie: 0.62, side: -1 }), { transform: "translate(1600 0) scale(-1 1)" }));
  s += paint("velvet", path("M-120 -60H1720V24" + Array.from({ length: 16 }, (_, i) => `Q${n(1720 - (i + 0.5) * 115)} 78 ${n(1720 - (i + 1) * 115)} 24`).join("") + "Z", lin([[0, dim(burg, 0.6)], [1, dim(burg, 0.14)]])) + line("M1720 24" + Array.from({ length: 16 }, (_, i) => `Q${n(1720 - (i + 0.5) * 115)} 78 ${n(1720 - (i + 1) * 115)} 24`).join(""), gold, 5) + g(Array.from({ length: 17 }, (_, i) => path(`M${1720 - i * 115 - 6} 24h12l4 26h-20Z`, gold))));
  return s;
}
// ---- the world going by ----
const T = 1800, S = { x: 0, y: 150, w: T, h: 400 };
const sky = () => {
  let s = paint("sky", rect(-20, 130, 1840, 460, lin([[0, "#172a40"], [0.55, "#34546d"], [1, "#7b99a3"]]))) + K.stars(rng(5), 120, 0, T, 160, 380) + glow(1330, 280, 200, "#E7E8DF", 0.35) + paint("wash", circle(1330, 280, 40, "#efe8d2") + circle(1344, 290, 34, "#d8d2ba", { opacity: 0.5 }));
  return s;
};
const stripFar = () => paint("wash", K.mountains(rng(8), { peaks: [[-40, 440], [0, 430], [130, 330], [290, 420], [450, 300], [650, 430], [820, 350], [990, 430], [1200, 290], [1430, 430], [1610, 340], [1800, 430], [1840, 440]], floor: 560, body: "#46657b", light: "#9db4b7", snow: "#d6dcd4", mist: "#8ba5ac", amp: 26 }));
function stripMid() {
  const r = rng(14), o = { dark: "#1d3442", mid: "#2f4d5a", light: "#557280", snow: "#cfd6d0", snowy: 0.8 };
  let s = path(`M-20 470Q225 452 450 472T900 470T1350 472T1820 470V580H-20Z`, "#aebfc0") + path("M620 500Q820 476 1040 498Q1140 510 1000 524Q800 540 640 524Q560 512 620 500Z", "#6f93a3") + line("M680 506H820M860 514H980M720 518H800", "#dfe6df", 2.5, { opacity: 0.7 });
  s += paint("ink", K.forest(r, 40, 520, () => 484, 15, [60, 130], o) + K.forest(rng(15), 1110, 1290, () => 482, 6, [60, 120], o));
  // a village
  const h = (x, w, ht, c, seed) => { const y = 486; return rect(x, y - ht, w, ht, c) + poly([[x - 6, y - ht], [x + w / 2, y - ht - w * 0.55], [x + w + 6, y - ht]], "#2c3d4c") + K.roofSnow(rng(seed), [x - 6, y - ht], [x + w / 2, y - ht - w * 0.55], [x + w + 6, y - ht], 6) + K.sash(x + w * 0.2, y - ht * 0.72, w * 0.2, ht * 0.3, { rows: 2, snow: null }) + K.sash(x + w * 0.6, y - ht * 0.72, w * 0.2, ht * 0.3, { rows: 2, snow: null }); };
  s += paint("ink", h(1370, 50, 40, "#6b4a42", 1) + h(1432, 60, 54, "#7d5348", 2) + rect(1512, 392, 26, 94, "#5d4440") + poly([[1506, 392], [1525, 340], [1544, 392]], "#2c3d4c") + K.roofSnow(rng(3), [1506, 392], [1525, 342], [1544, 392], 5) + circle(1525, 412, 8, "#f3dfb6") + h(1556, 54, 44, "#6b4a42", 4) + h(1624, 46, 36, "#7d5348", 5));
  s += paint("ink", K.forest(rng(16), 1690, 1770, () => 484, 3, [70, 110], o));
  // reindeer crossing the ice
  const deer = (x, y, k) => at(x, y, path("M0 0Q-4 -14 6 -16L30 -17Q34 -26 38 -32Q42 -37 48 -34L52 -30L46 -27Q43 -16 38 -9L38 8H35L33 -4L12 -4L8 8H5L6 -4Q0 -4 0 0Z", "#352a30") + line("M42 -35Q38 -46 44 -54M40 -44L33 -49M42 -48L48 -52M45 -36Q48 -44 54 -47", "#352a30", 1.6), k);
  return s + paint("ink", deer(700, 484, 1) + deer(770, 490, 1.15) + deer(850, 482, 0.85));
}
function stripNear() {
  const o = { dark: "#0f1f2b", mid: "#1d3340", light: "#3d5866", snow: "#d6dcd4", snowy: 1 };
  let s = K.snowbank(rng(2), 0, T, 512, 0, 580, "#dfe3dc", { bumps: 9, shade: "#9db4b7" });
  s += K.pine(rng(3), 180, 540, 250, o) + K.pine(rng(4), 270, 544, 170, o) + K.pine(rng(5), 1240, 540, 280, o) + K.pine(rng(7), 1560, 546, 190, o);
  for (const x of [560, 1010, 1460]) s += rect(x, 250, 8, 290, "#2c2a30") + rect(x - 26, 270, 60, 6, "#2c2a30") + path(`M${x - 28} 270q30 -9 64 0Z`, "#E7E8DF");
  return paint("ink", s);
}
export default [
  { name: "carriage-wall", ...L, draw: wall, scale: 1.3 },
  { name: "carriage-front", ...L, draw: fore, scale: 1.2 },
  { name: "carriage-sky", ...S, draw: sky, quality: 74 },
  { name: "carriage-far", ...S, draw: stripFar, quality: 76 },
  { name: "carriage-mid", ...S, draw: stripMid },
  { name: "carriage-near", ...S, draw: stripNear },
  { name: "seat", x: -224, y: -46, w: 448, h: 344, scale: 1.6, draw: seat },
  { name: "rack", x: -186, y: -66, w: 372, h: 116, scale: 1.6, draw: rack },
  { name: "curtain", x: -4, y: -4, w: 208, h: 342, scale: 1.4, draw: curtain },
  { name: "pelmet-280", x: -10, y: -8, w: 320, h: 70, scale: 1.4, draw: pelmet(300) },
  { name: "pelmet-380", x: -10, y: -8, w: 420, h: 70, scale: 1.4, draw: pelmet(400) },
  { name: "gramophone", x: 20, y: -30, w: 440, h: 566, scale: 1.4, draw: () => gramophone() },
  { name: "record", w: 260, h: 260, scale: 1.5, draw: () => paint("puppet", record()) },
  { name: "crank", x: -10, y: -14, w: 120, h: 100, scale: 1.5, draw: () => paint("brass", line("M4 0H50V58", brass, 9) + line("M4 -2H48", lit(brass, 0.6), 2.5) + rect(42, 52, 52, 18, wood, { rx: 8 }) + circle(4, 0, 9, dim(brass, 0.1))) },
  { name: "radio", x: 6, y: 6, w: 570, h: 408, scale: 1.4, draw: radio },
  { name: "knob", w: 120, h: 120, scale: 1.6, draw: () => paint("brass", knob()) },
  { name: "suitcase", w: 520, h: 306, scale: 1.3, draw: suitcase },
  { name: "suitcase-open", w: 520, h: 446, scale: 1.4, draw: suitcaseOpen },
  { name: "trolley", x: -170, y: -96, w: 340, h: 384, scale: 1.6, draw: trolley },
  { name: "table", x: -124, y: -8, w: 248, h: 216, scale: 1.5, draw: table },
  { name: "mantel-clock", x: -14, y: -6, w: 168, h: 124, scale: 1.8, draw: clock },
  { name: "wall-lamp", w: 160, h: 190, scale: 1.8, draw: lampArt },
  { name: "bell-pull", w: 80, h: 200, scale: 1.8, draw: bellArt },
  { name: "mouse", x: -6, y: 8, w: 116, h: 64, scale: 2, draw: mouse },
];
