// Öykü (1. sınıf): 5 sınav x 40 soru -> docs/oyku/sorular.js
import { derle } from "./derle.mjs";
import { metin } from "./ortak.mjs";
import { matrisK, oruntuK, farkliK, golgeK, dondurmeK, aynaK, sayK, diziK, teraziK, agirlikK, kupK, hafizaK, dikkatK } from "./kucuk.mjs";

const TIPLER = {
  matris: ["Matris tamamlama", "sekil", matrisK, 4],
  oruntu: ["Örüntü", "sekil", oruntuK, 4],
  farkli: ["Farklı olanı bulma", "dikkat", farkliK, 3],
  golge: ["Gölge eşleme", "uzam", golgeK, 3],
  dondurme: ["Şekil çevirme", "uzam", dondurmeK, 2],
  ayna: ["Ayna görüntüsü", "uzam", aynaK, 3],
  say: ["Sayma", "sayi", sayK, 3],
  dizi: ["Sayı dizisi", "sayi", diziK, 3],
  terazi: ["Denge", "sayi", teraziK, 2],
  agirlik: ["Hangisi ağır", "mantik", agirlikK, 3],
  sozel: ["Sözel ilişki", "sozel", null, 4],
  hafiza: ["Hafıza", "dikkat", hafizaK, 3],
  kup: ["Küp sayma", "uzam", kupK, 2],
  dikkat: ["Dikkat", "dikkat", dikkatK, 1],
};
const DAGILIM = [[20, 14, 6], [18, 14, 8], [15, 15, 10], [13, 15, 12], [10, 15, 15],
  [16, 14, 10], [14, 14, 12], [12, 14, 14], [10, 15, 15], [8, 16, 16]]; // 6-10: ikinci paket

// [zorluk, soru, doğru, [yanlışlar], [anlatım]] ; şık = "resim sözcük"
const SOZEL = [
  [1, "Hangisi farklı?", "🚗 araba", ["🍎 elma", "🍌 muz", "🍓 çilek"], ["Elma, muz ve çilek meyvedir.", "Araba ise bir taşıttır."]],
  [1, "Hangisi farklı?", "⚽ top", ["🐱 kedi", "🐶 köpek", "🐮 inek"], ["Kedi, köpek ve inek hayvandır.", "Top ise bir oyuncaktır."]],
  [1, "Hangisi farklı?", "🥕 havuç", ["🚗 araba", "🚌 otobüs", "✈️ uçak"], ["Araba, otobüs ve uçak taşıttır.", "Havuç ise bir sebzedir."]],
  [1, "🐦 Kuş uçar. 🐟 Balık ne yapar?", "🌊 yüzer", ["🏃 koşar", "🤸 zıplar", "🦅 uçar"], ["Balık suda yaşar.", "Suda yüzerek gider."]],
  [1, "✋ El için eldiven. 🦶 Ayak için ne?", "🧦 çorap", ["🎩 şapka", "👓 gözlük", "🧣 atkı"], ["Eldiven eli sarar.", "Çorap da ayağı sarar."]],
  [1, "🐔 Tavuktan yumurta. 🐮 İnekten ne?", "🥛 süt", ["🍯 bal", "🍞 ekmek", "🧂 tuz"], ["Yumurtayı tavuktan alırız.", "Sütü de inekten alırız."]],
  [1, "🌧️ Yağmurda hangisini kullanırız?", "☂️ şemsiye", ["🕶️ güneş gözlüğü", "🥄 kaşık", "🧸 oyuncak ayı"], ["Şemsiye bizi yağmurdan korur."]],
  [1, "🍲 Çorbayı hangisiyle içeriz?", "🥄 kaşık", ["✂️ makas", "✏️ kalem", "🔑 anahtar"], ["Çorba sıvıdır.", "Onu kaşıkla içeriz."]],
  [2, "🐝 Arı bal yapar. 🌳 Elma ağacı ne verir?", "🍎 elma", ["🍐 armut", "🍋 limon", "🍇 üzüm"], ["Elma ağacında elma yetişir."]],
  [2, "Hangisi farklı?", "🦋 kelebek", ["🐱 kedi", "🐶 köpek", "🐇 tavşan"], ["Kedi, köpek ve tavşanın dört ayağı ve tüyü var.", "Kelebek ise bir böcektir ve uçar."]],
  [2, "Hangisi farklı?", "🥄 kaşık", ["✏️ kalem", "📕 kitap", "📏 cetvel"], ["Kalem, kitap ve cetvel okul eşyasıdır.", "Kaşık ise mutfakta kullanılır."]],
  [2, "☀️ Gündüz güneş görünür. Gece ne görünür?", "🌙 ay", ["🌈 gökkuşağı", "🔥 ateş", "🌻 çiçek"], ["Gece gökyüzünde ay görünür."]],
  [2, "👁️ Gözle görürüz. 👂 Kulakla ne yaparız?", "🎵 duyarız", ["👃 koklarız", "👅 tadarız", "✋ dokunuruz"], ["Göz görmeye yarar.", "Kulak da duymaya yarar."]],
  [2, "❄️ Kışın dışarıda hangisini giyeriz?", "🧥 mont", ["👕 tişört", "👡 sandalet", "👒 hasır şapka"], ["Kışın hava soğuktur.", "Mont bizi sıcak tutar."]],
  [2, "Hangisi en küçük?", "🐜 karınca", ["🐘 fil", "🐎 at", "🐕 köpek"], ["Karınca parmağımızdan bile küçüktür.", "Fil, at ve köpek ondan çok büyüktür."]],
  [2, "✏️ Kalem yazmaya yarar. ✂️ Makas neye yarar?", "📄 kesmeye", ["🎨 boyamaya", "🧴 yapıştırmaya", "🧽 silmeye"], ["Kalemle yazarız.", "Makasla da keseriz."]],
  [3, "Hangisi farklı?", "🐧 penguen", ["🦅 kartal", "🐦 serçe", "🦉 baykuş"], ["Hepsi kuştur.", "Kartal, serçe ve baykuş uçar. Penguen uçamaz."]],
  [3, "Tohum, sonra fidan, sonra ne olur?", "🌳 ağaç", ["⛰️ dağ", "🍄 mantar", "💧 su"], ["Tohumdan küçük bir fidan çıkar.", "Fidan büyüyünce ağaç olur."]],
  [3, "Buzağının annesi inek. Kuzunun annesi kim?", "🐑 koyun", ["🐐 keçi", "🐎 at", "🐕 köpek"], ["İneğin yavrusu buzağıdır.", "Koyunun yavrusu da kuzudur."]],
  [3, "Hangisi farklı?", "⛵ yelkenli", ["🚗 araba", "🚌 otobüs", "🚲 bisiklet"], ["Araba, otobüs ve bisiklet yolda gider.", "Yelkenli ise suda gider."]],
  [3, "🌅 Sabah, ☀️ öğle, sonra ne gelir?", "🌆 akşam", ["📅 dün", "🗓️ hafta", "⏰ yarın"], ["Gün sabahla başlar, öğle olur.", "Sonra akşam gelir."]],
  [3, "Hangisi hem canlıdır hem de uçar?", "🦋 kelebek", ["✈️ uçak", "🎈 balon", "🐟 balık"], ["Uçak ve balon uçar ama canlı değildir.", "Balık canlıdır ama uçmaz.", "Kelebek hem canlıdır hem uçar."]],
  [3, "Ali, Ece'den büyük. Ece, Can'dan büyük. En büyük kim?", "👦 Ali", ["👧 Ece", "🧒 Can", "❓ bilemeyiz"], ["Ali, Ece'den büyük.", "Ece de Can'dan büyük. Demek ki en büyük Ali."]],
  [3, "Bütün kediler hayvandır. Pamuk bir kedi. Pamuk nedir?", "🐾 hayvan", ["🧸 oyuncak", "🌱 bitki", "🛏️ eşya"], ["Pamuk bir kedi.", "Bütün kediler hayvandır. Öyleyse Pamuk da hayvandır."]],
  // ---- ikinci paket (sınav 6-10) ----
  [1, "Hangisi farklı?", "🎩 şapka", ["🍕 pizza", "🍔 hamburger", "🍟 patates"], ["Pizza, hamburger ve patates yiyecektir.", "Şapka ise giyilir."]],
  [1, "Hangisi farklı?", "🌹 gül", ["🐕 köpek", "🐈 kedi", "🐎 at"], ["Köpek, kedi ve at hayvandır.", "Gül ise bir bitkidir."]],
  [1, "🐶 Köpek havlar. 🐱 Kedi ne yapar?", "😺 miyavlar", ["🐶 havlar", "🐮 böğürür", "🐦 öter"], ["Köpek havlar.", "Kedi de miyavlar."]],
  [1, "🍎 Elma bir meyve. 🥕 Havuç nedir?", "🥦 sebze", ["🍌 meyve", "🥛 içecek", "🍰 tatlı"], ["Elma meyvedir.", "Havuç ise toprakta yetişen bir sebzedir."]],
  [1, "Sabah uyanmak için hangisini kullanırız?", "⏰ çalar saat", ["🧴 sabun", "🥄 kaşık", "📖 kitap"], ["Çalar saat bizi uyandırır."]],
  [1, "🚦 Kırmızı ışıkta ne yaparız?", "✋ dururuz", ["🏃 koşarız", "🚗 hızlanırız", "🎵 şarkı söyleriz"], ["Kırmızı ışık, dur demektir.", "Güvenli olmak için dururuz."]],
  [1, "Hangisi farklı?", "🧸 oyuncak ayı", ["🍫 çikolata", "🍬 şeker", "🍪 kurabiye"], ["Çikolata, şeker ve kurabiye yenir.", "Oyuncak ayı ise yenmez, onunla oynanır."]],
  [2, "✋ El tutar. 🦶 Ayak ne yapar?", "🏃 yürür", ["🎵 duyar", "👀 görür", "🤝 tutar"], ["El tutmaya yarar.", "Ayak da yürümeye yarar."]],
  [2, "Hangisi farklı?", "🥛 süt", ["🍎 elma", "🍌 muz", "🍇 üzüm"], ["Elma, muz ve üzüm meyvedir.", "Süt ise içilir."]],
  [2, "🐄 İnek ahırda yaşar. 🐟 Balık nerede yaşar?", "💧 suda", ["🌳 ağaçta", "🏠 evde", "⛰️ dağda"], ["İnek ahırda yaşar.", "Balık da suda yaşar."]],
  [2, "Elimizi yıkamak için hangisini kullanırız?", "🧼 sabun", ["🍴 çatal", "📖 kitap", "👟 ayakkabı"], ["Sabunla elimizi yıkarız."]],
  [2, "Hangisi uçamaz?", "🐘 fil", ["🦅 kartal", "🦋 kelebek", "🐝 arı"], ["Kartal, kelebek ve arı uçar.", "Fil ise uçamaz."]],
  [2, "🕐 Saate bakarak neyi öğreniriz?", "⏰ zamanı", ["🌡️ sıcaklığı", "⚖️ ağırlığı", "📏 boyu"], ["Saat zamanı gösterir.", "Sıcaklığı termometre, ağırlığı tartı, boyu cetvel gösterir."]],
  [2, "Hangisi farklı?", "🚌 otobüs", ["🐎 at", "🐪 deve", "🐘 fil"], ["At, deve ve fil hayvandır.", "Otobüs ise bir taşıttır."]],
  [2, "Kapıyı açmak için hangisini kullanırız?", "🔑 anahtar", ["🥄 kaşık", "✂️ makas", "🧦 çorap"], ["Kapıyı anahtarla açarız."]],
  [2, "🍎🍎🍎🍎🍎 5 elma var. 2 tanesini yedik. Kaç elma kaldı?", "🍎 3", ["🍎 2", "🍎 5", "🍎 7"], ["5 elmadan 2 tanesi gitti.", "5 eksi 2, 3 eder."]],
  [3, "Hangisi farklı?", "🐍 yılan", ["🐱 kedi", "🐶 köpek", "🐴 at"], ["Kedi, köpek ve atın dört ayağı var.", "Yılanın ayağı yok."]],
  [3, "🌰 Tohum, 🌳 ağaç. 🥚 Yumurta, sonra ne olur?", "🐣 civciv", ["🥛 süt", "🍞 ekmek", "🐮 inek"], ["Tohumdan ağaç çıkar.", "Yumurtadan da civciv çıkar."]],
  [3, "🐝 Arı bal yapar. 🐄 İnek süt verir. 🐔 Tavuk ne verir?", "🥚 yumurta", ["🍞 ekmek", "🍯 bal", "🧀 peynir"], ["Arı bal, inek süt verir.", "Tavuk da yumurta verir."]],
  [3, "Ayşe, Zeynep'ten uzun. Zeynep, Defne'den uzun. En kısa kim?", "👧 Defne", ["👧 Ayşe", "👧 Zeynep", "❓ bilemeyiz"], ["Uzundan kısaya sırala: Ayşe, Zeynep, Defne.", "En sonda Defne var. En kısa odur."]],
  [3, "Hangisi farklı?", "🚲 bisiklet", ["🐟 balık", "🐦 kuş", "🐕 köpek"], ["Balık, kuş ve köpek canlıdır.", "Bisiklet ise canlı değildir."]],
  [3, "🌰 Tohum, 🌱 filiz, sonra ne olur?", "🌳 ağaç", ["🏠 ev", "🐛 kurt", "⛰️ dağ"], ["Tohumdan filiz çıkar.", "Filiz büyüyünce ağaç olur."]],
  [3, "🏁 Ali, Ece'den önce bitirdi. Ece, Can'dan önce bitirdi. Kim en son bitirdi?", "👦 Can", ["👦 Ali", "👧 Ece", "❓ bilemeyiz"], ["Bitirme sırası: önce Ali, sonra Ece, sonra Can.", "En son Can bitirdi."]],
  [3, "Hangisi farklı?", "🔢 5", ["🔢 2", "🔢 4", "🔢 6"], ["2, 4 ve 6 çift sayıdır.", "5 ise tek sayıdır."]],
];

const sik = (v) => {
  const i = v.indexOf(" ");
  return { h: `<span class="emo">${v.slice(0, i)}</span>${metin(v.slice(i + 1), true)}`, k: v.slice(i + 1) };
};
const sozelK = (r, i) => {
  const [, soru, d, y, ac] = SOZEL[i];
  const not = soru.startsWith("Hangisi farklı") ? "Üçünün ortak yanını bul. Ona uymayan hangisi?" : "Soruyu bir daha dikkatle oku ve her şıkkı dene.";
  return { soru, sekil: "", dogru: sik(d), yanlis: y.map((v) => ({ ...sik(v), n: not })), ac: [...ac, "Cevap {S} şıkkı."] };
};

derle({
  tipler: TIPLER,
  dagilim: DAGILIM,
  sozelListe: SOZEL,
  sozelUret: sozelK,
  sozelEski: 24, // ilk 5 sınav yalnız ilk 24 sözel sorudan çeker
  yeniSinavBas: 5,
  tohum: (no) => 7001 + no * 613,
  alistirma: [matrisK, golgeK, sayK],
  cikti: "../docs/oyku/sorular.js",
});
