// Ortak derleyici: tip listesi + zorluk dağılımından sınavları üretip sorular.js yazar.
import { writeFileSync } from "node:fs";
import { rng, durum } from "./ortak.mjs";

const soruKimligi = (s) => [s.soru, s.sekil, s.ezber?.h, s.dogru.k, s.sekil || s.ezber ? "" : s.yanlis.map((y) => y.k).sort()].join("§");

export function derle({ tipler, dagilim, sozelListe, sozelUret, sozelEski = sozelListe.length, yeniSinavBas = dagilim.length, tohum, alistirma, cikti }) {
  const sayi = Object.values(tipler).reduce((t, v) => t + v[3], 0);
  const gorulen = new Set();
  let sozelHavuz, kullanim;
  const havuzKur = (yeni) => {
    sozelHavuz = [1, 2, 3].map((z) => sozelListe.map((s, i) => (s[0] === z && (i >= sozelEski) === yeni ? i : -1)).filter((i) => i >= 0));
    kullanim = [0, 0, 0];
  };

  /** Sınav için her tipin zorluk listesini dağılıma uyacak şekilde yayar. */
  const zorluklar = (r, no) => {
    const [a, b, c] = dagilim[no];
    if (a + b + c !== sayi) throw new Error(`dağılım ${a + b + c}, tip toplamı ${sayi}`);
    // her tipin kendi soruları 1,2,3 sırasıyla yayılsın, sonra toplamlar dağılıma çekilsin
    return Object.keys(tipler)
      .flatMap((t) => Array.from({ length: tipler[t][3] }, (_, i) => ({ t, p: (i + r()) / tipler[t][3] })))
      .sort((x, y) => x.p - y.p)
      .map((x, i) => ({ tip: x.t, z: i < a ? 1 : i < a + b ? 2 : 3 }));
  };
  const karistir = (r, s) => {
    const sec = r.shuffle([{ ...s.dogru, dogru: true }, ...s.yanlis]);
    const d = sec.findIndex((x) => x.dogru);
    return { sec: sec.map((x) => ({ h: x.h, k: x.k, n: x.n })), d, ac: s.ac.map((x) => x.replaceAll("{S}", "ABCD"[d])) };
  };

  const sinavlar = dagilim.map((_, no) => {
    if (no === 0 || no === yeniSinavBas) havuzKur(no >= yeniSinavBas);
    durum.yeni = no >= yeniSinavBas;
    const r = rng(tohum(no));
    const sorular = [];
    let mantikNo = 0;
    for (const { tip, z } of zorluklar(r, no)) {
      const [tipAd, alan, uret] = tipler[tip];
      let s;
      for (let deneme = 0; ; deneme++) {
        if (deneme > 300) throw new Error(`yeni soru üretilemedi: ${tip} z${z}`);
        if (tip === "sozel") {
          // havuzda o zorluk bittiyse komşu zorluktan al
          const h = [z - 1, z, z - 2, 2, 1, 0].find((i) => i >= 0 && i < 3 && kullanim[i] < sozelHavuz[i].length);
          if (h === undefined) throw new Error("sözel havuzu bitti");
          s = sozelUret(r, sozelHavuz[h][kullanim[h]++]);
        } else if (tip === "mantik") s = uret(r, z, mantikNo % 3);
        else s = uret(r, z);
        if (!gorulen.has(soruKimligi(s))) break;
      }
      if (tip === "mantik") mantikNo++;
      gorulen.add(soruKimligi(s));
      sorular.push({ tip, tipAd, alan, z, s });
    }
    // zorluk sırası korunur; aynı zorlukta aynı tip yan yana gelmesin
    const sirali = [];
    for (const z of [1, 2, 3]) {
      const kalan = r.shuffle(sorular.filter((q) => q.z === z));
      while (kalan.length) {
        const son = sirali[sirali.length - 1]?.tip;
        const i = Math.max(0, kalan.findIndex((q) => q.tip !== son));
        sirali.push(kalan.splice(i, 1)[0]);
      }
    }
    return sirali.map((q, i) => ({
      id: `s${no + 1}-${String(i + 1).padStart(2, "0")}`,
      tip: q.tip, tipAd: q.tipAd, alan: q.alan, z: q.z,
      soru: q.s.soru, sekil: q.s.sekil, ezber: q.s.ezber, coz: q.s.coz,
      ...karistir(r, q.s),
    }));
  });

  // puansız alıştırma soruları (MEB demosundaki gibi sınavdan önce örnek)
  const ornekler = alistirma.map((uret, i) => {
    const r = rng(900 + i);
    const s = uret(r, 1);
    return { id: `al-${i + 1}`, tip: "alistirma", z: 1, soru: s.soru, sekil: s.sekil, ...karistir(r, s) };
  });

  writeFileSync(new URL(cikti, import.meta.url), `window.SINAVLAR=${JSON.stringify(sinavlar)};\nwindow.ALISTIRMA=${JSON.stringify(ornekler)};\n`);
  console.log("sınav:", sinavlar.length, "soru:", sinavlar.flat().length);
}
