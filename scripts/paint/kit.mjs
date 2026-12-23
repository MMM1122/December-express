// The paint box: every brush, texture and reusable motif used by the illustrations.
// Everything is original geometry written out as SVG strings and rasterised by render.mjs.

export const PAL = {
  night: ["#182637", "#354C60", "#81939B", "#D9D9CB", "#C6A36C"],
  carriage: ["#652F35", "#A65846", "#D4A66A", "#E8D8B9", "#3B5149"],
  frost: ["#182E46", "#3F647B", "#86A9B1", "#B4C9C8", "#E7E8DF"],
  pole: ["#A44843", "#D18A62", "#DDBF82", "#728A73", "#F0E4CE"],
  gala: ["#29243D", "#67516B", "#B97975", "#DBAF70", "#F3DFB6"],
};

// ---------- numbers ----------
export function rng(seed = 1) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.r = (lo, hi) => lo + f() * (hi - lo);
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  return f;
}
export const n = (v) => Math.round(v * 10) / 10;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => {
  const A = hex(a), B = hex(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
};
export const lit = (c, t = 0.2) => mix(c, "#fff3d8", t);
export const dim = (c, t = 0.2) => mix(c, "#0f1522", t);

// ---------- primitives ----------
let uid = 0;
export const id = (p = "i") => `${p}${++uid}`;
export const attrs = (o = {}) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => `${k}="${v}"`).join(" ");
export const path = (d, fill, o = {}) => `<path d="${d}" fill="${fill}" ${attrs(o)}/>`;
export const line = (d, stroke, w = 2, o = {}) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${attrs(o)}/>`;
export const circle = (x, y, r, fill, o = {}) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${attrs(o)}/>`;
export const ellipse = (x, y, rx, ry, fill, o = {}) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${attrs(o)}/>`;
export const rect = (x, y, w, h, fill, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${attrs(o)}/>`;
export const g = (inner, o = {}) => `<g ${attrs(o)}>${Array.isArray(inner) ? inner.join("") : inner}</g>`;
export const at = (x, y, inner, s = 1, r = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${r}) scale(${s})">${Array.isArray(inner) ? inner.join("") : inner}</g>`;
export const flip = (x, inner) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${inner}</g>`;
export const poly = (pts, fill, o = {}) => path("M" + pts.map((p) => `${n(p[0])} ${n(p[1])}`).join("L") + "Z", fill, o);
export const text = (x, y, str, size, fill, o = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" ${attrs({ "font-family": "Barlow Condensed", "font-weight": 600, "letter-spacing": size * 0.12, ...o })}>${str}</text>`;

// Gradients are collected while a layer is drawn and emitted once in <defs>.
// Only definitions a drawing actually references are kept, renumbered so unchanged art keeps its hash.
const defs = new Map();
export function withDefs(body) {
  const found = new Map();
  const visit = (s) => s.replace(/url\(#([lrcm]\d+)\)/g, (_, i) => {
    if (!found.has(i)) { const k = `d${found.size}`; found.set(i, { k }); found.get(i).def = visit(defs.get(i)).replace(`id="${i}"`, `id="${k}"`); }
    return `url(#${found.get(i).k})`;
  });
  const out = visit(body);
  return { body: out, defs: [...found.values()].map((f) => f.def).join("") };
}
export const lin = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => {
  const i = id("l");
  defs.set(i, `<linearGradient id="${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a ?? 1}"/>`).join("")}</linearGradient>`);
  return `url(#${i})`;
};
export const rad = (stops, cx = 0.5, cy = 0.5, r = 0.5) => {
  const i = id("r");
  defs.set(i, `<radialGradient id="${i}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a ?? 1}"/>`).join("")}</radialGradient>`);
  return `url(#${i})`;
};
export const clip = (shape, inner) => {
  const i = id("c");
  defs.set(i, `<clipPath id="${i}">${shape}</clipPath>`);
  return `<g clip-path="url(#${i})">${inner}</g>`;
};
export const mask = (shape, inner) => {
  const i = id("m");
  defs.set(i, `<mask id="${i}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="3200" height="2000">${shape}</mask>`);
  return `<g mask="url(#${i})">${inner}</g>`;
};
export const glow = (x, y, r, c, a = 0.7, ry = r) => ellipse(x, y, r, ry, rad([[0, c, a], [0.35, c, a * 0.45], [1, c, 0]]));

// ---------- brushes (SVG filters) ----------
// paper  : hand-cut edge, gouache mottling, dry-brush streaks and a soft sheet shadow
// wash   : same without the shadow, for things painted directly onto a sheet
// ink    : a little wobble only, for small details
function brush(name, { edge = 4, freq = 0.03, streak = 0.2, mottle = 0.28, shadow = null, sf = "0.004 0.06", seed = 1 }) {
  return `<filter id="${name}" x="-6%" y="-6%" width="112%" height="114%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="${seed}" result="e"/>
  <feDisplacementMap in="SourceGraphic" in2="e" scale="${edge}" xChannelSelector="R" yChannelSelector="G" result="s"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.011 0.017" numOctaves="4" seed="${seed + 7}" result="m"/>
  <feColorMatrix in="m" type="matrix" values="0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.82  ${mottle * 3.2} 0 0 0 ${-mottle * 1.5}" result="ml"/>
  <feColorMatrix in="m" type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.08  0 0 0 0 0.16  0 ${mottle * 4} 0 0 ${-mottle * 1.85}" result="md"/>
  <feTurbulence type="fractalNoise" baseFrequency="${sf}" numOctaves="4" seed="${seed + 21}" result="b"/>
  <feColorMatrix in="b" type="matrix" values="0 0 0 0 1  0 0 0 0 0.96  0 0 0 0 0.86  ${streak * 6} 0 0 0 ${-streak * 3.1}" result="bl"/>
  <feColorMatrix in="b" type="matrix" values="0 0 0 0 0.06  0 0 0 0 0.08  0 0 0 0 0.14  0 0 ${streak * 6} 0 ${-streak * 3.1}" result="bd"/>
  <feMerge result="tex"><feMergeNode in="ml"/><feMergeNode in="md"/><feMergeNode in="bl"/><feMergeNode in="bd"/></feMerge>
  <feComposite in="tex" in2="s" operator="in" result="t"/>
  <feMerge result="art"><feMergeNode in="s"/><feMergeNode in="t"/></feMerge>
  ${shadow ? `<feGaussianBlur in="s" stdDeviation="${shadow[1]}" result="sb"/><feOffset in="sb" dx="${shadow[0]}" dy="${shadow[1] * 0.9}" result="so"/><feColorMatrix in="so" type="matrix" values="0 0 0 0 0.03  0 0 0 0 0.05  0 0 0 0 0.11  0 0 0 ${shadow[2]} 0" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="art"/></feMerge>` : `<feMerge><feMergeNode in="art"/></feMerge>`}
  </filter>`;
}
const BRUSHES = [
  brush("paper", { shadow: [2, 7, 0.5], streak: 0.055, mottle: 0.1, edge: 3 }),
  brush("drift", { shadow: [1, 6, 0.32], streak: 0.045, mottle: 0.07, edge: 3, seed: 2 }),
  brush("paper2", { shadow: [1, 3.5, 0.45], edge: 2.2, seed: 5, streak: 0.055, mottle: 0.1 }),
  brush("wash", { edge: 5, seed: 11, streak: 0.05, mottle: 0.11 }),
  brush("sky", { edge: 12, freq: 0.012, streak: 0.042, mottle: 0.1, sf: "0.0025 0.022", seed: 3 }),
  brush("card", { edge: 1.6, freq: 0.05, streak: 0.022, mottle: 0.05, sf: "0.03 0.05", seed: 13, shadow: [1, 3, 0.4] }),
  brush("ink", { edge: 1.5, freq: 0.05, streak: 0.08, mottle: 0.1, seed: 17 }),
  brush("wood", { edge: 1.6, streak: 0.09, mottle: 0.09, sf: "0.004 0.11", seed: 23, shadow: [1, 3, 0.45] }),
  brush("woodv", { edge: 1.6, streak: 0.09, mottle: 0.09, sf: "0.11 0.004", seed: 29, shadow: [1, 3, 0.45] }),
  brush("velvet", { edge: 1.6, streak: 0.08, mottle: 0.14, sf: "0.05 0.006", seed: 31, shadow: [1, 4, 0.4] }),
  brush("brass", { edge: 1.2, streak: 0.1, mottle: 0.18, sf: "0.02 0.05", seed: 37, shadow: [1, 2.5, 0.45] }),
  brush("puppet", { edge: 1.4, freq: 0.04, streak: 0.09, mottle: 0.13, seed: 41, sf: "0.02 0.07" }),
  `<filter id="blur2"><feGaussianBlur stdDeviation="2"/></filter><filter id="blur6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter><filter id="blur16" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter><filter id="blur40" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="40"/></filter>`,
];
/** Only the brushes a drawing uses travel with it, so changing one brush repaints only its own work. */
export const brushesFor = (body) => BRUSHES.filter((b) => [...b.matchAll(/<filter id="([^"]+)"/g)].some(([, i]) => body.includes(`url(#${i})`))).join("");
export const paint = (f, inner, o = {}) => g(inner, { filter: `url(#${f})`, ...o });

// ---------- landscape ----------
export function ridge(r, x0, x1, base, amp, rough = 0.55, steps = 6, peaks = null) {
  let pts = peaks ?? [[x0, base + r.r(-amp, amp) * 0.4], [(x0 + x1) / 2, base - amp * r.r(0.4, 1)], [x1, base + r.r(-amp, amp) * 0.4]];
  let a = amp * 0.42;
  for (let s = 0; s < steps; s++) {
    const nx = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      nx.push(pts[i], [(ax + bx) / 2 + r.r(-0.12, 0.12) * (bx - ax), (ay + by) / 2 + r.r(-a, a) * 0.5]);
    }
    nx.push(pts[pts.length - 1]);
    pts = nx; a *= rough;
  }
  return pts;
}

// A mountain is a silhouette plus planes of light: each peak drops a ragged lit face to one side.
export function mountains(r, { peaks, floor, body, light, snow, dir = 1, mist, steps = 4, amp = 36 }) {
  const pts = ridge(r, 0, 0, 0, amp, 0.5, steps, peaks);
  const d = "M" + pts.map((p) => `${n(p[0])} ${n(p[1])}`).join("L") + `L${peaks.at(-1)[0]} ${floor}L${peaks[0][0]} ${floor}Z`;
  let faces = "";
  const summits = peaks.filter((p, i) => i && i < peaks.length - 1 && p[1] < peaks[i - 1][1] && p[1] < peaks[i + 1][1]);
  for (const [px, py] of summits) {
    const h = floor - py;
    // lit face
    const left = [], right = [];
    const k = 7;
    for (let i = 0; i <= k; i++) {
      const t = i / k;
      left.push([px + dir * (h * 0.09 * Math.sin(t * 7 + px) * t + (i % 2 ? 16 : -10) * t), py + h * t * 0.95]);
      right.push([px + dir * (h * 1.05 * t + (i % 2 ? 14 : -14) * t), py + h * t * 0.95 + r.r(-8, 8)]);
    }
    faces += poly([[px, py - 40], ...left, ...right.reverse()], light, { opacity: 0.55 });
    // snow cap with dripping edge
    const cap = [[px, py - 40]];
    const ch = h * r.r(0.3, 0.42);
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const w = ch * 1.15;
      cap.push([px + w * (1 - 2 * t), py + ch * (i % 2 ? r.r(0.75, 1.1) : r.r(0.4, 0.62)) * (0.55 + 0.45 * Math.sin(t * Math.PI))]);
    }
    faces += poly(cap, snow, { opacity: 0.85 });
    // the cap's shaded half
    faces += poly([[px, py - 40], ...left.slice(0, 4), [px - dir * ch * 1.3, py + ch * 1.1], [px - dir * ch * 1.5, py]], body, { opacity: 0.5 });
    // rock strokes
    for (let i = 0; i < 12; i++) {
      const t = r.r(0.25, 0.9), sx = px + r.r(-0.8, 0.8) * h * t, sy = py + h * t;
      faces += line(`M${n(sx)} ${n(sy)}l${n(r.r(-10, 10) + 12 * Math.sign(sx - px))} ${n(r.r(14, 38))}`, r() > 0.5 ? snow : body, r.r(1.5, 4), { opacity: r.r(0.15, 0.45) });
    }
  }
  const c = path(d, body) + clip(`<path d="${d}"/>`, faces + (mist ? rect(peaks[0][0], floor - 260, peaks.at(-1)[0] - peaks[0][0], 260, lin([[0, mist, 0], [1, mist, 0.95]])) : ""));
  return c;
}

export function pine(r, x, y, h, { w = h * 0.46, dark = "#1b2c38", mid = "#2b4350", light = "#4b6470", snow = "#d9d9cb", snowy = 0.8, dir = 1, tiers } = {}) {
  const T = tiers ?? Math.max(5, Math.round(h / 34) > 10 ? 10 : Math.round(h / 34));
  let s = path(`M${n(x - h * 0.022)} ${n(y)}L${n(x - h * 0.012)} ${n(y - h * 0.4)}L${n(x + h * 0.012)} ${n(y - h * 0.4)}L${n(x + h * 0.024)} ${n(y)}Z`, dim(dark, 0.3));
  for (let i = T - 1; i >= 0; i--) {
    const t = i / (T - 1);
    const top = y - h + t * h * 0.74;
    const hw = (w / 2) * (0.16 + 0.84 * Math.pow(t, 0.88)) * r.r(0.92, 1.08);
    const drop = h * (0.135 + 0.13 * t);
    const by = top + drop;
    const lx = x - hw, rx = x + hw * r.r(0.94, 1.06);
    const teeth = Math.max(4, Math.round(5 + t * 7));
    let d = `M${n(x)} ${n(top - drop * 0.15)}Q${n(x - hw * 0.3)} ${n(top + drop * 0.62)} ${n(lx)} ${n(by)}`;
    const edge = [];
    for (let k = 1; k <= teeth; k++) {
      const kt = k / teeth;
      const px = lx + (rx - lx) * kt;
      const sag = Math.sin(kt * Math.PI) * drop * 0.2;
      const mx = lx + (rx - lx) * (kt - 0.5 / teeth);
      edge.push([mx, by + sag - drop * r.r(0.12, 0.2)]);
      d += `Q${n(mx - 2)} ${n(by + sag - drop * 0.02)} ${n(mx)} ${n(by + sag - drop * r.r(0.14, 0.24))}L${n(px)} ${n(by + sag + r.r(-1, 3))}`;
    }
    d += `Q${n(x + hw * 0.3)} ${n(top + drop * 0.62)} ${n(x)} ${n(top - drop * 0.15)}Z`;
    s += path(d, mix(mid, dark, 0.25 + 0.5 * t));
    // shaded underside against the tier below, light on the moon side
    let inner = path(`M${n(x)} ${n(top)}Q${n(x + dir * hw * 0.2)} ${n(top + drop * 0.6)} ${n(x + dir * hw * 0.25)} ${n(by + drop * 0.3)}L${n(x + dir * hw * 1.2)} ${n(by + drop * 0.3)}L${n(x + dir * hw * 1.2)} ${n(top)}Z`, light, { opacity: 0.42 });
    inner += rect(lx - 5, by - drop * 0.05, hw * 2 + 10, drop * 0.4, dim(dark, 0.35), { opacity: 0.35 });
    const strokes = Math.round(3 + t * 9);
    for (let k = 0; k < strokes; k++) {
      const u = r.r(-0.85, 0.85);
      const sy = top + drop * (0.35 + Math.abs(u) * 0.45);
      inner += line(`M${n(x + hw * u * 0.75)} ${n(sy)}q${n(u * 6)} ${n(drop * 0.14)} ${n(u * hw * 0.18)} ${n(drop * 0.3)}`, r() > 0.45 ? light : dark, Math.max(0.8, h / 220), { opacity: r.r(0.25, 0.6) });
    }
    s += clip(`<path d="${d}"/>`, inner);
    if (snowy > r() * 0.6) {
      // snow resting on the shoulders of the bough
      const sl = hw * r.r(0.72, 0.98), sr = hw * r.r(0.72, 0.98);
      const th = drop * 0.2 * snowy;
      const yl = top + drop * 0.78, yr = top + drop * 0.78;
      let sn = `M${n(x)} ${n(top - drop * 0.12)}Q${n(x - sl * 0.32)} ${n(top + drop * 0.5)} ${n(x - sl)} ${n(yl + drop * 0.12)}`;
      const lumps = 3 + Math.round(t * 3);
      for (let k = 1; k <= lumps; k++) {
        const kt = k / lumps, px = x - sl + sl * kt, py = yl + drop * 0.12 - (drop * 0.62) * Math.pow(kt, 1.25) + th * (k < lumps ? r.r(0.6, 1.5) : 1);
        sn += `q${n(sl / lumps * 0.4)} ${n(th * 0.9)} ${n(px - (x - sl + sl * (kt - 1 / lumps)))} ${n(py - (k === 1 ? yl + drop * 0.12 : prevY))}`;
        var prevY = py;
      }
      const base = prevY;
      for (let k = 1; k <= lumps; k++) {
        const kt = k / lumps, px = x + sr * kt, py = yr + drop * 0.12 - (drop * 0.62) * Math.pow(1 - kt, 1.25) + th * (k < lumps ? r.r(0.6, 1.5) : 0);
        sn += `Q${n(px - sr / lumps * 0.3)} ${n(py + th * 0.9)} ${n(px)} ${n(py)}`;
      }
      sn += `Q${n(x + sr * 0.32)} ${n(top + drop * 0.5)} ${n(x)} ${n(top - drop * 0.12)}Z`;
      void base;
      s += path(sn, mix(snow, mid, 0.18), { opacity: 0.95 });
      s += clip(`<path d="${sn}"/>`, rect(dir > 0 ? x : x - hw * 1.2, top - drop, hw * 1.2, drop * 3, lit(snow, 0.4), { opacity: 0.7 }));
    }
  }
  return s;
}
export function forest(r, x0, x1, baseFn, count, hr, opt) {
  const list = Array.from({ length: count }, (_, i) => ({ x: x0 + ((x1 - x0) * (i + r.r(0.1, 0.9))) / count, h: r.r(...hr) })).sort((a, b) => a.h - b.h);
  return list.map((t) => pine(r, t.x, baseFn(t.x) + r.r(0, 8), t.h, opt)).join("");
}
export function snowbank(r, x0, x1, y, amp, floor, fill, { bumps = 6, shade, light } = {}) {
  let d = `M${x0} ${floor}L${x0} ${n(y + r.r(-amp, amp))}`;
  const w = (x1 - x0) / bumps;
  for (let i = 0; i < bumps; i++) {
    const cx = x0 + w * (i + 0.5), ex = x0 + w * (i + 1);
    d += `Q${n(cx)} ${n(y - r.r(0.2, 1) * amp * (i % 2 ? 1 : -0.3))} ${n(ex)} ${n(y + r.r(-amp, amp) * 0.5)}`;
  }
  d += `L${x1} ${floor}Z`;
  let inner = "";
  if (shade) for (let i = 0; i < bumps * 3; i++) {
    const sx = r.r(x0, x1), sy = r.r(y, floor);
    inner += path(`M${n(sx)} ${n(sy)}q${n(r.r(60, 140))} ${n(r.r(-22, -6))} ${n(r.r(180, 340))} ${n(r.r(0, 12))}q${n(-r.r(60, 120))} ${n(r.r(14, 30))} ${n(-r.r(180, 340))} ${n(r.r(-4, 8))}Z`, i % 3 === 0 && light ? light : shade, { opacity: r.r(0.18, 0.42) });
  }
  return path(d, fill) + clip(`<path d="${d}"/>`, inner);
}
export function cloud(r, x, y, w, h, c, o = 0.8) {
  const bumps = 7;
  let d = `M${n(x - w / 2)} ${n(y)}`;
  for (let i = 0; i < bumps; i++) {
    const t = (i + 1) / bumps;
    const ht = Math.sin((t - 0.5 / bumps) * Math.PI) * h * r.r(0.7, 1.15);
    d += `Q${n(x - w / 2 + w * (t - 0.6 / bumps))} ${n(y - ht)} ${n(x - w / 2 + w * t)} ${n(y - Math.sin(t * Math.PI) * h * 0.45)}`;
  }
  d += `Q${n(x + w * 0.2)} ${n(y + h * 0.22)} ${n(x - w * 0.1)} ${n(y + h * 0.1)}T${n(x - w / 2)} ${n(y)}Z`;
  return path(d, c, { opacity: o });
}
export function stars(r, count, x0, x1, y0, y1, c = "#efe6cb") {
  let s = "";
  for (let i = 0; i < count; i++) {
    const x = r.r(x0, x1), y = y0 + Math.pow(r(), 1.4) * (y1 - y0), z = Math.pow(r(), 5);
    if (z > 0.55) s += path(star4(x, y, 3.5 + z * 7, 0.16), c, { opacity: 0.9 });
    else s += circle(x, y, 0.7 + z * 2.6, c, { opacity: n(r.r(0.35, 0.95)) });
  }
  return s;
}
export const star4 = (x, y, r, k = 0.2) => `M${n(x)} ${n(y - r)}Q${n(x + r * k * 0.5)} ${n(y - r * k * 0.5)} ${n(x + r)} ${n(y)}Q${n(x + r * k * 0.5)} ${n(y + r * k * 0.5)} ${n(x)} ${n(y + r)}Q${n(x - r * k * 0.5)} ${n(y + r * k * 0.5)} ${n(x - r)} ${n(y)}Q${n(x - r * k * 0.5)} ${n(y - r * k * 0.5)} ${n(x)} ${n(y - r)}Z`;
export const starN = (x, y, r, k = 0.42, p = 5, rot = -90) => "M" + Array.from({ length: p * 2 }, (_, i) => { const a = ((rot + (i * 180) / p) * Math.PI) / 180, q = i % 2 ? r * k : r; return `${n(x + q * Math.cos(a))} ${n(y + q * Math.sin(a))}`; }).join("L") + "Z";

// ---------- made things ----------
export function gear(x, y, r, teeth, c, { hole = 0.18, spokes = 5, depth = 0.13, rim = 0.24 } = {}) {
  let d = "";
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const p = (rr, t) => `${n(x + rr * Math.cos(a + t * step))} ${n(y + rr * Math.sin(a + t * step))}`;
    d += `${i ? "L" : "M"}${p(r * (1 - depth), 0)}L${p(r * (1 - depth), 0.22)}L${p(r, 0.34)}L${p(r, 0.66)}L${p(r * (1 - depth), 0.78)}`;
  }
  d += "Z";
  const inner = r * (1 - depth - rim), hub = r * 0.3;
  let holes = "";
  for (let i = 0; i < spokes; i++) {
    const a0 = (i / spokes) * Math.PI * 2 + 0.16, a1 = ((i + 1) / spokes) * Math.PI * 2 - 0.16;
    const q = (rr, a) => `${n(x + rr * Math.cos(a))} ${n(y + rr * Math.sin(a))}`;
    holes += `M${q(hub, a0 + 0.1)}L${q(inner, a0)}A${n(inner)} ${n(inner)} 0 0 1 ${q(inner, a1)}L${q(hub, a1 - 0.1)}A${n(hub)} ${n(hub)} 0 0 0 ${q(hub, a0 + 0.1)}Z`;
  }
  const hh = r * hole;
  holes += `M${n(x - hh)} ${y}a${n(hh)} ${n(hh)} 0 1 0 ${n(hh * 2)} 0a${n(hh)} ${n(hh)} 0 1 0 ${n(-hh * 2)} 0Z`;
  return path(d + holes, lin([[0, lit(c, 0.35)], [0.5, c], [1, dim(c, 0.35)]], 0, 0, 1, 1), { "fill-rule": "evenodd" }) +
    circle(x, y, r * (1 - depth) * 0.965, "none", { stroke: lit(c, 0.55), "stroke-width": n(Math.max(1, r * 0.018)), opacity: 0.7 }) +
    circle(x, y, inner * 1.05, "none", { stroke: dim(c, 0.45), "stroke-width": n(Math.max(1, r * 0.022)), opacity: 0.6 }) +
    circle(x, y, r * 0.25, "none", { stroke: lit(c, 0.5), "stroke-width": n(Math.max(1, r * 0.025)), opacity: 0.7 });
}
export function rope(x0, y0, x1, y1, sag, c, w = 3) {
  return line(`M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag} ${x1} ${y1}`, c, w);
}
export function onSag(x0, y0, x1, y1, sag, t) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag, u = 1 - t;
  return [u * u * x0 + 2 * u * t * mx + t * t * x1, u * u * y0 + 2 * u * t * my + t * t * y1];
}
export function garland(r, x0, y0, x1, y1, sag, { leaf = "#3B5149", berry = "#A44843", light = "#F3DFB6", size = 9, density = 9 } = {}) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const k = Math.round(len / density);
  let s = rope(x0, y0, x1, y1, sag, dim(leaf, 0.3), size * 0.5);
  for (let i = 0; i <= k * 2; i++) {
    const [x, y] = onSag(x0, y0, x1, y1, sag, i / (k * 2));
    const a = r.r(0, 360);
    s += `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})" d="M0 0Q${n(size * 0.6)} ${n(-size * 0.45)} ${n(size * 1.5)} 0Q${n(size * 0.6)} ${n(size * 0.45)} 0 0Z" fill="${r() > 0.5 ? lit(leaf, r.r(0, 0.25)) : dim(leaf, r.r(0, 0.3))}"/>`;
  }
  for (let i = 1; i < k; i += 2) {
    const [x, y] = onSag(x0, y0, x1, y1, sag, i / k);
    if (i % 4 === 1) s += circle(x, y + size * 0.3, size * 0.34, berry) + circle(x - 1, y + size * 0.2, size * 0.1, lit(berry, 0.6));
    else if (light) s += glow(x, y + size * 0.4, size * 1.7, light, 0.5) + circle(x, y + size * 0.4, size * 0.28, lit(light, 0.4));
  }
  return s;
}
export function lamp(x, y, s = 1, { brass = "#C6A36C", light = "#F3DFB6", arm = true } = {}) {
  return at(x, y, [
    glow(0, -6, 95, light, 0.5),
    arm ? line("M0 60Q-2 34 0 22", brass, 5) + circle(0, 62, 8, brass) + circle(0, 62, 3.5, dim(brass, 0.5)) : "",
    path("M-20 18Q-26 -14 -13 -34L13 -34Q26 -14 20 18Z", lin([[0, lit(light, 0.5)], [0.6, light], [1, mix(light, "#D18A62", 0.55)]])),
    ellipse(0, -2, 8, 15, "#fffaf0", { opacity: 0.85 }),
    line("M-10 -34Q-17 -10 -11 18M10 -34Q17 -10 11 18", brass, 1.6, { opacity: 0.7 }),
    path("M-17 -34L17 -34L11 -42Q0 -52 -11 -42Z", brass), circle(0, -51, 4.5, lit(brass, 0.3)),
    path("M-23 17L23 17L17 26L-17 26Z", brass), line("M-15 -34L15 -34M-21 17.5L21 17.5", lit(brass, 0.5), 1.4),
  ], s);
}
export function sash(x, y, w, h, { light = "#DBAF70", frame = "#4a3a33", cols = 2, rows = 3, snow = "#E7E8DF", glowA = 0.5, arch = 0, person = 0, shade } = {}) {
  const top = arch ? `M${x} ${y + h}L${x} ${y + arch}Q${x + w / 2} ${y - arch} ${x + w} ${y + arch}L${x + w} ${y + h}Z` : `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
  let s = glowA ? glow(x + w / 2, y + h / 2, Math.max(w, h) * 1.25, light, glowA) : "";
  s += path(top, frame, { stroke: frame, "stroke-width": Math.max(2.5, w * 0.12) });
  s += path(top, lin([[0, mix(light, "#A65846", 0.35)], [0.55, light], [1, lit(light, 0.55)]]));
  let inside = "";
  if (person) inside += path(`M${x + w * 0.3} ${y + h}q0 ${-h * 0.36} ${w * 0.2} ${-h * 0.38}q${w * 0.2} 0 ${w * 0.2} ${h * 0.38}Z`, "#652F35", { opacity: 0.55 }) + circle(x + w * 0.5, y + h * 0.5, w * 0.13, "#652F35", { opacity: 0.55 });
  if (shade) inside += path(`M${x} ${y}h${w}v${h * 0.2}q${-w * 0.25} ${h * 0.09} ${-w / 2} 0t${-w / 2} 0Z`, shade, { opacity: 0.75 });
  s += clip(`<path d="${top}"/>`, inside);
  const bw = Math.max(1.4, w * 0.055);
  let b = "";
  for (let i = 1; i < cols; i++) b += `M${n(x + (w * i) / cols)} ${y - arch * 0.2}V${y + h}`;
  for (let i = 1; i < rows; i++) b += `M${x} ${n(y + (h * i) / rows)}H${x + w}`;
  s += line(b, frame, bw);
  s += rect(x - w * 0.13, y + h, w * 1.26, Math.max(3, h * 0.07), frame);
  if (snow) s += path(`M${n(x - w * 0.15)} ${y + h + 1}q${n(w * 0.2)} ${n(-h * 0.11)} ${n(w * 0.5)} ${n(-h * 0.07)}t${n(w * 0.8)} ${n(h * 0.07)}Z`, snow);
  return s;
}
// Snow lying on a pitched roof; pts = [left eave, apex, right eave]
export function roofSnow(r, [lx, ly], [ax, ay], [rx, ry], th, c = "#E7E8DF", shade = "#B4C9C8") {
  const drip = (x0, y0, x1, y1, k) => {
    let d = "";
    for (let i = 1; i <= k; i++) {
      const t0 = (i - 0.5) / k, t = i / k;
      d += `Q${n(x0 + (x1 - x0) * t0)} ${n(y0 + (y1 - y0) * t0 + th * r.r(0.9, 1.9))} ${n(x0 + (x1 - x0) * t)} ${n(y0 + (y1 - y0) * t + th * (i === k ? 0.5 : r.r(0.2, 0.7)))}`;
    }
    return d;
  };
  const k = Math.max(3, Math.round(Math.hypot(ax - lx, ay - ly) / (th * 2.6)));
  const top = `M${n(lx - th * 0.5)} ${n(ly + th * 0.4)}Q${n(lx - th * 0.5)} ${n(ly - th * 0.5)} ${n(lx + th * 0.4)} ${n(ly - th * 0.8)}L${n(ax - th * 0.6)} ${n(ay - th * 0.8)}Q${ax} ${n(ay - th * 1.3)} ${n(ax + th * 0.6)} ${n(ay - th * 0.8)}L${n(rx - th * 0.4)} ${n(ry - th * 0.8)}Q${n(rx + th * 0.5)} ${n(ry - th * 0.5)} ${n(rx + th * 0.5)} ${n(ry + th * 0.4)}`;
  const d = top + drip(rx + th * 0.5, ry, ax, ay + th * 0.4, k) + drip(ax, ay + th * 0.4, lx - th * 0.5, ly, k) + "Z";
  return path(d, c) + clip(`<path d="${d}"/>`, line(`M${rx} ${ry + th * 0.4}L${ax} ${ay + th * 0.35}L${lx} ${ly + th * 0.4}`, shade, th * 0.75, { opacity: 0.75 }) + poly([[ax, ay - th * 2], [ax, ay + th * 3], [rx + th, ry + th * 3], [rx + th, ry - th]], shade, { opacity: 0.35 }));
}
export function planks(r, x, y, w, h, c, { vertical = true, size = 34, gap } = {}) {
  let s = rect(x, y, w, h, c);
  const k = Math.round((vertical ? w : h) / size), z = (vertical ? w : h) / k;
  for (let i = 0; i < k; i++) {
    const t = r.r(-0.13, 0.13), col = t > 0 ? lit(c, t) : dim(c, -t * 1.5);
    s += vertical ? rect(x + i * z, y, z, h, col) : rect(x, y + i * z, w, z, col);
    s += vertical ? line(`M${n(x + i * z)} ${y}V${y + h}`, gap ?? dim(c, 0.5), 1.8) + line(`M${n(x + i * z + 2)} ${y}V${y + h}`, lit(c, 0.3), 1, { opacity: 0.5 }) : line(`M${x} ${n(y + i * z)}H${x + w}`, gap ?? dim(c, 0.5), 1.8) + line(`M${x} ${n(y + i * z + 2)}H${x + w}`, lit(c, 0.3), 1, { opacity: 0.5 });
  }
  return s;
}
// Theatre curtain hanging in folds; side = 1 gathers to the right, -1 to the left, 0 hangs straight
export function drape(r, x, y, w, h, c, { folds = 7, tie = 0, trim = "#C6A36C", side = 0 } = {}) {
  let s = "";
  const X = (t, v) => {
    const gather = tie ? 1 - 0.5 * Math.exp(-Math.pow((v - tie) / 0.2, 2)) : 1;
    const anchor = side < 0 ? 0 : side > 0 ? 1 : 0.5;
    return x + w * (anchor + (t - anchor) * gather);
  };
  const edge = (t) => Array.from({ length: 13 }, (_, i) => [X(t, i / 12), y + (h * i) / 12]);
  for (let i = 0; i < folds; i++) {
    const a = edge(i / folds), b = edge((i + 1) / folds);
    const hem = [[(a.at(-1)[0] + b.at(-1)[0]) / 2, y + h + 9]];
    s += poly([...a, ...hem, ...b.reverse()], lin([[0, dim(c, 0.5)], [0.3, c], [0.55, lit(c, 0.22)], [0.8, c], [1, dim(c, 0.45)]], 0, 0, 1, 0), { stroke: dim(c, 0.3), "stroke-width": 0.8 });
  }
  if (trim) {
    let d = "";
    for (let i = 0; i < folds; i++) { const l = X(i / folds, 1), q = X((i + 1) / folds, 1); d += `M${n(l)} ${y + h - 8}Q${n((l + q) / 2)} ${y + h + 3} ${n(q)} ${y + h - 8}`; }
    s += line(d, trim, 4) + line(d, lit(trim, 0.4), 1.2);
    if (tie) { const l = X(0, tie), q = X(1, tie), ty = y + h * tie; s += path(`M${n(l - 3)} ${n(ty - 7)}Q${n((l + q) / 2)} ${n(ty + 9)} ${n(q + 3)} ${n(ty - 7)}L${n(q + 3)} ${n(ty + 5)}Q${n((l + q) / 2)} ${n(ty + 21)} ${n(l - 3)} ${n(ty + 5)}Z`, trim); }
  }
  return s;
}
export function wreath(r, x, y, R, o = {}) {
  let s = "";
  const leaf = o.leaf ?? "#3B5149", berry = o.berry ?? "#A44843";
  for (let i = 0; i < 90; i++) {
    const a = r.r(0, Math.PI * 2), q = R * r.r(0.72, 1.08);
    s += `<path transform="translate(${n(x + q * Math.cos(a))} ${n(y + q * Math.sin(a))}) rotate(${n((a * 180) / Math.PI + 60 + r.r(-40, 40))})" d="M${n(-R * 0.18)} 0Q0 ${n(-R * 0.09)} ${n(R * 0.18)} 0Q0 ${n(R * 0.09)} ${n(-R * 0.18)} 0Z" fill="${r() > 0.5 ? lit(leaf, r.r(0, 0.25)) : dim(leaf, r.r(0, 0.3))}"/>`;
  }
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.3; s += circle(x + R * 0.9 * Math.cos(a), y + R * 0.9 * Math.sin(a), R * 0.085, berry); }
  s += path(`M${x} ${n(y + R * 0.85)}q${n(-R * 0.55)} ${n(-R * 0.35)} ${n(-R * 0.5)} ${n(R * 0.12)}t${n(R * 0.5)} ${n(-R * 0.12)}q${n(R * 0.55)} ${n(-R * 0.35)} ${n(R * 0.5)} ${n(R * 0.12)}t${n(-R * 0.5)} ${n(-R * 0.12)}M${x} ${n(y + R * 0.85)}l${n(-R * 0.25)} ${n(R * 0.55)}l${n(R * 0.13)} ${n(-R * 0.08)}ZM${x} ${n(y + R * 0.85)}l${n(R * 0.25)} ${n(R * 0.55)}l${n(-R * 0.13)} ${n(-R * 0.08)}Z`, berry);
  return s;
}
export function bell(x, y, s, c = "#C6A36C") {
  return at(x, y, [
    circle(0, -30, 6, "none", { stroke: c, "stroke-width": 3.5 }),
    circle(0, 27, 7, dim(c, 0.35)),
    path("M-26 20Q-19 12 -17 -6Q-15 -26 0 -26Q15 -26 17 -6Q19 12 26 20Z", lin([[0, dim(c, 0.3)], [0.35, lit(c, 0.55)], [0.6, c], [1, dim(c, 0.4)]], 0, 0, 1, 0)),
    line("M-17 -2Q0 3 17 -2M-22 14Q0 20 22 14", dim(c, 0.4), 1.8, { opacity: 0.7 }), rect(-28, 19, 56, 5, lit(c, 0.15), { rx: 2.5 }),
  ], s);
}
export function giftBox(x, y, w, h, c, rib, { lid = true, r = rng(3), pattern = 0 } = {}) {
  let s = rect(x - w / 2, y - h, w, h, lin([[0, lit(c, 0.15)], [0.5, c], [1, dim(c, 0.3)]], 0, 0, 1, 0));
  let pat = "";
  if (pattern === 1) for (let i = 0; i < 24; i++) pat += path(star4(r.r(x - w / 2, x + w / 2), r.r(y - h, y), w * 0.05), lit(c, 0.5), { opacity: 0.6 });
  if (pattern === 2) for (let i = -8; i < 12; i++) pat += line(`M${n(x - w / 2 + i * w * 0.13)} ${y}l${h} ${-h}`, lit(c, 0.35), w * 0.03, { opacity: 0.5 });
  if (pattern === 3) for (let i = 0; i < 40; i++) pat += circle(x - w / 2 + (i % 8) * w * 0.14 + (Math.floor(i / 8) % 2) * w * 0.07, y - h + Math.floor(i / 8) * h * 0.22 + 4, w * 0.022, lit(c, 0.5), { opacity: 0.7 });
  s += clip(`<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}"/>`, pat);
  s += rect(x - w * 0.07, y - h, w * 0.14, h, lin([[0, lit(rib, 0.25)], [1, dim(rib, 0.2)]], 0, 0, 1, 0));
  if (lid) s += rect(x - w * 0.54, y - h - h * 0.05, w * 1.08, h * 0.2, lin([[0, lit(c, 0.3)], [1, dim(c, 0.1)]])) + rect(x - w * 0.07, y - h * 1.05, w * 0.14, h * 0.2, lit(rib, 0.15)) + rect(x - w * 0.54, y - h * 0.85, w * 1.08, h * 0.05, dim(c, 0.5), { opacity: 0.4 });
  const b = w * 0.24, by = y - h * 1.05;
  s += path(`M${x} ${n(by)}q${n(-b)} ${n(-b * 1.5)} ${n(-b * 1.35)} ${n(-b * 0.55)}q${n(-b * 0.1)} ${n(b * 0.7)} ${n(b * 1.35)} ${n(b * 0.55)}q${n(b)} ${n(-b * 1.5)} ${n(b * 1.35)} ${n(-b * 0.55)}q${n(b * 0.1)} ${n(b * 0.7)} ${n(-b * 1.35)} ${n(b * 0.55)}Z`, lit(rib, 0.1)) + path(`M${x} ${n(by)}q${n(-b * 0.6)} ${n(-b * 0.8)} ${n(-b)} ${n(-b * 0.4)}q${n(0)} ${n(b * 0.4)} ${n(b)} ${n(b * 0.4)}q${n(b * 0.6)} ${n(-b * 0.8)} ${n(b)} ${n(-b * 0.4)}q0 ${n(b * 0.4)} ${n(-b)} ${n(b * 0.4)}Z`, dim(rib, 0.35), { opacity: 0.6 }) + circle(x, by - 1, b * 0.24, rib);
  return s;
}
// Ornamental corner + frame used on signs, tickets and theatre arches
export function filigree(x, y, s, c, w = 2) {
  return at(x, y, line("M0 40Q0 0 40 0M8 40Q8 8 40 8M0 40Q2 60 16 58Q26 54 20 46Q14 42 12 50M40 0Q60 2 58 16Q54 26 46 20Q42 14 50 12M14 14Q30 16 34 34", c, w) + circle(35, 35, 2.6, c) + circle(14, 14, 2.4, c), s);
}
export function signboard(x, y, w, h, label, { c = "#3B5149", ink = "#F0E4CE", brass = "#C6A36C", size = h * 0.48, font = "Barlow Condensed" } = {}) {
  return rect(x - w / 2, y - h / 2, w, h, brass, { rx: h * 0.12 }) + rect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, c, { rx: h * 0.09 }) +
    rect(x - w / 2 + 6.5, y - h / 2 + 6.5, w - 13, h - 13, "none", { rx: h * 0.06, stroke: brass, "stroke-width": 1 }) +
    text(x, n(y + size * 0.35), label, size, ink, { "font-family": font });
}
