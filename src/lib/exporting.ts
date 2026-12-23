/** Turns an on-page SVG into a file that keeps its fonts and pictures when it leaves home. */
const FONTS: [string, number, string, string][] = [["Cormorant Garamond", 600, "normal", "cormorant-garamond-latin-600-normal"], ["Cormorant Garamond", 700, "normal", "cormorant-garamond-latin-700-normal"], ["Cormorant Garamond", 500, "italic", "cormorant-garamond-latin-500-italic"], ["Barlow Condensed", 600, "normal", "barlow-condensed-latin-600-normal"], ["EB Garamond", 500, "italic", "eb-garamond-latin-500-italic"]];
const data = async (url: string) => { const b = await (await fetch(url)).blob(); return new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.readAsDataURL(b); }); };
let css: Promise<string> | null = null;
const fonts = () => (css ??= Promise.all(FONTS.map(async ([f, w, s, n]) => `@font-face{font-family:"${f}";font-weight:${w};font-style:${s};src:url(${await data(`/fonts/${n}.woff2`)}) format("woff2")}`)).then((x) => x.join("")));
async function portable(svg: SVGSVGElement) {
  const c = svg.cloneNode(true) as SVGSVGElement, vb = svg.viewBox.baseVal;
  c.setAttribute("xmlns", "http://www.w3.org/2000/svg"); c.setAttribute("width", String(vb.width)); c.setAttribute("height", String(vb.height)); c.removeAttribute("class"); c.removeAttribute("style");
  await Promise.all([...c.querySelectorAll("image")].map(async (i) => { const h = i.getAttribute("href"); if (h && !h.startsWith("data:")) i.setAttribute("href", await data(h)); }));
  const st = document.createElementNS("http://www.w3.org/2000/svg", "style"); st.textContent = await fonts(); c.prepend(st);
  return { text: new XMLSerializer().serializeToString(c), w: vb.width, h: vb.height };
}
export function hand(blob: Blob, name: string) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
export async function takeSvg(svg: SVGSVGElement, name: string) { const { text } = await portable(svg); hand(new Blob([text], { type: "image/svg+xml" }), `${name}.svg`); }
export async function takePng(svg: SVGSVGElement, name: string, scale = 2) {
  const { text, w, h } = await portable(svg), url = URL.createObjectURL(new Blob([text], { type: "image/svg+xml" }));
  try {
    const img = new Image(); img.src = url; await img.decode();
    // Safari paints embedded fonts and pictures only on a second look
    await new Promise((r) => setTimeout(r, 120));
    const c = document.createElement("canvas"); c.width = w * scale; c.height = h * scale;
    const x = c.getContext("2d")!; x.drawImage(img, 0, 0, c.width, c.height); await new Promise((r) => setTimeout(r, 60)); x.clearRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
    if (!blob) throw new Error("The picture would not develop");
    hand(blob, `${name}.png`);
  } finally { URL.revokeObjectURL(url); }
}
