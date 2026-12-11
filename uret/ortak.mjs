// Ortak yardımcılar: tohumlu rastgele sayı ve SVG çizimi.
export function rng(seed) {
  let a = seed >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.int = (min, max) => min + Math.floor(r() * (max - min + 1));
  r.pick = (arr) => arr[Math.floor(r() * arr.length)];
  r.shuffle = (arr) => {
    const c = [...arr];
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
  };
  r.sample = (arr, n) => r.shuffle(arr).slice(0, n);
  return r;
}

// ikinci paket sınavlarında (yeni=true) üreticiler daha geniş parametre aralığı kullanır; eski sınavlar aynı kalır
export const durum = { yeni: false };
export const INK = "#1f2937";
export const GRI = "#9ca3af";
const RENK = { bos: "#ffffff", dolu: INK, gri: GRI, kirmizi: "#ef4444", mavi: "#3b82f6", sari: "#facc15", yesil: "#22c55e" };
const f = (n) => Math.round(n * 10) / 10;

export const svg = (w, h, icerik, cls = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"${cls ? ` class="${cls}"` : ""}>${icerik}</svg>`;

export const SEKIL_AD = {
  daire: "daire", kare: "kare", ucgen: "üçgen", besgen: "beşgen",
  altigen: "altıgen", yildiz: "yıldız", baklava: "baklava dilimi", arti: "artı",
};
export const DOLGU_AD = { bos: "beyaz", dolu: "siyah", gri: "gri" };

const cokgen = (cx, cy, r, n, aci = -90) =>
  Array.from({ length: n }, (_, i) => {
    const t = ((aci + (360 / n) * i) * Math.PI) / 180;
    return `${f(cx + r * Math.cos(t))},${f(cy + r * Math.sin(t))}`;
  }).join(" ");

/** Merkezi (cx,cy), yarıçapı r olan şekil. */
export function sekil(tur, cx, cy, r, dolgu = "bos", kalin = 3) {
  const s = `fill="${RENK[dolgu]}" stroke="${INK}" stroke-width="${kalin}" stroke-linejoin="round"`;
  if (tur === "daire") return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" ${s}/>`;
  if (tur === "kare") return `<rect x="${f(cx - r * 0.85)}" y="${f(cy - r * 0.85)}" width="${f(r * 1.7)}" height="${f(r * 1.7)}" ${s}/>`;
  if (tur === "ucgen") return `<polygon points="${cokgen(cx, cy + r * 0.15, r * 1.15, 3)}" ${s}/>`;
  if (tur === "besgen") return `<polygon points="${cokgen(cx, cy, r * 1.05, 5)}" ${s}/>`;
  if (tur === "altigen") return `<polygon points="${cokgen(cx, cy, r * 1.02, 6, 0)}" ${s}/>`;
  if (tur === "baklava") return `<polygon points="${cokgen(cx, cy, r * 1.1, 4)}" ${s}/>`;
  if (tur === "yildiz") {
    const p = Array.from({ length: 10 }, (_, i) => {
      const t = ((-90 + 36 * i) * Math.PI) / 180;
      const rr = i % 2 ? r * 0.5 : r * 1.15;
      return `${f(cx + rr * Math.cos(t))},${f(cy + rr * Math.sin(t))}`;
    }).join(" ");
    return `<polygon points="${p}" ${s}/>`;
  }
  if (tur === "arti") {
    const a = r * 0.35, b = r;
    const p = [[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]]
      .map(([x, y]) => `${f(cx + x)},${f(cy + y)}`).join(" ");
    return `<polygon points="${p}" ${s}/>`;
  }
  throw new Error("bilinmeyen şekil " + tur);
}

/** Yukarı bakan ok, `aci` derece saat yönünde döner. */
export const ok = (cx, cy, r, aci, dolgu = "dolu") =>
  `<g transform="rotate(${aci} ${f(cx)} ${f(cy)})"><polygon points="${f(cx)},${f(cy - r)} ${f(cx + r * 0.65)},${f(cy - r * 0.2)} ${f(cx + r * 0.22)},${f(cy - r * 0.2)} ${f(cx + r * 0.22)},${f(cy + r)} ${f(cx - r * 0.22)},${f(cy + r)} ${f(cx - r * 0.22)},${f(cy - r * 0.2)} ${f(cx - r * 0.65)},${f(cy - r * 0.2)}" fill="${RENK[dolgu]}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></g>`;

export const yazi = (x, y, metin, boy = 28, ek = "") =>
  `<text x="${f(x)}" y="${f(y)}" font-size="${boy}" font-family="Arial, sans-serif" font-weight="bold" fill="${INK}" text-anchor="middle" dominant-baseline="central" ${ek}>${metin}</text>`;

export const kutu = (x, y, w, h, ek = "") =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="#fff" stroke="${INK}" stroke-width="2.5" ${ek}/>`;

/** Metin seçeneği. */
export const metin = (m, kucuk = false) => `<span class="${kucuk ? "m kucuk" : "m"}">${m}</span>`;

/** Sayı seçenekleri: doğru + 3 çeldirici. */
export function sayiSecenek(r, dogru, adaylar) {
  const set = [];
  for (const [v, neden] of adaylar) {
    if (set.length === 3) break;
    if (v !== dogru && v >= 0 && Number.isInteger(v) && !set.some((s) => s[0] === v)) set.push([v, neden]);
  }
  let d = 1;
  while (set.length < 3) {
    for (const v of [dogru + d, dogru - d]) {
      if (set.length < 3 && v >= 0 && !set.some((s) => s[0] === v)) set.push([v, "Hesabı bir kez daha kontrol et."]);
    }
    d++;
  }
  return {
    dogru: { h: metin(dogru), k: String(dogru) },
    yanlis: set.map(([v, n]) => ({ h: metin(v), k: String(v), n })),
  };
}

export const permutasyon = (a) =>
  a.length <= 1 ? [a] : a.flatMap((x, i) => permutasyon([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
