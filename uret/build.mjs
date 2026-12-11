// Duru (3. sınıf): 6 sınav x 45 soru -> docs/duru/sorular.js. Tohum sabit: her çalıştırma aynı soruları verir.
import { derle } from "./derle.mjs";
import { matris, oruntu, benzetme, farkli, dikkat } from "./sekil.mjs";
import { dondurme, ayna, katlama, kupSayma, acinim } from "./uzay.mjs";
import { sayiOruntu, sayiSekil, teraziSoru, sifre, mantik } from "./sayi.mjs";
import { SOZEL, sozel } from "./sozel.mjs";
import { hafiza } from "./hafiza.mjs";

const TIPLER = {
  matris: ["Matris tamamlama", "sekil", matris, 5],
  oruntu: ["Şekil örüntüsü", "sekil", oruntu, 3],
  benzetme: ["Şekil benzetme", "sekil", benzetme, 3],
  farkli: ["Farklı olanı bulma", "dikkat", farkli, 2],
  dondurme: ["Şekil döndürme", "uzam", dondurme, 3],
  ayna: ["Ayna görüntüsü", "uzam", ayna, 2],
  katlama: ["Kâğıt katlama", "uzam", katlama, 3],
  kupSayma: ["Küp sayma", "uzam", kupSayma, 3],
  acinim: ["Küp açınımı", "uzam", acinim, 2],
  sayiOruntu: ["Sayı örüntüsü", "sayi", sayiOruntu, 3],
  sayiSekil: ["Sayı–şekil ilişkisi", "sayi", sayiSekil, 2],
  terazi: ["Terazi", "sayi", teraziSoru, 3],
  sifre: ["Şifreleme", "mantik", sifre, 2],
  mantik: ["Mantık yürütme", "mantik", mantik, 3],
  sozel: ["Sözel benzetme ve sınıflama", "sozel", null, 3],
  hafiza: ["Hafıza", "dikkat", hafiza, 2],
  dikkat: ["Dikkat", "dikkat", dikkat, 1],
};
// her sınavda zorluk dağılımı [orta, zor, çok zor]
const DAGILIM = [[20, 16, 9], [18, 16, 11], [16, 16, 13], [14, 16, 15], [12, 16, 17], [10, 16, 19],
  [14, 16, 15], [12, 16, 17], [10, 16, 19], [10, 16, 19], [8, 16, 21]]; // 7-11: ikinci paket

derle({
  tipler: TIPLER,
  dagilim: DAGILIM,
  sozelListe: SOZEL,
  sozelUret: sozel,
  sozelEski: 31, // ilk 6 sınav yalnız ilk 31 sözel sorudan çeker; sonrası yeni paket için
  yeniSinavBas: 6,
  tohum: (no) => 2027 * 31 + no * 977,
  alistirma: [matris, dondurme, sayiOruntu],
  cikti: "../docs/duru/sorular.js",
});
