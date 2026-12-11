// Uzamsal düşünme: döndürme, ayna, kâğıt katlama, küp sayma, küp açınımı.
import { svg, sekil, yazi, kutu, metin, INK, GRI, sayiSecenek, durum } from "./ortak.mjs";

/* ---------- parçalar (çok kareli şekiller) ---------- */
const norm = (c) => {
  const mx = Math.min(...c.map((p) => p[0])), my = Math.min(...c.map((p) => p[1]));
  return c.map(([x, y, i]) => [x - mx, y - my, i || 0]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
};
export const anahtar = (c) => norm(c).map((p) => p.join(".")).join(";");
// 0-3 döndürme, 4-7 aynalayıp döndürme
export const donusum = (c, i) => {
  let p = i >= 4 ? c.map(([x, y, m]) => [-x, y, m]) : c.map((q) => [...q]);
  for (let k = 0; k < i % 4; k++) p = p.map(([x, y, m]) => [-y, x, m]);
  return norm(p);
};
export function rastgeleParca(r, n, isaret = 0) {
  for (;;) {
    const c = [[0, 0, 0]];
    while (c.length < n) {
      const [x, y] = r.pick(c);
      const [dx, dy] = r.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
      if (!c.some((p) => p[0] === x + dx && p[1] === y + dy)) c.push([x + dx, y + dy, 0]);
    }
    for (let k = 0; k < isaret; k++) r.pick(c.filter((p) => !p[2]))[2] = k + 1;
    const w = Math.max(...norm(c).map((p) => p[0])), h = Math.max(...norm(c).map((p) => p[1]));
    const govde = c.map(([x, y]) => [x, y, 0]);
    // gövdenin kendisi de asimetrik olmalı: 8 dönüşümün hepsi farklı
    if (w <= 3 && h <= 3 && new Set([0, 1, 2, 3, 4, 5, 6, 7].map((i) => anahtar(donusum(govde, i)))).size === 8) return norm(c);
  }
}
export function parcaCiz(c, b = 26) {
  const p = norm(c);
  const w = Math.max(...p.map((q) => q[0])) + 1, h = Math.max(...p.map((q) => q[1])) + 1;
  const N = Math.max(w, h, 4) * b + 8;
  const ox = (N - w * b) / 2, oy = (N - h * b) / 2;
  const g = p.map(([x, y, i]) => {
    let s = `<rect x="${ox + x * b}" y="${oy + y * b}" width="${b}" height="${b}" fill="#bfdbfe" stroke="${INK}" stroke-width="2.5"/>`;
    if (i === 1) s += sekil("daire", ox + x * b + b / 2, oy + y * b + b / 2, b * 0.28, "dolu", 1);
    if (i === 2) s += sekil("daire", ox + x * b + b / 2, oy + y * b + b / 2, b * 0.28, "bos", 3);
    return s;
  }).join("");
  return svg(N, N, g);
}

/** Aynı şeklin tek karesi başka yere taşınmış hâli. */
export function tasinmis(r, p) {
  const govde = (c) => c.map(([x, y]) => [x, y, 0]);
  const aile = new Set([0, 1, 2, 3, 4, 5, 6, 7].map((i) => anahtar(donusum(govde(p), i))));
  const komsu = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
  const bagli = (c) => {
    const gor = new Set([0]);
    for (let k = 0; k < c.length; k++) for (const i of [...gor]) c.forEach((h, j) => komsu(c[i], h) && gor.add(j));
    return gor.size === c.length;
  };
  for (let deneme = 0; deneme < 500; deneme++) {
    const i = r.int(0, p.length - 1);
    if (p[i][2]) continue;
    const kalan = p.filter((_, j) => j !== i);
    const [x, y] = r.pick(kalan);
    const [dx, dy] = r.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    if (kalan.some((h) => h[0] === x + dx && h[1] === y + dy)) continue;
    const c = [...kalan, [x + dx, y + dy, 0]];
    const w = Math.max(...norm(c).map((h) => h[0])), hh = Math.max(...norm(c).map((h) => h[1]));
    if (w <= 3 && hh <= 3 && bagli(c) && !aile.has(anahtar(govde(c)))) return norm(c);
  }
  throw new Error("taşınmış şekil bulunamadı");
}

export function dondurme(r, z) {
  for (;;) {
    const s = dondurmeDene(r, z);
    if (new Set([s.dogru.k, ...s.yanlis.map((y) => y.k)]).size !== 4) continue;
    // ikinci paket: iki şık yalnız döndürülmüş kopya olmasın
    if (durum.yeni && new Set([s.dogru.k, ...s.yanlis.map((y) => y.k)].map(donusSinifi)).size !== 4) continue;
    return s;
  }
}
export const donusSinifi = (k) => {
  const c = k.split(";").map((p) => p.split(".").map(Number));
  return [0, 1, 2, 3].map((i) => anahtar(donusum(c, i))).sort()[0];
};
function dondurmeDene(r, z) {
  const p = rastgeleParca(r, z === 1 ? 5 : 6, z === 1 ? 0 : z === 2 ? 1 : 2);
  const rot = r.int(1, 3);
  const dogru = donusum(p, rot);
  const q = tasinmis(r, p);
  const secim = (c, n) => ({ h: parcaCiz(c), k: anahtar(c), n });
  const yanlis = [
    secim(donusum(p, r.int(4, 7)), "Bu, şeklin aynadaki ters hâli. Döndürerek elde edilemez."),
    secim(donusum(q, r.int(0, 3)), "Bu şeklin bir karesi başka yerde. Kareleri tek tek say."),
    secim(donusum(q, r.int(4, 7)), "Hem bir karesi başka yerde hem de şekil ters."),
  ];
  const aciAd = { 1: "saat yönünde çeyrek tur", 2: "yarım tur", 3: "saat yönünün tersine çeyrek tur" }[rot];
  return {
    soru: "Yukarıdaki şekil döndürülürse hangisi elde edilir?",
    sekil: parcaCiz(p, 34),
    dogru: { h: parcaCiz(dogru), k: anahtar(dogru) },
    yanlis,
    ac: [
      "Şeklin en uzun kolunu bul ve onu aklında döndür.",
      `Şekli ${aciAd} döndürürsek {S} şıkkındaki görüntü çıkıyor.`,
      "Diğer şıklarda şekil ya aynadaki gibi ters ya da bir karesi başka yerde.",
      ...(z > 1 ? ["Yuvarlak işaretin hangi karede kaldığını da kontrol et."] : []),
    ],
  };
}

/* ---------- AYNA ---------- */
const UCG = { tl: [[0, 0], [1, 0], [0, 1]], tr: [[0, 0], [1, 0], [1, 1]], br: [[1, 0], [1, 1], [0, 1]], bl: [[0, 0], [1, 1], [0, 1]], tam: [[0, 0], [1, 0], [1, 1], [0, 1]] };
const H = { tl: "tr", tr: "tl", bl: "br", br: "bl", tam: "tam" };
const V = { tl: "bl", bl: "tl", tr: "br", br: "tr", tam: "tam" };
const aynaH = (c, n) => c.map(([x, y, t]) => [n - 1 - x, y, H[t]]);
const aynaV = (c, n) => c.map(([x, y, t]) => [x, n - 1 - y, V[t]]);
const aKey = (c) => c.map((p) => p.join(".")).sort().join(";");
function desen(c, n, b) {
  let g = kutu(2, 2, n * b, n * b);
  for (let i = 1; i < n; i++) g += `<path d="M${2 + i * b} 2 v${n * b} M2 ${2 + i * b} h${n * b}" stroke="#d1d5db" stroke-width="1.5"/>`;
  g += c.map(([x, y, t]) => `<polygon points="${UCG[t].map(([a, d]) => `${2 + (x + a) * b},${2 + (y + d) * b}`).join(" ")}" fill="${INK}"/>`).join("");
  return g;
}
export function ayna(r, z) {
  const n = z === 1 ? 3 : 4;
  const adet = z === 1 ? 4 : z === 2 ? 6 : 7;
  for (;;) {
    const hucre = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) hucre.push([x, y]);
    const c = r.sample(hucre, adet).map(([x, y]) => [x, y, z === 3 ? r.pick(["tl", "tr", "bl", "br", "tam"]) : "tam"]);
    const dogru = aynaH(c, n);
    const adaylar = [
      [c, "Bu, şeklin aynısı. Aynada sağ ile sol yer değiştirir."],
      [aynaV(c, n), "Bu, şeklin baş aşağı hâli. Yan duran aynada üst yine üstte kalır."],
      [aynaV(aynaH(c, n), n), "Bu, şeklin yarım tur dönmüş hâli. Ayna böyle yapmaz."],
    ];
    if (new Set([aKey(dogru), ...adaylar.map((a) => aKey(a[0]))]).size !== 4) continue;
    // ikinci paket: şıklar yalnız kaymış kopya olmasın, biçimleri de birbirinden farklı olsun
    if (durum.yeni && new Set([dogru, ...adaylar.map((a) => a[0])].map((d) => anahtar(d.map(([x, y, t]) => [x, y, t])))).size !== 4) continue;
    const sec = (d) => ({ h: svg(n * 30 + 4, n * 30 + 4, desen(d, n, 30)), k: aKey(d) });
    const B = n * 42;
    return {
      soru: "Şeklin yanında ayna var. Aynadaki görüntüsü hangisi olur?",
      sekil: svg(B + 40, B + 4, desen(c, n, 42) + `<line x1="${B + 24}" y1="0" x2="${B + 24}" y2="${B + 4}" stroke="#2563eb" stroke-width="7"/>` + yazi(B + 36, B / 2, "ayna", 15, `transform="rotate(90 ${B + 36} ${B / 2})"`), "orta"),
      dogru: sec(dogru),
      yanlis: adaylar.map(([d, neden]) => ({ ...sec(d), n: neden })),
      ac: [
        "Ayna sağ tarafta duruyor.",
        "Aynaya yakın kareler, aynada da aynaya yakın durur. Sağdakiler sola geçer.",
        "Üstteki üstte, alttaki altta kalır.",
        "Bu kurala uyan {S} şıkkı.",
      ],
    };
  }
}

/* ---------- KÂĞIT KATLAMA ---------- */
// 4x4 kâğıt. Katlama: hangi yarı diğerinin üstüne gelir.
const KATLA = {
  sag: { ad: "sağ yarı sola", eks: 0, kalan: [0, 1] },
  sol: { ad: "sol yarı sağa", eks: 0, kalan: [2, 3] },
  alt: { ad: "alt yarı yukarı", eks: 1, kalan: [0, 1] },
  ust: { ad: "üst yarı aşağı", eks: 1, kalan: [2, 3] },
};
const dKey = (d) => [...new Set(d.map((p) => p.join(".")))].sort().join(";");
const tekil = (d) => [...new Set(d.map((p) => p.join(".")))].map((s) => s.split(".").map(Number));
const yansit = (d, eks) => tekil([...d, ...d.map((p) => (eks === 0 ? [3 - p[0], p[1]] : [p[0], 3 - p[1]]))]);
function kagit(delik, b = 24, bolge = [[0, 4], [0, 4]]) {
  const [[x0, x1], [y0, y1]] = bolge;
  let g = `<rect x="${2 + x0 * b}" y="${2 + y0 * b}" width="${(x1 - x0) * b}" height="${(y1 - y0) * b}" fill="#fef3c7" stroke="${INK}" stroke-width="2.5"/>`;
  g += delik.map(([x, y]) => sekil("daire", 2 + (x + 0.5) * b, 2 + (y + 0.5) * b, b * 0.28, "dolu", 1)).join("");
  return g;
}
const tam = (d, b = 24) => svg(4 * b + 4, 4 * b + 4, kagit(d, b));
export function katlama(r, z) {
  for (;;) {
    const yatay = r.pick(["sag", "sol"]), dikey = r.pick(["alt", "ust"]);
    const adimlar = z === 1 ? [r.pick([yatay, dikey])] : r.shuffle([yatay, dikey]);
    let bolge = [[0, 4], [0, 4]];
    const durum = [bolge.map((a) => [...a])];
    for (const k of adimlar) {
      const { eks, kalan } = KATLA[k];
      bolge = bolge.map((a) => [...a]);
      bolge[eks] = [kalan[0], kalan[1] + 1];
      durum.push(bolge);
    }
    const hucreler = [];
    for (let x = bolge[0][0]; x < bolge[0][1]; x++) for (let y = bolge[1][0]; y < bolge[1][1]; y++) hucreler.push([x, y]);
    const delik = r.sample(hucreler, z === 3 ? 2 : 1);
    let acik = delik;
    const asamalar = [];
    for (let i = adimlar.length - 1; i >= 0; i--) {
      acik = yansit(acik, KATLA[adimlar[i]].eks);
      asamalar.push([acik, durum[i]]);
    }
    const otele = (d, eks) => tekil([...d, ...d.map((p) => (eks === 0 ? [(p[0] + 2) % 4, p[1]] : [p[0], (p[1] + 2) % 4]))]);
    const kaydir = adimlar.reduceRight((d, k) => otele(d, KATLA[k].eks), delik);
    const adaylar = [
      [kaydir, "Delikler aynen kaydırılmış. Oysa kâğıt açılınca delikler aynadaki gibi karşılıklı çıkar."],
      [yansit(delik, KATLA[adimlar[adimlar.length - 1]].eks), "Kâğıdın bir katını açmayı unutmuşsun."],
      [yansit(delik, 1 - KATLA[adimlar[adimlar.length - 1]].eks), "Kâğıt yanlış yöne açılmış."],
      [acik.slice(1), "Bir delik eksik."],
      [tekil(acik.map(([x, y]) => [3 - x, y])), "Deliklerin yeri ters tarafta kalmış."],
      [delik, "Bunlar yalnız ilk delikler. Kâğıdı açınca sayı artar."],
    ];
    const gor = new Set([dKey(acik)]), yanlis = [];
    for (const [d, neden] of adaylar) {
      if (yanlis.length < 3 && d.length && !gor.has(dKey(d))) {
        gor.add(dKey(d));
        yanlis.push({ h: tam(d), k: dKey(d), n: neden });
      }
    }
    if (yanlis.length < 3) continue;

    // soru görseli: katlama adımları
    const b = 28, W = 4 * b + 4;
    let g = "", x = 0;
    adimlar.forEach((k, i) => {
      const { eks } = KATLA[k];
      const bl = durum[i];
      const orta = 2 + 2 * b;
      let cizgi, okY;
      const mx = 2 + ((bl[0][0] + bl[0][1]) / 2) * b, my = 2 + ((bl[1][0] + bl[1][1]) / 2) * b;
      const ters = k === "sag" || k === "alt";
      if (eks === 0) {
        cizgi = `M${orta} ${2 + bl[1][0] * b} V${2 + bl[1][1] * b}`;
        okY = `M${orta + (ters ? b : -b)} ${my} H${orta + (ters ? -b : b)} m${ters ? 9 : -9} -8 l${ters ? -9 : 9} 8 l${ters ? 9 : -9} 8`;
      } else {
        cizgi = `M${2 + bl[0][0] * b} ${orta} H${2 + bl[0][1] * b}`;
        okY = `M${mx} ${orta + (ters ? b : -b)} V${orta + (ters ? -b : b)} m-8 ${ters ? 9 : -9} l8 ${ters ? -9 : 9} l8 ${ters ? 9 : -9}`;
      }
      g += `<g transform="translate(${x} 0)">${kagit([], b, bl)}<path d="${cizgi}" stroke="#dc2626" stroke-width="3" stroke-dasharray="7 5" fill="none"/><path d="${okY}" stroke="#2563eb" stroke-width="4" fill="none"/></g>`;
      x += W + 26;
    });
    g += `<g transform="translate(${x} 0)">${kagit(delik, b, bolge)}</g>`;
    x += W;
    const adimMetni = adimlar.map((k, i) => `${i + 1}. adım: ${KATLA[k].ad} katlandı.`);
    return {
      soru: "Kâğıt kırmızı çizgiden katlanıp delinmiş. Açılınca nasıl görünür?",
      sekil: svg(x, W, g, "genis"),
      dogru: { h: tam(acik), k: dKey(acik) },
      yanlis,
      coz: svg((asamalar.length + 1) * (W + 26), W, [[delik, bolge], ...asamalar].map(([d, bl], i) => `<g transform="translate(${i * (W + 26)} 0)">${kagit(d, b, bl)}</g>`).join(""), "genis"),
      ac: [
        ...adimMetni,
        "Kâğıdı sondan başa doğru aç.",
        "Her açışta delikler katlama çizgisine göre aynadaki gibi karşı tarafa da çıkar.",
        `En sonunda ${acik.length} delik olur. Cevap {S} şıkkı.`,
      ],
    };
  }
}

/* ---------- KÜP SAYMA ---------- */
// h[y][x]: sütundaki küp sayısı. Öne ve sağa doğru yükseklik artmaz, böylece her sütunun üstü görünür.
export function yapi(h, sayilar = false) {
  const W = 28, T = 16, Y = 30;
  const n = h.length, Z = Math.max(...h.flat());
  const ox = n * W + 4, oy = Z * Y + 4;
  const P = (x, y, z) => `${ox + (x - y) * W},${oy + (x + y) * T - z * Y}`;
  const yuz = (p, renk) => `<polygon points="${p.join(" ")}" fill="${renk}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  let g = "";
  for (let s = 0; s <= 2 * (n - 1); s++)
    for (let x = 0; x < n; x++) {
      const y = s - x;
      if (y < 0 || y >= n) continue;
      for (let z = 0; z < h[y][x]; z++) {
        g += yuz([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], "#93c5fd");
        g += yuz([P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)], "#3b82f6");
        g += yuz([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], "#dbeafe");
      }
    }
  if (sayilar)
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++)
        if (h[y][x]) g += yazi(ox + (x - y) * W, oy + (x + y + 1) * T - h[y][x] * Y, h[y][x], 19);
  return svg(2 * n * W + 8, Z * Y + 2 * n * T + 8, g, "orta");
}
export function kupSayma(r, z) {
  const n = z === 1 ? 3 : 4, Z = z === 1 ? 3 : 4;
  for (;;) {
    const h = Array.from({ length: n }, () => Array(n).fill(0));
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const ust = Math.min(y ? h[y - 1][x] : Z, x ? h[y][x - 1] : Z);
        h[y][x] = Math.max(0, ust - r.pick([0, 0, 1, 1, 2]));
      }
    h[0][0] = Z;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[y][x] = Math.min(h[y][x], y ? h[y - 1][x] : Z, x ? h[y][x - 1] : Z);
    const top = h.flat().reduce((a, b) => a + b, 0);
    const sinir = z === 1 ? [9, 17] : z === 2 ? [20, 36] : [22, 40];
    if (top < sinir[0] || top > sinir[1]) continue;
    const sutun = h.flat().filter(Boolean).length;
    const satirlar = h.map((s) => s.reduce((a, b) => a + b, 0)).filter(Boolean);
    const ortak = {
      sekil: yapi(h),
      coz: yapi(h, true),
    };
    const sayac = [
      "Küpleri sütun sütun say. Alttaki gizli küpleri unutma.",
      "Aşağıdaki resimde her sütunun üstüne kaç küp olduğunu yazdım.",
      `Arkadan öne doğru sıraların toplamları: ${satirlar.join(", ")}.`,
      `Hepsini toplayınca ${top} küp eder.`,
    ];
    if (z === 3) {
      const eksik = n * n * n - top;
      return {
        soru: `Bu yapıyı her kenarında ${n} küp olan büyük küpe tamamlamak için kaç küp daha gerekir?`,
        ...ortak,
        ...sayiSecenek(r, eksik, r.shuffle([[eksik + 1, "Eksik küpleri 1 fazla bulmuşsun."], [eksik - 1, "Bir küpü iki kez saymışsın."], [top, "Bu, yapıdaki küp sayısı. Soru kaç küp daha gerektiğini soruyor."], [eksik + 4, "Büyük küpün toplamını kontrol et."], [eksik - 4, "Büyük küpün toplamını kontrol et."]])),
        ac: [...sayac, `Büyük küpte ${n} çarpı ${n} çarpı ${n}, yani ${n * n * n} küp vardır.`, `${n * n * n} eksi ${top} eşittir ${eksik}. Cevap {S} şıkkı.`],
      };
    }
    return {
      soru: "Bu yapıda toplam kaç küp var? (Havada duran küp yok.)",
      ...ortak,
      ...sayiSecenek(r, top, r.shuffle([[sutun, "Yalnız üstte görünen küpleri saymışsın. Altlarında da küp var."], [top - 1, "Gizli bir küpü atlamışsın."], [top + 1, "Bir küpü iki kez saymışsın."], [top - 3, "Arkadaki gizli küpleri unutmuşsun."], [top + 3, "Boş yerleri de saymış olabilirsin."]])),
      ac: [...sayac, "Cevap {S} şıkkı."],
    };
  }
}

/* ---------- KÜP AÇINIMI ---------- */
// 11 küp açınımı (satır dizgeleri)
const ACINIM = [
  ["#...", "####", "#..."], ["#...", "####", ".#.."], ["#...", "####", "..#."], ["#...", "####", "...#"],
  [".#..", "####", ".#.."], [".#..", "####", "..#."],
  ["##..", ".###", ".#.."], ["##..", ".###", "..#."], ["##..", ".###", "...#"],
  ["##..", ".##.", "..##"], ["###..", "..###"],
];
const hucreler = (s) => s.flatMap((sat, y) => [...sat].flatMap((ch, x) => (ch === "#" ? [[x, y]] : [])));
const eksi = (v) => v.map((a) => -a || 0);
/** Her hücre için küpteki yüz yönü (dışa bakan birim vektör). */
export function katlaKup(c) {
  const yon = new Map([[c[0].join(), { n: [0, 0, 1], u: [1, 0, 0], v: [0, -1, 0] }]]);
  const sira = [c[0]];
  while (sira.length) {
    const [x, y] = sira.shift();
    const { n, u, v } = yon.get(`${x},${y}`);
    for (const [dx, dy, yeni] of [
      [1, 0, { n: u, u: eksi(n), v }], [-1, 0, { n: eksi(u), u: n, v }],
      [0, 1, { n: v, u, v: eksi(n) }], [0, -1, { n: eksi(v), u, v: n }],
    ]) {
      const k = `${x + dx},${y + dy}`;
      if (!yon.has(k) && c.some((p) => p[0] === x + dx && p[1] === y + dy)) {
        yon.set(k, yeni);
        sira.push([x + dx, y + dy]);
      }
    }
  }
  return c.map((p) => yon.get(p.join()).n);
}
const gecerli = (c) => new Set(katlaKup(c).map((n) => n.join())).size === 6;
export const SIMGE = [
  ["dolu daire", (x, y, r) => sekil("daire", x, y, r, "dolu")],
  ["boş daire", (x, y, r) => sekil("daire", x, y, r, "bos", 4)],
  ["dolu kare", (x, y, r) => sekil("kare", x, y, r, "dolu")],
  ["boş kare", (x, y, r) => sekil("kare", x, y, r, "bos", 4)],
  ["dörtlü nokta", (x, y, r) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => sekil("daire", x + a * r * 0.65, y + b * r * 0.65, r * 0.36, "dolu", 1)).join("")],
  ["iç içe daire", (x, y, r) => sekil("daire", x, y, r * 1.1, "bos", 3) + sekil("daire", x, y, r * 0.45, "dolu", 1)],
];
function agCiz(c, icerik = () => "", b = 40, boya = []) {
  const w = Math.max(...c.map((p) => p[0])) + 1, h = Math.max(...c.map((p) => p[1])) + 1;
  const N = Math.max(w, h);
  const ox = ((N - w) * b) / 2 + 3, oy = ((N - h) * b) / 2 + 3;
  return svg(N * b + 6, N * b + 6, c.map(([x, y], i) => `<rect x="${ox + x * b}" y="${oy + y * b}" width="${b}" height="${b}" fill="${boya.includes(i) ? "#fca5a5" : "#fff"}" stroke="${INK}" stroke-width="2.5"/>` + icerik(i, ox + x * b + b / 2, oy + y * b + b / 2)).join(""));
}
// Küpün üst, ön, sağ yüzüne simge çizer
function kupCiz(ust, on, sag) {
  const yuz = (m, i, renk) => `<g transform="matrix(${m})"><rect x="0" y="0" width="60" height="60" fill="${renk}" stroke="${INK}" stroke-width="2.5"/>${SIMGE[i][1](30, 30, 15)}</g>`;
  return svg(124, 128, yuz("0.866 0.5 -0.866 0.5 62 2", ust, "#ffffff") + yuz("0.866 0.5 0 1 10.04 32", on, "#e5e7eb") + yuz("0.866 -0.5 0 1 62 62", sag, GRI.replace("9ca3af", "d1d5db")));
}
const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
export const kupUyar = (n, ust, on, sag) => det(n[ust], n[on], n[sag]) === 1;
const donAg = (c, i) => donusum(c.map(([x, y]) => [x, y, 0]), i).map(([x, y]) => [x, y]);
const agKey = (c) => anahtar(c.map(([x, y]) => [x, y, 0]));

export function acinim(r, z) {
  if (z === 2) {
    const gecersizler = [["####", "##.."], ["#####", "#...."], ["###", "###"], ["####", "#.#."], ["##.", "###", "#.."], ["###.", ".###"]];
    const kotu = donAg(hucreler(r.pick(gecersizler)), r.int(0, 7));
    if (gecerli(kotu)) throw new Error("geçersiz sanılan açınım geçerli");
    const iyiler = r.sample(ACINIM, 3).map((s) => donAg(hucreler(s), r.int(0, 7)));
    const yonler = katlaKup(kotu).map((n) => n.join());
    const cakisan = yonler.flatMap((n, i) => (yonler.indexOf(n) !== yonler.lastIndexOf(n) ? [i] : []));
    return {
      soru: "Hangisi katlanınca küp OLMAZ?",
      sekil: "",
      dogru: { h: agCiz(kotu, undefined, 26), k: agKey(kotu) },
      yanlis: iyiler.map((c) => ({ h: agCiz(c, undefined, 26), k: agKey(c), n: "Bu şekil katlanınca altı yüzü de kaplar, yani küp olur." })),
      coz: agCiz(kotu, undefined, 40, cakisan),
      ac: [
        "Bir kareyi taban seç ve diğerlerini aklında yukarı katla.",
        "Küp olması için altı karenin her biri ayrı bir yüze gelmeli.",
        "{S} şıkkında katlayınca bazı kareler üst üste biniyor, bir yüz de açık kalıyor.",
        "Resimde üst üste binen kareleri kırmızı boyadım.",
      ],
    };
  }
  const c = donAg(hucreler(r.pick(z === 1 ? ACINIM.slice(0, 6) : ACINIM)), r.int(0, 7));
  const s = r.shuffle([0, 1, 2, 3, 4, 5]); // hücre -> simge
  const n = katlaKup(c);
  const yon = Array(6);
  s.forEach((sim, i) => (yon[sim] = n[i]));
  const karsi = (a) => yon.findIndex((v) => v.join() === eksi(yon[a]).join());
  const ag = agCiz(c, (i, x, y) => SIMGE[s[i]][1](x, y, 11), 46);
  if (z === 1) {
    const a = r.int(0, 5), b = karsi(a);
    const simg = (i) => ({ h: svg(60, 60, kutu(3, 3, 54, 54) + SIMGE[i][1](30, 30, 15)), k: "s" + i });
    return {
      soru: `Bu açınım küp yapılırsa, <b>${SIMGE[a][0]}</b> olan yüzün tam karşısında hangisi olur?`,
      sekil: ag,
      dogru: simg(b),
      yanlis: r.sample([0, 1, 2, 3, 4, 5].filter((i) => i !== a && i !== b), 3).map((i) => ({ ...simg(i), n: "Bu yüz karşıda değil, yanda kalır. Yan yüzler birbirine değer." })),
      ac: [
        `Taban olarak ${SIMGE[a][0]} olan kareyi düşün ve diğerlerini etrafında katla.`,
        "İpucu: düz bir sırada, aralarında tek kare olan iki yüz küpte karşı karşıya gelir.",
        (c[s.indexOf(a)][0] === c[s.indexOf(b)][0] && Math.abs(c[s.indexOf(a)][1] - c[s.indexOf(b)][1]) === 2) || (c[s.indexOf(a)][1] === c[s.indexOf(b)][1] && Math.abs(c[s.indexOf(a)][0] - c[s.indexOf(b)][0]) === 2)
          ? "Bu soruda tam böyle: bu iki karenin arasında yalnız bir kare var."
          : "Bu soruda iki yüz aynı sırada değil. Bu yüzden kareleri zihninde tek tek katlayıp bakmak gerekir.",
        `Sonuç: ${SIMGE[a][0]} olan yüzün karşısına ${SIMGE[b][0]} gelir. Cevap {S} şıkkı.`,
      ],
    };
  }
  const uclu = [];
  for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) for (let d = 0; d < 6; d++) if (a !== b && b !== d && a !== d) uclu.push([a, b, d]);
  const dogruU = r.pick(uclu.filter((t) => kupUyar(yon, ...t)));
  const ters = r.sample(uclu.filter((t) => det(yon[t[0]], yon[t[1]], yon[t[2]]) === -1), 1);
  const karsili = r.sample(uclu.filter((t) => det(yon[t[0]], yon[t[1]], yon[t[2]]) === 0), 2);
  const sec = (t, neden) => ({ h: kupCiz(...t), k: t.join(""), n: neden });
  const ad = (i) => SIMGE[i][0];
  const ciftler = [];
  for (let a = 0; a < 6; a++) if (karsi(a) > a) ciftler.push(`${ad(a)} ile ${ad(karsi(a))}`);
  const yanYana = (t) => {
    const [x, y] = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => [t[i], t[j]]).find(([x, y]) => karsi(x) === y);
    return `Bu küpte ${ad(x)} ile ${ad(y)} yan yana. Oysa bu ikisi karşı karşıya.`;
  };
  const [tu, to, ts] = ters[0];
  return {
    soru: "Bu açınımdan hangi küp yapılabilir?",
    sekil: ag,
    dogru: sec(dogruU),
    yanlis: [
      ...karsili.map((t) => sec(t, yanYana(t))),
      sec(ters[0], `Üstte ${ad(tu)}, solda ${ad(to)} olursa sağda ${ad(ts)} değil, ${ad(karsi(ts))} olmalı.`),
    ],
    ac: [
      "Önce karşı karşıya gelen yüzleri bul. Bunlar bir küpte yan yana görünemez.",
      `Karşılıklı yüzler: ${ciftler.join("; ")}.`,
      "Karşılıklı iki yüzü birlikte gösteren küpleri ele.",
      "Kalanlarda yüzlerin yerine bak. Bazı küpler aynadaki gibi ters dizilmiştir.",
      `Doğru küpte üstte ${ad(dogruU[0])}, solda ${ad(dogruU[1])}, sağda ${ad(dogruU[2])} var. Cevap {S} şıkkı.`,
    ],
  };
}
