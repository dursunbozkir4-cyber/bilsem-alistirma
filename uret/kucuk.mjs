// 1. sınıf (6-7 yaş) soru üreticileri: az yazı, bol resim.
import { svg, sekil, yazi, kutu, metin, INK, SEKIL_AD, sayiSecenek, durum } from "./ortak.mjs";
import { matris, farkli, dikkat, matrisCiz, secHucre } from "./sekil.mjs";
import { rastgeleParca, donusum, anahtar, parcaCiz, tasinmis, yapi, ayna, donusSinifi } from "./uzay.mjs";
import { dortlu, tasi } from "./hafiza.mjs";

const SEKILLER = ["daire", "kare", "ucgen", "yildiz"];
const RENKLER = ["kirmizi", "mavi", "sari", "yesil"];
const RENK_AD = { kirmizi: "kırmızı", mavi: "mavi", sari: "sarı", yesil: "yeşil" };
const ad = (s, c) => `${RENK_AD[c]} ${SEKIL_AD[s]}`;
const COGUL = { daire: ["Daireler", "dairelerden"], kare: ["Kareler", "karelerden"], ucgen: ["Üçgenler", "üçgenlerden"], yildiz: ["Yıldızlar", "yıldızlardan"] };
const DAN = { daire: "daireden", kare: "kareden", ucgen: "üçgenden", yildiz: "yıldızdan" };
const SORU_ISARETI = "Soru işaretine hangisi gelmeli?";

const tek = (s, c, b = 60, r = 22) => sekil(s, b / 2, b / 2, r, c);
const sec1 = (s, c) => ({ h: svg(60, 60, tek(s, c)), k: `${s}|${c}` });
/** Doğru + yalnız şekli yanlış, yalnız rengi yanlış, ikisi yanlış: her özellik 2'şer kez görünür. */
const ikiOzellik = (ciz, s, s2, c, c2) => ({
  dogru: ciz(s, c),
  yanlis: [
    { ...ciz(s2, c), n: "Rengi doğru ama şekli yanlış." },
    { ...ciz(s, c2), n: "Şekli doğru ama rengi yanlış." },
    { ...ciz(s2, c2), n: "Hem şekli hem rengi yanlış." },
  ],
});

/* ---------- MATRİS ---------- */
export function matrisK(r, z) {
  if (z === 3) return matris(r, 1);
  const [s1, s2, s3] = r.sample(SEKILLER, 3), [c1, c2, c3] = r.sample(RENKLER, 3);
  const hucre = (s, c) => ({ h: secHucre(sekil(s, 50, 52, 28, c)), k: `${s}|${c}` });
  if (z === 1) {
    const sek = [s1, s2], ren = [c1, c2];
    let g = "";
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        g += kutu(j * 104 + 4, i * 104 + 4, 100, 100);
        g += i && j ? yazi(j * 104 + 54, i * 104 + 54, "?", 52) : sekil(sek[i], j * 104 + 54, i * 104 + 56, 28, ren[j]);
      }
    return {
      soru: SORU_ISARETI,
      sekil: svg(212, 212, g, "buyuk"),
      ...ikiOzellik(hucre, s2, s1, c2, c1),
      ac: ["Yan yana duran kutularda şekil aynı.", "Alt alta duran kutularda renk aynı.", `Boş yere ${ad(s2, c2)} gelir. Cevap {S} şıkkı.`],
    };
  }
  const sek = [s1, s2, s3], ren = [c1, c2, c3];
  const L = (i, j) => (i + j) % 3;
  const D = sek[L(2, 2)], D2 = sek[L(2, 1)];
  return {
    soru: SORU_ISARETI,
    sekil: matrisCiz((i, j) => sekil(sek[L(i, j)], 50, 52, 28, ren[i])),
    ...ikiOzellik(hucre, D, D2, ren[2], ren[1]),
    ac: ["Her sırada üç farklı şekil var.", "Aynı sıradaki şekillerin rengi aynı.", `Son sırada eksik olan şekil ${SEKIL_AD[D]}. Rengi ${RENK_AD[ren[2]]}. Cevap {S} şıkkı.`],
  };
}

/* ---------- ÖRÜNTÜ ---------- */
const serit = (liste) => {
  const n = liste.length + 1;
  const g = liste.map(([s, c], i) => `<g transform="translate(${i * 62} 0)">${tek(s, c)}</g>`).join("");
  return svg(n * 62, 60, g + `<g transform="translate(${(n - 1) * 62} 0)">${kutu(3, 3, 54, 54)}${yazi(30, 31, "?", 34)}</g>`, "genis");
};
export function oruntuK(r, z) {
  const [s1, s2, s3] = r.sample(SEKILLER, 3), [c1, c2, c3] = r.sample(RENKLER, 3);
  if (z === 3) {
    const sek = [s1, s2, s3], ren = [c1, c2];
    const liste = Array.from({ length: 7 }, (_, i) => [sek[i % 3], ren[i % 2]]);
    return {
      soru: "Sırada hangisi var?",
      sekil: serit(liste),
      ...ikiOzellik(sec1, sek[1], sek[2], ren[1], ren[0]),
      ac: [
        "Şekillerle renkleri ayrı ayrı takip et.",
        `Şekiller şu sırayla tekrar ediyor: ${sek.map((s) => SEKIL_AD[s]).join(", ")}.`,
        `Renkler sırayla değişiyor: bir ${RENK_AD[ren[0]]}, bir ${RENK_AD[ren[1]]}.`,
        `Sırada ${ad(sek[1], ren[1])} var. Cevap {S} şıkkı.`,
      ],
    };
  }
  const kalip = z === 1 ? "AB" : r.pick(["AAB", "ABB", "ABC"]);
  const oge = { A: [s1, c1], B: [s2, c2], C: [s3, c3] };
  const uzunluk = z === 1 ? 6 : 7;
  const liste = Array.from({ length: uzunluk }, (_, i) => oge[kalip[i % kalip.length]]);
  const harf = kalip[uzunluk % kalip.length];
  const [s, c] = oge[harf];
  const [os, oc] = oge[harf === "A" ? "B" : "A"];
  return {
    soru: "Sırada hangisi var?",
    sekil: serit(liste),
    ...ikiOzellik(sec1, s, os, c, oc),
    ac: [
      "Şekiller hep aynı sırayla tekrar ediyor.",
      `Tekrar eden parça şu: ${[...kalip].map((h) => ad(...oge[h])).join(", ")}.`,
      `Sırada ${ad(s, c)} var. Cevap {S} şıkkı.`,
    ],
  };
}

/* ---------- FARKLI OLAN ---------- */
const kume = (s, n, c) => {
  const yer = { 2: [[32, 50], [68, 50]], 3: [[50, 28], [30, 70], [70, 70]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]] }[n];
  return svg(100, 100, yer.map(([x, y]) => sekil(s, x, y, 13, c)).join(""));
};
export function farkliK(r, z) {
  if (z === 3) return farkli(r, 1);
  if (z === 1) {
    const [S, T] = r.sample(SEKILLER, 2), ren = r.shuffle(RENKLER);
    return {
      soru: "Hangisi farklı?",
      sekil: "",
      dogru: sec1(T, ren[3]),
      yanlis: [0, 1, 2].map((i) => ({ ...sec1(S, ren[i]), n: "Bu şekilden üç tane var. Rengine değil, şekline bak." })),
      ac: ["Renklere değil, şekle bak.", `Üç tanesi ${SEKIL_AD[S]}.`, `{S} şıkkındaki ise ${SEKIL_AD[T]}. Farklı olan o.`],
    };
  }
  const s = r.pick(SEKILLER), ren = r.shuffle(RENKLER);
  const n = r.pick([3, 4]), m = n + r.pick([-1, 1]);
  const kart = (i, k) => ({ h: kume(s, k, ren[i]), k: `${s}|${ren[i]}|${k}` });
  return {
    soru: "Hangisi farklı? Say bakalım.",
    sekil: "",
    dogru: kart(3, m),
    yanlis: [0, 1, 2].map((i) => ({ ...kart(i, n), n: `Bunda da ${n} şekil var.` })),
    ac: ["Renklere değil, kaç tane olduğuna bak.", `Üç kutuda ${n} şekil var.`, `{S} şıkkında ise ${m} şekil var. Farklı olan o.`],
  };
}

/* ---------- 4 parça: asıl, ters, bir karesi farklı, ters + farklı ---------- */
const NOTLAR = ["Bu, aynadaki gibi ters olmuş.", "Burada bir kare başka yerde duruyor.", "Hem aynadaki gibi ters hem de bir karesi başka yerde."];
const govde = (c) => c.map(([x, y]) => [x, y, 0]);
const golgeCiz = (c) => parcaCiz(govde(c)).replaceAll('fill="#bfdbfe"', 'fill="#374151"').replaceAll(`stroke="${INK}"`, 'stroke="#6b7280"');
const renkliCiz = (c, b, kayma = 0) => {
  let i = kayma;
  return parcaCiz(govde(c), b).replace(/fill="#bfdbfe"/g, () => `fill="${["#ef4444", "#facc15", "#22c55e", "#3b82f6"][i++ % 4]}"`);
};

export function golgeK(r, z) {
  for (;;) {
    // ikinci paket: renk sırası da değişir, kolay soruda 4 ya da 5 kare (eski sınavlar aynı kalır)
    const kayma = durum.yeni ? r.int(0, 3) : 0;
    const p = rastgeleParca(r, z === 1 ? (durum.yeni && r() < 0.5 ? 5 : 4) : z === 2 ? 5 : 6);
    const q = tasinmis(r, p);
    const adaylar = [donusum(p, 4), q, donusum(q, 4)];
    if (new Set([p, ...adaylar].map(anahtar)).size !== 4) continue;
    return {
      soru: "Bu şeklin gölgesi hangisi?",
      sekil: renkliCiz(p, 34, kayma),
      dogru: { h: golgeCiz(p), k: anahtar(p) },
      yanlis: adaylar.map((c, i) => ({ h: golgeCiz(c), k: anahtar(c), n: NOTLAR[i] })),
      ac: ["Gölge koyu renktir ama biçimi aynı kalır.", "Kareleri tek tek karşılaştır: hangi tarafta kaç kare var?", "Aynı biçim {S} şıkkında."],
    };
  }
}

export function dondurmeK(r, z) {
  for (;;) {
    const p = rastgeleParca(r, z === 3 ? 5 : 4, z === 1 ? 0 : 1);
    const q = tasinmis(r, p);
    const don = r.int(1, 3);
    const dogru = donusum(p, don);
    const adaylar = [donusum(p, r.int(4, 7)), donusum(q, r.int(0, 3)), donusum(q, r.int(4, 7))];
    if (new Set([dogru, ...adaylar].map(anahtar)).size !== 4) continue;
    if (durum.yeni && new Set([dogru, ...adaylar].map((c) => donusSinifi(anahtar(c)))).size !== 4) continue;
    const sec = (c) => ({ h: parcaCiz(c), k: anahtar(c) });
    const aci = { 1: "sağa doğru çeyrek tur", 2: "yarım tur", 3: "sola doğru çeyrek tur" }[don];
    return {
      soru: "Yukarıdaki şekli çevirirsek hangisi olur?",
      sekil: parcaCiz(p, 34),
      dogru: sec(dogru),
      yanlis: adaylar.map((c, i) => ({ ...sec(c), n: NOTLAR[i] })),
      ac: ["Şekli aklında yavaşça çevir.", `Şekli ${aci} çevirince {S} şıkkındaki gibi oluyor.`, "Öbür şıklarda şekil ya aynadaki gibi ters ya da bir karesi başka yerde."],
    };
  }
}

export const aynaK = (r, z) => ayna(r, z === 3 ? 2 : 1);

/* ---------- SAYMA ---------- */
function dagit(r, ogeler) {
  const yer = r.sample([...Array(20).keys()], ogeler.length);
  const g = ogeler.map(([s, c], i) => sekil(s, (yer[i] % 5) * 64 + 32 + r.int(-5, 5), Math.floor(yer[i] / 5) * 60 + 30 + r.int(-4, 4), 19, c)).join("");
  return svg(320, 240, kutu(1, 1, 318, 238) + g, "orta");
}
const ornek = (s) => `<span class="ornek">${svg(34, 34, sekil(s, 17, 18, 13, "bos"))}</span>`;
export function sayK(r, z) {
  const [s1, s2, s3] = r.sample(SEKILLER, 3), c1 = r.pick(RENKLER);
  const renk = () => r.pick(RENKLER);
  const dolu = (n, f) => Array.from({ length: n }, f);
  let soru, ogeler, d, ac, ek = [];
  if (z === 1) {
    d = r.int(4, 8);
    ogeler = [...dolu(d, () => [s1, renk()]), ...dolu(r.int(5, 8), () => [r.pick([s2, s3]), renk()])];
    soru = `Kaç tane <b>${SEKIL_AD[s1]}</b> var? ${ornek(s1)}`;
    ac = [`Yalnız ${SEKIL_AD[s1]} şekillerini parmağınla tek tek say.`, `Toplam ${d} tane.`];
  } else if (z === 2) {
    d = r.int(6, 10);
    ogeler = [...dolu(d, () => [r.pick([s1, s2, s3]), c1]), ...dolu(r.int(6, 8), () => [r.pick([s1, s2, s3]), r.pick(RENKLER.filter((c) => c !== c1))])];
    soru = `Kaç tane <b>${RENK_AD[c1]}</b> şekil var?`;
    ac = [`Şekle bakma, yalnız ${RENK_AD[c1]} olanları say.`, `Toplam ${d} tane.`];
  } else {
    const a = r.int(7, 9), fark = r.int(2, 4), b = a - fark;
    d = fark;
    ogeler = [...dolu(a, () => [s1, renk()]), ...dolu(b, () => [s2, renk()]), ...dolu(r.int(2, 3), () => [s3, renk()])];
    soru = `${ornek(s1)} ${ornek(s2)} <b>${COGUL[s1][0]}</b>, <b>${COGUL[s2][1]}</b> kaç tane fazla?`;
    ac = [`Önce ${SEKIL_AD[s1]} say: ${a} tane.`, `Sonra ${SEKIL_AD[s2]} say: ${b} tane.`, `${a} eksi ${b}, ${fark} eder.`];
    ek = [[a, "Bu yalnız çok olanın sayısı. Soru, kaç tane fazla olduğunu soruyor."], [b, "Bu yalnız az olanın sayısı. Soru, kaç tane fazla olduğunu soruyor."]];
  }
  const yakin = r.shuffle([[d - 1, "Bir tanesini atlamışsın."], [d + 1, "Birini iki kez saymışsın."], [d + 2, "Başka şekilleri de saymış olabilirsin."], [d - 2, "İki tanesini atlamışsın."]]);
  return { soru, sekil: dagit(r, ogeler), ...sayiSecenek(r, d, [...ek.slice(0, 1), ...yakin]), ac: [...ac, "Cevap {S} şıkkı."] };
}

/* ---------- SAYI DİZİSİ ---------- */
export function diziK(r, z) {
  let d, kural;
  if (z === 1) {
    const k = r.pick([1, 2, -1, -2]), s = k > 0 ? r.int(1, 9) : r.int(12, 19);
    d = Array.from({ length: 6 }, (_, i) => s + k * i);
    kural = `Her sayı, bir öncekinden ${Math.abs(k)} ${k > 0 ? "fazla" : "az"}.`;
  } else if (z === 2) {
    const k = r.pick([3, 4, 5, -3]), s = k > 0 ? r.int(1, 9) : r.int(22, 30);
    d = Array.from({ length: 6 }, (_, i) => s + k * i);
    kural = `Her sayı, bir öncekinden ${Math.abs(k)} ${k > 0 ? "fazla" : "az"}.`;
  } else if (r() < 0.5) {
    const s = r.int(1, 8);
    d = [s];
    for (let i = 1; i < 6; i++) d.push(d[i - 1] + i);
    kural = "Önce 1, sonra 2, sonra 3 ekleniyor. Eklenen sayı her seferinde bir artıyor.";
  } else {
    const a = r.int(3, 5), b = r.int(1, 2), s = r.int(2, 9);
    d = [s];
    for (let i = 1; i < 7; i++) d.push(d[i - 1] + (i % 2 ? a : -b));
    kural = `Sırayla bir ${a} ekleniyor, bir ${b} çıkarılıyor.`;
  }
  const son = d[d.length - 1], g = d.slice(0, -1), onceki = g[g.length - 1];
  const aday = r.shuffle([[son + 1, "Bir fazla bulmuşsun."], [son - 1, "Bir eksik bulmuşsun."], [son + 2, "Kuralı bir daha kontrol et."], [son - 2, "Kuralı bir daha kontrol et."], [onceki + (onceki - g[g.length - 2]), "Son adımı aynen tekrarlamışsın. Kural öyle değil."]]);
  return {
    soru: "Sıradaki sayı hangisi?",
    sekil: `<div class="dizi">${g.map((v) => `<b>${v}</b>`).join("")}<b class="soru-isareti">?</b></div>`,
    ...sayiSecenek(r, son, aday),
    ac: ["Sayılar arasında ne değiştiğine bak.", kural, `Sıradaki sayı ${son}. Cevap {S} şıkkı.`],
  };
}

/* ---------- TERAZİ (denge) ---------- */
const PARCA = { t: ["ucgen", "yesil"], k: ["kare", "kirmizi"], b: ["daire", "mavi"] };
function denge(sol, sag) {
  const kefe = (l, cx) => (l === "?" ? yazi(cx, 34, "?", 34) : [...l].map((c, i) => sekil(PARCA[c][0], cx + (i - (l.length - 1) / 2) * 23, 40, 10, PARCA[c][1], 2)).join(""));
  return svg(340, 108, `${kefe(sol, 85)}${kefe(sag, 255)}<path d="M20 52 v8 h130 v-8 M190 52 v8 h130 v-8 M85 60 v14 H255 v-14 M170 74 v10 M170 84 l-18 20 h36 z" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`);
}
export function teraziK(r, z) {
  const b = (n) => "b".repeat(n);
  let eq, sol, d, ac;
  if (z === 1) {
    const [x, X] = r.pick([["k", "kare"], ["t", "üçgen"]]);
    const a = r.int(2, durum.yeni ? 5 : 4), n = r.int(2, 4);
    eq = [[x, b(a)]];
    sol = x.repeat(n);
    d = a * n;
    ac = [`Bir ${X}, ${a} top kadar ağır.`, `${n} ${X} var. Her biri ${a} top: ${Array(n).fill(a).join(" artı ")}, toplam ${d} top.`];
  } else if (z === 2) {
    const a = r.int(2, durum.yeni ? 5 : 4), e = r.int(1, durum.yeni ? 4 : 3);
    eq = [["t", b(a)], ["k", "t" + b(e)]];
    sol = "kt";
    d = 2 * a + e;
    ac = [`Bir üçgen, ${a} top kadar ağır.`, `Bir kare, bir üçgen ile ${e} topun toplamı kadar ağır. Yani ${a + e} top.`, `Kare ve üçgen birlikte ${a + e} artı ${a}, ${d} top eder.`];
  } else {
    const a = r.int(2, durum.yeni ? 5 : 4), m = r.pick(durum.yeni ? [1, 2, 3] : [1, 2]);
    eq = [["t", b(a)], ["k", "tt"]];
    sol = "k".repeat(m) + "t";
    d = m * 2 * a + a;
    ac = [`Bir üçgen, ${a} top kadar ağır.`, `Bir kare, iki üçgen kadar ağır. Yani ${2 * a} top.`, `Soruda ${m} kare ve 1 üçgen var: toplam ${d} top.`];
  }
  const aday = r.shuffle([[sol.length, "Şekilleri saymışsın. Her şeklin kaç top ettiğine bak."], [d - 1, "Bir top eksik."], [d + 1, "Bir top fazla."], [d + 2, "Hesabı bir daha yap."], [d - 2, "Hesabı bir daha yap."]]);
  return {
    soru: `Teraziler dengede. Soru işaretine kaç <span class="ornek">${svg(26, 26, sekil("daire", 13, 13, 10, "mavi", 2))}</span> gelir?`,
    sekil: `<div class="teraziler">${[...eq, [sol, "?"]].map(([x, y]) => denge(x, y)).join("")}</div>`,
    ...sayiSecenek(r, d, aday),
    ac: [...ac, "Cevap {S} şıkkı."],
  };
}

/* ---------- HANGİSİ AĞIR (eğik terazi) ---------- */
export function agirlikK(r, z) {
  const ren = r.shuffle(RENKLER);
  const nesne = r.shuffle(SEKILLER).map((s, i) => [s, ren[i]]); // ağırdan hafife
  const egik = (agir, hafif) => {
    const solAgir = r() < 0.5;
    const [sol, sag] = solAgir ? [agir, hafif] : [hafif, agir];
    const ys = solAgir ? 84 : 52, yg = solAgir ? 52 : 84;
    return svg(200, 112, `<path d="M30 ${ys} L170 ${yg} M100 68 l-20 40 h40 z" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>` + sekil(sol[0], 36, ys - 24, 18, sol[1]) + sekil(sag[0], 164, yg - 24, 18, sag[1]));
  };
  const ciftler = [0, 1, 2].map((i) => [nesne[i], nesne[i + 1]]);
  const sira = z === 1 ? ciftler : r.shuffle(ciftler);
  const hedef = z === 1 ? 0 : z === 2 ? 3 : 1;
  const buyut = (t) => t[0].toLocaleUpperCase("tr") + t.slice(1);
  const soru = ["Hangisi <b>en ağır</b>?", "<b>En ağırdan sonra</b> hangisi gelir?", "", "Hangisi <b>en hafif</b>?"][hedef];
  const sonuc = [`en ağır olan ${ad(...nesne[0])}`, `en ağırdan sonra ${ad(...nesne[1])} geliyor`, "", `en hafif olan ${ad(...nesne[3])}`][hedef];
  const sec = (o) => sec1(...o);
  return {
    soru: `Aşağıda duran daha ağır. ${soru}`,
    sekil: `<div class="teraziler">${sira.map(([a, h]) => egik(a, h)).join("")}</div>`,
    dogru: sec(nesne[hedef]),
    yanlis: nesne.filter((_, i) => i !== hedef).map((o) => ({ ...sec(o), n: "Terazilere tek tek bakıp ağırdan hafife sırala." })),
    ac: [
      "Terazide aşağı inen daha ağırdır.",
      ...ciftler.map(([a, h]) => `${buyut(ad(...a))}, ${RENK_AD[h[1]]} ${DAN[h[0]]} daha ağır.`),
      `Ağırdan hafife sıra: ${nesne.map((o) => ad(...o)).join(", ")}.`,
      `Demek ki ${sonuc}. Cevap {S} şıkkı.`,
    ],
  };
}

/* ---------- KÜP SAYMA ---------- */
export function kupK(r, z) {
  const n = z === 1 ? 2 : 3, Z = z === 3 ? 3 : 2;
  const [alt, ust] = z === 1 ? [4, 6] : z === 2 ? [6, 10] : [10, 15];
  for (;;) {
    const h = Array.from({ length: n }, () => Array(n).fill(0));
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) h[y][x] = Math.max(0, Math.min(y ? h[y - 1][x] : Z, x ? h[y][x - 1] : Z) - r.pick([0, 0, 1, 1, 2]));
    h[0][0] = Z;
    const top = h.flat().reduce((a, b) => a + b, 0);
    if (top < alt || top > ust) continue;
    const sutun = h.flat().filter(Boolean).length;
    return {
      soru: "Burada kaç küp var?",
      sekil: yapi(h),
      coz: yapi(h, true),
      ...sayiSecenek(r, top, r.shuffle([[sutun, "Yalnız en üstteki küpleri saymışsın. Altlarında da küp var."], [top - 1, "Gizli bir küpü atlamışsın."], [top + 1, "Bir küpü iki kez saymışsın."], [top + 2, "Boş yeri de saymış olabilirsin."], [top - 2, "Arkadaki küpleri unutmuşsun."]])),
      ac: ["Alttaki gizli küpleri unutma.", "Resimde her küp kulesinin üstüne kaç küp olduğunu yazdım.", `Hepsini toplayınca ${top} küp eder. Cevap {S} şıkkı.`],
    };
  }
}

/* ---------- HAFIZA ---------- */
export function hafizaK(r, z) {
  const n = z + 2;
  const ren = r.shuffle([...RENKLER, ...RENKLER]);
  const dizi = r.sample(["daire", "kare", "ucgen", "yildiz", "baklava", "arti"], n).map((s, i) => `${s}:${ren[i]}`);
  const ciz = (d, b = 40) => svg(d.length * b + 4, b + 4, d.map((x, i) => { const [s, c] = x.split(":"); return sekil(s, i * b + b / 2 + 2, b / 2 + 2, b * 0.36, c, 2); }).join(""));
  const ikinci = z === 1 ? tasi(1, 2) : z === 2 ? tasi(2, 3) : tasi(r.pick([2, 3]), 4);
  return {
    ezber: { h: ciz(dizi, 76), sn: 4 + z },
    soru: "Az önce hangisini gördün?",
    sekil: "",
    ...dortlu(dizi, tasi(0, 1), ikinci, ciz, "Şekillerin sırası değişmiş."),
    ac: [
      "Gördüklerini sırayla içinden söyle.",
      `Sıra şöyleydi: ${dizi.map((x) => ad(...x.split(":"))).join(", ")}.`,
      "Cevap {S} şıkkı.",
    ],
  };
}

export const dikkatK = (r, z) => dikkat(r, z === 3 ? 2 : 1);
