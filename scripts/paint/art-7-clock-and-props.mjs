// Act V, and everything small enough to be lost in a pocket.
import * as K from "./kit.mjs";
import { room, motifPine, nightWindow, shelf, pendant } from "./art-5-interiors.mjs";
const { rng, mix, lit, dim, path, line, circle, ellipse, rect, g, at, poly, lin, rad, glow, paint, n, PAL, clip } = K;
const [vio, mauve, rose, gold, butter] = PAL.gala;
const [red, clay, honey, sage, milk] = PAL.pole;
const L = { x: -80, y: -30, w: 1760, h: 960 };
const brass = "#C6A36C", wood = "#6b4438", leather = "#8a5140";

function loft() {
  const r = rng(61), c = "#5a4a5e"; let s = rect(-120, -60, 1840, 1040, dim(vio, 0.1)), b = "";
  for (let y = -40; y < 760; y += 44) { let x = -120 - ((y / 44) % 2 ? 40 : 0); while (x < 1720) { const w = r.r(70, 116); b += rect(x + 1.5, y + 1.5, w - 3, 41, r() > 0.5 ? lit(c, r.r(0, 0.12)) : dim(c, r.r(0, 0.22)), { rx: 5 }); x += w; } }
  s = paint("paper2", s + b);
  s += glow(800, 300, 700, rose, 0.5, 480);
  // lancet windows on the night
  for (const x of [120, 1330]) { const d = `M${x} 520V230Q${x + 75} 110 ${x + 150} 230V520Z`; s += paint("paper2", `<path d="${d}" fill="${dim(c, 0.4)}" stroke="${lit(c, 0.2)}" stroke-width="22"/>`) + clip(`<path d="${d}"/>`, paint("wash", rect(x, 100, 150, 430, lin([[0, "#1f2747"], [0.6, mauve], [1, rose]]))) + K.stars(rng(x), 26, x, x + 150, 130, 400, butter)) + paint("ink", line(`M${x + 75} 160V520M${x} 300H${x + 150}M${x} 410H${x + 150}`, "#2a2030", 7)); }
  // beams, ropes and the great bell above
  s += paint("wood", path("M-120 96L1720 40V-60H-120Z", "#3a2a30") + rect(-120, 40, 1840, 40, "#5d4038") + poly([[-60, 80], [-10, 80], [330, 760], [270, 760]], "#4a322f") + poly([[1660, 80], [1610, 80], [1270, 760], [1330, 760]], "#4a322f"));
  s += paint("ink", line("M470 80V250M1130 80V250", "#a98a68", 5)) + paint("brass", K.bell(470, 290, 1.5, "#b98d55") + K.bell(1130, 290, 1.5, "#b98d55"));
  s += paint("wood", rect(-120, 740, 1840, 240, "#4d3533") + g(Array.from({ length: 25 }, (_, i) => line(`M${800 + (i - 12) * 90} 740L${800 + (i - 12) * 170} 960`, "#2a1c20", 3))) + rect(-120, 732, 1840, 14, "#6b4a42"));
  return s;
}
// The clock who refuses. 460 across, face left empty for its expression.
function clockFace() {
  let s = circle(250, 250, 238, lin([[0, lit(brass, 0.5)], [0.5, brass], [1, dim(brass, 0.35)]], 0, 0, 1, 1)) + circle(250, 250, 224, "none", { stroke: dim(brass, 0.45), "stroke-width": 3 }) + circle(250, 250, 208, dim(brass, 0.4)) + circle(250, 250, 200, "#fbeccb") + circle(250, 250, 200, rad([[0, "#fff8e6"], [0.7, "#fbeccb"], [1, "#dcb988"]]));
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; s += circle(250 + 231 * Math.cos(a), 250 + 231 * Math.sin(a), 4.4, dim(brass, 0.35)); }
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; if (i % 5) s += line(`M${n(250 + 190 * Math.sin(a))} ${n(250 - 190 * Math.cos(a))}L${n(250 + 183 * Math.sin(a))} ${n(250 - 183 * Math.cos(a))}`, "#7d5a48", 1.6); }
  ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((t, i) => { const a = (i / 12) * Math.PI * 2; s += `<g transform="translate(${n(250 + 166 * Math.sin(a))} ${n(250 - 166 * Math.cos(a))}) rotate(${i * 30})">${K.text(0, 13, t, 36, i ? "#4a302c" : red, { "font-family": "Cormorant Garamond", "font-weight": 700, "letter-spacing": 0 })}</g>`; });
  s += circle(172, 306, 26, rose, { opacity: 0.35 }) + circle(328, 306, 26, rose, { opacity: 0.35 });
  return s;
}
function cabinet() {
  let s = paint("wood", rect(0, 0, 940, 330, wood) + rect(-10, -8, 960, 26, lit(wood, 0.22), { rx: 5 }) + rect(-14, 316, 968, 28, dim(wood, 0.1), { rx: 5 }) + rect(30, 38, 880, 262, "#2a1f2a", { rx: 6 }));
  s += paint("velvet", rect(40, 48, 860, 242, dim(mauve, 0.45), { rx: 4 })) + paint("brass", line("M34 42H906V296H34Z", brass, 6) + g([[34, 42], [906, 42], [34, 296], [906, 296]].map(([x, y]) => circle(x, y, 11, brass) + circle(x, y, 4, dim(brass, 0.5)))));
  return s;
}
const hand = (len, w) => path(`M${-w} 20Q${-w * 1.4} 0 ${-w * 0.7} ${-len * 0.3}Q${-w * 2.4} ${-len * 0.62} 0 ${-len}Q${w * 2.4} ${-len * 0.62} ${w * 0.7} ${-len * 0.3}Q${w * 1.4} 0 ${w} 20Z`, "#3a2630") + circle(0, 0, w * 2, "#3a2630") + circle(0, 0, w * 0.9, brass);

// Final curtain
function gala() {
  let s = paint("velvet", K.drape(rng(71), -120, -60, 1840, 900, "#5b3f5e", { folds: 24, trim: null }));
  s += glow(800, 420, 640, butter, 0.42, 460) + paint("ink", g(Array.from({ length: 46 }, (_, i) => { const r = rng(300 + i); return path(K.star4(r.r(60, 1540), r.r(110, 640), r.r(5, 15), 0.28), gold, { opacity: n(r.r(0.25, 0.75)) }); })));
  s += paint("wood", path("M-120 760Q800 724 1720 760V980H-120Z", "#5d3d3a") + path("M-120 756Q800 720 1720 756V774Q800 738 -120 774Z", brass) + g(Array.from({ length: 25 }, (_, i) => line(`M${800 + (i - 12) * 80} 752L${800 + (i - 12) * 150} 960`, "#3a2428", 3))));
  s += glow(800, 830, 520, butter, 0.4, 80);
  const v = Array.from({ length: 12 }, (_, i) => i);
  s += paint("velvet", path("M-120 -60H1720V50" + v.map((i) => `Q${n(1720 - (i + 0.5) * 153.4)} 138 ${n(1720 - (i + 1) * 153.4)} 50`).join("") + "Z", lin([[0, dim("#5b3f5e", 0.5)], [1, lit("#5b3f5e", 0.08)]])) + line("M1720 50" + v.map((i) => `Q${n(1720 - (i + 0.5) * 153.4)} 138 ${n(1720 - (i + 1) * 153.4)} 50`).join(""), gold, 6));
  return s;
}
const giftBody = () => paint("paper2", poly([[20, 70], [480, 70], [460, 400], [40, 400]], lin([[0, dim(red, 0.2)], [0.35, lit(red, 0.12)], [1, dim(red, 0.35)]], 0, 0, 1, 0)) + g(Array.from({ length: 40 }, (_, i) => path(K.star4(70 + (i % 8) * 52 + (Math.floor(i / 8) % 2) * 26, 112 + Math.floor(i / 8) * 62, 10, 0.28), lit(red, 0.45), { opacity: 0.55 }))) + poly([[214, 70], [286, 70], [284, 400], [216, 400]], lin([[0, lit(gold, 0.3)], [1, dim(gold, 0.15)]], 0, 0, 1, 0)) + rect(20, 70, 460, 22, "#2a1318", { opacity: 0.35 }));
const giftLid = () => paint("paper2", rect(0, 100, 500, 66, lin([[0, lit(red, 0.25)], [1, dim(red, 0.1)]]), { rx: 5 }) + rect(212, 100, 76, 66, lit(gold, 0.15)) + path("M250 104Q170 -30 96 40Q60 96 250 104Q440 96 404 40Q330 -30 250 104Z", lin([[0, lit(gold, 0.35)], [1, dim(gold, 0.1)]])) + path("M250 104Q190 20 134 52Q120 84 250 104Q380 84 366 52Q310 20 250 104Z", dim(gold, 0.35)) + path("M250 104Q200 130 176 178L206 170L214 190Q232 140 250 104Q268 140 286 190L294 170L324 178Q300 130 250 104Z", gold) + ellipse(250, 98, 28, 22, lit(gold, 0.2)));

// ---- hot chocolate counter ----
function counter() {
  let s = room({ wall: "#c9a57c", motif: motifPine, motifC: "#7d8a68", panel: "#6e4334", dado: 600, floorY: 760, seed: 81, glowAt: [[800, 320]], warm: "#F3DFB6" });
  s += nightWindow(150, 120, 330, 310) + shelf(1130, 260, 360) + shelf(1130, 420, 360);
  s += paint("paper2", g([0, 1, 2, 3].map((i) => at(1180 + i * 84, 260, path("M-26 -52H26L20 0H-20Z", [milk, "#5d7f86", clay, sage][i]) + line("M25 -44q18 4 14 18t-18 10", [milk, "#5d7f86", clay, sage][i], 6) + ellipse(0, -52, 26, 5, dim([milk, "#5d7f86", clay, sage][i], 0.4))))) + g([0, 1, 2, 3, 4].map((i) => rect(1156 + i * 66, 420 - 70 - (i % 2) * 12, 48, 70 + (i % 2) * 12, ["#7b3f35", honey, "#54705f", "#a9693f", red][i], { rx: 4 }) + rect(1160 + i * 66, 420 - 48, 40, 26, milk) + rect(1154 + i * 66, 420 - 78 - (i % 2) * 12, 52, 10, brass, { rx: 3 }))));
  s += pendant(800, 74, "#7b3f35");
  s += paint("wood", rect(-120, 690, 1840, 300, "#7a4d3a") + rect(-120, 672, 1840, 34, lit("#7a4d3a", 0.25)) + line("M-120 676H1720", lit("#7a4d3a", 0.6), 2)) + g(Array.from({ length: 40 }, (_, i) => circle(540 + ((i * 83) % 560), 682 + ((i * 29) % 16), 1.4 + (i % 3) * 0.8, "#5a2f22", { opacity: 0.6 })));
  return s;
}
const copper = "#b9683f";
const pot = () => paint("brass", line("M178 60Q236 60 228 130Q222 176 176 180", "#4a302c", 15) + path("M40 60Q28 140 44 200Q52 226 108 226Q166 226 174 200Q190 140 176 60Z", lin([[0, dim(copper, 0.35)], [0.3, lit(copper, 0.6)], [0.6, copper], [1, dim(copper, 0.45)]], 0, 0, 1, 0)) + path("M44 66L8 34L4 46L42 100Z", copper) + path("M36 60Q108 40 180 60Q170 34 108 26Q46 34 36 60Z", lit(copper, 0.15)) + circle(108, 20, 11, brass) + line("M42 82Q108 96 174 82M48 196Q108 212 168 196", lit(copper, 0.6), 2.6));
const jug = () => paint("paper2", line("M120 60Q166 56 158 104Q152 136 116 136", milk, 13) + path("M30 40Q34 78 22 110Q12 190 74 192Q136 190 126 110Q114 78 118 40L18 26Z", lin([[0, milk], [0.6, milk], [1, "#b9a690"]], 0, 0, 1, 0)) + ellipse(72, 40, 44, 8, "#fffdf4") + line("M20 128Q74 144 128 128", "#5d7f86", 5) + path(K.star4(74, 158, 12, 0.28), "#5d7f86"));
const marsh = (x, y, r, c = "#fff6ea") => at(x, y, rect(-15, -11, 30, 22, c, { rx: 9 }) + rect(-15, -11, 30, 9, "#fff", { rx: 5, opacity: 0.8 }) + path("M-15 5q15 9 30 0v2q-6 8 -15 8t-15 -8Z", "#d8b7a0", { opacity: 0.55 }), 1, r);
const bowl = () => paint("paper2", marsh(50, 44, 12) + marsh(84, 34, -20, "#f3cfc2") + marsh(118, 44, 8) + marsh(66, 24, -8) + marsh(100, 18, 20) + marsh(148, 48, -14, "#f3cfc2") + path("M14 52H186Q180 126 100 130Q20 126 14 52Z", lin([[0, lit("#5d7f86", 0.2)], [1, dim("#5d7f86", 0.25)]])) + line("M18 66Q100 82 182 66", milk, 4) + rect(66, 126, 68, 10, dim("#5d7f86", 0.3), { rx: 3 }));
const shaker = () => paint("brass", rect(16, 50, 68, 112, lin([[0, "#d9e6e0"], [0.4, "#f4f8f2"], [1, "#a9bcb8"]], 0, 0, 1, 0), { rx: 8, opacity: 0.92 }) + rect(20, 82, 60, 76, "#a9592f", { rx: 5 }) + rect(24, 104, 52, 30, milk) + K.text(50, 124, "CINNAMON", 10, "#7b3f35", { "letter-spacing": 0.4 }) + path("M12 52V40Q12 14 50 12Q88 14 88 40V52Z", brass) + g([[34, 28], [50, 22], [66, 28], [42, 36], [58, 36]].map(([x, y]) => circle(x, y, 2.6, "#4a302c"))));
const piping = () => paint("paper2", path("M20 30Q60 -4 104 24Q112 60 76 150L58 150Q14 70 20 30Z", lin([[0, "#fff6ea"], [1, "#cdb9a2"]], 0, 0, 1, 0)) + path("M30 26Q20 4 40 2Q60 14 80 2Q104 2 96 26Q64 40 30 26Z", clay) + path("M56 148H78L72 178H62Z", brass) + line("M34 60Q60 72 98 56M42 90Q62 100 88 88", "#b9a08a", 2));
const spoon = () => paint("brass", rect(16, 0, 9, 190, lin([[0, lit(brass, 0.5)], [1, dim(brass, 0.2)]], 0, 0, 1, 0), { rx: 4 }) + ellipse(20, 214, 18, 28, lin([[0, lit(brass, 0.4)], [1, dim(brass, 0.25)]], 0, 0, 1, 0)) + circle(20, 0, 9, brass));

// ---- suitcase and lost property ----
const sleeper = () => paint("puppet", ellipse(70, 74, 62, 14, "#7b3f35") + ellipse(70, 68, 58, 14, clay) + path("M22 64Q18 26 64 22Q112 20 118 58Q116 72 80 72H44Q24 72 22 64Z", "#9c8b7c") + circle(94, 34, 12, "#8a7a6c") + circle(94, 34, 7.5, "#d8a99a") + path("M96 44Q122 44 128 62Q126 70 104 70Q92 62 96 44Z", "#a99888") + circle(129, 61, 3, "#5d3238") + line("M108 56q5 4 10 0", "#3a2a2b", 2) + line("M24 60Q0 70 30 76Q70 84 104 74", "#c79a8c", 4) + path("M22 60Q40 40 76 44Q92 50 90 72H40Q24 70 22 60Z", red) + line("M34 54l8 16M50 48l9 22M68 46l8 25", lit(red, 0.45), 2));
const bottle = () => paint("brass", rect(30, 0, 30, 20, "#a9693f", { rx: 4 }) + path("M34 18H56V44Q84 54 84 92V136Q84 150 70 150H20Q6 150 6 136V92Q6 54 34 44Z", lin([[0, "#c9dcdc", 0.88], [0.5, "#7fa3ae", 0.88], [1, "#4a7389", 0.92]], 0, 0, 1, 0)) + path("M10 122Q46 104 80 122V136Q80 146 70 146H20Q10 146 10 136Z", milk) + K.pine(rng(2), 36, 128, 34, { tiers: 4 }) + K.pine(rng(3), 58, 130, 24, { tiers: 4 }) + g(Array.from({ length: 20 }, (_, i) => circle(16 + ((i * 41) % 60), 62 + ((i * 29) % 54), 1.4 + (i % 3) * 0.6, "#fff"))) + path("M14 92Q16 66 34 56", "none", { stroke: "#fff", "stroke-width": 4, opacity: 0.6, "stroke-linecap": "round" }));
const imagination = () => paint("brass", path("M24 40H136V150Q136 164 122 164H38Q24 164 24 150Z", "#bcd3d2", { opacity: 0.55 }) + path("M34 128Q80 112 126 128V152H34Z", "#4d6a86") + path("M50 100Q46 70 84 66Q120 66 122 96Q124 116 96 116H66Q52 116 50 100Z", "#5d6f94") + path("M52 98Q34 96 28 78Q40 84 46 78Q48 88 56 90Z", "#5d6f94") + path("M60 112Q90 124 118 102Q112 116 96 116H66Z", milk) + circle(108, 92, 2.6, "#241a22") + line("M100 104q7 4 13 0", "#241a22", 2) + line("M88 64V52M88 52q-8 -10 -16 -2M88 52q8 -10 16 -2", "#dfe8e4", 3) + g([[44, 60], [120, 56], [70, 50]].map(([x, y]) => path(K.star4(x, y, 7, 0.28), honey))) + rect(18, 24, 124, 22, brass, { rx: 6 }) + path("M36 60V146", "none", { stroke: "#fff", "stroke-width": 5, opacity: 0.45, "stroke-linecap": "round" }));
const dream = () => paint("paper2", path("M10 116Q0 160 20 158Q80 170 142 158Q160 160 150 116Q160 100 144 100Q80 90 16 100Q0 100 10 116Z", milk) + line("M22 112Q80 104 140 112", "#cdbba4", 2) + path("M40 96L56 118H100L118 96Z", "#7b3f35") + line("M78 96V30", "#4a302c", 4) + path("M74 34Q36 54 40 88H74Z", honey) + `<path d="M84 34Q122 54 118 88H84Z" fill="none" stroke="#8a7a8c" stroke-width="2.4" stroke-dasharray="5 6"/>` + path("M78 30L98 22L78 16Z", red) + line("M124 128l22 -40", "#d8a05c", 6) + path("M121 134l2 -9l6 3Z", "#2c2226"));
const laugh = () => paint("brass", rect(44, 112, 76, 50, "#54705f", { rx: 5 }) + rect(38, 106, 88, 12, brass, { rx: 4 }) + line("M126 138h16v-14", brass, 5) + circle(142, 122, 6, red) + path("M54 106Q34 66 82 60Q130 66 110 106Z", clay) + circle(68, 82, 5, "#2a1a1a") + circle(96, 82, 5, "#2a1a1a") + path("M62 90Q82 118 102 90Q82 98 62 90Z", "#5d2a28") + path("M50 66Q40 28 20 34Q28 40 24 50Q40 46 60 62ZM114 66Q124 28 144 34Q136 40 140 50Q124 46 104 62ZM82 60Q74 24 82 10Q92 24 84 60Z", red) + circle(20, 34, 6, honey) + circle(144, 34, 6, honey) + circle(82, 9, 6, honey));
const thursday = () => paint("paper2", rect(26, 24, 110, 136, "#cdbba4", { transform: "rotate(5 80 90)" }) + path("M22 20H132V148L118 140L104 152L88 142L70 154L54 142L38 152L22 144Z", milk) + rect(22, 20, 110, 34, red) + K.text(77, 45, "THURSDAY", 22, milk, { "letter-spacing": 1 }) + `<text x="77" y="122" font-size="66" font-family="Cormorant Garamond" font-weight="700" text-anchor="middle" fill="#4a302c">?</text>` + g([40, 58, 96, 114].map((x) => circle(x, 20, 5, "#4a302c") + rect(x - 2, 6, 4, 16, brass))));
const courage = () => paint("woodv", path("M74 8L86 0L92 14L62 118L48 114Z", "#c9a06c") + path("M34 106L82 122L79 132L31 116Z", "#8a5a43") + path("M46 118L60 122L50 156L38 152Z", red) + path("M70 110L84 68L102 96L118 60L128 98L150 74L146 128Q108 142 72 128Z", honey) + path("M71 118Q108 132 147 118L146 128Q108 142 72 128Z", clay) + circle(84, 66, 5, red) + circle(118, 58, 5, red) + circle(150, 72, 5, red));
const rabbit = () => paint("puppet", path("M56 74Q38 14 54 6Q72 12 72 72ZM92 74Q112 18 104 6Q82 8 78 72Z", "#e9ddcb") + path("M59 68Q48 24 56 16Q66 22 66 66ZM90 68Q102 28 99 16Q86 20 83 66Z", "#dcae9a") + ellipse(76, 88, 33, 30, "#f3eadb") + circle(64, 82, 4.4, "#2a1a1a") + circle(89, 82, 4.4, "#2a1a1a") + circle(65.4, 80.6, 1.4, "#fff") + circle(90.4, 80.6, 1.4, "#fff") + path("M72 91h9l-4.5 5Z", "#c98d7a") + line("M76.500 96q-5 6 -10 2M76.5 96q5 6 10 2", "#8a6a5a", 1.8) + path("M40 160L34 108H120L114 160Z", "#2c2a34") + ellipse(77, 108, 62, 11, "#383544") + ellipse(77, 106, 42, 6, "#17151c") + rect(37, 118, 79, 13, red) + path("M52 112Q48 98 58 98Q66 98 64 112ZM92 112Q90 98 99 98Q108 98 104 112Z", "#f3eadb"));

// ---- instruments of navigation ----
const map = () => paint("paper2", poly([[8, 22], [44, 10], [44, 102], [8, 114]], "#e3cfa8") + poly([[44, 10], [84, 22], [84, 114], [44, 102]], "#f3e3c2") + poly([[84, 22], [122, 10], [122, 102], [84, 114]], "#dcc49a") + line("M18 88Q40 60 54 74T84 50T112 30", red, 4, { "stroke-dasharray": "9 6" }) + circle(18, 88, 6, "#54705f") + path(K.starN(112, 32, 10), red) + line("M52 34l8 -12l8 12ZM94 84l7 -12l7 12Z", "#54705f", 2.6));
const book = () => paint("paper2", path("M22 14H104Q112 14 112 22V104Q112 112 104 112H22Q10 112 10 100V26Q10 14 22 14Z", "#54705f") + path("M20 98H108V108H22Q14 108 14 103T20 98Z", milk) + rect(22, 14, 6, 84, dim("#54705f", 0.35)) + line("M38 24H102V88H38Z", brass, 2.6) + path(K.star4(70, 50, 20, 0.28), honey) + K.text(70, 80, "RULES", 11, honey, { "letter-spacing": 2 }) + path("M84 98V120L90 114L96 120V98Z", red));
const stampPad = () => paint("paper2", rect(0, 20, 130, 62, "#4a302c", { rx: 7 }) + rect(10, 28, 110, 44, "#7e3b3c", { rx: 4 }));
const wax = () => paint("brass", line("M20 0V70", wood, 14) + rect(8, 64, 24, 14, brass, { rx: 3 }) + rect(4, 76, 32, 18, lit(brass, 0.2), { rx: 4 }));
const envelope = () => paint("card", path("M20 40Q60 30 100 34L300 30Q318 34 316 60L322 190Q320 214 300 214L40 220Q16 216 18 190L14 66Q12 46 20 40Z", "#e8d4ab") + path("M18 44L166 140L314 40", "none", { stroke: "#b9996a", "stroke-width": 3 }) + path("M20 40Q60 30 100 34L300 30Q312 32 314 42L174 134Q166 140 156 134L18 46Z", "#f3e3c2") + path("M22 214L126 118M318 210L208 112", "none", { stroke: "#c9ab7c", "stroke-width": 2 }) + circle(167, 128, 32, red) + circle(163, 124, 25, lit(red, 0.12)) + path(K.star4(166, 127, 20, 0.28), dim(red, 0.35)));
const puncher = () => paint("brass", path("M10 70Q60 40 150 56L210 40Q226 38 226 52Q224 62 210 64L156 80Q90 86 60 84Q20 96 10 70Z", "#6d7577") + path("M150 84Q100 100 60 130Q30 150 22 136Q20 126 40 112Q84 80 150 74Z", "#565f63") + circle(150, 70, 10, brass) + circle(150, 70, 4, "#3a302e") + rect(196, 44, 26, 26, "#8b9498", { rx: 4 }) + rect(204, 66, 10, 12, "#3b444b") + line("M30 66Q80 48 140 60", "#aab2b2", 3));

// ---- surfaces ----
const grain = () => `<filter id="gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" seed="4" stitchTiles="stitch" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.1  0 0 0 0 0.1  0 0 0 1.5 -0.66"/></filter><filter id="gw" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="9" stitchTiles="stitch" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 1  0 0 0 0 0.96  0 0 0 0 0.86  0 0 0 1.4 -0.66"/></filter><rect width="256" height="256" filter="url(#gr)" opacity="0.6"/><rect width="256" height="256" filter="url(#gw)" opacity="0.4"/>`;
const parchment = () => paint("card", rect(-60, -60, 1120, 820, "#efdfbd")) + `<rect width="1000" height="700" fill="${rad([[0, "#fff3d6", 0.5], [0.7, "#e3c997", 0.1], [1, "#a97b4c", 0.45]], 0.5, 0.5, 0.75)}"/>` + g(Array.from({ length: 70 }, (_, i) => { const r = rng(i + 900); return circle(r.r(0, 1000), r.r(0, 700), r.r(0.6, 2.2), "#9a744c", { opacity: 0.3 }); }));

// ---- printed matter for the web page itself ----
const emblem = (c, bg) => {
  let s = circle(100, 100, 96, bg) + circle(100, 100, 92, "none", { stroke: c, "stroke-width": 3 }) + circle(100, 100, 84, "none", { stroke: c, "stroke-width": 1.2 });
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; s += circle(100 + 88 * Math.cos(a), 100 + 88 * Math.sin(a), 1.7, c); }
  s += path(K.star4(100, 38, 20, 0.26), c) + path(K.star4(62, 56, 8, 0.28), c) + path(K.star4(138, 56, 8, 0.28), c);
  // engine head-on, inside a bell
  s += path("M56 142Q66 128 68 104Q70 66 100 66Q130 66 132 104Q134 128 144 142Z", "none", { stroke: c, "stroke-width": 4 }) + circle(100, 108, 21, "none", { stroke: c, "stroke-width": 4 }) + circle(100, 108, 8, c) + rect(94, 70, 12, 14, c) + line("M48 142H152", c, 5) + path("M86 142L74 164H126L114 142Z", c) + line("M100 144V162M90 144L84 162M110 144L116 162", bg, 2.4) + circle(74, 134, 4, c) + circle(126, 134, 4, c);
  return s;
};
const favicon = () => rect(0, 0, 200, 200, "#182637", { rx: 40 }) + g(emblem("#E0B97A", "#182637"));
export default [
  { name: "loft", ...L, draw: loft, quality: 80 },
  { name: "clock-face", w: 500, h: 500, scale: 1.5, draw: () => paint("brass", clockFace()) },
  { name: "clock-cabinet", x: -20, y: -14, w: 980, h: 368, scale: 1.3, draw: cabinet },
  { name: "hand-hour", x: -26, y: -126, w: 52, h: 156, scale: 2, draw: () => paint("puppet", hand(116, 9)) },
  { name: "hand-minute", x: -22, y: -186, w: 44, h: 214, scale: 2, draw: () => paint("puppet", hand(176, 7)) },
  ...[[72, 18, "#c69a62"], [48, 12, "#b9683f"], [80, 20, "#c6a36c"], [40, 10, "#8a9a86"], [64, 16, "#c69a62"], [56, 14, "#a8737a"]].map(([p, t, c]) => ({ name: `gear-${p}`, x: -p - 12, y: -p - 12, w: 2 * p + 24, h: 2 * p + 24, scale: 2, draw: () => paint("brass", K.gear(0, 0, p + 6, t, c, { depth: 13 / (p + 6), rim: 0.2, spokes: p > 60 ? 6 : 5 })) })),
  { name: "gala", ...L, draw: gala, quality: 80 },
  { name: "gift-body", x: 10, y: 60, w: 480, h: 356, scale: 1.4, draw: giftBody },
  { name: "gift-lid", x: -10, y: -10, w: 520, h: 210, scale: 1.4, draw: giftLid },
  { name: "choc-room", ...L, draw: counter, quality: 80 },
  { name: "choc-pot", x: -8, y: 0, w: 252, h: 240, scale: 1.6, draw: pot },
  { name: "choc-milk", x: 0, y: 14, w: 172, h: 190, scale: 1.6, draw: jug },
  { name: "choc-marsh", x: 0, y: -4, w: 200, h: 148, scale: 1.6, draw: bowl },
  { name: "choc-cinnamon", x: 0, y: 0, w: 100, h: 172, scale: 1.6, draw: shaker },
  { name: "choc-cream", x: 6, y: -8, w: 114, h: 194, scale: 1.6, draw: piping },
  { name: "choc-spoon", x: -4, y: -14, w: 50, h: 264, scale: 1.6, draw: spoon },
  { name: "marshmallow", x: -20, y: -16, w: 40, h: 34, scale: 2, draw: () => paint("ink", marsh(0, 0, 0)) },
  { name: "sleeping-mouse", w: 142, h: 96, scale: 2, draw: sleeper },
  { name: "snow-bottle", x: -4, y: -6, w: 98, h: 164, scale: 2, draw: bottle },
  ...Object.entries({ imagination, dream, laugh, thursday, courage, rabbit }).map(([k, f]) => ({ name: `lost-${k}`, x: -6, y: -6, w: 174, h: 180, scale: 1.8, draw: f })),
  { name: "hud-map", w: 130, h: 124, scale: 1.5, draw: map },
  { name: "hud-book", w: 122, h: 124, scale: 1.5, draw: book },
  { name: "wax-seal-tool", x: -6, y: -8, w: 52, h: 110, scale: 2, draw: wax },
  { name: "envelope", x: 4, y: 20, w: 330, h: 214, scale: 1.6, draw: envelope },
  { name: "puncher", w: 236, h: 156, scale: 1.6, draw: puncher },
  { name: "grain", w: 256, h: 256, scale: 1, quality: 70, draw: grain },
  { name: "parchment", w: 1000, h: 700, scale: 1, quality: 74, draw: parchment },
  { name: "favicon", w: 200, h: 200, scale: 1.28, draw: favicon, file: "../src/app/icon.png" },
];
void stampPad; void leather; void mix;
export { emblem };
