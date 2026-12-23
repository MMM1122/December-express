// Act I. Wintermere Halt, a few minutes before midnight.
import * as K from "./kit.mjs";
const { rng, mix, lit, dim, path, line, circle, ellipse, rect, g, at, flip, poly, lin, rad, clip, glow, paint, n, PAL } = K;
const [ink, slate, mistc, cream, gold] = PAL.night;
const L = { x: -80, y: -30, w: 1760, h: 960 };

export const wheel = (R, c = "#652F35", spokes = 12) => {
  let s = circle(0, 0, R, "#1a1f27") + circle(0, 0, R * 0.93, "none", { stroke: "#8b8f8c", "stroke-width": R * 0.07 }) + circle(0, 0, R * 0.8, "none", { stroke: c, "stroke-width": R * 0.13 });
  for (let i = 0; i < spokes; i++) { const a = (i / spokes) * Math.PI * 2; s += line(`M0 0L${n(R * 0.78 * Math.cos(a))} ${n(R * 0.78 * Math.sin(a))}`, i % 2 ? c : lit(c, 0.12), R * 0.075); }
  s += path(`M${n(-R * 0.6)} ${n(R * 0.42)}A${n(R * 0.74)} ${n(R * 0.74)} 0 0 0 ${n(R * 0.6)} ${n(R * 0.42)}L${n(R * 0.42)} ${n(R * 0.3)}A${n(R * 0.52)} ${n(R * 0.52)} 0 0 1 ${n(-R * 0.42)} ${n(R * 0.3)}Z`, dim(c, 0.2));
  return s + circle(0, 0, R * 0.2, gold) + circle(0, 0, R * 0.09, dim(gold, 0.5));
};

// Drawn 1:1 in a 420 x 230 box; rails at y = 222; nose points right.
export function engine() {
  const green = "#3B5149", red = "#652F35", brass = gold;
  const boiler = lin([[0, dim(green, 0.25)], [0.16, lit(green, 0.42)], [0.34, lit(green, 0.1)], [0.7, dim(green, 0.35)], [1, dim(green, 0.6)]]);
  let s = "";
  // frame and running board
  s += rect(26, 160, 356, 18, "#20262d") + rect(20, 152, 372, 8, red) + line("M20 153H392", lit(red, 0.4), 1.6);
  // boiler
  s += path("M128 74H330V152H128Z", boiler) + path("M330 68H372Q380 68 380 76V152H330Z", lin([[0, "#1d232b"], [0.18, "#5b6468"], [0.4, "#2a3138"], [1, "#12161d"]]));
  for (const x of [150, 206, 262, 318]) s += rect(x, 74, 6, 78, lin([[0, dim(brass, 0.2)], [0.2, lit(brass, 0.6)], [0.5, brass], [1, dim(brass, 0.5)]]));
  s += circle(380, 110, 7, brass) + rect(377, 78, 7, 66, "#2a3138") + ellipse(384, 110, 5, 30, "#3b444b") + circle(388, 110, 4, brass);
  // chimney with crown
  s += path("M338 70L344 26H362L368 70Z", lin([[0, "#12161d"], [0.35, "#4b555b"], [1, "#12161d"]], 0, 0, 1, 0)) + path("M334 14Q353 6 372 14L366 30H340Z", lin([[0, dim(brass, 0.3)], [0.4, lit(brass, 0.5)], [1, dim(brass, 0.3)]], 0, 0, 1, 0)) + ellipse(353, 13, 18, 4, "#12161d");
  // domes, whistle, bell
  s += path("M262 74Q262 38 284 36Q306 38 306 74Z", lin([[0, dim(brass, 0.35)], [0.35, lit(brass, 0.65)], [0.65, brass], [1, dim(brass, 0.45)]], 0, 0, 1, 0)) + rect(256, 70, 56, 6, dim(brass, 0.2), { rx: 3 }) + circle(284, 34, 4, brass);
  s += path("M186 74Q187 52 202 51Q217 52 218 74Z", boiler) + rect(182, 70, 40, 5, brass, { rx: 2 });
  s += line("M240 74V50", brass, 4) + rect(235, 40, 10, 14, lit(brass, 0.2), { rx: 3 });
  // cab
  s += path("M30 152V52H134V152Z", lin([[0, dim(green, 0.1)], [1, dim(green, 0.45)]])) + path("M16 54Q80 20 148 54L146 62H18Z", "#20262d") + path("M14 52Q80 16 150 52Q148 46 140 42Q80 8 24 42Q15 46 14 52Z", cream);
  s += path("M50 70H82V108H50Z", lin([[0, "#DBAF70"], [1, "#F3DFB6"]])) + path("M92 70H122V108H92Z", lin([[0, "#DBAF70"], [1, "#F3DFB6"]])) + line("M50 70H82V108H50ZM92 70H122V108H92Z", brass, 3);
  // the driver, a silhouette with a cap
  s += path("M56 108Q56 92 67 91Q78 92 79 108ZM60 86Q60 78 68 78Q76 78 76 86Q76 92 68 92Q60 92 60 86ZM57 82Q59 73 68 73Q77 73 79 81L84 83L57 84Z", "#352026", { opacity: 0.85 });
  s += rect(38, 118, 88, 24, dim(green, 0.35), { rx: 2 }) + line("M38 118H126V142H38Z", brass, 1.4) + K.text(82, 136, "1224", 17, lit(gold, 0.25), { "letter-spacing": 3 });
  // cylinders, buffer beam, lamp
  s += rect(308, 164, 60, 30, lin([[0, "#5b6468"], [0.3, "#2a3138"], [1, "#12161d"]]), { rx: 4 }) + rect(304, 168, 6, 22, brass) + rect(366, 168, 6, 22, brass);
  s += rect(384, 148, 12, 34, red) + rect(396, 154, 12, 8, "#2a3138") + ellipse(410, 158, 4, 11, "#5b6468");
  s += rect(366, 52, 24, 20, "#20262d", { rx: 3 }) + circle(390, 62, 9, brass) + circle(391, 62, 6.5, "#fff6dd");
  // handrail and rivets
  s += line("M136 90H330", brass, 2.4) + line("M150 86v8M206 86v8M262 86v8M318 86v8", brass, 2);
  for (let i = 0; i < 24; i++) s += circle(36 + i * 14.6, 164, 1.3, "#6d7577", { opacity: 0.8 });
  // small holly wreath on the nose
  s += K.wreath(rng(9), 384, 112, 21);
  return s;
}
export function coach(i) {
  const red = "#652F35", w = 380;
  let s = rect(10, 154, w - 20, 16, "#1d232b");
  s += path(`M8 152V58H${w - 8}V152Z`, lin([[0, lit(red, 0.1)], [1, dim(red, 0.3)]])) + rect(8, 60, w - 16, 46, lin([[0, "#d9c39c"], [1, "#b89a6e"]]));
  s += path(`M2 60Q6 34 40 32H${w - 40}Q${w - 6} 34 ${w - 2} 60Z`, "#2a3138") + path(`M2 56Q6 28 40 26H${w - 40}Q${w - 6} 28 ${w - 2} 56Q${w * 0.7} 44 ${w * 0.5} 47T2 56Z`, cream);
  const r = rng(20 + i);
  for (let k = 0; k < 7; k++) {
    const x = 26 + k * 48;
    s += K.sash(x, 66, 36, 40, { frame: "#4d242a", cols: 1, rows: 1, snow: null, glowA: 0.42, light: "#DBAF70", person: r() > 0.45, shade: "#A65846" });
  }
  s += line(`M8 112H${w - 8}M8 146H${w - 8}`, gold, 2.4) + K.text(w / 2, 136, i ? "SOMEWHERE WONDERFUL" : "THE DECEMBER EXPRESS", 18, lit(gold, 0.35), { "letter-spacing": 5 });
  s += line("M18 152v-88M362 152v-88", dim(red, 0.4), 2);
  return s + rect(w - 8, 146, 20, 5, "#12161d") + g([0, 1].map((k) => rect(k ? 268 : 48, 166, 74, 8, "#2a3138")));
}
const tender = () => {
  const c = "#3B5149";
  let s = rect(6, 156, 148, 14, "#20262d") + path("M10 154V84H150V154Z", lin([[0, lit(c, 0.12)], [1, dim(c, 0.45)]])) + line("M16 92H144V146H16Z", gold, 1.8);
  s += path("M12 86Q24 62 44 70Q60 52 84 64Q106 54 122 68Q144 66 148 86Z", "#171b22") + path("M30 72q10 -6 18 0M72 62q12 -5 20 2M112 68q8 -4 16 2", null, { fill: "none", stroke: "#5b6468", "stroke-width": 2 });
  s += path("M14 84Q30 64 46 70Q60 56 78 62Q64 66 56 74Q40 74 30 84Z", cream, { opacity: 0.85 });
  return s + at(80, 119, K.path(K.star4(0, 0, 20, 0.3), gold)) + circle(80, 119, 24, "none", { stroke: gold, "stroke-width": 1.6 });
};

function sky() {
  const r = rng(4);
  let s = paint("sky", rect(-120, -60, 1840, 1040, lin([[0, dim(ink, 0.38)], [0.32, ink], [0.6, "#2b4157"], [0.8, slate], [1, "#5b7486"]])));
  // printed halo rings around the moon, like a lithograph
  s += paint("wash", g([170, 260, 370, 500].map((q, i) => circle(1180, 190, q, "#81939B", { opacity: [0.13, 0.1, 0.075, 0.055][i] }))));
  s += glow(1180, 190, 420, "#D9D9CB", 0.34);
  s += K.stars(r, 210, -70, 1660, -20, 520);
  const c = rng(12);
  let cl = "";
  const bands = [[180, 330, 620, 62], [1420, 330, 560, 60], [620, 262, 380, 34], [980, 400, 700, 58], [320, 452, 760, 66], [1500, 470, 640, 64], [40, 200, 330, 36]];
  for (const [x, y, w, h] of bands) {
    cl += K.cloud(c, x, y + 10, w, h, "#1f3245", 0.5) + K.cloud(c, x + 12, y, w * 0.94, h, "#48617480".slice(0, 7), 0.62) + K.cloud(c, x + 40, y - 3, w * 0.6, h * 0.55, "#81939B", 0.42) + K.cloud(c, x + 80, y - 5, w * 0.3, h * 0.36, "#b9c0b8", 0.36);
  }
  return s + paint("sky", cl);
}
const moon = () => {
  const r = rng(8);
  let s = glow(110, 110, 110, "#F0E4CE", 0.5) + circle(110, 110, 62, "#e9e1c8") + clip(`<circle cx="110" cy="110" r="62"/>`, circle(92, 100, 66, "#f7f0dc") + g(Array.from({ length: 9 }, () => { const x = r.r(66, 154), y = r.r(66, 154), q = r.r(4, 14); return circle(x, y, q, "#c9c3ab", { opacity: 0.55 }) + circle(x + 1.6, y + 1.6, q * 0.82, "#e3dbc2", { opacity: 0.8 }); })) + circle(150, 126, 60, "#a9ab9c", { opacity: 0.22 }));
  return paint("wash", s);
};
function far() {
  const r = rng(31);
  const s = paint("wash", K.mountains(r, { peaks: [[-120, 560], [40, 430], [170, 520], [330, 350], [470, 490], [600, 420], [740, 530], [900, 400], [1040, 500], [1230, 330], [1400, 480], [1540, 390], [1720, 520]], floor: 720, body: "#3d566a", light: "#8399a0", snow: "#c3cbc4", mist: "#6d8593", dir: 1, amp: 30 }));
  return s;
}
function near() {
  const r = rng(52);
  let s = paint("paper2", K.mountains(r, { peaks: [[-120, 600], [60, 500], [230, 610], [420, 520], [560, 625], [800, 560], [1010, 640], [1180, 545], [1340, 620], [1500, 500], [1720, 600]], floor: 780, body: "#2a4156", light: "#5d7788", snow: "#a9b6b4", mist: "#4e687a", dir: 1, amp: 30 }));
  s += paint("paper2", K.forest(rng(6), -110, 1720, (x) => 712 + Math.sin(x / 170) * 14, 70, [46, 104], { dark: "#1d3040", mid: "#2b4355", light: "#46606f", snow: "#8fa1a4", snowy: 0.5 }));
  return s;
}
function halt() {
  const r = rng(77);
  let s = "";
  // hillside
  s += paint("drift", K.snowbank(rng(3), -120, 1720, 706, 14, 1000, "#91a5ab", { bumps: 7, shade: "#5f7989", light: "#c7cfc8" }));
  s += paint("paper2", K.forest(rng(16), -100, 460, (x) => 726 + x * 0.01, 11, [120, 210], { dark: "#182a38", mid: "#28404f", light: "#4a6573", snow: "#b9c3bf" }) + K.forest(rng(19), 1370, 1720, () => 730, 9, [130, 230], { dark: "#182a38", mid: "#28404f", light: "#4a6573", snow: "#b9c3bf" }));
  // warm light on the snow below the windows
  s += glow(1080, 740, 460, "#DBAF70", 0.55, 90);
  // ---- station house
  const wall = "#6b4a42", trim = "#d8c6a0";
  let b = "";
  // wings
  b += K.planks(r, 850, 590, 170, 130, "#5d4440", { size: 15 }) + K.planks(r, 1150, 590, 170, 130, "#5d4440", { size: 15 });
  b += poly([[838, 596], [858, 540], [1030, 540], [1030, 596]], "#333f4d") + poly([[1332, 596], [1312, 540], [1140, 540], [1140, 596]], "#333f4d");
  // central gable
  b += K.planks(r, 1000, 520, 170, 200, wall, { size: 17 });
  b += poly([[1000, 522], [1085, 432], [1170, 522]], dim(wall, 0.12));
  b += poly([[984, 528], [1085, 420], [1186, 528], [1172, 532], [1085, 440], [998, 532]], trim);
  // carved bargeboard
  for (let i = 0; i < 9; i++) { const t = i / 9; b += circle(990 + 95 * t, 534 - 101 * t, 4.4, trim) + circle(1180 - 95 * t, 534 - 101 * t, 4.4, trim); }
  // clock turret
  b += rect(1056, 356, 58, 78, dim(wall, 0.05)) + rect(1050, 350, 70, 8, trim) + rect(1050, 428, 70, 7, trim) + poly([[1042, 352], [1085, 268], [1128, 352]], "#333f4d") + line("M1085 268V240", gold, 3) + path(K.star4(1085, 236, 11, 0.25), gold);
  b += K.roofSnow(rng(2), [1042, 352], [1085, 270], [1128, 352], 9);
  b += K.roofSnow(rng(5), [984, 528], [1085, 420], [1186, 528], 12);
  b += path("M836 594Q838 572 852 540Q858 528 880 531L1010 530Q1018 548 1004 556Q980 568 960 558Q930 572 906 560Q880 574 860 590Q846 600 836 594Z", "#E7E8DF") + path("M1334 594Q1332 572 1318 540Q1312 528 1290 531L1160 530Q1152 548 1166 556Q1190 568 1210 558Q1240 572 1264 560Q1290 574 1310 590Q1324 600 1334 594Z", "#c9d2cd");
  // chimney
  b += rect(1236, 484, 26, 54, "#7d5348") + rect(1231, 478, 36, 9, trim) + path("M1229 480q18 -14 40 0Z", "#E7E8DF");
  // clock face
  b += circle(1085, 394, 25, gold) + circle(1085, 394, 21.5, "#f7ecd0");
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; b += line(`M${n(1085 + 17 * Math.sin(a))} ${n(394 - 17 * Math.cos(a))}L${n(1085 + 20 * Math.sin(a))} ${n(394 - 20 * Math.cos(a))}`, "#352026", i % 3 ? 1.2 : 2.4); }
  // windows and doors
  const win = (x, y, w, h, o = {}) => K.sash(x, y, w, h, { frame: "#3a2a2b", glowA: 0.42, ...o });
  b += win(872, 624, 30, 48, { person: 1 }) + win(920, 624, 30, 48) + win(968, 624, 22, 48) + win(1184, 624, 22, 48) + win(1220, 624, 30, 48) + win(1268, 624, 30, 48);
  b += win(1064, 470, 42, 38, { arch: 14, rows: 2 });
  b += path("M1048 720V632Q1085 596 1122 632V720Z", "#3a2a2b") + path("M1055 720V636Q1085 606 1115 636V720Z", "#3B5149") + line("M1085 616V720M1055 676H1115", "#24332f", 3) + path("M1060 672V640Q1072 624 1081 620V672ZM1110 672V640Q1098 624 1089 620V672Z", "#F3DFB6") + circle(1079, 690, 2.6, gold) + K.wreath(rng(7), 1085, 652, 13);
  // canopy on iron brackets
  b += poly([[826, 612], [1344, 612], [1356, 628], [814, 628]], "#33424f") + path("M812 626" + Array.from({ length: 34 }, (_, i) => `l8 11l8 -11`).join("") + "V624H812Z", trim) + path("M818 614Q940 594 1085 600T1352 614Q1300 610 1240 616Q1150 606 1085 614Q1000 606 930 617Q870 609 818 614Z", "#E7E8DF");
  for (const x of [838, 1000, 1170, 1332]) b += rect(x - 3, 628, 6, 94, "#20303a") + line(`M${x} 660Q${x - 4} 636 ${x - 22} 632M${x} 660Q${x + 4} 636 ${x + 22} 632`, "#20303a", 3) + rect(x - 7, 714, 14, 8, "#20303a");
  s += paint("paper2", b);
  s += paint("ink", K.signboard(1085, 577, 158, 26, "WINTERMERE HALT", { size: 15, c: "#24364a" }));
  // platform
  s += paint("paper2", poly([[740, 720], [1440, 720], [1490, 752], [690, 752]], "#c3ccc7") + rect(690, 752, 800, 24, "#54483f") + g(Array.from({ length: 30 }, (_, i) => rect(692 + i * 26.7, 754, 24, 20, i % 2 ? "#5f5148" : "#4a3f39"))) + path("M686 754Q720 742 800 750T1000 748T1200 751T1400 748T1494 754Q1480 764 1440 759T1300 762T1100 758T900 763T760 758T686 754Z", "#E7E8DF"));
  // platform furniture: lamps, trunk, bench, milk churn
  let f = "";
  for (const x of [770, 1410]) f += line(`M${x} 746V604`, "#1d2a33", 6) + line(`M${x - 14} 616Q${x} 600 ${x + 14} 616`, "#1d2a33", 3) + rect(x - 10, 738, 20, 10, "#1d2a33") + K.lamp(x, 586, 0.6, { arm: false });
  f += rect(1196, 716, 60, 28, "#7d5348", { rx: 3 }) + line("M1208 716V744M1244 716V744", gold, 3) + rect(1206, 698, 40, 19, "#3B5149", { rx: 2 }) + line("M1206 704H1246", gold, 2) + path("M1194 716q30 -10 64 0Z", "#E7E8DF");
  f += line("M892 744V722M948 744V722M886 722H954M890 712H950M890 702H950M892 722V700M948 722V700", "#3a2a2b", 4) + path("M886 721q30 -9 68 0Z", "#E7E8DF");
  s += paint("ink", f);
  return s;
}
function track() {
  const r = rng(5);
  let s = K.snowbank(rng(13), -120, 1720, 800, 5, 1000, "#a9b8ba", { bumps: 9, shade: "#6d8593", light: "#d9d9cb" });
  let t = "";
  for (let x = -100; x < 1710; x += 34) t += rect(x + r.r(-2, 2), 812, 20, 11, r() > 0.5 ? "#3f3835" : "#4d443f") + path(`M${x} 813q10 -6 20 0Z`, "#cfd6d0");
  t += rect(-120, 804, 1840, 5, "#20303a") + rect(-120, 803, 1840, 1.8, "#b9c3bf") + rect(-120, 809, 1840, 3, "#33424f");
  return paint("paper2", s) + paint("ink", t);
}
function front() {
  const snow = K.snowbank(rng(21), -120, 1720, 866, 16, 1000, "#c3cdc9", { bumps: 5, shade: "#7f96a0", light: "#e7e8df" });
  const o = { dark: "#0f1b26", mid: "#1d2f3c", light: "#3b5462", snow: "#c9d0ca", snowy: 1 };
  let s = paint("paper", K.pine(rng(1), 60, 912, 600, { ...o, w: 330, tiers: 11 }) + K.pine(rng(3), 1588, 930, 540, { ...o, w: 310, tiers: 10, dir: -1 }));
  s += paint("paper", K.pine(rng(4), 232, 916, 300, { ...o, w: 170, tiers: 8 }) + K.pine(rng(11), 1448, 920, 230, { ...o, w: 136, tiers: 7, dir: -1 }));
  // fingerpost
  s += paint("paper2", snow);
  s += paint("wood", rect(404, 640, 16, 254, "#5d4a41") + poly([[398, 640], [412, 622], [426, 640]], "#7d6250") + poly([[418, 664], [560, 664], [582, 684], [560, 704], [418, 704]], "#d8c6a0") + poly([[406, 716], [276, 716], [256, 734], [276, 752], [406, 752]], "#c4ae84"));
  s += paint("ink", K.text(490, 692, "SOMEWHERE WONDERFUL", 15, "#3a2a2b", { "letter-spacing": 0.8 }) + K.text(340, 740, "MONDAY", 18, "#3a2a2b", { "letter-spacing": 3 }) + path("M394 641Q412 612 430 641ZM418 666Q470 652 562 666Q520 670 480 667T418 666ZM278 718Q330 706 406 718Z", "#E7E8DF") + path("M382 896Q412 868 446 896Z", "#E7E8DF"));
  return s;
}
const puff = (seed) => () => {
  const r = rng(seed); let s = "";
  for (let i = 0; i < 9; i++) s += circle(80 + r.r(-34, 34), 82 + r.r(-26, 26), r.r(18, 34), "#8a979b", { opacity: 0.8 });
  for (let i = 0; i < 9; i++) s += circle(74 + r.r(-34, 30), 72 + r.r(-26, 20), r.r(14, 30), "#c9ccc2", { opacity: 0.85 });
  for (let i = 0; i < 6; i++) s += circle(68 + r.r(-26, 22), 62 + r.r(-20, 12), r.r(9, 20), "#efe9d8", { opacity: 0.8 });
  return paint("wash", s);
};
const train = () => paint("puppet", at(0, 0, coach(1)) + at(392, 0, coach(0)) + at(784, 0, tender()) + at(944, 0, engine()));
export default [
  { name: "station-sky", ...L, draw: sky, quality: 74 },
  { name: "station-moon", w: 220, h: 220, scale: 2, draw: moon },
  { name: "station-far", ...L, draw: far, quality: 76 },
  { name: "station-near", ...L, draw: near, quality: 78 },
  { name: "station-halt", ...L, draw: halt, scale: 1.4 },
  { name: "station-track", ...L, y: 780, h: 150, draw: track },
  { name: "station-front", ...L, draw: front, scale: 1.3 },
  { name: "train", w: 1370, h: 230, scale: 1.6, draw: train },
  { name: "wheel-big", x: -40, y: -40, w: 80, h: 80, scale: 2, draw: () => paint("puppet", wheel(36)) },
  { name: "wheel-small", x: -26, y: -26, w: 52, h: 52, scale: 2, draw: () => paint("puppet", wheel(22, "#4d3a38", 8)) },
  { name: "puff-1", w: 160, h: 160, draw: puff(1) },
  { name: "puff-2", w: 160, h: 160, draw: puff(2) },
  { name: "puff-3", w: 160, h: 160, draw: puff(3) },
];
