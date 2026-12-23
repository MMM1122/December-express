// The Terribly Serious Orchestra. Jointed paper puppets: every part is drawn with its joint at (0,0).
import * as K from "./kit.mjs";
const { rng, mix, lit, dim, path, line, circle, ellipse, rect, g, at, poly, lin, rad, paint, n, PAL } = K;
const [red, clay, honey, sage, milk] = PAL.pole;
const brass = "#C6A36C", wood = "#8a5a43", orange = "#d08a4e", cream = "#f7efdf";
const P = (inner) => () => paint("puppet", inner);

// Body: feet at origin. w = half width, h = height to the neck
const body = (w, h, coat, { belly = cream, dress = "" } = {}) => [
  path(`M${-w * 0.72} 0q${-w * 0.3} 10 ${w * 0.04} 10h${w * 0.56}q${w * 0.06} -8 ${-w * 0.12} -14ZM${w * 0.72} 0q${w * 0.3} 10 ${-w * 0.04} 10h${-w * 0.56}q${-w * 0.06} -8 ${w * 0.12} -14Z`, orange),
  path(`M0 ${-h - 8}C${w * 0.62} ${-h - 8} ${w * 0.78} ${-h * 0.72} ${w * 0.98} ${-h * 0.42}C${w * 1.14} ${-h * 0.14} ${w * 0.8} 0 0 2C${-w * 0.8} 0 ${-w * 1.14} ${-h * 0.14} ${-w * 0.98} ${-h * 0.42}C${-w * 0.78} ${-h * 0.72} ${-w * 0.62} ${-h - 8} 0 ${-h - 8}Z`, lin([[0, lit(coat, 0.2)], [0.45, coat], [1, dim(coat, 0.35)]], 0, 0, 1, 0.3)),
  path(`M0 ${-h * 0.95}C${w * 0.5} ${-h * 0.92} ${w * 0.76} ${-h * 0.5} ${w * 0.7} ${-h * 0.28}C${w * 0.62} ${-h * 0.05} ${w * 0.36} -2 0 -2C${-w * 0.36} -2 ${-w * 0.62} ${-h * 0.05} ${-w * 0.7} ${-h * 0.28}C${-w * 0.76} ${-h * 0.5} ${-w * 0.5} ${-h * 0.92} 0 ${-h * 0.95}Z`, lin([[0, belly], [0.7, belly], [1, mix(belly, "#a98a80", 0.4)]])),
  dress,
].join("");
const wing = (len, c, hold = "") => [hold, path(`M-10 -8Q14 -14 17 8Q22 ${len * 0.5} 8 ${len}Q0 ${len + 6} -6 ${len - 6}Q-20 ${len * 0.45} -10 -8Z`, lin([[0, lit(c, 0.22)], [0.5, c], [1, dim(c, 0.3)]], 0, 0, 1, 0)), line(`M3 10Q9 ${len * 0.5} 3 ${len * 0.82}`, lit(c, 0.35), 1.8, { opacity: 0.5 })].join("");
// Head: neck at origin. Pale eye patches are left for the live faces.
const head = (q, c, { cheeks = true, beak = 1, extra = "", hat = "" } = {}) => [
  ellipse(0, -q * 0.86, q, q * 0.95, lin([[0, lit(c, 0.22)], [0.5, c], [1, dim(c, 0.3)]], 0, 0, 1, 0.4)),
  path(`M0 ${-q * 0.28}C${-q * 1.15} ${-q * 0.1} ${-q * 0.98} ${-q * 1.52} ${-q * 0.4} ${-q * 1.44}Q${-q * 0.1} ${-q * 1.4} 0 ${-q * 1.12}Q${q * 0.1} ${-q * 1.4} ${q * 0.4} ${-q * 1.44}C${q * 0.98} ${-q * 1.52} ${q * 1.15} ${-q * 0.1} 0 ${-q * 0.28}Z`, cream),
  cheeks ? circle(-q * 0.56, -q * 0.62, q * 0.15, "#d89a83", { opacity: 0.65 }) + circle(q * 0.56, -q * 0.62, q * 0.15, "#d89a83", { opacity: 0.65 }) : "",
  extra,
  path(`M${-q * 0.24 * beak} ${-q * 0.82}Q0 ${-q * 1.02} ${q * 0.24 * beak} ${-q * 0.82}Q${q * 0.1} ${-q * 0.5} 0 ${-q * 0.46}Q${-q * 0.1} ${-q * 0.5} ${-q * 0.24 * beak} ${-q * 0.82}Z`, orange) + line(`M${-q * 0.2 * beak} ${-q * 0.78}Q0 ${-q * 0.68} ${q * 0.2 * beak} ${-q * 0.78}`, dim(orange, 0.4), 1.6),
  hat,
].join("");
const bow = (y, c, s = 1) => path(`M0 ${y}L${-18 * s} ${y - 9 * s}V${y + 9 * s}ZM0 ${y}L${18 * s} ${y - 9 * s}V${y + 9 * s}Z`, c) + circle(0, y, 4.5 * s, dim(c, 0.3));

const ink = "#2f3a4e";
// Professor Waddles: tall, narrow, starched
const waddlesBody = body(44, 176, "#262c3a", { dress: path("M-42 -110L-7 -56L-24 -4Q-52 -8 -46 -70ZM42 -110L7 -56L24 -4Q52 -8 46 -70Z", "#1c2130") + path("M-26 -164L-6 -120L-22 -100L-40 -128ZM26 -164L6 -120L22 -100L40 -128Z", "#343c50") + circle(0, -86, 3, brass) + circle(0, -66, 3, brass) + bow(-158, milk, 1) });
const waddlesHead = head(37, "#262c3a", { cheeks: false, extra: line("M6 -34q12 8 26 2M-6 -34q-12 8 -26 2", "#9aa0a4", 5) , hat: path("M-34 -52Q-52 -60 -46 -78Q-40 -66 -30 -68ZM34 -52Q52 -60 46 -78Q40 -66 30 -68ZM-14 -66Q-8 -86 4 -84Q0 -78 6 -76Q14 -82 18 -76Q10 -72 12 -66Z", "#c9ccc8") });
// Sir Flippers: a hill in a scarf
const flippersBody = body(76, 150, "#46586a", { dress: path("M-52 -146Q0 -116 52 -146L56 -128Q0 -98 -56 -128Z", sage) + path("M22 -128L40 -66L20 -62L6 -118Z", sage) + line("M24 -108l12 -4M28 -94l12 -4M32 -80l10 -3", milk, 3) + line("M20 -62v9M27 -63v9M34 -65v9M40 -66v9", sage, 3) });
const flippersHead = head(45, "#46586a", { beak: 1.2, hat: path("M-46 -56Q-40 -92 0 -92Q40 -92 46 -56Q20 -70 0 -68T-46 -56Z", sage) + path("M-50 -52Q0 -76 50 -52L48 -62Q0 -84 -48 -62Z", dim(sage, 0.25)) + circle(0, -94, 8, milk) });
// Monsieur Pip: beret, moustache, opinions
const pipBody = body(40, 128, "#33324a", { dress: g([0, 1, 2, 3, 4].map((i) => path(`M${-30 + Math.abs(i - 2) * 2} ${-104 + i * 19}Q0 ${-94 + i * 19} ${30 - Math.abs(i - 2) * 2} ${-104 + i * 19}V${-96 + i * 19}Q0 ${-86 + i * 19} ${-30 + Math.abs(i - 2) * 2} ${-96 + i * 19}Z`, "#4d6a86", { opacity: 0.85 }))) + path("M-26 -124Q0 -106 26 -124L20 -110L6 -112L0 -100L-6 -112L-20 -110Z", red) });
const pipHead = head(34, "#33324a", { extra: path("M0 -15Q-12 -24 -20 -14Q-28 -8 -30 -18Q-30 -4 -18 -6Q-6 -6 0 -13Q6 -6 18 -6Q30 -4 30 -18Q28 -8 20 -14Q12 -24 0 -15Z", "#2a2030"), hat: path("M-36 -50Q-44 -78 -6 -80Q40 -82 38 -58Q34 -48 0 -54Q-24 -56 -36 -50Z", red) + line("M2 -80q2 -8 6 -9", red, 4) });
// Captain Tux: square, epauletted, in command of nothing
const tuxBody = body(58, 128, "#253a52", { dress: path("M-46 -112L46 -112L30 -14H-30Z", "#2f4a68") + path("M-46 -112L0 -92L46 -112L42 -98L0 -76L-42 -98Z", milk) + g([0, 1, 2].map((i) => circle(-12, -64 + i * 19, 3.4, brass) + circle(12, -64 + i * 19, 3.4, brass))) + path("M-58 -110h22v9h-22ZM36 -110h22v9h-22Z", brass) + line("M-56 -100v7M-50 -100v7M-44 -100v7M44 -100v7M50 -100v7M56 -100v7", brass, 3) });
const tuxHead = head(40, "#253a52", { hat: path("M-44 -58Q-50 -86 0 -90Q50 -86 44 -58Z", milk) + path("M-40 -64H40V-52H-40Z", "#253a52") + path("M-44 -53Q0 -34 44 -53Q30 -48 0 -47T-44 -53Z", "#171d28") + circle(0, -64, 9, brass) + path(K.star4(0, -64, 7, 0.3), "#253a52") });
// Little Bell: mostly fluff
const fluff = (rx, ry, cy, c) => { const r = rng(5); let d = ""; const k = 38; for (let i = 0; i <= k; i++) { const a = (i / k) * Math.PI * 2, q = i % 2 ? 1.06 : 0.95; d += `${i ? "L" : "M"}${n(rx * q * Math.cos(a) + r.r(-1, 1))} ${n(cy + ry * q * Math.sin(a) + r.r(-1, 1))}`; } return path(d + "Z", c); };
const bellBody = path("M-24 0q-10 8 2 9h18q3 -8 -4 -13ZM24 0q10 8 -2 9h-18q-3 -8 4 -13Z", orange) + fluff(43, 46, -44, "#8f9aa3") + fluff(30, 34, -38, "#d9dcd6") + path("M-34 -80Q0 -62 34 -80L36 -68Q0 -50 -36 -68Z", honey) + path("M-20 -66l-10 34l13 3l9 -32Z", honey);
const bellHead = fluff(34, 32, -28, "#8f9aa3") + head(30, "#8f9aa3", { beak: 0.8, hat: path("M-32 -42Q-34 -80 0 -82Q34 -80 32 -42Q0 -54 -32 -42Z", red) + path("M-35 -38Q0 -56 35 -38L35 -50Q0 -68 -35 -50Z", milk) + circle(0, -86, 11, milk) });
// The Understudy: a hare who has been waiting in the prompt box since 1911
const hareBody = body(34, 104, "#a98468", { belly: "#ecdcc4", dress: path("M-32 -84L-4 -46L-14 -4Q-38 -8 -34 -50ZM32 -84L4 -46L14 -4Q38 -8 34 -50Z", "#67516b") + bow(-94, honey, 0.8) });
const hareHead = [path("M-22 -44Q-40 -110 -24 -122Q-6 -116 -8 -48Z", "#a98468"), path("M-20 -52Q-30 -100 -22 -110Q-12 -104 -13 -54Z", "#dcae9a"), path("M22 -44Q46 -96 40 -116Q18 -116 8 -48Z", "#a98468"), path("M20 -52Q36 -92 34 -106Q20 -102 13 -54Z", "#dcae9a"), ellipse(0, -28, 31, 29, lin([[0, lit("#a98468", 0.25)], [1, dim("#a98468", 0.2)]])), ellipse(0, -17, 19, 14, "#f0e4d0"), path("M-5 -24h10l-5 6Z", "#7b3f35"), line("M0 -18v6M-26 -20l-16 -4M-26 -15l-16 2M26 -20l16 -4M26 -15l16 2", "#6e5444", 1.5), rect(-5, -11, 10, 8, "#fff", { rx: 1.5 })].join("");

// ---- instruments, standing on the floor at (0,0) ----
function piano() {
  let s = path("M-128 0L-118 -36H-104L-108 0ZM128 0L118 -36H104L108 0Z", "#241a22") + path("M-140 -112H140L132 -34H-132Z", lin([[0, lit("#5d2a33", 0.18)], [1, dim("#5d2a33", 0.3)]])) + line("M-126 -100H126L120 -46H-120Z", brass, 2.6);
  s += at(0, -72, path(K.star4(0, 0, 24, 0.28), brass) + line("M-96 0H-32M96 0H32M-64 -12q-12 12 0 24M64 -12q12 12 0 24", brass, 2.4));
  s += rect(-148, -128, 296, 18, dim("#5d2a33", 0.35), { rx: 4 }) + rect(-136, -140, 272, 14, cream);
  for (let i = 1; i < 22; i++) s += line(`M${-136 + i * 12.36} -140V-126`, "#8f8576", 1.3);
  for (let i = 0; i < 21; i++) if (![2, 6].includes(i % 7)) s += rect(-136 + (i + 1) * 12.36 - 3.6, -141, 7.2, 9, "#241a22");
  return s + rect(-150, -144, 14, 34, "#5d2a33", { rx: 3 }) + rect(136, -144, 14, 34, "#5d2a33", { rx: 3 });
}
function bass() {
  const c = "#a8623c";
  let s = line("M0 6V-6", "#2a2030", 5) + path("M0 -2C-52 -2 -64 -34 -52 -62C-46 -76 -34 -82 -36 -94C-40 -108 -46 -120 -34 -138C-24 -152 -10 -156 0 -168C10 -156 24 -152 34 -138C46 -120 40 -108 36 -94C34 -82 46 -76 52 -62C64 -34 52 -2 0 -2Z", lin([[0, lit(c, 0.35)], [0.5, c], [1, dim(c, 0.4)]], 0, 0, 1, 0.3));
  s += line("M0 -9C-44 -9 -54 -36 -44 -60C-38 -72 -27 -80 -29 -94C-32 -108 -38 -118 -28 -134M0 -9C44 -9 54 -36 44 -60C38 -72 27 -80 29 -94C32 -108 38 -118 28 -134", dim(c, 0.4), 2);
  s += line("M-22 -92q-8 12 0 20t0 18M22 -92q8 12 0 20t0 18", "#2a1a1a", 3) + path("M-12 -58h24l-4 12h-16Z", honey) + path("M-7 -40h14l-3 28h-8Z", "#2a2030") + path("M-6 -300h12l3 190h-18Z", "#2a2030") + path("M-8 -300Q-10 -322 0 -326Q12 -328 12 -318Q8 -322 4 -318Q2 -312 8 -300Z", dim(c, 0.2)) + line("M-10 -306h-9M10 -308h9M-10 -315h-7", brass, 4.5);
  return s + line("M-4 -300V-40M-1.4 -300V-40M1.4 -300V-40M4 -300V-40", "#e8d8b9", 0.9);
}
const clarinet = () => rect(-5, 0, 10, 128, lin([[0, "#4a4450"], [0.4, "#2a2430"], [1, "#15121a"]], 0, 0, 1, 0), { rx: 3 }) + path("M-5 124L-15 152H15L5 124Z", "#2a2430") + rect(-15, 150, 30, 4, brass) + path("M-4 0L-2 -16H2L4 0Z", "#15121a") + g([20, 46, 74, 100].map((y) => rect(-7, y, 14, 3.4, brass))) + g([30, 38, 56, 64, 84, 92].map((y) => circle(2, y, 3.2, brass))) + line("M8 24v44M-8 60v34", brass, 1.8);
function drums() {
  let s = line("M-104 0L-88 -128M-88 -128L-72 0M106 0L92 -164M92 -164L78 0", "#6d6a70", 4);
  s += circle(0, -58, 58, red) + circle(0, -58, 52, cream) + circle(0, -58, 52, "none", { stroke: brass, "stroke-width": 4 }) + path(K.star4(0, -58, 32, 0.28), honey) + K.text(0, -20, "T. S. O.", 13, red, { "letter-spacing": 3 }) + K.text(0, -88, "TERRIBLY", 9, red, { "letter-spacing": 2 });
  s += line("M-60 -20l-14 20M60 -20l14 20", brass, 5);
  s += rect(-98, -104, 62, 30, lin([[0, lit(red, 0.2)], [1, dim(red, 0.2)]])) + ellipse(-67, -104, 31, 7, cream) + line("M-98 -77H-36M-98 -101H-36", brass, 4);
  s += rect(34, -120, 54, 34, lin([[0, lit(red, 0.2)], [1, dim(red, 0.2)]])) + ellipse(61, -120, 27, 6.4, cream) + line("M34 -89H88M34 -116H88", brass, 4);
  return s;
}
const cymbal = (w) => ellipse(0, 0, w, w * 0.15, lin([[0, lit(brass, 0.5)], [0.5, brass], [1, dim(brass, 0.3)]], 0, 0, 1, 0)) + ellipse(0, -2, w * 0.24, w * 0.09, lit(brass, 0.4)) + line(`M${-w * 0.8} 1Q0 ${w * 0.12} ${w * 0.8} 1`, dim(brass, 0.4), 1.4);
function glock() {
  let s = line("M-60 0L-44 -58M60 0L44 -58M-52 -28H52", "#4a302c", 6) + path("M-78 -62H78L68 -84H-68Z", wood) + rect(-80, -64, 160, 8, dim(wood, 0.3), { rx: 2 });
  const cs = [red, clay, honey, sage, "#5d7f86", "#67516b", red, clay];
  for (let i = 0; i < 8; i++) s += rect(-70 + i * 17.8, -94 + i * 1.2, 14, 32 - i * 2.4, lin([[0, lit(cs[i], 0.4)], [1, cs[i]]]), { rx: 2.5 }) + circle(-63 + i * 17.8, -90 + i * 1.2, 1.6, "#fff3d8") + circle(-63 + i * 17.8, -66 - i * 1.2, 1.6, "#fff3d8");
  return s;
}
const flute = () => rect(0, -4, 120, 8, lin([[0, "#f0ece0"], [0.5, "#b9bfc0"], [1, "#7d868c"]]), { rx: 4 }) + g([40, 52, 64, 78, 90, 102].map((x) => circle(x, -1, 4, "#dfe3dc") + circle(x, -1, 2, "#8a9398"))) + rect(8, -7, 14, 6, "#dfe3dc", { rx: 2 });
const stick = line("M2 0L8 -62", "#e2c79a", 4.4) + ellipse(9, -65, 4, 6, "#e2c79a");
const mallet = line("M2 0L6 -50", "#e2c79a", 3) + circle(6, -53, 6.5, red);
const box = (x, y, w, h) => ({ x, y, w, h });
const W = (name, len, c, hold) => ({ name, ...box(-30, -84, 64, len + 100), scale: 2, draw: P(wing(len, c, hold)) });
void ink;
export default [
  { name: "waddles-body", ...box(-58, -192, 116, 208), scale: 2, draw: P(waddlesBody) },
  { name: "waddles-head", ...box(-56, -92, 112, 100), scale: 2, draw: P(waddlesHead) },
  W("waddles-wing", 92, "#262c3a"),
  { name: "flippers-body", ...box(-92, -166, 184, 182), scale: 2, draw: P(flippersBody) },
  { name: "flippers-head", ...box(-58, -110, 116, 118), scale: 2, draw: P(flippersHead) },
  W("flippers-wing", 86, "#46586a"),
  { name: "pip-body", ...box(-52, -144, 104, 160), scale: 2, draw: P(pipBody) },
  { name: "pip-head", ...box(-48, -98, 96, 106), scale: 2, draw: P(pipHead) },
  W("pip-wing", 66, "#33324a"),
  { name: "tux-body", ...box(-72, -144, 144, 160), scale: 2, draw: P(tuxBody) },
  { name: "tux-head", ...box(-56, -100, 112, 108), scale: 2, draw: P(tuxHead) },
  W("tux-wing", 68, "#253a52", at(2, 64, stick)),
  { name: "bell-body", ...box(-54, -102, 108, 118), scale: 2, draw: P(bellBody) },
  { name: "bell-head", ...box(-46, -106, 92, 114), scale: 2, draw: P(bellHead) },
  W("bell-wing", 40, "#8f9aa3", at(2, 36, mallet)),
  { name: "hare-body", ...box(-46, -120, 92, 136), scale: 2, draw: P(hareBody) },
  { name: "hare-head", ...box(-52, -130, 104, 138), scale: 2, draw: P(hareHead) },
  W("hare-wing", 52, "#a98468"),
  { name: "i-piano", ...box(-158, -154, 316, 162), scale: 1.8, draw: P(piano()) },
  { name: "i-bass", ...box(-68, -336, 136, 350), scale: 1.8, draw: P(bass()) },
  { name: "i-clarinet", ...box(-20, -22, 40, 184), scale: 2, draw: P(clarinet()) },
  { name: "i-drums", ...box(-116, -176, 232, 184), scale: 1.8, draw: P(drums()) },
  { name: "i-cymbal", ...box(-50, -14, 100, 28), scale: 2, draw: P(cymbal(44)) },
  { name: "i-glock", ...box(-88, -104, 176, 112), scale: 2, draw: P(glock()) },
  { name: "i-flute", ...box(-6, -14, 134, 28), scale: 2, draw: P(flute()) },
  { name: "i-baton", ...box(-14, -130, 28, 150), scale: 2, draw: P(path("M-2.4 0L-0.8 -122H0.8L2.4 0Z", cream) + path("M-6 14Q-9 0 -3 -8H3Q9 0 6 14Z", red)) },
];
