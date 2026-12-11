// Şekil mantığı: matris, örüntü, şekil benzetme, farklı olan, dikkat.
import { svg, sekil, ok, yazi, kutu, SEKIL_AD, INK, sayiSecenek } from "./ortak.mjs";
import { rastgeleParca, donusum, parcaCiz, anahtar } from "./uzay.mjs";

const ad = (t) => SEKIL_AD[t];
const SEKILLER = ["daire", "kare", "ucgen", "besgen", "baklava", "yildiz", "arti"];
const latin = (r) => {
  const s = r.pick([1, 2]);
  return (i, j) => (i * s + j) % 3;
};

/* ---------- MATRİS ---------- */
export function matrisCiz(hucre) {
  let g = "";
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      g += kutu(j * 104 + 4, i * 104 + 4, 100, 100);
      if (i === 2 && j === 2) g += yazi(j * 104 + 54, i * 104 + 54, "?", 52);
      else g += `<g transform="translate(${j * 104 + 4} ${i * 104 + 4})">${hucre(i, j)}</g>`;
    }
  return svg(316, 316, g, "buyuk");
}
export const secHucre = (ic) => svg(104, 104, kutu(2, 2, 100, 100) + `<g transform="translate(2 2)">${ic}</g>`);

const adetli = (tur, n, dolgu) => {
  const yer = { 1: [[50, 50]], 2: [[30, 50], [70, 50]], 3: [[50, 28], [28, 70], [72, 70]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]] }[n];
  return yer.map(([x, y]) => sekil(tur, x, y, n === 1 ? 28 : 15, dolgu)).join("");
};

function matris1(r) {
  const sek = r.sample(SEKILLER.slice(0, 5), 3), L = latin(r), dolgu = r.pick(["dolu", "bos", "gri"]);
  const sayi = r.pick([[1, 2, 3], [2, 3, 4], [3, 2, 1]]);
  const h = (i, j) => adetli(sek[L(i, j)], sayi[i], dolgu);
  const dt = sek[L(2, 2)], dn = sayi[2];
  const d0 = r.pick(sek.filter((s) => s !== dt));
  const nb = sayi[1];
  const sec = (t, n) => ({ h: secHucre(adetli(t, n, dolgu)), k: `${t}|${n}` });
  return {
    soru: "Soru işaretinin yerine hangisi gelmeli?",
    sekil: matrisCiz(h),
    dogru: sec(dt, dn),
    yanlis: [
      { ...sec(d0, dn), n: "Sayısı doğru ama şekli yanlış. Her sırada her şekil yalnız bir kez olmalı." },
      { ...sec(dt, nb), n: "Şekli doğru ama sayısı yanlış. Üçüncü sıradaki sayıya bak." },
      { ...sec(d0, nb), n: "Hem şekli hem sayısı yanlış." },
    ],
    ac: [
      "İki kurala birlikte bakmalıyız: şekil ve sayı.",
      "Her sırada üç farklı şekil var, hiçbiri tekrar etmiyor.",
      `Üçüncü sırada eksik olan şekil: ${ad(dt)}.`,
      `Aynı sıradaki kutularda şekil sayısı hep aynı. Üçüncü sırada her kutuda ${dn} tane var.`,
      `Yani cevap {S} şıkkı: ${dn} tane ${ad(dt)}.`,
    ],
  };
}

const icice = (dis, ic, dolgu) => sekil(dis, 50, 50, 36, "bos") + sekil(ic, 50, 53, 13, dolgu);

function matris2(r) {
  const dis = r.sample(["daire", "kare", "ucgen", "baklava", "besgen"], 3);
  const ic = r.sample(["daire", "kare", "ucgen", "baklava", "yildiz"], 3);
  const L1 = (i, j) => (i + j) % 3, L2 = (i, j) => (2 * i + j) % 3;
  const dolgular = r.shuffle(["dolu", "bos", "gri"]);
  const h = (i, j) => icice(dis[L1(i, j)], ic[L2(i, j)], dolgular[i]);
  const D = dis[L1(2, 2)], I = ic[L2(2, 2)], F = dolgular[2];
  const sec = (a, b, c) => ({ h: secHucre(icice(a, b, c)), k: `${a}|${b}|${c}` });
  return {
    soru: "Soru işaretinin yerine hangisi gelmeli?",
    sekil: matrisCiz(h),
    dogru: sec(D, I, F),
    yanlis: [
      { ...sec(dis[L1(2, 1)], I, dolgular[1]), n: "Dıştaki şekil ve renk yanlış." },
      { ...sec(D, ic[L2(2, 1)], dolgular[1]), n: "İçteki şekil ve renk yanlış." },
      { ...sec(dis[L1(2, 1)], ic[L2(2, 1)], F), n: "Dıştaki ve içteki şekil yanlış. Her satırda her şekil bir kez olmalı." },
    ],
    ac: [
      "Üç şeyi tek tek takip edelim: dıştaki şekil, içteki şekil ve renk.",
      `Dıştaki şekiller her satırda birer kez geçiyor. Eksik olan: ${ad(D)}.`,
      `İçteki şekiller de her satırda birer kez geçiyor. Eksik olan: ${ad(I)}.`,
      `İçteki şeklin rengi satır boyunca aynı. Üçüncü satırda renk ${F === "dolu" ? "siyah" : F === "bos" ? "beyaz" : "gri"}.`,
      "Hepsini birleştirince cevap {S} şıkkı.",
    ],
  };
}

// 8 çizgi: üst, sağ, alt, sol, yatay orta, dikey orta, iki köşegen
const CIZGI = [[15, 15, 85, 15], [85, 15, 85, 85], [15, 85, 85, 85], [15, 15, 15, 85], [15, 50, 85, 50], [50, 15, 50, 85], [15, 15, 85, 85], [85, 15, 15, 85]];
const cizgiCiz = (set) => [...set].sort().map((i) => {
  const [a, b, c, d] = CIZGI[i];
  return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
}).join("");

function matris3(r) {
  const hepsi = [0, 1, 2, 3, 4, 5, 6, 7];
  const satir = () => {
    for (;;) {
      const A = r.sample(hepsi, r.int(3, 4)), B = r.sample(hepsi, r.int(3, 4));
      const ortak = A.filter((x) => B.includes(x));
      const C = [...A.filter((x) => !B.includes(x)), ...B.filter((x) => !A.includes(x))].sort();
      if (ortak.length >= 1 && ortak.length <= 2 && C.length >= 2 && C.length <= 5) return [A, B, C, ortak];
    }
  };
  const s = [satir(), satir(), satir()];
  const [A, B, C, ortak] = s[2];
  // şıklar: doğru, ortak çizgi bırakılmış, bir çizgi eksik, ikisi birden
  const x = ortak[0], y = C[r.int(0, C.length - 1)];
  const sec = (set) => ({ h: secHucre(cizgiCiz(set)), k: [...set].sort().join("") });
  const yanlis = [
    { ...sec([...C, x]), n: "İki kutuda da olan bir çizgi silinmeliydi." },
    { ...sec(C.filter((c) => c !== y)), n: "Bir çizgi eksik kalmış." },
    { ...sec([...C.filter((c) => c !== y), x]), n: "Ortak bir çizgi kalmış, kalması gereken bir çizgi de silinmiş." },
  ];
  return {
    soru: "Her satırda ilk iki kutu üçüncüyü oluşturuyor. Soru işaretine hangisi gelmeli?",
    sekil: matrisCiz((i, j) => cizgiCiz(s[i][j])),
    dogru: sec(C),
    yanlis,
    ac: [
      "Bu soruda ilk iki kutuyu üst üste koyduğunu hayal et.",
      "Kural şu: iki kutuda da bulunan çizgi silinir. Yalnız birinde bulunan çizgi kalır.",
      "Bu kuralı ilk iki satırda deneyip kontrol edebilirsin.",
      `Üçüncü satırda iki kutuda ortak olan ${ortak.length} çizgi var. Onları silip kalanları çizince cevap {S} şıkkı çıkıyor.`,
    ],
  };
}

export const matris = (r, z) => (z === 1 ? matris1(r) : z === 2 ? matris2(r) : matris3(r));

/* ---------- ÖRÜNTÜ (dizi) ---------- */
// Çerçevede 8 konum, saat yönünde.
const HALKA = [[22, 22], [60, 22], [98, 22], [98, 60], [98, 98], [60, 98], [22, 98], [22, 60]];
const mod = (a, n) => ((a % n) + n) % n;
function kare(o) {
  let g = kutu(3, 3, 114, 114);
  if (o.n !== undefined) {
    const yer = [[60, 60], [48, 60], [72, 60], [60, 48], [60, 72]];
    const diz = { 1: [0], 2: [1, 2], 3: [1, 2, 3], 4: [1, 2, 3, 4], 5: [1, 2, 3, 4, 0], 6: [1, 2, 3, 4, 0] }[o.n];
    g += diz.map((i) => sekil("daire", yer[i][0], yer[i][1], 5, "dolu")).join("");
  }
  if (o.a !== undefined) g += ok(60, 60, 22, o.a, o.f || "dolu");
  if (o.d !== undefined) g += sekil("daire", ...HALKA[mod(o.d, 8)], 10, "dolu");
  if (o.k !== undefined) g += sekil("kare", ...HALKA[mod(o.k, 8)], 11, "bos");
  return g;
}
const kAnahtar = (o) => [o.n, o.a === undefined ? "" : mod(o.a, 360), o.f, o.d === undefined ? "" : mod(o.d, 8), o.k === undefined ? "" : mod(o.k, 8)].join("|");
const diziCiz = (kareler) => {
  const n = kareler.length + 1;
  let g = kareler.map((o, i) => `<g transform="translate(${i * 124} 0)">${kare(o)}</g>`).join("");
  g += `<g transform="translate(${(n - 1) * 124} 0)">${kutu(3, 3, 114, 114)}${yazi(60, 60, "?", 54)}</g>`;
  return svg(n * 124, 120, g, "genis");
};
const kSec = (o) => ({ h: svg(120, 120, kare(o)), k: kAnahtar(o) });
function ucFarkli(dogru, adaylar) {
  const out = [], gor = new Set([kAnahtar(dogru)]);
  for (const [o, n] of adaylar) {
    if (out.length === 3) break;
    if (o.d !== undefined && o.k !== undefined && mod(o.d, 8) === mod(o.k, 8)) continue;
    if (gor.has(kAnahtar(o))) continue;
    gor.add(kAnahtar(o));
    out.push({ ...kSec(o), n });
  }
  return out;
}

// doğru + iki ayrı hata + iki hata birden
const ikili = (s, x, nx, y, ny) => [[{ ...s, ...x }, nx], [{ ...s, ...y }, ny], [{ ...s, ...x, ...y }, `${nx} ${ny}`]];

export function oruntu(r, z) {
  for (;;) {
    let fn, ac, yan;
    const d0 = r.int(0, 7), k0 = r.int(0, 7), a0 = r.pick([0, 90, 180, 270]);
    const yon = r.pick([1, -1]);
    const yonAd = (y) => (y > 0 ? "saat yönünde" : "saat yönünün tersine");
    if (z === 1) {
      const adim = r.pick([1, 2]);
      fn = (t) => ({ d: d0 + yon * adim * t, n: t + 1 });
      const s = fn(4);
      yan = ikili(s, { d: s.d - yon * adim }, "Siyah topun yeri yanlış.", { n: s.n - 1 }, "Nokta sayısı her adımda bir artmalı.");
      ac = [
        "İki şeyi ayrı ayrı izleyelim.",
        `Siyah top her adımda ${yonAd(yon)} ${adim} adım ilerliyor.`,
        "Ortadaki noktalar her adımda bir tane artıyor.",
        "Beşinci karede top bir sonraki yerine gider ve ortada 5 nokta olur. Cevap {S} şıkkı.",
      ];
    } else if (z === 2) {
      fn = (t) => ({ d: d0 + yon * t, k: k0 - yon * 2 * t, a: a0 + 90 * t });
      const s = fn(4);
      yan = ikili(s, { a: s.a - 90 }, "Okun yönü yanlış.", { d: s.d - yon }, "Siyah topun yeri yanlış.");
      ac = [
        "Üç şeyi sırayla takip edelim: top, kare ve ok.",
        `Siyah top her adımda ${yonAd(yon)} bir adım gidiyor.`,
        `Beyaz kare ${yonAd(-yon)} iki adım gidiyor.`,
        "Ok her adımda saat yönünde çeyrek tur dönüyor.",
        "Üçünü birden uygulayınca cevap {S} şıkkı.",
      ];
    } else {
      const f = (t) => (t % 2 ? "bos" : "dolu");
      fn = (t) => ({ d: d0 + yon * ((t * (t + 1)) / 2), k: k0 - yon * t, a: a0 + 135 * t, f: f(t) });
      const s = fn(4);
      yan = ikili(s, { f: s.f === "dolu" ? "bos" : "dolu" }, "Okun rengi sırayla bir siyah bir beyaz oluyor.", { d: fn(3).d + yon * 3 }, "Topun adımları büyüyor: 1, 2, 3, sonra 4.");
      ac = [
        "Bu zor soruda dört ayrı kural var.",
        `Siyah topun adımı her seferinde büyüyor: önce 1, sonra 2, sonra 3 adım, ${yonAd(yon)}. Şimdi 4 adım gidecek.`,
        `Beyaz kare ${yonAd(-yon)} her seferinde bir adım gidiyor.`,
        "Ok her seferinde saat yönünde aynı miktarda, çeyrek turdan biraz fazla dönüyor.",
        "Okun rengi bir siyah, bir beyaz oluyor. Beşinci karede siyah.",
        "Hepsini uygulayınca cevap {S} şıkkı.",
      ];
    }
    const kareler = [0, 1, 2, 3].map(fn), cevap = fn(4);
    const cakisma = [...kareler, cevap].some((o) => o.d !== undefined && o.k !== undefined && mod(o.d, 8) === mod(o.k, 8));
    if (cakisma) continue;
    const yanlis = ucFarkli(cevap, yan);
    if (yanlis.length < 3) continue;
    return { soru: "Sıradaki kare hangisi olmalı?", sekil: diziCiz(kareler), dogru: kSec(cevap), yanlis, ac };
  }
}

/* ---------- ŞEKİL BENZETME (analoji) ---------- */
const figur = (o) => {
  let g = sekil(o.dis, 55, 48, 38, o.zemin) + sekil(o.ic, 55, 51, 14, o.dolgu);
  for (let i = 0; i < o.nokta; i++) g += sekil("daire", 55 + (i - (o.nokta - 1) / 2) * 17, 101, 5, "dolu");
  return g;
};
const fKey = (o) => [o.dis, o.ic, o.zemin, o.dolgu, o.nokta].join("|");
const fSec = (o) => ({ h: svg(110, 112, figur(o)), k: fKey(o) });
const DONUS = {
  yer: [(o) => ({ ...o, dis: o.ic, ic: o.dis }), "Dıştaki şekil ile içteki şekil yer değiştiriyor."],
  renk: [(o) => ({ ...o, dolgu: o.dolgu === "dolu" ? "bos" : "dolu" }), "İçteki şeklin rengi tersine dönüyor: beyazsa siyah, siyahsa beyaz oluyor."],
  nokta: [(o) => ({ ...o, nokta: o.nokta + 1 }), "Alttaki noktalara bir tane ekleniyor."],
  zemin: [(o) => ({ ...o, zemin: o.zemin === "gri" ? "bos" : "gri" }), "Dıştaki şeklin içi griye boyanıyor."],
};

export function benzetme(r, z) {
  const secilen = z === 1 ? [r.pick(["yer", "renk", "nokta"])] : z === 2 ? r.sample(["yer", "renk", "nokta"], 2) : ["yer", ...r.sample(["renk", "nokta", "zemin"], 2)];
  const uygula = (o, liste) => liste.reduce((x, t) => DONUS[t][0](x), o);
  const s = r.sample(["daire", "kare", "ucgen", "baklava", "besgen"], 4);
  const dolgu = r.pick(["dolu", "bos"]);
  const A = { dis: s[0], ic: s[1], zemin: "bos", dolgu, nokta: 2 };
  const C = { dis: s[2], ic: s[3], zemin: "bos", dolgu, nokta: 1 };
  const B = uygula(A, secilen), D = uygula(C, secilen);
  // iki özellik seç; şıklar: doğru, X bozuk, Y bozuk, ikisi bozuk
  const X = secilen[0];
  const Y = secilen[1] || r.pick(["yer", "renk", "nokta"].filter((t) => t !== X));
  const boz = (o, t) => (t === "nokta" ? { ...o, nokta: o.nokta + (secilen.includes(t) ? -1 : 1) } : DONUS[t][0](o));
  const not = (t) => (secilen.includes(t) ? `Bir kuralı unutmuşsun. ${DONUS[t][1]}` : "İlk çiftte olmayan bir değişiklik yapılmış.");
  const yanlis = [[boz(D, X), not(X)], [boz(D, Y), not(Y)], [boz(boz(D, X), Y), "İki yerde hata var. İlk çiftte neyin değiştiğine yeniden bak."]]
    .map(([o, n]) => ({ ...fSec(o), n }));
  const g = (o, x) => `<g transform="translate(${x} 4)">${figur(o)}</g>`;
  const okYatay = (x) => `<path d="M${x} 55 h30 m-9 -8 l9 8 l-9 8" fill="none" stroke="${INK}" stroke-width="4"/>`;
  return {
    soru: "Birinci şekil ikinciye nasıl dönüştüyse, üçüncü de aynı şekilde dönüşmeli. Soru işaretine ne gelir?",
    sekil: svg(580, 120, g(A, 0) + okYatay(113) + g(B, 148) + `<line x1="282" y1="10" x2="282" y2="110" stroke="${INK}" stroke-width="3" stroke-dasharray="8 7"/>` + g(C, 304) + okYatay(417) + kutu(458, 4, 112, 112) + yazi(514, 60, "?", 54), "genis"),
    dogru: fSec(D),
    yanlis,
    ac: [
      "Önce ilk iki şekil arasında ne değiştiğini bulalım.",
      ...secilen.map((t) => DONUS[t][1]),
      "Aynı değişiklikleri üçüncü şekle yapınca cevap {S} şıkkı oluyor.",
    ],
  };
}

/* ---------- FARKLI OLAN ---------- */
const KENAR = { ucgen: 3, kare: 4, besgen: 5, altigen: 6 };
export function farkli(r, z) {
  if (z === 3) {
    const p = rastgeleParca(r, 6);
    const donusler = r.sample([0, 1, 2, 3], 3).map((i) => donusum(p, i));
    const ters = donusum(p, r.int(4, 7));
    const sec = (c) => ({ h: parcaCiz(c), k: anahtar(c) });
    return {
      soru: "Şekillerden üçü aynı parçanın döndürülmüş hâli. Hangisi farklı?",
      sekil: "",
      dogru: sec(ters),
      yanlis: donusler.map((c) => ({ ...sec(c), n: "Bu şekli döndürünce diğer ikisiyle üst üste geliyor." })),
      ac: [
        "Kâğıdı elinde çevirdiğini düşün.",
        "Üç şekil döndürülünce birbirinin aynısı oluyor.",
        "{S} şıkkındaki şekil ise aynadaki görüntü gibi ters. Ne kadar döndürürsen döndür, diğerlerine uymaz.",
      ],
    };
  }
  const dolgu = r.shuffle(["dolu", "dolu", "bos", "bos"]);
  if (z === 1) {
    const s = r.sample(["daire", "kare", "ucgen", "baklava", "besgen", "yildiz"], 5);
    const ciz = (dis, ic, d) => ({ h: svg(110, 100, sekil(dis, 55, 50, 40, "bos") + sekil(ic, 55, 53, 15, d)), k: `${dis}|${ic}|${d}` });
    return {
      soru: "Üçü aynı kurala uyuyor. Hangisi uymuyor?",
      sekil: "",
      dogru: ciz(s[3], s[4], dolgu[3]),
      yanlis: [0, 1, 2].map((i) => ({ ...ciz(s[i], s[i], dolgu[i]), n: "Bunda küçük şekil büyük şekille aynı, yani kurala uyuyor." })),
      ac: [
        "Renklere aldanma, ikisi siyah, ikisi beyaz.",
        "Üç şıkta içteki küçük şekil, dıştaki büyük şeklin aynısı.",
        `{S} şıkkında ise dışta ${ad(s[3])}, içte ${ad(s[4])} var. Farklı olan bu.`,
      ],
    };
  }
  const s = r.shuffle(["ucgen", "kare", "besgen", "altigen"]);
  const NOKTA = { 3: [[0, 0], [-9, 8], [9, 8]], 4: [[-8, -8], [8, -8], [-8, 8], [8, 8]], 5: [[-10, -10], [10, -10], [0, 0], [-10, 10], [10, 10]], 6: [[-10, -11], [10, -11], [-10, 0], [10, 0], [-10, 11], [10, 11]], 2: [[-8, 0], [8, 0]], 7: [[-10, -11], [10, -11], [-10, 0], [0, 0], [10, 0], [-10, 11], [10, 11]] };
  const ciz = (t, n) => ({
    h: svg(110, 110, sekil(t, 55, 55, 46, "bos") + NOKTA[n].map(([x, y]) => sekil("daire", 55 + x, (t === "ucgen" ? 66 : 55) + y, 3.5, "dolu", 1)).join("")),
    k: `${t}|${n}`,
  });
  const bozuk = KENAR[s[3]] + r.pick([-1, 1]);
  return {
    soru: "Üçü aynı kurala uyuyor. Hangisi uymuyor?",
    sekil: "",
    dogru: ciz(s[3], bozuk),
    yanlis: [0, 1, 2].map((i) => ({ ...ciz(s[i], KENAR[s[i]]), n: "Bunda nokta sayısı kenar sayısına eşit, yani kurala uyuyor." })),
    ac: [
      "Her şeklin kenarlarını ve içindeki noktaları sayalım.",
      "Üç şıkta nokta sayısı, kenar sayısına eşit.",
      `{S} şıkkındaki ${ad(s[3])} için kenar sayısı ${KENAR[s[3]]} ama içinde ${bozuk} nokta var. Farklı olan bu.`,
    ],
  };
}

/* ---------- DİKKAT ---------- */
export function dikkat(r, z) {
  if (z === 3) {
    const n = 7;
    const ucg = (x, y, y_) => {
      const k = [[0, 0], [30, 0], [30, 30], [0, 30]];
      const p = k.filter((_, i) => i !== y_).map(([a, b]) => `${x + a},${y + b}`).join(" ");
      return `<polygon points="${p}" fill="${INK}"/>`;
    };
    const hedef = r.int(0, 3);
    const hucre = Array.from({ length: n * n }, () => r.int(0, 3));
    const say = hucre.filter((h) => h === hedef).length;
    let g = hucre.map((h, i) => ucg((i % n) * 44 + 8, Math.floor(i / n) * 44 + 8, h)).join("");
    g = kutu(1, 1, n * 44 + 2, n * 44 + 2) + g;
    const satirlar = Array.from({ length: n }, (_, i) => hucre.slice(i * n, i * n + n).filter((h) => h === hedef).length);
    return {
      soru: `Aşağıdaki tabloda bu üçgenden kaç tane var? <span class="ornek">${svg(34, 34, ucg(2, 2, hedef))}</span>`,
      sekil: svg(n * 44 + 4, n * 44 + 4, g, "buyuk"),
      ...sayiSecenek(r, say, r.shuffle([[say - 1, "Bir tanesini atlamışsın."], [say + 1, "Birini iki kez saymışsın."], [say + 2, "Benzeyen başka bir üçgeni de saymış olabilirsin."], [say - 2, "İki tanesini atlamışsın."]])),
      ac: [
        "Karıştırmadan say, satır satır git ve parmağınla takip et.",
        `Satırlarda sırayla ${satirlar.join(", ")} tane var.`,
        `Toplarsak ${say} eder. Cevap {S} şıkkı.`,
      ],
    };
  }
  const n = z === 1 ? 3 : 4, b = 34;
  const turler = ["daire", "kare", "ucgen", "baklava", "yildiz", "arti"];
  const taban = Array.from({ length: n * n }, () => [r.pick(turler), r.pick(["dolu", "bos"])]);
  const ciz = (h) => svg(n * b + 6, n * b + 6, kutu(3, 3, n * b, n * b) + h.map(([t, d], i) => sekil(t, (i % n) * b + 3 + b / 2, Math.floor(i / n) * b + 3 + b / 2, 11, d, 2)).join(""));
  const key = (h) => h.map((x) => x.join("")).join(",");
  const boz = () => {
    const h = taban.map((x) => [...x]);
    const i = r.int(0, n * n - 1);
    if (r() < 0.5) h[i][1] = h[i][1] === "dolu" ? "bos" : "dolu";
    else h[i][0] = r.pick(turler.filter((t) => t !== h[i][0]));
    return h;
  };
  const yan = new Map();
  while (yan.size < 3) {
    const h = boz();
    if (key(h) !== key(taban)) yan.set(key(h), h);
  }
  return {
    soru: "Aşağıdaki tablonun tıpatıp aynısı hangisi?",
    sekil: ciz(taban),
    dogru: { h: ciz(taban), k: key(taban) },
    yanlis: [...yan].map(([k, h]) => {
      const i = h.findIndex((x, j) => x.join("") !== taban[j].join(""));
      return { h: ciz(h), k, n: `${Math.floor(i / n) + 1}. satır, ${(i % n) + 1}. kutu farklı.` };
    }),
    ac: [
      "Bütün tabloya birden bakma.",
      "Satır satır karşılaştır: önce birinci satır, sonra ikinci satır.",
      "Diğer şıkların her birinde tek bir kutu farklı. Tıpatıp aynı olan {S} şıkkı.",
    ],
  };
}
