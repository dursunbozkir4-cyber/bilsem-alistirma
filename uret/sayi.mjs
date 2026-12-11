// Sayısal düşünme ve mantık: sayı örüntüsü, sayı-şekil, terazi, şifreleme, mantık.
import { svg, sekil, yazi, kutu, metin, INK, sayiSecenek, permutasyon, durum } from "./ortak.mjs";

/* ---------- SAYI ÖRÜNTÜSÜ ---------- */
const dizi = (n, ilk, f) => {
  const d = [...ilk];
  while (d.length < n) d.push(f(d, d.length));
  return d;
};
export function sayiOruntu(r, z) {
  let d, kural;
  if (z === 1) {
    const t = r.pick(["artan", "kat", "sirayla"]);
    if (t === "artan") {
      const s = r.int(2, 9), k = r.int(2, 4), a = r.pick([1, 2, 3]);
      d = dizi(6, [s], (x, i) => x[i - 1] + k + a * (i - 1));
      kural = [`Sayılar arasındaki farklara bak: ${d.slice(1, 5).map((v, i) => v - d[i]).join(", ")}.`, `Fark her adımda ${a} büyüyor.`];
    } else if (t === "kat") {
      const s = r.int(1, 4), c = r.pick([2, 3]);
      d = dizi(c === 2 ? 6 : 5, [s], (x, i) => x[i - 1] * c);
      kural = [`Her sayı bir öncekinin ${c} katı.`];
    } else {
      const s = r.int(3, 12), a = r.int(4, 7), b = r.int(1, a - 2);
      d = dizi(7, [s], (x, i) => x[i - 1] + (i % 2 ? a : -b));
      kural = [`Sırayla iki işlem var: önce ${a} ekleniyor, sonra ${b} çıkarılıyor.`];
    }
  } else if (z === 2) {
    const t = r.pick(["ikilem", "ikiartibir", "carpcikar"]);
    if (t === "ikilem") {
      const a = r.int(2, 9), p = r.int(2, 5), b = r.int(30, 45), q = r.int(2, 5);
      d = dizi(8, [a, b], (x, i) => (i % 2 === 0 ? x[i - 2] + p : x[i - 2] - q));
      kural = ["Burada iç içe geçmiş iki dizi var.", `Birinci, üçüncü, beşinci sayılar ${p} artıyor.`, `İkinci, dördüncü, altıncı sayılar ${q} azalıyor.`];
    } else if (t === "ikiartibir") {
      const s = r.int(2, 6), c = r.pick([1, -1]);
      d = dizi(6, [s], (x, i) => x[i - 1] * 2 + c);
      kural = [`Her sayı, bir öncekinin 2 katının ${c > 0 ? "1 fazlası" : "1 eksiği"}.`];
    } else {
      const s = r.int(2, 5), a = r.int(2, 4);
      d = dizi(7, [s], (x, i) => (i % 2 ? x[i - 1] * 2 : x[i - 1] - a));
      kural = [`Sırayla iki işlem var: önce 2 ile çarpılıyor, sonra ${a} çıkarılıyor.`];
    }
  } else {
    const t = r.pick(["toplam", "kare", "carpanArtar"]);
    if (t === "toplam") {
      const a = r.int(1, 4), b = r.int(a + 1, 7), c = r.pick([1, 2, -1]);
      d = dizi(7, [a, b], (x, i) => x[i - 1] + x[i - 2] + c);
      kural = [`Her sayı, kendinden önceki iki sayının toplamının ${Math.abs(c)} ${c > 0 ? "fazlası" : "eksiği"}.`];
    } else if (t === "kare") {
      const k = r.pick([-1, 1, 2, 3]), s = r.int(1, 3);
      d = dizi(6, [s * s + k], (x, i) => (s + i) * (s + i) + k);
      kural = ["Sayıları, bir sayının kendisiyle çarpımına benzet.", `Sırayla ${[0, 1, 2].map((i) => `${s + i} çarpı ${s + i}`).join(", ")} diye gidiyor.`, k > 0 ? `Her birine ${k} eklenmiş.` : `Her birinden ${-k} çıkarılmış.`];
    } else {
      const s = r.int(1, 3);
      d = dizi(5, [s], (x, i) => x[i - 1] * (i + 1) + 1);
      kural = ["Her adımda çarpan büyüyor: sırayla 2, 3, 4 ve 5 ile çarpılıyor.", "Her çarpmadan sonra 1 ekleniyor."];
    }
  }
  const son = d[d.length - 1], g = d.slice(0, -1);
  const onceki = g[g.length - 1], fark = onceki - g[g.length - 2];
  const aday = r.shuffle([[onceki + fark, "Aynı farkı bir kez daha eklemişsin. Oysa kural bu değil."], [son + 1, "İşlemde bir fazla çıkmış."], [son - 1, "İşlemde bir eksik çıkmış."], [son + 2, "Hesabı yeniden yap."], [onceki * 2, "Sadece iki katını almışsın."], [son - Math.abs(fark), "Bir adım eksik hesaplamışsın."]]);
  return {
    soru: "Soru işaretinin yerine hangi sayı gelmeli?",
    sekil: `<div class="dizi">${g.map((v) => `<b>${v}</b>`).join("")}<b class="soru-isareti">?</b></div>`,
    ...sayiSecenek(r, son, aday),
    ac: [...kural, `Bu kurala göre sıradaki sayı ${son}. Cevap {S} şıkkı.`],
  };
}

/* ---------- SAYI - ŞEKİL ---------- */
const KURALLAR = [
  ["toplamın iki katı", (a, b) => (a + b) * 2, (a, b) => `(${a} artı ${b}) çarpı 2`],
  ["toplamın üç katı", (a, b) => (a + b) * 3, (a, b) => `(${a} artı ${b}) çarpı 3`],
  ["çarpımın bir fazlası", (a, b) => a * b + 1, (a, b) => `${a} çarpı ${b}, artı 1`],
  ["çarpımın bir eksiği", (a, b) => a * b - 1, (a, b) => `${a} çarpı ${b}, eksi 1`],
  ["çarpımdan toplamı çıkarmak", (a, b) => a * b - (a + b), (a, b) => `${a} çarpı ${b}, eksi (${a} artı ${b})`],
  ["çarpım ile toplamı toplamak", (a, b) => a * b + a + b, (a, b) => `${a} çarpı ${b}, artı ${a} artı ${b}`],
];
// ayırt edilmesi gereken, çocuğun düşünebileceği diğer kurallar
const DIGER = [(a, b) => a + b, (a, b) => a * b, (a, b) => Math.abs(a - b), (a, b) => 2 * a + b, (a, b) => a + 2 * b, (a, b) => a * a + b,
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((k) => (a, b) => a + b + k)];
const ucgen3 = (liste) => svg(liste.length * 170, 140, liste.map(([a, b, c], i) =>
  `<g transform="translate(${i * 170} 0)"><polygon points="82,8 160,130 4,130" fill="#fff" stroke="${INK}" stroke-width="3"/>${yazi(82, 50, c, 26)}${yazi(46, 108, a, 26)}${yazi(118, 108, b, 26)}</g>`).join(""), "genis");
const cark = (v) => {
  let g = `<circle cx="150" cy="150" r="142" fill="#fff" stroke="${INK}" stroke-width="3"/>`;
  for (let i = 0; i < 6; i++) {
    const t = ((i * 60) * Math.PI) / 180;
    g += `<line x1="150" y1="150" x2="${150 + 142 * Math.cos(t)}" y2="${150 + 142 * Math.sin(t)}" stroke="${INK}" stroke-width="3"/>`;
    const u = ((-90 + i * 60) * Math.PI) / 180;
    g += yazi(150 + 92 * Math.cos(u), 150 + 92 * Math.sin(u), v[i], 30);
  }
  return svg(300, 300, g, "orta");
};
export function sayiSekil(r, z) {
  if (z === 3) {
    const t = r.pick(["kat", "fark"]);
    let v, ac;
    if (t === "kat") {
      const s = r.int(1, 4), c = r.pick([1, -1, 2]);
      if (s * 2 + c === s) return sayiSekil(r, z);
      v = dizi(6, [s], (x, i) => x[i - 1] * 2 + c);
      ac = [`Çarkta saat yönünde ilerle, ${v[0]} sayısından başla.`, `Her sayı bir öncekinin 2 katının ${Math.abs(c)} ${c > 0 ? "fazlası" : "eksiği"}.`];
    } else {
      const s = r.int(2, 9), k = r.int(2, 5);
      v = dizi(6, [s], (x, i) => x[i - 1] + k * i);
      ac = [`Çarkta saat yönünde ilerle, ${v[0]} sayısından başla.`, `Farklar ${k}, ${2 * k}, ${3 * k} diye büyüyor.`];
    }
    const d = v[5];
    return {
      soru: "Çarkta soru işaretinin yerine hangi sayı gelmeli?",
      sekil: cark([...v.slice(0, 5), "?"]),
      ...sayiSecenek(r, d, r.shuffle([[d - 1, "İşlemde bir eksik var."], [d + 1, "İşlemde bir fazla var."], [v[4] + (v[4] - v[3]), "Son farkı aynen eklemişsin, oysa fark büyüyor."], [v[4] * 2, "İki katını aldıktan sonra işlem bitmiyor."], [d + 10, "Toplamayı yeniden kontrol et."]])),
      ac: [...ac, `Son sayı ${d}. Cevap {S} şıkkı.`],
    };
  }
  for (;;) {
    const k = r.pick(z === 1 ? KURALLAR.slice(0, 3) : KURALLAR.slice(2));
    const ciftler = Array.from({ length: 4 }, () => [r.int(2, 9), r.int(2, 9)]);
    if (new Set(ciftler.map((c) => [...c].sort().join())).size < 4) continue;
    const vals = ciftler.map(([a, b]) => k[1](a, b));
    if (vals.some((v) => v < 0)) continue;
    const ornek = ciftler.slice(0, 3), [qa, qb] = ciftler[3], d = vals[3];
    const uyan = [...KURALLAR.map((x) => x[1]), ...DIGER].filter((f) => ornek.every(([a, b], i) => f(a, b) === vals[i]));
    if (uyan.some((f) => f(qa, qb) !== d)) continue;
    return {
      soru: "Üçgenlerde aynı kural var. Soru işaretine hangi sayı gelmeli?",
      sekil: ucgen3([...ornek.map(([a, b], i) => [a, b, vals[i]]), [qa, qb, "?"]]),
      ...sayiSecenek(r, d, r.shuffle([[qa + qb, "Sadece toplamışsın."], [qa * qb, "Sadece çarpmışsın."], [d + 1, "Bir fazla bulmuşsun."], [d - 1, "Bir eksik bulmuşsun."], [d + 2, "Hesabı yeniden yap."], [(qa + qb) * 2, "Bu kural ilk üçgenlerde tutmuyor."]])),
      ac: [
        "Alttaki iki sayıya ne yapınca üstteki sayı çıkıyor?",
        `Kural: ${k[0]}.`,
        `Birinci üçgende dene: ${k[2](...ornek[0])}, sonuç ${vals[0]}.`,
        `Son üçgende: ${k[2](qa, qb)}, sonuç ${d}. Cevap {S} şıkkı.`,
      ],
    };
  }
}

/* ---------- TERAZİ ---------- */
const PARCA = { t: (x, y) => sekil("ucgen", x, y, 9, "dolu", 2), k: (x, y) => sekil("kare", x, y, 11, "dolu", 2), y: (x, y) => sekil("yildiz", x, y, 11, "bos", 2.5), b: (x, y) => sekil("daire", x, y, 9, "dolu", 2) };
const PAD = { t: "üçgen", k: "kare", y: "yıldız", b: "top" };
function terazi(sol, sag) {
  const kefe = (liste, cx) => {
    if (liste === "?") return yazi(cx, 34, "?", 34);
    const satirlar = [];
    for (let i = 0; i < liste.length; i += 6) satirlar.push(liste.slice(i, i + 6));
    return satirlar.map((s, j) => [...s].map((c, i) => PARCA[c](cx + (i - (s.length - 1) / 2) * 21.5, 42 - j * 22)).join("")).join("");
  };
  return svg(340, 108, `${kefe(sol, 85)}${kefe(sag, 255)}<path d="M20 52 v8 h130 v-8 M190 52 v8 h130 v-8 M85 60 v14 H255 v-14 M170 74 v10 M170 84 l-18 20 h36 z" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`);
}
const tek = (c, n) => c.repeat(n);
export function teraziSoru(r, z) {
  let eq, soruSol, d, ac, deger;
  if (z === 1) {
    const a = r.int(2, durum.yeni ? 5 : 4), k = r.int(1, durum.yeni ? 4 : 3), b = a + k;
    deger = { t: a, k: b };
    eq = [["t", tek("b", a)], ["k", "t" + tek("b", k)]];
    soruSol = "kt"; d = a + b;
    ac = [`Birinci teraziye göre bir üçgen ${a} top eder.`, `İkinci teraziye göre kare, bir üçgen ile ${k} topa eşittir. Yani bir kare ${b} top.`, `Kare ile üçgen birlikte ${b} artı ${a}, yani ${d} top eder.`];
  } else if (z === 2) {
    const e = r.int(1, durum.yeni ? 3 : 2), a = r.int(e + 2, durum.yeni ? e + 4 : 5), b = 2 * a - e;
    const iki = r() < 0.5; // soruda iki kare mi, iki üçgen mi
    deger = { t: a, k: b };
    eq = [["k" + tek("b", e), "tt"], ["kk", tek("t", 2) + tek("b", 2 * b - 2 * a)]];
    soruSol = iki ? "kkt" : "ktt"; d = iki ? 2 * b + a : b + 2 * a;
    ac = [
      `Birinci teraziyi iki kez düşün: iki kare ve ${2 * e} top, dört üçgen eder.`,
      `İkinci teraziye göre iki karenin yerine iki üçgen ve ${2 * b - 2 * a} top koyabiliriz.`,
      `Şimdi bir yanda iki üçgen ve ${2 * a} top, öbür yanda dört üçgen var.`,
      `İki yandan da ikişer üçgen alalım. Geriye ${2 * a} top ile iki üçgen kalır. Demek ki bir üçgen ${a} top.`,
      `Birinci teraziden: kare, iki üçgenden ${e} top eksik, yani ${b} top.`,
      iki ? `İki kare ve bir üçgen: ${b} artı ${b} artı ${a}, yani ${d} top.` : `Bir kare ve iki üçgen: ${b} artı ${a} artı ${a}, yani ${d} top.`,
    ];
  } else {
    const a = r.int(2, 4), f = r.int(1, 3), b = a + f, c = r.int(1, 3), y = b + c;
    deger = { t: a, k: b, y };
    eq = [["kt", tek("b", a + b)], ["k", "t" + tek("b", f)], ["y", "k" + tek("b", c)]];
    soruSol = "ytt"; d = y + 2 * a;
    ac = [
      "İkinci teraziden başla: bir kare, bir üçgen ve " + f + " top kadardır.",
      `Birinci terazide kare yerine bunu koy: iki üçgen ve ${f} top, ${a + b} top eder. Demek ki üçgen ${a} top.`,
      `O zaman kare ${b} top olur.`,
      `Üçüncü teraziye göre yıldız, kareden ${c} top fazla, yani ${y} top.`,
      `Yıldız ve iki üçgen: ${y} artı ${a} artı ${a}, yani ${d} top.`,
    ];
  }
  const w = (s) => [...s].reduce((t, c) => t + (c === "b" ? 1 : deger[c]), 0);
  for (const [s, g] of eq) if (w(s) !== w(g)) throw new Error(`terazi dengesiz ${s}=${g} ${JSON.stringify(deger)}`);
  if (w(soruSol) !== d) throw new Error("terazi cevabı yanlış");
  return {
    soru: `Teraziler dengede. Son terazide soru işaretine kaç <span class="ornek">${svg(24, 24, PARCA.b(12, 12))}</span> konmalı?`,
    sekil: `<div class="teraziler">${eq.map(([s, g]) => terazi(s, g)).join("")}${terazi(soruSol, "?")}</div>`,
    ...sayiSecenek(r, d, r.shuffle([[soruSol.length, "Parçaları saymışsın. Her parçanın ağırlığı farklı."], [d - 1, "Bir top eksik."], [d + 1, "Bir top fazla."], [d - 2, "Bir parçanın ağırlığını yeniden bul."], [d + 2, "Bir parçanın ağırlığını yeniden bul."]])),
    ac: [...ac, "Cevap {S} şıkkı."],
  };
}

/* ---------- ŞİFRELEME ---------- */
const ALF = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ";
const KOD = ["★", "▲", "●", "■", "♥", "♣", "◆", "✿", "☾", "✚"];
export function sifre(r, z) {
  if (z === 1) {
    const g = r.pick([["KALE", "MASA", "SELAM"], ["KİTAP", "ELMA", "PAKET"], ["BALIK", "MASAL", "KABAK"], ["ORMAN", "ADA", "ROMAN"], ["KAPI", "SEPET", "PASTA"], ["LİMON", "NANE", "MİNE"], ["ARABA", "TARAK", "KARTAL"], ["SAAT", "MASA", "TASMA"]]);
    const [w1, w2, hedef] = g;
    const harf = [...new Set(w1 + w2 + hedef)];
    if ([...hedef].some((c) => !(w1 + w2).includes(c))) return sifre(r, z);
    const kod = Object.fromEntries(r.sample(KOD, harf.length).map((s, i) => [harf[i], s]));
    const yaz = (w) => [...w].map((c) => kod[c]).join(" ");
    const d = yaz(hedef);
    const harfler = [...hedef];
    const ciftler = [];
    for (let i = 0; i < harfler.length; i++) for (let j = i + 1; j < harfler.length; j++) if (harfler[i] !== harfler[j]) ciftler.push([i, j]);
    const ayrik = ciftler.flatMap((a) => ciftler.filter((b) => !b.some((x) => a.includes(x))).map((b) => [a, b]));
    const [a, b] = r.pick(ayrik);
    const degis = (l, [i, j]) => {
      const p = [...l];
      [p[i], p[j]] = [p[j], p[i]];
      return p;
    };
    const kodlu = harfler.map((c) => kod[c]);
    const yan = [degis(kodlu, a), degis(kodlu, b), degis(degis(kodlu, a), b)].map((p) => p.join(" "));
    return {
      soru: `<b>${hedef}</b> sözcüğünün şifresi hangisi?`,
      sekil: `<div class="sifre"><p><b>${w1}</b><span>${yaz(w1)}</span></p><p><b>${w2}</b><span>${yaz(w2)}</span></p></div>`,
      dogru: { h: metin(d, true), k: d },
      yanlis: yan.map((v) => ({ h: metin(v, true), k: v, n: "Harfleri sırayla tek tek eşleştir. Bir yerde sıra ya da işaret yanlış." })),
      ac: [
        "Her harfin kendine ait bir işareti var.",
        `Verilen iki sözcükten ${[...new Set(hedef)].join(", ")} harflerinin işaretlerini bul.`,
        `Sonra işaretleri ${hedef} sözcüğünün harf sırasına göre diz. Cevap {S} şıkkı.`,
      ],
    };
  }
  if (z === 2) {
    const takim = r.pick([["EŞME", "ŞEME", "MEŞE", "EMEM"], ["KASA", "SAKA", "AKSA", "KAKA"], ["ALTI", "TATLI", "LATA", "ATLI"], ["ANNE", "NANE", "ENAN", "NENE"], ["RAMA", "MARA", "AMAR", "ARAM"]]);
    const harf = [...new Set(takim.join(""))];
    for (let deneme = 0; deneme < 200; deneme++) {
      const rakam = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], harf.length);
      const kod = Object.fromEntries(harf.map((c, i) => [c, rakam[i]]));
      const yaz = (w, m = kod) => [...w].map((c) => m[c]).join("");
      const kodlar = takim.map((w) => yaz(w));
      if (new Set(kodlar).size !== 4) continue;
      const hedef = r.pick(takim);
      // verilen sayılarla uyan tüm harf-rakam eşlemelerinde hedefin sayısı aynı mı?
      const olasi = new Set();
      const dene = (i, m, kullan) => {
        if (i === harf.length) {
          const k = takim.map((w) => yaz(w, m)).sort().join();
          if (k === [...kodlar].sort().join()) olasi.add(yaz(hedef, m));
          return;
        }
        for (const x of rakam) if (!kullan.has(x)) dene(i + 1, { ...m, [harf[i]]: x }, new Set([...kullan, x]));
      };
      dene(0, {}, new Set());
      if (olasi.size !== 1) continue;
      const d = yaz(hedef);
      const karisik = r.shuffle(kodlar);
      return {
        soru: `Her harf bir rakamı gösteriyor. Sayılar karışık verilmiş. <b>${hedef}</b> hangi sayıdır?`,
        sekil: `<div class="sifre"><p><b>${takim.join("&nbsp;&nbsp; ")}</b></p><p><span>${karisik.join("&nbsp;&nbsp; ")}</span></p></div>`,
        dogru: { h: metin(d), k: d },
        yanlis: karisik.filter((x) => x !== d).map((x) => ({ h: metin(x), k: x, n: "Bu sayı başka bir sözcüğün. Aynı harfin tekrar ettiği yerlere bak." })),
        ac: [
          "Aynı harf, aynı rakam demek. Sözcüklerde harflerin nerede tekrar ettiğine bak.",
          "Sonra sayılarda aynı tekrar düzenini ara.",
          `Eşleşme şöyle: ${takim.map((w) => `${w} eşittir ${yaz(w)}`).join(", ")}.`,
          `${hedef} sözcüğünün sayısı ${d}. Cevap {S} şıkkı.`,
        ],
      };
    }
    return sifre(r, z);
  }
  const k = r.pick([1, 2]), tersle = r() < 0.5;
  const cevir = (w, kay = k, t = tersle) => (t ? [...w].reverse() : [...w]).map((c) => ALF[(ALF.indexOf(c) + kay + ALF.length) % ALF.length]).join("");
  const [a, b, h] = r.sample(["BAL", "CAM", "DAL", "KOL", "NAR", "PİL", "SEL", "TUZ", "GÜL", "MUM", "KAR", "FİL", "AYI", "DEV", "ÇAM"], 3);
  const d = cevir(h);
  const gor = new Set([d]), yan = [];
  for (const [v, n] of [[cevir(h, k, !tersle), tersle ? "Harfleri ters sıraya çevirmeyi unutmuşsun." : "Harflerin sırası değişmiyor."], [cevir(h, k === 1 ? 2 : 1), "Alfabede yanlış sayıda ilerlemişsin."], [cevir(h, -k), "Alfabede geriye gitmişsin."], [cevir(h, 3), "Alfabede fazla ilerlemişsin."]]) {
    if (yan.length < 3 && !gor.has(v)) {
      gor.add(v);
      yan.push({ h: metin(v), k: v, n });
    }
  }
  return {
    soru: `Aynı kuralla <b>${h}</b> nasıl yazılır?`,
    sekil: `<div class="sifre"><p><b>${a}</b><span>→ ${cevir(a)}</span></p><p><b>${b}</b><span>→ ${cevir(b)}</span></p><p class="alfabe">${[...ALF].join(" ")}</p></div>`,
    dogru: { h: metin(d), k: d },
    yanlis: yan,
    ac: [
      tersle ? "Önce harflerin sırası ters çevriliyor." : "Harflerin sırası aynı kalıyor.",
      `Sonra her harf, alfabede ${k} sonraki harfle değiştiriliyor.`,
      `${h} sözcüğü bu kurala göre ${d} olur. Cevap {S} şıkkı.`,
    ],
  };
}

/* ---------- MANTIK ---------- */
const ADLAR = ["Ada", "Efe", "Zeynep", "Mert", "Elif", "Can", "Defne", "Kerem", "Duru", "Aras"];
const DAN = { Ada: "Ada'dan", Efe: "Efe'den", Zeynep: "Zeynep'ten", Mert: "Mert'ten", Elif: "Elif'ten", Can: "Can'dan", Defne: "Defne'den", Kerem: "Kerem'den", Duru: "Duru'dan", Aras: "Aras'tan" };
const listeHtml = (l) => `<ul class="ipucu">${l.map((x) => `<li>${x}</li>`).join("")}</ul>`;
function siralama(r, z) {
  const n = z === 1 ? 4 : 5;
  const [olcu, fazla, az, enF, enA] = r.pick([
    ["boy", "uzun", "kısa", "en uzun", "en kısa"],
    ["yaş", "büyük", "küçük", "en büyük", "en küçük"],
    ["koşu", "hızlı", "yavaş", "en hızlı", "en yavaş"],
  ]);
  const sira = r.sample(ADLAR, n); // en fazladan en aza
  const ipucu = r.shuffle(Array.from({ length: n - 1 }, (_, i) => (r() < (z === 1 ? 0.2 : 0.6) ? `${sira[i + 1]}, ${DAN[sira[i]]} daha ${az}.` : `${sira[i]}, ${DAN[sira[i + 1]]} daha ${fazla}.`)));
  const hedefNo = z === 1 ? r.pick([0, n - 1]) : z === 2 ? r.pick([1, n - 2]) : 2;
  const hedefAd = hedefNo === 0 ? enF : hedefNo === n - 1 ? enA : hedefNo === 1 ? `ikinci ${enF}` : hedefNo === n - 2 ? `ikinci ${enA}` : "tam ortada";
  const d = sira[hedefNo];
  return {
    soru: hedefAd === "tam ortada" ? `Beş çocuk ${olcu} sırasına dizilirse <b>tam ortada</b> kim olur?` : `${olcu === "yaş" ? "Yaşça" : olcu === "boy" ? "Boyca" : "Koşuda"} <b>${hedefAd}</b> kimdir?`,
    sekil: listeHtml(ipucu),
    dogru: { h: metin(d), k: d },
    yanlis: r.sample(sira.filter((x) => x !== d), 3).map((x) => ({ h: metin(x), k: x, n: "İpuçlarını bir sıraya dizip bu kişinin yerine yeniden bak." })),
    ac: [
      "İpuçlarını kafanda tutma, bir sıra çiz.",
      `En ${fazla} olandan başlayınca sıra şöyle: ${sira.join(", ")}.`,
      `Sorulan kişi ${d}. Cevap {S} şıkkı.`,
    ],
  };
}
function rota(r) {
  const yer = ["K", "L", "M", "N", "P"];
  for (;;) {
    const [a, b, c, d, e] = yer;
    const [x, y, z, w] = r.shuffle([b, c, d, e]);
    // hedef: a'dan başlayınca yalnız w'ye yağmurda ulaşılamaz
    const yollar = r.shuffle([
      [a, x, r.pick(["otobüs", "metro"])], [a, y, "vapur"], [x, y, "metro"], [x, z, "otobüs"], [z, w, "vapur"], [y, w, "vapur"],
    ]);
    const git = new Set([a]);
    for (let i = 0; i < 5; i++) for (const [p, q, t] of yollar) if (t !== "vapur") { if (git.has(p)) git.add(q); if (git.has(q)) git.add(p); }
    const yok = yer.filter((v) => !git.has(v));
    if (yok.length !== 1) throw new Error("rota tek cevap değil");
    return {
      soru: `Bugün yağmurlu, vapurlar çalışmıyor. <b>${a}</b> durağından yola çıkan biri hangi durağa <b>gidemez</b>?`,
      sekil: listeHtml(yollar.map(([p, q, t]) => `${p} ile ${q} arasında ${t} var.`)),
      dogru: { h: metin(yok[0]), k: yok[0] },
      yanlis: r.sample([...git].filter((v) => v !== a), 3).map((v) => ({ h: metin(v), k: v, n: "Bu durağa aktarma yaparak, vapura binmeden gidilebiliyor." })),
      ac: [
        "Önce vapur olan yolların üstünü çiz.",
        `Kalan yollarla, aktarma yaparak ${a} durağından şu duraklara gidebilirsin: ${[...git].filter((v) => v !== a).join(", ")}.`,
        `${yok[0]} durağına ise yalnız vapurla gidiliyor. Cevap {S} şıkkı.`,
      ],
    };
  }
}
const GUN = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
function gun(r, z) {
  const bugun = r.int(0, 6), g = (i) => GUN[(((bugun + i) % 7) + 7) % 7];
  let soru, d, ac;
  const k_ = (i) => g(i).toLocaleLowerCase("tr");
  if (z === 1) {
    const k = r.int(9, 13);
    soru = `Bugün <b>${k_(0)}</b>. ${k} gün sonra hangi gün olur?`;
    d = g(k);
    ac = ["Haftada 7 gün var. 7 gün sonra yine aynı gün gelir.", `${k} günden 7 gün çıkarınca ${k - 7} gün kalır.`, `${g(0)} gününden ${k - 7} gün ileri sayınca ${k_(k)} olur.`];
  } else {
    const geri = z === 2 ? 1 : 2, ileri = r.int(2, 4);
    const ifade = geri === 1 ? "Dün" : "Dünden önceki gün";
    const idi = { Pazartesi: "pazartesiydi", Salı: "salıydı", Çarşamba: "çarşambaydı", Perşembe: "perşembeydi", Cuma: "cumaydı", Cumartesi: "cumartesiydi", Pazar: "pazardı" }[g(-geri)];
    soru = `${ifade} <b>${idi}</b>. Yarından ${ileri} gün sonra hangi gün olur?`;
    d = g(1 + ileri);
    ac = [`Önce bugünü bul. ${ifade} ${idi}, o hâlde bugün ${k_(0)}.`, `Yarın ${k_(1)}.`, `Yarından ${ileri} gün sonrası ${k_(1 + ileri)}.`];
  }
  const aday = [-1, 1, -2, 2, 3].map((k) => GUN[(GUN.indexOf(d) + k + 7) % 7]);
  return {
    soru, sekil: "",
    dogru: { h: metin(d), k: d },
    yanlis: r.sample([...new Set(aday)].filter((v) => v !== d), 3).map((v) => ({ h: metin(v), k: v, n: "Günleri parmağınla tek tek say." })),
    ac: [...ac, "Cevap {S} şıkkı."],
  };
}
function tablo(r) {
  const kisi = r.sample(ADLAR, 3);
  const [ne, secenek] = r.pick([
    ["hayvan", ["kedi", "köpek", "balık"]],
    ["spor", ["yüzme", "basketbol", "satranç"]],
    ["meyve", ["elma", "muz", "çilek"]],
  ]);
  const es = r.shuffle(secenek); // kisi[i] -> es[i]
  const da = (s) => (/[aıou][^aeıioöuü]*$/.test(s) ? "da" : "de");
  const ipucu = [
    `${kisi[0]}: "Ben ${es[1]} ${da(es[1])} ${es[2]} ${da(es[2])} seçmedim."`,
    `${kisi[1]}: "Ben ${es[2]} seçmedim."`,
  ];
  const uyan = permutasyon(secenek).filter((p) => p[0] !== es[1] && p[0] !== es[2] && p[1] !== es[2]);
  if (uyan.length !== 1) throw new Error("tablo tek çözüm değil");
  const soruNo = r.pick([1, 2]);
  const d = es[soruNo];
  const digerleri = secenek.filter((s) => s !== d);
  return {
    soru: `${kisi.join(", ")} adlı üç arkadaşın her biri farklı bir ${ne} seçti: ${secenek.join(", ")}. <b>${kisi[soruNo]}</b> hangisini seçti?`,
    sekil: listeHtml(r.shuffle(ipucu)),
    dogru: { h: metin(d), k: d },
    yanlis: [...digerleri.map((v) => ({ h: metin(v), k: v, n: "Bu, başka bir arkadaşın seçimi." })), { h: metin("belli değil"), k: "yok", n: "İpuçları yeterli. Bir tablo çizince tek çözüm çıkıyor." }],
    ac: [
      "Küçük bir tablo çiz ve olmayanların üstüne çarpı koy.",
      `${kisi[0]} için iki seçenek eleniyor, geriye ${es[0]} kalıyor.`,
      `${kisi[1]} ${es[2]} seçmedi, ${es[0]} ${da(es[0])} alındı. Ona ${es[1]} kalıyor.`,
      `${kisi[2]} için ${es[2]} kalıyor.`,
      `Demek ki ${kisi[soruNo]} ${d} seçmiş. Cevap {S} şıkkı.`,
    ],
  };
}
export const mantik = (r, z, tur) => (tur === 0 ? siralama(r, z) : tur === 1 ? (z === 1 ? tablo(r) : rota(r)) : gun(r, z));
