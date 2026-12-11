// Soru bankasını denetler: yapı, tek cevap, görsel olarak aynı şık yok, tekrar eden soru yok, ses dosyası var.
import { readFileSync, existsSync, statSync } from "node:fs";

const ad = process.argv[2];
const SINAV_SAYISI = { duru: 11, oyku: 10 }[ad];
if (!SINAV_SAYISI) throw new Error("kullanım: node uret/dogrula.mjs duru|oyku");
const kok = new URL(`../docs/${ad}/`, import.meta.url);
const ham = readFileSync(new URL("sorular.js", kok), "utf8");
const w = {};
new Function("window", ham)(w);
const S = w.SINAVLAR;
const hata = [];
const gorulen = new Map();

if (S.length !== SINAV_SAYISI) hata.push("sınav sayısı " + S.length);
S.forEach((sinav, n) => {
  if (sinav.length < 40 || sinav.length > 50) hata.push(`sınav ${n + 1}: ${sinav.length} soru`);
  sinav.forEach((q, i) => {
    const e = (m) => hata.push(`${q.id} (${q.tip}): ${m}`);
    if (q.sec.length !== 4) e("şık sayısı " + q.sec.length);
    if (!(q.d >= 0 && q.d < 4)) e("cevap dizini");
    if (new Set(q.sec.map((s) => s.h)).size !== 4) e("aynı görünen şık");
    if (new Set(q.sec.map((s) => s.k)).size !== 4) e("aynı anahtarlı şık");
    if (i && sinav[i - 1].z > q.z) e("zorluk sırası geriye gidiyor");
    const tum = JSON.stringify(q);
    if (/undefined|NaN|\[object|\{S\}|null,null/.test(tum)) e("bozuk metin: " + tum.match(/.{0,30}(undefined|NaN|\[object|\{S\}|null,null).{0,30}/)[0]);
    const harf = [...q.ac.join(" ").matchAll(/(?<![\p{L}])([ABCD]) şıkkı/gu)].map((m) => m[1]);
    if (harf.some((h) => h !== "ABCD"[q.d])) e("anlatımdaki harf yanlış");
    if (!harf.length) e("anlatımda cevap harfi yok");
    const kim = [q.soru, q.sekil, q.ezber?.h, q.sekil || q.ezber ? q.sec[q.d].k : q.sec.map((s) => s.k).sort()].join("§");
    if (gorulen.has(kim)) e("tekrar: " + gorulen.get(kim));
    gorulen.set(kim, q.id);
    const mp3 = new URL(`ses/${q.id}.mp3`, kok);
    if (!existsSync(mp3) || statSync(mp3).size < 5000) e("ses dosyası yok/boş");
  });
});

const say = (f) => S.map((s) => [1, 2, 3].map((z) => s.filter((q) => q.z === z).length).join("/"));
console.log("zorluk (orta/zor/çok zor):", say().join("  "));
const dagilim = [0, 1, 2, 3].map((j) => S.flat().filter((q) => q.d === j).length);
console.log("doğru şık dağılımı A-D:", dagilim.join(" "));
console.log(hata.length ? "HATA " + hata.length + "\n" + hata.slice(0, 30).join("\n") : "TEMİZ: " + S.flat().length + " soru");
process.exit(hata.length ? 1 : 0);
