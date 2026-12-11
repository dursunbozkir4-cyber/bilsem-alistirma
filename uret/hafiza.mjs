// Görsel ve sayısal hafıza: önce gösterilir, sonra saklanır.
import { svg, sekil, kutu, metin, SEKIL_AD, INK } from "./ortak.mjs";

const TUR = ["daire", "kare", "ucgen", "yildiz", "baklava", "arti"];

function tablo(h, n, b) {
  let g = "";
  for (let i = 0; i < n * n; i++) {
    const x = (i % n) * b + 2, y = Math.floor(i / n) * b + 2;
    g += kutu(x, y, b, b);
    if (h[i] === "x") g += `<rect x="${x + 4}" y="${y + 4}" width="${b - 8}" height="${b - 8}" fill="${INK}"/>`;
    else if (h[i]) g += sekil(h[i], x + b / 2, y + b / 2, b * 0.3, "dolu", 2);
  }
  return svg(n * b + 4, n * b + 4, g);
}
// doğru, A değişikliği, B değişikliği, A ve B birlikte
export function dortlu(taban, a, b, ciz, neden) {
  const key = (h) => h.join(",");
  return {
    dogru: { h: ciz(taban), k: key(taban) },
    yanlis: [a(taban), b(taban), b(a(taban))].map((h) => ({ h: ciz(h), k: key(h), n: neden })),
  };
}
export const tasi = (i, j) => (t) => {
  const h = [...t];
  [h[i], h[j]] = [h[j], h[i]];
  return h;
};

export function hafiza(r, z) {
  if (z === 1) {
    const yer = r.sample([...Array(9).keys()], 4);
    const tur = r.sample(TUR, 4);
    const h = Array(9).fill("");
    yer.forEach((p, i) => (h[p] = tur[i]));
    return {
      ezber: { h: tablo(h, 3, 80), sn: 7 },
      soru: "Az önce gördüğün tablo hangisiydi?",
      sekil: "",
      ...(() => {
        const [p1, p2] = r.sample(yer, 2);
        const [b1, b2] = r.sample([...Array(9).keys()].filter((i) => !yer.includes(i)), 2);
        return dortlu(h, tasi(p1, b1), tasi(p2, b2), (x) => tablo(x, 3, 34), "Şekillerin yeri farklı.");
      })(),
      ac: [
        "Ezberlerken şekilleri tek tek değil, bir resim gibi düşün.",
        "Kendine kısa bir cümle kur: sol üstte şu var, ortada bu var.",
        "Gösterilen tabloyla şıkları kutu kutu karşılaştır. Cevap {S} şıkkı.",
      ],
    };
  }
  if (z === 2) {
    const dizi = r.sample(TUR, 5);
    const ciz = (d, b = 34) => svg(d.length * b + 4, b + 4, d.map((t, i) => sekil(t, i * b + b / 2 + 2, b / 2 + 2, b * 0.36, "dolu", 2)).join(""));
    return {
      ezber: { h: ciz(dizi, 66), sn: 6 },
      soru: "Şekiller hangi sırayla gösterildi?",
      sekil: "",
      ...dortlu(dizi, tasi(0, 1), tasi(r.int(2, 3), 4), ciz, "Şekillerin sırası değişmiş."),
      ac: [
        "Sırayı aklında tutmak için şekillerin adlarını içinden söyle.",
        `Gösterilen sıra: ${dizi.map((t) => SEKIL_AD[t]).join(", ")}.`,
        "Cevap {S} şıkkı.",
      ],
    };
  }
  const rakam = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 5);
  const ters = [...rakam].reverse().join(" ");
  const kayik = tasi(...r.pick([[0, 1], [1, 2], [3, 4]]))([...rakam].reverse());
  const adaylar = new Map([
    [rakam.join(" "), "Sayıları aynı sırayla söylemişsin. Soru tersten istiyor."],
    [kayik.join(" "), "İki sayının yeri karışmış."],
    [[...kayik].reverse().join(" "), "Hem sıra düz hem de iki sayı karışmış."],
  ]);
  return {
    ezber: { h: `<div class="rakamlar">${rakam.join(" ")}</div>`, sn: 5 },
    soru: "Gördüğün sayıları <b>tersten</b> söylersen hangisi olur?",
    sekil: "",
    dogru: { h: metin(ters), k: ters },
    yanlis: [...adaylar].map(([v, n]) => ({ h: metin(v), k: v, n })),
    ac: [
      "Sayıları gözünün önünde yan yana yazılmış gibi hayal et.",
      "Sonra sağdan sola doğru oku.",
      `Gösterilen sayılar ${rakam.join(", ")} idi. Tersten ${[...rakam].reverse().join(", ")} olur. Cevap {S} şıkkı.`,
    ],
  };
}
