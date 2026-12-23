// Act IV. The village at the top of the world, built like a toy theatre: every house its own cut-out.
import * as K from "./kit.mjs";
const { rng, mix, lit, dim, path, line, circle, ellipse, rect, g, at, poly, lin, rad, glow, paint, n, PAL, clip } = K;
const [red, clay, honey, sage, milk] = PAL.pole;
const L = { x: -80, y: -30, w: 1760, h: 960 };
const brass = "#C6A36C", roof = "#3d4a58", snow = "#F0E9DA", snowS = "#c3cfcd", frameC = "#4a302c";
const win = (x, y, w, h, o = {}) => K.sash(x, y, w, h, { frame: frameC, glowA: 0.3, snow, light: honey, ...o });
const roofTiles = (l, a, r, c = roof, seed = 1) => {
  const d = `M${l}L${a}L${r}Z`, [ax, ay] = a, [lx, ly] = l, [rx] = r; let t = "";
  for (let y = ay; y < ly; y += 11) t += line(`M${lx} ${y}` + Array.from({ length: Math.ceil((rx - lx) / 12) }, () => "q6 7 12 0").join(""), dim(c, 0.4), 1.6, { opacity: 0.7 });
  return path(d, lin([[0, lit(c, 0.16)], [1, dim(c, 0.15)]])) + clip(`<path d="${d}"/>`, t);
};
const stone = (r, x, y, w, h, c) => { let s = rect(x, y, w, h, c); for (let yy = y; yy < y + h; yy += 15) { let xx = x + (((yy - y) / 15) % 2 ? -14 : 0); while (xx < x + w) { const ww = r.r(22, 36); s += rect(Math.max(x, xx) + 1, yy + 1, Math.min(ww, x + w - Math.max(x, xx)) - 2, 13, r() > 0.5 ? lit(c, r.r(0, 0.14)) : dim(c, r.r(0, 0.14)), { rx: 3 }); xx += ww; } } return clip(rect(x, y, w, h, "#000"), s); };
const door = (x, y, w, h, c, seed = 7) => path(`M${x - 5} ${y}V${y - h + w * 0.4}Q${x + w / 2} ${y - h - w * 0.32} ${x + w + 5} ${y - h + w * 0.4}V${y}Z`, frameC) + path(`M${x} ${y}V${y - h + w * 0.42}Q${x + w / 2} ${y - h - w * 0.18} ${x + w} ${y - h + w * 0.42}V${y}Z`, lin([[0, lit(c, 0.15)], [1, dim(c, 0.2)]])) + line(`M${x + w / 2} ${y}V${y - h + 2}`, dim(c, 0.5), 2) + circle(x + w * 0.62, y - h * 0.42, 2.4, brass) + K.wreath(rng(seed), x + w / 2, y - h * 0.68, w * 0.2) + path(`M${x - 12} ${y + 2}q${w / 2 + 12} -11 ${w + 24} 0Z`, snow);
const chimney = (x, y, w, h, c = "#8a564a") => rect(x, y - h, w, h, c) + rect(x - 4, y - h - 6, w + 8, 9, lit(c, 0.2)) + path(`M${x - 6} ${y - h - 5}q${w / 2 + 6} -15 ${w + 12} 0Z`, snow);

// Every building is drawn with its doorstep at (0,0).
function factory() {
  const r = rng(1); let s = "";
  s += chimney(-152, -196, 26, 88) + chimney(-112, -196, 20, 60);
  s += K.planks(r, -170, -176, 340, 176, "#9c5148", { size: 16 });
  s += roofTiles([-186, -172], [-86, -236], [14, -172]) + roofTiles([-14, -172], [84, -236], [186, -172]);
  s += K.roofSnow(rng(2), [-186, -172], [-86, -238], [14, -172], 11, snow, snowS) + K.roofSnow(rng(3), [-14, -172], [84, -238], [186, -172], 11, snow, snowS);
  // central tower with the big winding key
  s += K.planks(rng(4), -46, -270, 92, 270, "#a85d4c", { size: 15 }) + roofTiles([-60, -266], [0, -344], [60, -266]) + K.roofSnow(rng(5), [-60, -266], [0, -346], [60, -266], 10, snow, snowS);
  s += line("M0 -346V-372", brass, 4) + g(`<path d="M0 -372q-30 6 -28 -16q2 -18 28 -4q26 -14 28 4q2 22 -28 16Z M-19 -386a7 6 0 1 0 14 0a7 6 0 1 0 -14 0Z M5 -386a7 6 0 1 0 14 0a7 6 0 1 0 -14 0Z" fill="${brass}" fill-rule="evenodd"/>`);
  s += circle(0, -222, 31, brass) + circle(0, -222, 26, "#4a302c");
  s += win(-156, -142, 34, 52, { rows: 3 }) + win(-108, -142, 34, 52, { rows: 3, person: 1 }) + win(76, -142, 34, 52, { rows: 3 }) + win(124, -142, 34, 52, { rows: 3 });
  s += win(-104, -214, 26, 26, { arch: 9, rows: 2 }) + win(72, -214, 26, 26, { arch: 9, rows: 2 });
  s += door(-24, 0, 48, 82, "#54705f");
  // parcel chute and display window
  s += path("M88 -62h72v46h-72Z", frameC) + rect(92, -58, 64, 38, honey) + at(108, -20, K.giftBox(0, 0, 22, 18, red, milk)) + at(136, -20, K.giftBox(0, 0, 26, 24, sage, honey, { pattern: 3 })) + path("M82 -62h84l8 14h-100Z", red) + g([0, 1, 2, 3].map((i) => path(`M${88 + i * 21} -62h10l2 14h-12Z`, milk)));
  s += line("M-160 -66q34 -10 66 6t60 4", brass, 6) + circle(-96, -61, 8, brass);
  s += K.garland(rng(6), -46, -178, 46, -178, 16, { size: 6, density: 9 });
  s += path("M-184 2q90 -14 184 -4t186 4Z", snow);
  return paint("paper2", s) + paint("ink", K.signboard(0, -164, 176, 34, "", { c: "#54705f" }) + K.text(0, -168, "THE DEPARTMENT OF", 10, milk, { "letter-spacing": 1.8 }) + K.text(0, -154, "IMPOSSIBLE GIFTS", 14, honey, { "letter-spacing": 1.6 }));
}
function theatre() {
  let s = "";
  const wall = "#d9b98c";
  s += path("M-92 -214Q-92 -306 0 -312Q92 -306 92 -214Z", lin([[0, lit("#54705f", 0.35)], [0.5, "#54705f"], [1, dim("#54705f", 0.35)]], 0, 0, 1, 0)) + line("M-60 -214Q-56 -290 0 -312M60 -214Q56 -290 0 -312M-24 -214Q-22 -290 0 -312M24 -214Q22 -290 0 -312", brass, 2.4) + path("M-86 -246Q-74 -314 0 -316Q74 -314 86 -246Q70 -262 52 -254Q38 -272 16 -260Q-2 -276 -20 -260Q-40 -272 -56 -254Q-72 -264 -86 -246Z", snow);
  s += rect(-13, -336, 26, 24, wall) + path("M-18 -336Q0 -362 18 -336Z", "#54705f") + line("M0 -352V-370", brass, 3) + path("M-10 -372q10 -14 10 0q8 -12 10 2q-10 8 -20 -2Z", brass);
  s += rect(-160, -184, 320, 184, lin([[0, lit(wall, 0.2)], [1, dim(wall, 0.12)]])) + rect(-168, -192, 336, 12, lit(wall, 0.4)) + rect(-106, -222, 212, 34, wall) + rect(-112, -228, 224, 8, lit(wall, 0.4));
  s += path("M-172 -190Q-140 -202 -108 -194L-104 -190ZM172 -190Q140 -202 108 -194L104 -190ZM-116 -226Q0 -240 116 -226Z", snow);
  for (const x of [-150, -106, 82, 126]) s += rect(x, -170, 24, 158, lin([[0, dim(wall, 0.2)], [0.35, lit(wall, 0.5)], [1, dim(wall, 0.25)]], 0, 0, 1, 0)) + line(`M${x + 7} -166V-16M${x + 13} -166V-16M${x + 19} -166V-16`, dim(wall, 0.35), 1.1) + rect(x - 4, -176, 32, 9, lit(wall, 0.4)) + rect(x - 4, -14, 32, 12, wall);
  // open stage door glowing with curtain
  s += path("M-70 0V-108Q0 -160 70 -108V0Z", frameC) + path("M-63 0V-104Q0 -152 63 -104V0Z", lin([[0, "#7b2f35"], [1, red]])) + g([0, 1, 2, 3, 4, 5, 6].map((i) => line(`M${-54 + i * 18} 0V-136`, dim(red, 0.45), 3, { opacity: 0.7 }))) + path("M-22 0V-84Q0 -104 22 -84V0Z", "#F3DFB6") + glow(0, -40, 90, "#F3DFB6", 0.55);
  // posters
  for (const x of [-135, 111]) s += rect(x - 1, -134, 26, 40, "#4a302c") + rect(x + 1, -132, 22, 36, x < 0 ? red : "#3d4a58") + circle(x + 12, -118, 6, milk) + line(`M${x + 5} -104h14M${x + 7} -100h10`, milk, 1.4);
  for (let i = 0; i < 17; i++) { const x = -128 + i * 16; s += circle(x, -181, 3, "#fff0c9") + glow(x, -181, 9, "#fff0c9", 0.5); }
  s += K.garland(rng(12), -70, -112, 70, -112, 30, { size: 7, density: 9 });
  s += path("M-186 4L-172 -6H172L186 4Z", lit(wall, 0.3)) + path("M-196 6q90 -12 196 -4t196 4Z", snow);
  return paint("paper2", s) + paint("ink", K.signboard(0, -204, 190, 30, "", { c: red }) + K.text(0, -207, "THE TERRIBLY SERIOUS", 10, milk, { "letter-spacing": 2 }) + K.text(0, -194, "ORCHESTRA", 14, honey, { "letter-spacing": 4 }));
}
function post() {
  const r = rng(21); let s = "";
  const c = "#728A73";
  s += rect(-62, -170, 124, 170, lin([[0, lit(c, 0.18)], [1, dim(c, 0.14)]]));
  // stepped gable
  s += path("M-70 -168H-70V-186H-50V-208H-30V-230H-12V-250H12V-230H30V-208H50V-186H70V-168Z", lit(c, 0.05)) + line("M-70 -186H-50V-208H-30V-230H-12V-250H12V-230H30V-208H50V-186H70", milk, 4);
  s += path("M-74 -186q12 -14 26 0ZM-54 -208q12 -14 26 0ZM-34 -230q12 -13 24 0ZM-16 -250q16 -18 32 0ZM10 -230q12 -13 24 0ZM28 -208q12 -14 26 0ZM48 -186q12 -14 26 0Z", snow);
  s += win(-12, -216, 24, 30, { arch: 10, rows: 2 }) + win(-48, -148, 28, 40) + win(20, -148, 28, 40, { person: 1 });
  s += door(-50, 0, 40, 72, red, 3);
  // enormous letterbox
  s += path("M10 0V-70Q10 -88 30 -88Q50 -88 50 -70V0Z", red) + rect(17, -66, 26, 6, "#3a1d20") + path("M20 -70l22 -4l2 12l-22 4Z", milk) + rect(6, -6, 48, 6, dim(red, 0.3)) + path("M8 -80q22 -20 44 0Z", snow);
  s += line("M62 -128h26", frameC, 4) + at(80, -112, rect(-19, -12, 38, 25, milk) + line("M-19 -12L0 4L19 -12", red, 2.4) + circle(0, 3, 4, red));
  s += path("M-78 2q70 -11 150 0Z", snow);
  return paint("paper2", s) + paint("ink", K.signboard(0, -92 - 74, 116, 18, "POST OFFICE", { size: 12, c: "#3d4a58" }));
}
function bakery() {
  let s = "";
  const c = "#a9693f", ice = "#fff6e6";
  s += chimney(34, -150, 24, 56, "#c98d5c");
  s += path("M-76 0V-110Q-78 -120 -66 -120H66Q78 -120 76 -110V0Z", lin([[0, lit(c, 0.18)], [1, dim(c, 0.15)]])) + path("M-94 -108L0 -206L94 -108Q98 -96 84 -98L0 -184L-84 -98Q-98 -96 -94 -108Z", dim(c, 0.2)) + poly([[-84, -104], [0, -190], [84, -104]], lit(c, 0.05));
  // royal icing roof
  s += path("M-98 -104Q-104 -120 -90 -126L-8 -210Q0 -218 8 -210L90 -126Q104 -120 98 -104Q92 -86 82 -100Q76 -84 66 -106Q60 -92 50 -118Q44 -104 36 -134Q28 -120 22 -150Q12 -136 0 -166Q-12 -136 -22 -150Q-28 -120 -36 -134Q-44 -104 -50 -118Q-60 -92 -66 -106Q-76 -84 -82 -100Q-92 -86 -98 -104Z", ice);
  [[-66, -122, red], [-40, -150, honey], [-14, -180, sage], [14, -180, red], [40, -150, sage], [66, -122, honey]].forEach(([x, y, k]) => { s += circle(x, y, 7.5, k) + circle(x - 2, y - 2, 2.4, lit(k, 0.6)); });
  s += circle(0, -128, 13, red) + g([0, 1, 2, 3, 4, 5].map((i) => `<path transform="rotate(${i * 60} 0 -128)" d="M0 -128Q5 -138 0 -141Q-5 -138 0 -128Z" fill="${ice}"/>`));
  s += win(-58, -84, 34, 40, { arch: 10 }) + win(24, -84, 34, 40, { arch: 10 }) + door(-18, 0, 36, 66, "#7b3f35", 5);
  s += line("M-76 -8q8 -10 16 0t16 0t16 0", ice, 4) + line("M28 -8q8 -10 16 0t16 0t16 0", ice, 4) + line("M-74 -108V-14M74 -108V-14", ice, 3, { "stroke-dasharray": "2 8" });
  // pretzel sign
  s += line("M-76 -66h-26", frameC, 4) + line("M-100 -62V-50", frameC, 2) + line("M-112 -24q-10 -24 12 -24t12 24M-114 -34q22 2 20 14M-86 -34q-22 2 -20 14", "#c98d4c", 5.5);
  // candy canes
  for (const x of [-90, 90]) s += line(`M${x} 0V-34q0 -12 ${x < 0 ? -10 : 10} -12`, ice, 7) + line(`M${x} 0V-34q0 -12 ${x < 0 ? -10 : 10} -12`, red, 7, { "stroke-dasharray": "5 7", "stroke-linecap": "butt" });
  s += path("M-104 3q100 -12 208 0Z", snow);
  return paint("paper2", s) + paint("ink", K.signboard(0, -100, 92, 17, "GINGERBREAD", { size: 11, c: "#7b3f35" }));
}
function globes() {
  let s = "";
  const c = "#7d8fa0";
  s += circle(0, -198, 60, rad([[0, "#d8e6e2", 0.92], [0.6, "#93b3bb", 0.92], [1, "#557d8d", 0.95]], 0.4, 0.35, 0.7)) + clip(`<circle cx="0" cy="-198" r="57"/>`, path("M-70 -172Q0 -192 70 -172V-130H-70Z", snow) + K.pine(rng(4), -24, -168, 46, { tiers: 5 }) + K.pine(rng(5), 26, -168, 34, { tiers: 5 }) + rect(-8, -186, 20, 18, red) + poly([[-12, -186], [2, -200], [16, -186]], roof) + g(Array.from({ length: 16 }, (_, i) => circle(-50 + ((i * 37) % 100), -246 + ((i * 53) % 70), 1.8, "#fff")))) + path("M-42 -220A46 46 0 0 1 -14 -244Q-30 -230 -34 -210Z", "#fff", { opacity: 0.55 }) + circle(0, -198, 59, "none", { stroke: brass, "stroke-width": 3 });
  s += path("M-46 -160H46L56 -140H-56Z", brass) + rect(-60, -142, 120, 10, dim(brass, 0.25));
  s += rect(-66, -134, 132, 134, lin([[0, lit(c, 0.2)], [1, dim(c, 0.2)]])) + path("M-76 -132H76V-124H-76Z", milk) + path("M-78 -132q38 -14 76 -5t80 5Z", snow);
  // bow window of tiny globes
  s += rect(-54, -106, 66, 66, frameC) + rect(-50, -102, 58, 58, honey) + glow(-21, -72, 60, honey, 0.4) + line("M-50 -73H8", frameC, 3) + g([[-38, -84], [-20, -84], [-3, -84], [-38, -54], [-20, -54], [-3, -54]].map(([x, y], i) => circle(x, y, 7, "#bcd3d2") + rect(x - 6, y + 5, 12, 5, i % 2 ? red : "#54705f") + poly([[x - 3, y + 4], [x, y - 4], [x + 3, y + 4]], "#54705f"))) + path("M-58 -112h74l6 12h-86Z", red) + g([0, 1, 2, 3].map((i) => path(`M${-54 + i * 19} -112h9l1 12h-11Z`, milk)));
  s += door(24, 0, 34, 70, "#54705f", 6) + path("M-80 3q80 -12 162 0Z", snow);
  return paint("paper2", s) + paint("ink", K.signboard(0, -119, 104, 17, "SNOW GLOBES", { size: 12, c: "#3d4a58" }));
}
function lost() {
  let s = "";
  const c = "#b58a5e", r = rng(31);
  // a house that has slightly misplaced itself
  let b = K.planks(r, -58, -126, 116, 126, c, { size: 15 });
  b += roofTiles([-74, -122], [6, -218], [76, -122], "#5a4654") + K.roofSnow(rng(32), [-74, -122], [6, -220], [76, -122], 11, snow, snowS);
  b += line("M44 -176V-222", frameC, 5) + path("M10 -218Q14 -254 44 -258Q74 -254 78 -218Q70 -226 61 -218Q53 -226 44 -218Q35 -226 27 -218Q18 -226 10 -218Z", red) + line("M44 -258Q28 -240 27 -218M44 -258Q60 -240 61 -218M44 -258v-7", dim(red, 0.4), 1.6);
  b += win(-6, -178, 24, 26, { arch: 9, rows: 2 }) + at(-32, -78, win(-15, -20, 30, 38), 1, -9) + at(34, -86, win(-13, -17, 26, 32, { person: 1 }), 1, 11);
  b += door(-14, 0, 34, 62, "#5a4654", 9);
  b += line("M-70 -108V-60q0 14 12 14", frameC, 5);
  s += `<g transform="rotate(4)">${b}</g>`;
  // things left outside
  s += rect(-82, -18, 26, 16, "#8a564a", { rx: 2 }) + line("M-76 -18v-5h12v5", "#4a302c", 2.4) + path("M62 -2q-4 -18 6 -18t6 18Z", red) + path("M76 -2q-2 -12 5 -12t5 12Z", honey);
  s += path("M-94 3q90 -12 190 0Z", snow);
  return paint("paper2", s) + paint("ink", at(2, -108, K.signboard(0, 0, 104, 19, "LOST &amp; FOUND", { size: 13, c: "#54705f" }), 1, -3));
}
function tower() {
  let s = "";
  const c = "#8a6a5a";
  s += stone(rng(41), -46, -300, 92, 300, c) + stone(rng(42), -60, -70, 120, 70, dim(c, 0.12)) + path("M-66 -70h132l-10 -12h-112Z", lit(c, 0.3)) + path("M-68 -72q66 -14 136 0Z", snow);
  s += rect(-58, -400, 116, 104, lit(c, 0.1)) + rect(-66, -300, 132, 10, honey) + rect(-66, -406, 132, 10, honey) + path("M-68 -302q30 -8 66 -3t70 3Z", snow);
  s += roofTiles([-72, -404], [0, -510], [72, -404], "#54705f") + K.roofSnow(rng(43), [-72, -404], [0, -512], [72, -404], 12, snow, snowS) + line("M0 -512V-544", brass, 4) + path(K.starN(0, -556, 16), brass) + glow(0, -556, 44, honey, 0.6);
  for (const x of [-58, 58]) s += poly([[x - 9, -404], [x, -436], [x + 9, -404]], "#54705f") + circle(x, -438, 4, brass);
  // face
  s += circle(0, -349, 45, brass) + circle(0, -349, 39, "#fdf0d0") + glow(0, -349, 90, honey, 0.45);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; s += line(`M${n(31 * Math.sin(a))} ${n(-349 - 31 * Math.cos(a))}L${n(36 * Math.sin(a))} ${n(-349 - 36 * Math.cos(a))}`, "#4a302c", i % 3 ? 1.7 : 3.6); }
  s += win(-12, -258, 24, 46, { arch: 12 }) + win(-12, -176, 24, 46, { arch: 12 }) + door(-22, 0, 44, 60, "#7b3f35", 11);
  s += K.garland(rng(44), -58, -296, 58, -296, 24, { size: 7, density: 9 });
  return paint("paper2", s);
}
function halt() {
  let s = "";
  s += K.planks(rng(51), -96, -92, 192, 92, "#8a564a", { size: 14 }) + roofTiles([-116, -88], [0, -156], [116, -88]) + K.roofSnow(rng(52), [-116, -88], [0, -158], [116, -88], 11, snow, snowS);
  s += rect(-16, -196, 32, 50, "#8a564a") + roofTiles([-24, -194], [0, -236], [24, -194]) + K.roofSnow(rng(53), [-24, -194], [0, -238], [24, -194], 7, snow, snowS) + circle(0, -174, 11, brass) + circle(0, -174, 8.5, "#fdf0d0") + line("M0 -174V-180M0 -174L4 -171", frameC, 1.6);
  s += win(-82, -66, 24, 36) + win(-48, -66, 24, 36, { person: 1 }) + win(24, -66, 24, 36) + win(58, -66, 24, 36) + door(-17, 0, 34, 60, "#54705f", 13);
  s += path("M-124 4L-112 -8H112L124 4Z", "#b9a183") + path("M-128 5q120 -14 256 0Z", snow);
  return paint("paper2", s) + paint("ink", K.signboard(0, -100, 118, 19, "NORTH POLE", { size: 13, c: "#3d4a58" }));
}
// carousel: a base with poles, then the canopy, so horses can ride between
const carouselBase = () => paint("paper2", ellipse(0, -8, 104, 17, dim(red, 0.2)) + ellipse(0, -14, 104, 16, honey) + ellipse(0, -16, 96, 13, "#a9693f") + rect(-20, -118, 40, 102, lin([[0, dim(sage, 0.2)], [0.4, lit(sage, 0.4)], [1, dim(sage, 0.3)]], 0, 0, 1, 0)) + g([0, 1, 2].map((i) => ellipse(0, -36 - i * 30, 13, 11, honey) + ellipse(0, -36 - i * 30, 9, 8, "#d8e6e2"))) + path("M-112 -2q110 -8 224 0v6h-224Z", snow));
function carouselTop() {
  let s = "";
  for (let i = 0; i < 10; i++) { const x0 = -110 + i * 22, x1 = x0 + 22; s += poly([[0, -188], [x0, -122], [x1, -122]], i % 2 ? milk : red); }
  s += path("M-114 -124" + Array.from({ length: 10 }, () => "q11.4 20 22.8 0").join("") + "V-134H-114Z", honey) + rect(-114, -134, 228, 9, lit(honey, 0.3));
  for (let i = 0; i < 12; i++) s += circle(-105 + i * 19, -129, 2.6, "#fff6df");
  s += path("M-92 -142Q-50 -176 0 -196Q50 -176 92 -142Q70 -150 56 -146Q40 -160 22 -152Q0 -166 -20 -152Q-42 -160 -56 -146Q-74 -150 -92 -142Z", snow, { opacity: 0.93 }) + line("M0 -192V-212", brass, 3) + path("M0 -212L22 -205L0 -198Z", red);
  return paint("paper2", s);
}
const horse = (c, sad) => () => paint("puppet", line("M20 -34V34", brass, 3) + path("M-2 14Q-6 2 4 -2L26 -4Q32 -14 36 -20Q40 -26 46 -22L52 -14L44 -10Q40 2 36 8L38 14L44 24L39 26L31 14L12 13L4 26L-1 23L4 12Z", c) + path("M4 -1Q-8 0 -8 14Q-3 10 2 8Z", honey) + path("M30 -10Q32 -20 40 -24L36 -26Q26 -18 26 -6Z", honey) + path("M10 -4H24L22 5H12Z", sad) + circle(44, -17, 1.4, "#2a1a1a"));
// ---- people of the village, side view, facing right ----
function elf(hat, coat) {
  return () => paint("puppet", path("M12 58h9v8h-11ZM24 58h9v8h-7Z", "#4a302c") + path("M8 60Q8 34 21 32Q35 34 36 60Z", coat) + rect(8, 48, 28, 4, "#4a302c") + circle(23, 24, 9.5, "#e3b48f") + circle(28, 26, 2.4, "#cf8d72") + circle(27, 22, 1.3, "#2a1a1a") + path("M10 22Q12 2 26 -4Q18 4 34 18Q24 12 10 22Z", hat) + circle(26, -4, 3.4, milk) + path("M10 23Q22 14 35 18L35 21Q22 18 11 27Z", milk) + path("M24 38q10 2 12 9l-4 2q-6 -6 -10 -5Z", dim(coat, 0.2)));
}
const elfGift = (hat, coat) => () => elf(hat, coat)() + paint("puppet", at(40, 52, K.giftBox(0, 0, 18, 14, honey, red)));
const pigeon = () => paint("puppet", path("M4 20Q10 8 24 10Q30 2 38 6L44 10L38 12Q36 26 20 28Q8 28 0 34Z", "#dfe3dc") + path("M10 18Q20 12 28 18Q20 28 6 28Z", "#a9b8ba") + circle(37, 8, 1.2, "#2a1a1a") + rect(36, 11, 12, 8, milk) + line("M36 11l6 4l6 -4", red, 1));

const sky = () => paint("sky", rect(-120, -60, 1840, 1040, lin([[0, "#26344c"], [0.18, "#4a5268"], [0.33, "#94737a"], [0.44, "#cf9478"], [0.55, "#e9bd8c"], [0.75, "#eccf9f"]]))) + glow(800, 470, 760, "#f3dfb6", 0.5, 300) + K.stars(rng(91), 130, -70, 1670, -20, 230, "#f3e8cf") +
  paint("sky", g([[220, 150, 520, 44], [1330, 120, 560, 50], [760, 220, 700, 46], [60, 290, 460, 40], [1540, 280, 420, 44]].map(([x, y, w, h], i) => K.cloud(rng(92 + i), x, y + 8, w, h, "#5f6c7e", 0.45) + K.cloud(rng(92 + i), x + 8, y, w * 0.95, h, "#c49a88", 0.5) + K.cloud(rng(97 + i), x + 40, y - 3, w * 0.55, h * 0.5, "#efc9a0", 0.5))));
const hills = () => paint("wash", K.mountains(rng(101), { peaks: [[-120, 420], [40, 300], [210, 400], [380, 250], [560, 400], [700, 320], [830, 400], [1010, 260], [1190, 400], [1360, 290], [1520, 390], [1720, 300], [1760, 340]], floor: 560, body: "#7e8b98", light: "#dcbf9f", snow: "#f3e2c8", mist: "#e8c9a0", dir: 1, amp: 28 })) +
  paint("paper2", K.forest(rng(102), -110, 1720, (x) => 500 + 14 * Math.sin(x / 200), 74, [46, 104], { dark: "#465a5b", mid: "#5f7670", light: "#93a08a", snow: "#efe2cb", snowy: 0.7 }));
const lantern = (x, y, h = 84) => line(`M${x} ${y}V${y - h}`, "#3a302e", 5) + line(`M${x} ${y - h}q0 -12 12 -12`, "#3a302e", 3.5) + rect(x - 7, y - 6, 14, 6, "#3a302e") + K.lamp(x + 12, y - h + 14, 0.34, { arm: false, brass });
function back() {
  // upper terrace
  let s = paint("drift", K.snowbank(rng(111), -120, 1720, 512, 10, 1000, "#e6dccb", { bumps: 8, shade: "#bcc5c2", light: "#fbf1dd" }));
  s += paint("ink", g(Array.from({ length: 60 }, (_, i) => circle(150 + i * 23 + (i % 3) * 5, 540 + (i % 4) * 5, 3 + (i % 3), "#cdbfa9", { opacity: 0.8 }))));
  return s;
}
function mid() {
  let s = paint("drift", K.snowbank(rng(121), -120, 1720, 640, 9, 1000, "#ece1ce", { bumps: 7, shade: "#c3c8c2", light: "#fff6e4" }));
  // steps between terraces
  for (const x of [480, 1120]) s += paint("paper2", g([0, 1, 2, 3, 4].map((i) => rect(x - 38 - i * 5, 596 + i * 11, 76 + i * 10, 11, i % 2 ? "#b9a48a" : "#cbb89c") + path(`M${x - 40 - i * 5} ${597 + i * 11}q${38 + i * 5} -5 ${80 + i * 10} 0Z`, snow))));
  s += paint("ink", lantern(420, 652) + g(lantern(1180, 652)) + lantern(650, 640, 70) + lantern(950, 640, 70));
  return s;
}
function ground() {
  let s = paint("drift", K.snowbank(rng(131), -120, 1720, 742, 7, 1000, "#f3e8d4", { bumps: 6, shade: "#cfcfc4", light: "#fffaec" }));
  // the skating pond and a path of warm light
  s += glow(800, 770, 420, honey, 0.4, 70) + glow(260, 760, 260, honey, 0.35, 44) + glow(1340, 760, 260, honey, 0.35, 44);
  // toy railway loop
  let t = ""; for (let x = -100; x < 1710; x += 22) t += rect(x, 842, 12, 9, "#8a6a5a"); t += rect(-120, 838, 1840, 3.6, "#5a4a48") + rect(-120, 847, 1840, 3, "#5a4a48");
  return s + paint("ink", t);
}
function front() {
  const o = { dark: "#22343a", mid: "#3b5149", light: "#6f8672", snow: "#efe5d1", snowy: 1 };
  let s = paint("paper", K.pine(rng(141), 34, 930, 330, { ...o, tiers: 9 }) + K.pine(rng(142), 1572, 930, 360, { ...o, tiers: 9 }));
  s += paint("drift", K.snowbank(rng(143), -120, 1720, 884, 10, 1000, "#dfd8c8", { bumps: 5, shade: "#aeb9b8", light: "#f6ecd9" }));
  // a snowman with opinions, letters in hand
  return s;
}
const snowman = () => paint("puppet", circle(50, 118, 36, "#f6efe0") + circle(50, 70, 26, "#f9f3e6") + circle(50, 34, 19, "#fbf6ea") + path("M50 82A36 36 0 0 1 84 128A36 36 0 0 1 50 154Q74 130 60 90Z", "#b9c4c4", { opacity: 0.5 }) + rect(30, 12, 40, 6, "#2c2a34", { rx: 2 }) + rect(37, -10, 26, 24, "#2c2a34") + rect(37, 6, 26, 5, red) + path("M50 36l24 5l-24 4Z", "#c9743c") + circle(43, 30, 2.4, "#2c2a34") + circle(57, 30, 2.4, "#2c2a34") + line("M38 24l8 3M62 24l-8 3", "#2c2a34", 2) + line("M42 46q8 -6 15 0", "#2c2a34", 2) + path("M32 50Q50 60 68 50L69 58Q50 68 31 58Z", red) + path("M60 58l10 26l-11 2l-6 -24Z", red) + circle(50, 74, 2.4, "#2c2a34") + circle(50, 86, 2.4, "#2c2a34") + line("M26 72L4 54M8 58l-8 2M76 72L98 60M94 62l5 8", "#5d4a41", 4) + rect(-10, 34, 24, 30, milk, { transform: "rotate(-12 0 50)" }) + line("M-6 44h14M-6 49h12M-6 54h14", red, 1.4, { transform: "rotate(-12 0 50)" }));
// The great tree, undressed. Drawn once and used in the square and in the workshop.
export const tree = () => paint("paper2", rect(-24, -60, 48, 62, "#6e4334") + K.pine(rng(151), 0, -34, 620, { w: 440, tiers: 9, dark: "#22393a", mid: "#35524b", light: "#5f7f68", snow: "#efe5d1", snowy: 0.55 }) + path("M-120 4Q0 -38 120 4Z", snow));
const toyTrain = () => {
  let s = "";
  s += rect(0, 22, 44, 18, red) + rect(4, 8, 18, 16, sage) + rect(0, 5, 26, 5, honey) + rect(34, 10, 7, 13, "#3d4a58") + rect(32, 7, 11, 5, honey) + rect(8, 12, 9, 8, "#fdf0d0") + rect(44, 30, 5, 7, honey);
  for (const [x, c, b] of [[-48, honey, sage], [-96, sage, red], [-144, red, honey]]) s += rect(x, 24, 42, 16, c) + at(x + 14, 24, K.giftBox(0, 0, 14, 12, b, milk)) + at(x + 30, 24, K.giftBox(0, 0, 10, 15, dim(c, 0.3), honey)) + rect(x + 42, 34, 6, 3, "#4a302c");
  for (const x of [8, 22, 36, -40, -16, -88, -64, -136, -112]) s += circle(x, 41, 6, "#3a302e") + circle(x, 41, 2.6, honey);
  return paint("puppet", s);
};
export const BUILDINGS = { factory, theatre, post, bakery, globes, lost, tower, halt };
export default [
  { name: "village-sky", ...L, draw: sky, quality: 74 },
  { name: "village-hills", ...L, draw: hills, quality: 78 },
  { name: "village-back", ...L, draw: back, quality: 78 },
  { name: "village-mid", ...L, draw: mid, quality: 80 },
  { name: "village-ground", ...L, draw: ground, quality: 80 },
  { name: "village-front", ...L, draw: front, scale: 1.3 },
  { name: "b-factory", x: -210, y: -412, w: 420, h: 424, draw: factory, scale: 1.6 },
  { name: "b-theatre", x: -206, y: -384, w: 412, h: 398, draw: theatre, scale: 1.6 },
  { name: "b-post", x: -90, y: -276, w: 200, h: 288, draw: post, scale: 1.6 },
  { name: "b-bakery", x: -124, y: -226, w: 236, h: 238, draw: bakery, scale: 1.6 },
  { name: "b-globes", x: -92, y: -268, w: 186, h: 280, draw: globes, scale: 1.6 },
  { name: "b-lost", x: -104, y: -274, w: 214, h: 286, draw: lost, scale: 1.6 },
  { name: "b-tower", x: -90, y: -604, w: 180, h: 616, draw: tower, scale: 1.6 },
  { name: "b-halt", x: -136, y: -250, w: 272, h: 264, draw: halt, scale: 1.6 },
  { name: "carousel-base", x: -120, y: -126, w: 240, h: 138, draw: carouselBase, scale: 1.6 },
  { name: "carousel-top", x: -120, y: -218, w: 240, h: 112, draw: carouselTop, scale: 1.6 },
  { name: "horse-1", x: -14, y: -38, w: 72, h: 78, draw: horse(milk, red), scale: 2 },
  { name: "horse-2", x: -14, y: -38, w: 72, h: 78, draw: horse("#c98d6a", sage), scale: 2 },
  { name: "elf-1", x: 0, y: -12, w: 54, h: 82, draw: elf(red, sage), scale: 2 },
  { name: "elf-2", x: 0, y: -12, w: 54, h: 82, draw: elfGift("#54705f", clay), scale: 2 },
  { name: "elf-3", x: 0, y: -12, w: 54, h: 82, draw: elf(honey, red), scale: 2 },
  { name: "pigeon", w: 54, h: 38, draw: pigeon, scale: 2 },
  { name: "snowman", x: -20, y: -16, w: 124, h: 176, draw: snowman, scale: 2 },
  { name: "great-tree", x: -240, y: -676, w: 480, h: 690, draw: tree, scale: 1.7 },
  { name: "toy-train", x: -150, y: 0, w: 204, h: 52, draw: toyTrain, scale: 2 },
];
