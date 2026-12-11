"use strict";
(() => {
  const SINAVLAR = window.SINAVLAR;
  const AYAR = window.AYAR; // her çocuğun sayfası kendi ayarını verir (index.html)
  const ekran = document.getElementById("ekran");
  const HARF = ["A", "B", "C", "D"];
  const SURE = AYAR.sure;
  const ALAN = {
    sekil: ["Şekil mantığı", "Matris ve örüntüde her özelliği tek tek izleyin: şekil, renk, sayı, yön. Evde düğme, boncuk ve renkli kâğıtla örüntü kurup devam ettirmesini isteyin."],
    uzam: ["Şekli zihinde çevirme", "Gerçek kâğıdı katlayıp delin ve açmadan önce tahmin ettirin. Küp şekerlerle yapı kurup saydırın. Ayna ile oynayın."],
    sayi: ["Sayılarla düşünme", "Çocuğunuz sayılar arasındaki farkı yazsın. Mutfak terazisi ve Lego ile “biri kaç tane eder” oyunu oynayın."],
    mantik: ["Mantık yürütme", "Çocuğunuz ipuçlarını aklında tutmaya çalışmasın; sıra ya da küçük tablo çizsin. Cevabı bulunca “neden?” diye sorun."],
    sozel: ["Sözel düşünme", "İki sözcük arasındaki bağı tek cümleyle söyletin. Her gün birlikte kitap okuyup yeni sözcükleri konuşun."],
    dikkat: ["Dikkat ve hafıza", "Eşleştirme (hafıza) kartı oynayın. Bir tepsideki eşyaları gösterip kapatın, hatırlamasını isteyin."],
  };
  const ANAHTAR = AYAR.anahtar;

  let kayit = { sureli: true, sinav: {} };
  try { kayit = { ...kayit, ...JSON.parse(localStorage.getItem(ANAHTAR) || "{}") }; } catch { /* bozuk kayıt: sıfırdan başla */ }
  const sakla = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch { /* gizli sekme: kayıt tutulmaz */ } };

  let zamanlayici = null;
  let asim = 0; // üst üste süre aşımı
  let ses = null;
  const durdur = () => {
    clearInterval(zamanlayici);
    if (ses) ses.pause();
    if (window.speechSynthesis) speechSynthesis.cancel();
  };
  const ciz = (html) => { ekran.innerHTML = html; window.scrollTo(0, 0); };
  const tikla = (secici, fn) => ekran.querySelectorAll(secici).forEach((el) => el.addEventListener("click", () => fn(el)));

  /* ---------- tablete uygulama olarak kurma ---------- */
  const kurulu = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  let kurulum = null;
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    kurulum = e;
    if (ekran.querySelector(".kartlar")) anaSayfa();
  });
  addEventListener("appinstalled", () => { kurulum = null; });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => { /* kurulamasa da sayfa çalışır */ });

  const kurKutusu = () => (kurulu() ? "" : `${kurulum ? '<div class="sira"><button class="dugme" id="kur">📲 Tablete uygulama olarak kur</button></div>' : ""}
    <details><summary>📲 Tablete uygulama gibi nasıl kurulur?</summary><ul>
      <li><b>Android tablet:</b> bu sayfayı Chrome’da açın, sağ üstteki ⋮ menüsünden “Uygulamayı yükle” ya da “Ana ekrana ekle”ye dokunun.</li>
      <li><b>iPad:</b> bu sayfayı Safari’de açın, Paylaş simgesine (kareden çıkan ok) dokunup “Ana Ekrana Ekle”yi seçin.</li>
      <li>Sonra hep ana ekrandaki simgeden açın; böylece kaldığı yer kaybolmaz.</li>
    </ul></details>`);

  /* ---------- ana sayfa ---------- */
  const yanlislar = (n) => SINAVLAR[n].map((_, i) => i).filter((i) => kayit.sinav[n].cevap[i] !== SINAVLAR[n][i].d);

  function anaSayfa() {
    durdur();
    deneme = null;
    const kartlar = SINAVLAR.map((s, n) => {
      const k = kayit.sinav[n];
      let durum = "";
      if (k?.bitti) durum = `<em>${s.length - yanlislar(n).length} / ${s.length} doğru</em>`;
      else if (k && k.i > 0) durum = `<em class="yarim">Devam et: ${k.i + 1}. soru</em>`;
      const seviye = AYAR.seviye[n];
      return `<button class="kart" data-n="${n}"><b>Sınav ${n + 1}</b><span>${s.length} soru · ${seviye}</span>${durum}</button>`;
    }).join("");
    ciz(`<h1>🧩 ${AYAR.baslik}</h1>
      <p class="alt">Bir sınav seç. Cevaba dokununca sıradaki soru gelir.</p>
      <div class="kartlar">${kartlar}</div>
      <label class="ayar"><input type="checkbox" id="sureli" ${kayit.sureli ? "checked" : ""}> Süre olsun (gerçek sınavda her sorunun süresi var)</label>
      <details><summary>Anne ve babalar için</summary>
        <ul>
          <li>Bu sorular <b>resmî MEB soruları değildir</b>; benzer tiplerde hazırlanmış alıştırmalardır. MEB tablet sınavının sorularını yayımlamaz.</li>
          ${AYAR.veli.map((m) => `<li>${m}</li>`).join("")}
          <li>Yorulunca “Çık”a dokunun; sonra kaldığı yerden devam eder.</li>
          <li>Sınav bitince yanlışları birlikte dinleyin. “Neden bunu seçtin?” diye sorun.</li>
          <li>Puana değil, düşünme yoluna önem verin. “Kazanman lazım” demeyin.</li>
          <li>Sonuç ekranı hangi alanda çalışmak gerektiğini gösterir.</li>
        </ul>
      </details>
      ${kurKutusu()}
      <p class="not">Kayıtlar yalnız bu tablette tutulur; hiçbir yere gönderilmez.</p>`);
    tikla("#kur", () => { kurulum.prompt(); kurulum = null; });
    document.getElementById("sureli").addEventListener("change", (e) => { kayit.sureli = e.target.checked; sakla(); });
    tikla(".kart", (el) => ac(Number(el.dataset.n)));
  }

  function ac(n) {
    const k = kayit.sinav[n];
    if (k?.bitti) return sonuc(n);
    if (!k) kayit.sinav[n] = { i: 0, cevap: [], bitti: false };
    if (!kayit.sinav[n].i) return yonerge(n);
    soru(n);
  }

  /* ---------- yönerge ve alıştırma (puansız) ---------- */
  let deneme = null;
  function yonerge(n) {
    durdur();
    ciz(`<div class="soru"><p class="metin">Nasıl oynanır?</p>
      <ul class="ipucu"><li>Soruyu oku, resme dikkatle bak.</li><li>Doğru şıkka bir kez dokun.</li><li>Sıradaki soru kendiliğinden gelir, geri dönülmez.</li><li>Sağ üstte sayı görünürse süre bitmek üzere.</li></ul></div>
      <div class="sira"><button class="dugme" id="alis">Alıştırma yap (3 soru)</button><button class="dugme acik" id="atla">Doğrudan sınava başla</button><button class="dugme acik" id="ana">Ana sayfa</button></div>`);
    tikla("#alis", () => alistirma(n, 0));
    tikla("#atla", () => soru(n));
    tikla("#ana", anaSayfa);
  }
  function alistirma(n, i) {
    durdur();
    const q = window.ALISTIRMA[i];
    deneme = q;
    ciz(`<div class="ust"><button class="cik">Çık</button><span class="no">Alıştırma ${i + 1} / 3 (puansız)</span></div>
      ${soruKutusu(q)}
      <div class="secenekler">${q.sec.map((s, j) => `<button class="sec" data-j="${j}"><span class="harf">${HARF[j]}</span>${s.h}</button>`).join("")}</div>
      <div class="anlatim gizli"></div><div class="sira"></div>`);
    tikla(".cik", anaSayfa);
    tikla(".sec", (el) => {
      if (!ekran.querySelector(".anlatim.gizli")) return;
      const j = Number(el.dataset.j);
      ekran.querySelector(`.sec[data-j="${q.d}"]`).classList.add("dogru");
      if (j !== q.d) el.classList.add("yanlis");
      const kutu = ekran.querySelector(".anlatim");
      kutu.classList.remove("gizli");
      kutu.innerHTML = `<p><b>${j === q.d ? "Aferin, doğru! 🌟" : "Bu değil, birlikte bakalım."}</b></p>${q.ac.map((p) => `<p>${p}</p>`).join("")}`;
      ekran.querySelector(".sira").innerHTML = `<button class="dugme" id="sonraki">${i < 2 ? "Sıradaki alıştırma ›" : "Sınava başla ›"}</button>`;
      tikla("#sonraki", () => {
        if (i < 2) return alistirma(n, i + 1);
        deneme = null;
        ciz(`<div class="soru"><p class="metin">Sınav ${n + 1} başlıyor. Başarılar! 🍀</p></div><div class="sira"><button class="dugme" id="hadi">Başla ›</button></div>`);
        tikla("#hadi", () => soru(n));
      });
    });
  }

  /* ---------- sınav ---------- */
  function ilerle(n, cevap) {
    const k = kayit.sinav[n];
    k.cevap[k.i] = cevap;
    if (k.i + 1 >= SINAVLAR[n].length) {
      k.bitti = true;
      sakla();
      return sonuc(n);
    }
    k.i++;
    sakla();
    soru(n);
  }

  function ezberGoster(q, devam) {
    let kalan = q.ezber.sn;
    ciz(`<div class="ezber soru"><p class="metin">👀 Dikkatle bak ve aklında tut!</p><div class="gorsel">${q.ezber.h}</div><p class="kalan">${kalan}</p></div>`);
    zamanlayici = setInterval(() => {
      kalan--;
      if (kalan <= 0) { clearInterval(zamanlayici); return devam(); }
      ekran.querySelector(".kalan").textContent = kalan;
    }, 1000);
  }

  const ikili = (q) => (q.tip === "sifre" || q.tip === "hafiza" ? " iki" : "");
  const ustBar = (sira, toplam, z, sag) => `<div class="ust"><button class="cik">Çık</button>
    <div class="cubuk"><i style="width:${(100 * sira) / toplam}%"></i></div>
    <span class="no">${sira + 1} / ${toplam}</span>${z ? `<span class="yildiz">${"★".repeat(z)}${"☆".repeat(3 - z)}</span>` : ""}${sag}</div>`;
  const soruKutusu = (q) => `<div class="soru"><p class="metin">${q.soru}</p><div class="gorsel">${q.sekil || ""}</div></div>`;

  function soru(n, ezberGecildi) {
    durdur();
    const k = kayit.sinav[n];
    const q = SINAVLAR[n][k.i];
    if (q.ezber && !ezberGecildi) return ezberGoster(q, () => soru(n, true));
    let kalan = SURE[q.z];
    // gerçek sınavdaki gibi: zorluk gösterilmez, süre yalnız son 10 saniyede sağ üstte çıkar
    ciz(`${ustBar(k.i, SINAVLAR[n].length, 0, kayit.sureli ? `<span class="saat"></span>` : "")}
      ${soruKutusu(q)}
      <div class="secenekler${ikili(q)}">${q.sec.map((s, j) => `<button class="sec" data-j="${j}"><span class="harf">${HARF[j]}</span>${s.h}</button>`).join("")}</div>
      <button class="dugme acik bos-gec">Boş bırak, geç</button>`);
    // çift dokunma sonraki soruyu yanlışlıkla işaretlemesin
    let kilit = true;
    setTimeout(() => { kilit = false; }, 350);
    const sec = (cevap, el) => {
      if (kilit) return;
      asim = 0;
      kilit = true;
      clearInterval(zamanlayici);
      if (el) el.classList.add("secildi");
      setTimeout(() => { if (el ? el.isConnected : true) ilerle(n, cevap); }, el ? 450 : 0);
    };
    tikla(".sec", (el) => sec(Number(el.dataset.j), el));
    tikla(".bos-gec", () => sec(null));
    tikla(".cik", anaSayfa);

    if (kayit.sureli) {
      zamanlayici = setInterval(() => {
        kalan--;
        const s = ekran.querySelector(".saat");
        s.textContent = kalan <= 10 ? kalan : "";
        if (kalan <= 0) {
          clearInterval(zamanlayici);
          if (++asim >= 2) return duraklat(n);
          kilit = false;
          ilerle(n, null);
        }
      }, 1000);
    }
  }

  function duraklat(n) {
    durdur();
    ciz(`<div class="soru"><p class="metin">Ara verdik. Hazır olunca devam et.</p></div>
      <div class="sira"><button class="dugme" id="devam">Devam et ›</button><button class="dugme acik" id="ana">Ana sayfa</button></div>`);
    tikla("#devam", () => { asim = 0; soru(n); });
    tikla("#ana", anaSayfa);
  }

  /* ---------- sonuç ---------- */
  function sonuc(n) {
    durdur();
    const s = SINAVLAR[n], k = kayit.sinav[n];
    const yan = yanlislar(n);
    const bos = yan.filter((i) => k.cevap[i] === null || k.cevap[i] === undefined).length;
    const dogru = s.length - yan.length;
    const alan = {};
    s.forEach((q, i) => {
      const a = (alan[q.alan] ||= { d: 0, t: 0 });
      a.t++;
      if (k.cevap[i] === q.d) a.d++;
    });
    const sirali = Object.entries(alan).sort((x, y) => x[1].d / x[1].t - y[1].d / y[1].t);
    const zayif = sirali.slice(0, 2).filter(([, v]) => v.d < v.t);
    const mesaj = dogru / s.length >= 0.8 ? `Harika düşündün, ${AYAR.ad}! 🌟` : dogru / s.length >= 0.55 ? `Güzel gidiyorsun, ${AYAR.ad}! 👏` : `Denemen çok değerli, ${AYAR.ad}. Birlikte bakalım! 💪`;
    ciz(`<div class="sonuc"><h2>Sınav ${n + 1} bitti</h2><p class="puan">${dogru} / ${s.length}</p><p class="metin">${mesaj}</p>
      <p>${yan.length - bos} yanlış · ${bos} boş</p>
      <div class="alanlar">${sirali.map(([a, v]) => `<div class="alan"><p><span>${ALAN[a][0]}</span><span>${v.d} / ${v.t}</span></p><div class="cubuk"><i style="width:${(100 * v.d) / v.t}%"></i></div></div>`).join("")}</div>
      ${zayif.length ? `<div class="oneri"><b>En çok çalışılacak alanlar (anne-baba için):</b>${zayif.map(([a]) => `<p><b>${ALAN[a][0]}:</b> ${ALAN[a][1]}</p>`).join("")}</div>` : ""}
      <div class="sira">${yan.length ? `<button class="dugme" id="coz">🔊 Yanlışları birlikte çözelim (${yan.length})</button>` : ""}
      <button class="dugme acik" id="tekrar">Baştan çöz</button><button class="dugme acik" id="ana">Ana sayfa</button></div></div>`);
    tikla("#coz", () => anlat(n, yan, 0));
    tikla("#ana", anaSayfa);
    tikla("#tekrar", () => {
      if (!confirm("Bu sınavın cevapları silinsin mi?")) return;
      kayit.sinav[n] = { i: 0, cevap: [], bitti: false };
      sakla();
      soru(n);
    });
  }

  /* ---------- yanlışların anlatımı ---------- */
  function cihazSesi(q) {
    if (!window.speechSynthesis) return;
    const el = document.createElement("div");
    el.innerHTML = q.ac.join(" ");
    const u = new SpeechSynthesisUtterance(el.textContent);
    u.lang = "tr-TR";
    u.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }
  function oku(q) {
    if (!ses) ses = new Audio();
    if (window.speechSynthesis) speechSynthesis.cancel();
    ses.onerror = () => cihazSesi(q);
    ses.src = `ses/${q.id}.mp3`;
    ses.play().catch(() => { /* otomatik çalma engellendi: "Tekrar dinle" düğmesi var */ });
  }

  function anlat(n, liste, sira) {
    durdur();
    const i = liste[sira], q = SINAVLAR[n][i];
    const secilen = kayit.sinav[n].cevap[i];
    const secenekler = q.sec.map((s, j) => {
      const sinif = j === q.d ? "dogru" : j === secilen ? "yanlis" : "";
      const etiket = j === q.d ? "✓ Doğru cevap" : j === secilen ? "✗ Senin cevabın" : "";
      return `<div class="sec ${sinif}"><span class="harf">${HARF[j]}</span>${s.h}${etiket ? `<span class="etiket">${etiket}</span>` : ""}</div>`;
    }).join("");
    const neden = secilen === null || secilen === undefined ? "Bu soruyu boş bırakmıştın. Şimdi birlikte bakalım." : q.sec[secilen].n;
    ciz(`${ustBar(sira, liste.length, q.z, "")}
      <p class="alt">${i + 1}. soru · ${q.tipAd}</p>
      ${soruKutusu(q)}
      ${q.ezber ? `<div class="soru" style="margin-top:12px"><p>Gösterilen buydu:</p><div class="gorsel">${q.ezber.h}</div></div>` : ""}
      <div class="secenekler${ikili(q)}">${secenekler}</div>
      <div class="anlatim"><button class="dinle">🔊 Tekrar dinle</button>
        ${neden ? `<p class="neden">${neden}</p>` : ""}
        ${q.coz ? `<div class="gorsel">${q.coz}</div>` : ""}
        ${q.ac.map((p) => `<p>${p}</p>`).join("")}</div>
      <div class="sira"><button class="dugme acik" id="geri" ${sira ? "" : "disabled"}>‹ Önceki</button>
      <button class="dugme" id="ileri">${sira + 1 < liste.length ? "Anladım, sıradaki ›" : "Bitirdim ✓"}</button></div>`);
    tikla(".dinle", () => oku(q));
    tikla("#geri", () => anlat(n, liste, sira - 1));
    tikla("#ileri", () => (sira + 1 < liste.length ? anlat(n, liste, sira + 1) : sonuc(n)));
    tikla(".cik", () => sonuc(n));
    oku(q);
  }

  anaSayfa();
})();
