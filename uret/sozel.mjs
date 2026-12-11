// Sözel düşünme: elle yazılmış benzetme ve sınıflama soruları.
// [zorluk, soru, doğru, [yanlışlar], [açıklama]]
export const SOZEL = [
  // orta
  [1, "KİTAP – KÜTÜPHANE ilişkisi hangisinde var?", "tablo – müze", ["kalem – silgi", "yazar – roman", "okul – öğrenci"],
    ["Kitaplar kütüphanede bulunur ve korunur.", "Tablolar da müzede bulunur ve korunur."]],
  [1, "KUŞ – YUVA gibi: ARI – ?", "kovan", ["bal", "çiçek", "kanat"],
    ["Kuşun evi yuvadır.", "Arının evi kovandır. Bal ise arının yaptığı şeydir, evi değildir."]],
  [1, "Hangisi diğerlerinden farklıdır?", "patates", ["elma", "armut", "kiraz"],
    ["Elma, armut ve kiraz ağaçta yetişen meyvelerdir.", "Patates toprağın altında yetişir."]],
  [1, "ELDİVEN – EL gibi: ÇORAP – ?", "ayak", ["ayakkabı", "bacak", "yün"],
    ["Eldiven ele giyilir.", "Çorap da ayağa giyilir."]],
  [1, "DOKTOR – HASTANE gibi: ÖĞRETMEN – ?", "okul", ["öğrenci", "ders", "tahta"],
    ["Doktor hastanede çalışır. Burada kişi ile çalıştığı yer eşleşiyor.", "Öğretmen okulda çalışır."]],
  [1, "Hangisi diğerlerinden farklıdır?", "motosiklet", ["gemi", "kayık", "yelkenli"],
    ["Gemi, kayık ve yelkenli suda gider.", "Motosiklet karada gider."]],
  // zor
  [2, "GÜN – HAFTA ilişkisi hangisinde var?", "ay – yıl", ["saat – kol saati", "yaz – mevsim", "gece – gündüz"],
    ["Gün, haftanın bir parçasıdır ve günler bir araya gelince hafta olur.", "Aylar bir araya gelince yıl olur."]],
  [2, "TERMOMETRE – SICAKLIK gibi: CETVEL – ?", "uzunluk", ["kalem", "defter", "ağırlık"],
    ["Termometre sıcaklığı ölçer. Her araç, ölçtüğü şeyle eşleşiyor.", "Cetvel uzunluğu ölçer."]],
  [2, "Hangisi diğerlerinden farklıdır?", "ressam", ["keman", "flüt", "davul"],
    ["Keman, flüt ve davul birer çalgıdır.", "Ressam ise resim yapan kişidir."]],
  [2, "TOHUM – FİDAN – AĞAÇ sıralaması gibi olan hangisi?", "yumurta – civciv – tavuk", ["tavuk – yumurta – civciv", "dal – yaprak – kök", "bulut – yağmur – şemsiye"],
    ["Tohum büyüyüp fidan, fidan büyüyüp ağaç olur.", "Yumurtadan civciv çıkar, civciv büyüyüp tavuk olur. Sıra da doğru olmalı."]],
  [2, "ÇATI – EV gibi: KAPAK – ?", "tencere", ["yemek", "mutfak", "kaşık"],
    ["Çatı evin üstünü örter.", "Kapak da tencerenin üstünü örter."]],
  [2, "Hangisi diğerlerinden farklıdır?", "yarasa", ["serçe", "kartal", "güvercin"],
    ["Dördü de uçar, o yüzden uçmak ayırt etmez.", "Serçe, kartal ve güvercin kuştur. Yarasa memelidir, yavrusunu süt ile besler."]],
  // çok zor
  [3, "AÇ – YEMEK ilişkisi hangisinde var?", "yorgun – uyku", ["tok – sofra", "soğuk – buz", "susuz – bardak"],
    ["Aç olan kişinin ihtiyacı yemektir.", "Yorgun olan kişinin ihtiyacı uykudur.", "Bardak su içmeye yarar ama susuzluğu su giderir."]],
  [3, "KELİME – CÜMLE – PARAGRAF gibi büyüyen sıra hangisi?", "harf – hece – kelime", ["kelime – hece – harf", "kitap – sayfa – satır", "kalem – defter – çanta"],
    ["Küçük parçalar birleşip daha büyük parçayı oluşturuyor.", "Harfler heceyi, heceler kelimeyi oluşturur."]],
  [3, "PUSULA – YÖN gibi: TAKVİM – ?", "tarih", ["saat", "duvar", "yaprak"],
    ["Pusula bize yönü gösterir.", "Takvim bize tarihi gösterir. Saati ise saat gösterir."]],
  [3, "Hangisi diğerlerinden farklıdır?", "küp", ["kare", "üçgen", "daire"],
    ["Kare, üçgen ve daire düz şekillerdir, kâğıda çizilir.", "Küp ise içi olan, elinle tutabileceğin bir cisimdir."]],
  [3, "CÖMERT – CİMRİ ilişkisi hangisinde var?", "cesur – korkak", ["çalışkan – gayretli", "mutlu – sevinçli", "hızlı – araba"],
    ["Cömert ile cimri zıt anlamlıdır.", "Cesur ile korkak da zıt anlamlıdır. Diğer ikililer ya eş anlamlı ya da farklı bir ilişki."]],
  [3, "“Bütün kuşların tüyü vardır. Pamuk bir kuştur.” Buna göre hangisi kesin doğrudur?", "Pamuk'un tüyü vardır.", ["Tüyü olan herkes kuştur.", "Pamuk uçabilir.", "Pamuk beyaz renklidir."],
    ["Cümlelerde yazmayan şeyi kendimiz eklememeliyiz.", "Her kuşun tüyü olduğuna ve Pamuk kuş olduğuna göre, Pamuk'un tüyü vardır.", "Uçtuğu ya da rengi hakkında hiçbir bilgi yok."]],
  [2, "KALEM – YAZMAK gibi: MAKAS – ?", "kesmek", ["yapıştırmak", "kâğıt", "boyamak"],
    ["Kalem yazmaya yarar.", "Makas da kesmeye yarar. Araç ile yaptığı iş eşleşiyor."]],
  [2, "KUZU – KOYUN gibi: TAY – ?", "at", ["inek", "keçi", "eşek"],
    ["Kuzu, koyunun yavrusudur.", "Tay da atın yavrusudur."]],
  [2, "Hangisi diğerlerinden farklıdır?", "salı", ["ocak", "mart", "nisan"],
    ["Ocak, mart ve nisan ay adıdır.", "Salı ise gün adıdır."]],
  [2, "SABAH – AKŞAM ilişkisi hangisinde var?", "giriş – çıkış", ["kapı – pencere", "okul – ders", "kış – kar"],
    ["Sabah ile akşam birbirinin karşıtıdır.", "Giriş ile çıkış da karşıttır."]],
  [2, "ORMAN – AĞAÇ gibi: SÜRÜ – ?", "koyun", ["çoban", "ağıl", "ot"],
    ["Orman ağaçlardan oluşur.", "Sürü de koyunlardan oluşur. Çoban sürüyü güder ama sürünün parçası değildir."]],
  [3, "Hangisi diğerlerinden farklıdır?", "pamuk", ["demir", "bakır", "altın"],
    ["Demir, bakır ve altın madendir.", "Pamuk ise bitkiden elde edilir."]],
  [3, "“Elif, Can'dan önce uyudu. Can, Ada'dan önce uyudu.” Buna göre hangisi kesin doğrudur?", "Elif, Ada'dan önce uyudu.", ["Ada herkesten önce uyudu.", "Can en son uyudu.", "Elif en son uyudu."],
    ["Sırayı çiz: önce Elif, sonra Can, sonra Ada.", "Demek ki Elif, Ada'dan önce uyudu."]],
  [3, "AĞAÇ – KÂĞIT gibi: BUĞDAY – ?", "un", ["tarla", "başak", "çiftçi"],
    ["Ağaçtan kâğıt yapılır. Ham madde ile ondan yapılan şey eşleşiyor.", "Buğdaydan da un yapılır."]],
  [3, "İĞNE – TERZİ gibi: FIRÇA – ?", "ressam", ["boya", "tuval", "resim"],
    ["İğneyi terzi kullanır. Araç ile onu kullanan kişi eşleşiyor.", "Fırçayı da ressam kullanır."]],
  [3, "Hangisi diğerlerinden farklıdır?", "balina", ["köpek balığı", "hamsi", "palamut"],
    ["Hepsi denizde yaşar.", "Köpek balığı, hamsi ve palamut balıktır. Balina memelidir, yavrusunu sütle besler."]],
  [3, "KÖK – AĞAÇ gibi: TEMEL – ?", "bina", ["duvar", "çatı", "taş"],
    ["Kök ağacı alttan tutar.", "Temel de binayı alttan tutar."]],
  [3, "“Sepetteki bütün meyveler sarıdır.” Buna göre hangisi kesin doğrudur?", "Sepette kırmızı meyve yoktur.", ["Bütün sarı meyveler sepettedir.", "Sepette yalnız muz vardır.", "Sarı olan her şey meyvedir."],
    ["Cümle yalnız sepettekileri anlatıyor.", "Sepettekilerin hepsi sarı olduğuna göre içinde kırmızı meyve olamaz."]],
  [3, "METRE – SANTİMETRE ilişkisi hangisinde var?", "saat – dakika", ["kilo – terazi", "saat – akrep", "litre – süt"],
    ["Metre büyük ölçü, santimetre onun küçük parçasıdır.", "Saat büyük ölçü, dakika onun küçük parçasıdır."]],
];

import { metin } from "./ortak.mjs";
export function sozel(r, i) {
  const [, soru, d, y, ac] = SOZEL[i];
  const not = soru.startsWith("Hangisi diğer") ? "Üç tanesinin ortak yanını bul. Ona uymayan hangisi?"
    : soru.startsWith("“") ? "Cümlelerde yazmayan bir şeyi eklemiş olabilirsin."
    : "Önce verilen sözcükler arasındaki bağı bir cümleyle söyle, sonra bu şıkta dene.";
  return {
    soru, sekil: "",
    dogru: { h: metin(d, true), k: d },
    yanlis: y.map((v) => ({ h: metin(v, true), k: v, n: not })),
    ac: [...ac, "Cevap {S} şıkkı."],
  };
}
