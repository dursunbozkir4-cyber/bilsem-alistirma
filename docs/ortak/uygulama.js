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
  try {
    const ham = localStorage.getItem(ANAHTAR);
    try { if (ham && !localStorage.getItem(ANAHTAR + "-yedek")) localStorage.setItem(ANAHTAR + "-yedek", ham); } catch { /* yer yoksa yedeksiz devam */ }
    kayit = { ...kayit, ...JSON.parse(ham || "{}") };
  } catch { /* bozuk kayıt: sıfırdan başla */ }
  // k: süren çözüm (i, cevap, bitti, gorulen, kalan) + gecmis: biten her çözüm, silinmedikçe durur
  const yeniKayit = () => ({ i: 0, cevap: [], bitti: false, gorulen: {}, kalan: {}, gecmis: [] });
  for (const k of Object.values(kayit.sinav)) {
    k.gorulen ||= Object.fromEntries(k.cevap.map((_, i) => [i, true]));
    k.kalan ||= {};
    k.gecmis ||= k.bitti ? [{ t: null, cevap: k.cevap.slice() }] : []; // eski sürümde biten sınav = 1. deneme
  }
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

  /* ---------- hesap ---------- */
  const bosMu = (c) => c === null || c === undefined;
  const sayim = (n, cevap) => {
    const x = { dogru: 0, yanlis: [], bos: [] };
    SINAVLAR[n].forEach((q, i) => {
      if (cevap[i] === q.d) x.dogru++;
      else (bosMu(cevap[i]) ? x.bos : x.yanlis).push(i);
    });
    return x;
  };
  const hatalar = (x) => [...x.yanlis, ...x.bos].sort((a, b) => a - b);
  const tumu = (n) => SINAVLAR[n].map((_, i) => i);
  const rozet = (x) => `<span class="rozet d">✓ ${x.dogru} doğru</span><span class="rozet y">✗ ${x.yanlis.length} yanlış</span>${x.bos.length ? `<span class="rozet b">○ ${x.bos.length} boş</span>` : ""}`;
  const tarih = (t) => (t ? new Date(t).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "tarih kaydı yok");
  const suruyor = (k) => !!k && !k.bitti && (k.i > 0 || k.cevap.length > 0);
  const alanSayimi = (n, cevap, alan = {}) => {
    SINAVLAR[n].forEach((q, i) => {
      const a = (alan[q.alan] ||= { d: 0, t: 0 });
      a.t++;
      if (cevap[i] === q.d) a.d++;
    });
    return alan;
  };
  const alanCubuklari = (alan) => Object.entries(alan).sort((x, y) => x[1].d / x[1].t - y[1].d / y[1].t)
    .map(([a, v]) => `<div class="alan"><p><span>${ALAN[a][0]}</span><span>${v.d} / ${v.t}</span></p><div class="cubuk"><i style="width:${(100 * v.d) / v.t}%"></i></div></div>`).join("");

  function gonder(metin) {
    const kopyala = () => (navigator.clipboard ? navigator.clipboard.writeText(metin).then(() => alert("Sonuç kopyalandı. WhatsApp’a yapıştırabilirsiniz.")) : Promise.reject())
      .catch(() => prompt("Metni kopyalayın:", metin));
    if (navigator.share) navigator.share({ text: metin }).catch((e) => { if (e.name !== "AbortError") kopyala(); });
    else kopyala();
  }
  const rapor = (n, x) => {
    const d = kayit.sinav[n].gecmis[x], p = sayim(n, d.cevap);
    const liste = (l) => (l.length ? l.map((i) => `${i + 1} (${SINAVLAR[n][i].tipAd})`).join(", ") : "yok");
    return [`${AYAR.ad} · Sınav ${n + 1} · ${x + 1}. deneme (${tarih(d.t)}${d.bakildi ? ", önce anlatıma bakılmıştı" : ""})`,
      `${SINAVLAR[n].length} soru: ${p.dogru} doğru, ${p.yanlis.length} yanlış, ${p.bos.length} boş`,
      `Yanlış: ${liste(p.yanlis)}`, `Boş: ${liste(p.bos)}`,
      ...Object.entries(alanSayimi(n, d.cevap)).map(([a, v]) => `${ALAN[a][0]}: ${v.d}/${v.t}`)].join("\n");
  };

  /* ---------- ana sayfa ---------- */
  function anaSayfa() {
    durdur();
    deneme = null;
    const kartlar = SINAVLAR.map((s, n) => {
      const k = kayit.sinav[n];
      let durum = (k?.gecmis || []).map((d, x) => `<span class="deneme-satiri"><b>${x + 1}. deneme</b>${rozet(sayim(n, d.cevap))}</span>`).join("");
      if (suruyor(k)) durum += `<em class="yarim">Devam et: ${k.i + 1}. soru</em>`;
      const seviye = AYAR.seviye[n];
      return `<button class="kart" data-n="${n}"><b>Sınav ${n + 1}</b><span>${s.length} soru · ${seviye}</span>${durum}</button>`;
    }).join("");
    const biten = Object.values(kayit.sinav).some((k) => k.gecmis.length);
    ciz(`<h1>🧩 ${AYAR.baslik}</h1>
      <p class="alt">Bir sınav seç. Cevaba dokununca sıradaki soru gelir.</p>
      ${biten ? '<div class="sira ust-sira"><button class="dugme acik" id="hepsi">📊 Tüm sonuçlar</button></div>' : ""}
      <div class="kartlar">${kartlar}</div>
      <label class="ayar"><input type="checkbox" id="sureli" ${kayit.sureli ? "checked" : ""}> Süre olsun (gerçek sınavda her sorunun süresi var)</label>
      <details><summary>Anne ve babalar için</summary>
        <ul>
          <li>Bu sorular <b>resmî MEB soruları değildir</b>; benzer tiplerde hazırlanmış alıştırmalardır. MEB tablet sınavının sorularını yayımlamaz.</li>
          ${AYAR.veli.map((m) => `<li>${m}</li>`).join("")}
          <li>Yorulunca “Çık”a dokunun; sonra kaldığı yerden devam eder.</li>
          <li>Her çözüm ayrı saklanır; <b>1. deneme</b> gerçek düzeyi gösterir. Sayılmasını istemediğiniz denemeyi sınavın sayfasından silebilirsiniz.</li>
          <li>Cevapları görmek için sınavı yeniden çözmeyin: sınava dokunup anlatımı açın.</li>
          <li>Sınav bitince yanlışları birlikte dinleyin. “Neden bunu seçtin?” diye sorun.</li>
          <li>Puana değil, düşünme yoluna önem verin. “Kazanman lazım” demeyin.</li>
          <li>Sonuç ekranı hangi alanda çalışmak gerektiğini gösterir.</li>
        </ul>
      </details>
      ${kurKutusu()}
      <p class="not">Kayıtlar yalnız bu tablette tutulur; siz “Sonucu gönder”e dokunmadıkça hiçbir yere gönderilmez.</p>`);
    tikla("#kur", () => { kurulum.prompt(); kurulum = null; });
    tikla("#hepsi", tumSonuclar);
    document.getElementById("sureli").addEventListener("change", (e) => { kayit.sureli = e.target.checked; sakla(); });
    tikla(".kart", (el) => ac(Number(el.dataset.n)));
  }

  function ac(n) {
    if (kayit.sinav[n]?.gecmis.length) return sinavSayfasi(n);
    const k = (kayit.sinav[n] ||= yeniKayit());
    if (!suruyor(k)) return yonerge(n);
    soru(n);
  }

  /* ---------- çözülmüş sınavın sayfası ---------- */
  function sinavSayfasi(n) {
    durdur();
    const k = kayit.sinav[n];
    if (!k?.gecmis.length) return anaSayfa();
    const satirlar = k.gecmis.map((d, x) => {
      const p = sayim(n, d.cevap), h = hatalar(p).length;
      return `<div class="deneme-kutu"><p><b>${x + 1}. deneme</b> <small>${tarih(d.t)}${d.bakildi ? " · önce anlatıma bakılmıştı" : ""}</small></p><p>${rozet(p)}</p>
        <div class="sira"><button class="dugme acik gor" data-x="${x}">Sonucu gör</button>
        ${h ? `<button class="dugme anl" data-x="${x}">🔊 Yanlış ve boş soruların anlatımı (${h})</button>` : ""}
        <button class="sil" data-x="${x}">Bu denemeyi sil</button></div></div>`;
    }).join("");
    ciz(`<div class="sonuc"><h2>Sınav ${n + 1}</h2>${satirlar}
      <div class="sira"><button class="dugme" id="tum">🔊 Tüm soruların anlatımı</button>
      <button class="dugme acik" id="coz-yeni">${suruyor(k) ? `Devam et (${k.i + 1}. soru)` : "Yeniden çöz"}</button>
      <button class="dugme acik" id="ana">Ana sayfa</button></div></div>`);
    tikla(".gor", (el) => sonuc(n, Number(el.dataset.x)));
    tikla(".anl", (el) => {
      const d = k.gecmis[Number(el.dataset.x)];
      anlat(n, hatalar(sayim(n, d.cevap)), 0, d.cevap, () => sinavSayfasi(n));
    });
    tikla(".sil", (el) => {
      const x = Number(el.dataset.x);
      if (!confirm(`${x + 1}. deneme silinsin mi? Geri alınamaz.`)) return;
      k.gecmis.splice(x, 1);
      if (!k.gecmis.length && !suruyor(k)) delete kayit.sinav[n];
      sakla();
      sinavSayfasi(n);
    });
    tikla("#tum", () => anlat(n, tumu(n), 0, k.gecmis[0].cevap, () => sinavSayfasi(n)));
    tikla("#coz-yeni", () => {
      if (!suruyor(k)) { Object.assign(k, { i: 0, cevap: [], bitti: false, gorulen: {}, kalan: {} }); sakla(); }
      soru(n);
    });
    tikla("#ana", anaSayfa);
  }

  function tumSonuclar() {
    durdur();
    const alan = {}, satir = [], metin = [`${AYAR.ad} · tüm sonuçlar`];
    SINAVLAR.forEach((s, n) => {
      const g = kayit.sinav[n]?.gecmis || [];
      if (!g.length) return;
      alanSayimi(n, g[0].cevap, alan);
      satir.push(`<div class="deneme-kutu"><p><b>Sınav ${n + 1}</b></p>${g.map((d, x) => `<p><small>${x + 1}. deneme</small> ${rozet(sayim(n, d.cevap))}</p>`).join("")}</div>`);
      g.forEach((d, x) => { const p = sayim(n, d.cevap); metin.push(`Sınav ${n + 1}, ${x + 1}. deneme: ${p.dogru} doğru, ${p.yanlis.length} yanlış, ${p.bos.length} boş`); });
    });
    Object.entries(alan).forEach(([a, v]) => metin.push(`${ALAN[a][0]}: ${v.d}/${v.t}`));
    ciz(`<div class="sonuc"><h2>Tüm sonuçlar</h2>${satir.join("")}
      <h2>Alanlara göre (yalnız 1. denemeler)</h2><div class="alanlar">${alanCubuklari(alan)}</div>
      <div class="sira"><button class="dugme" id="gonder">📤 Sonucu gönder</button><button class="dugme acik" id="ana">Ana sayfa</button></div></div>`);
    tikla("#gonder", () => gonder(metin.join("\n")));
    tikla("#ana", anaSayfa);
  }

  /* ---------- yönerge ve alıştırma (puansız) ---------- */
  let deneme = null;
  function yonerge(n) {
    durdur();
    ciz(`<div class="soru"><p class="metin">Nasıl oynanır?</p>
      <ul class="ipucu"><li>Soruyu oku, resme dikkatle bak.</li><li>Doğru şıkka bir kez dokun.</li><li>Sıradaki soru kendiliğinden gelir. Yanlış şıkka dokunursan “Önceki soru” düğmesiyle geri dön.</li><li>Sağ üstte sayı görünürse süre bitmek üzere.</li></ul></div>
      <div class="sira"><button class="dugme" id="alis">Alıştırma yap (3 soru)</button><button class="dugme acik" id="atla">Doğrudan sınava başla</button><button class="dugme acik" id="ana">Ana sayfa</button></div>
      <div class="sira"><button class="sil" id="bak">Çözmeden anlatımlara bak (anne-baba için)</button></div>`);
    tikla("#alis", () => alistirma(n, 0));
    tikla("#atla", () => soru(n));
    tikla("#ana", anaSayfa);
    tikla("#bak", () => {
      if (!confirm("Doğru cevaplar görünecek. Bu bölüm anne-baba içindir. Devam edilsin mi?")) return;
      kayit.sinav[n].bakildi = true;
      sakla();
      anlat(n, tumu(n), 0, null, () => yonerge(n));
    });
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
    k.gorulen[k.i] = true;
    if (k.i + 1 >= SINAVLAR[n].length) { sakla(); return bitirme(n); }
    k.i++;
    sakla();
    soru(n);
  }

  function bitirme(n) {
    durdur();
    const k = kayit.sinav[n];
    const bos = tumu(n).filter((i) => bosMu(k.cevap[i])).length;
    ciz(`<div class="soru"><p class="metin">Son soru da bitti. Sınavı bitirelim mi?</p>${bos ? `<p>${bos} soru boş.</p>` : ""}</div>
      <div class="sira"><button class="dugme acik" id="geri-don">‹ Son soruya dön</button><button class="dugme" id="bitir">Bitir ✓</button></div>`);
    tikla("#geri-don", () => soru(n));
    tikla("#bitir", () => {
      k.bitti = true;
      k.gecmis.push({ t: Date.now(), cevap: tumu(n).map((i) => k.cevap[i] ?? null), ...(k.bakildi && !k.gecmis.length ? { bakildi: true } : {}) });
      sakla();
      sonuc(n, k.gecmis.length - 1);
    });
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
    const i = k.i;
    const q = SINAVLAR[n][i];
    const tekrarGor = !!k.gorulen[i]; // geri/ileri gezerken: ezber resmi bir daha gösterilmez
    if (q.ezber && !ezberGecildi && !tekrarGor) return ezberGoster(q, () => soru(n, true));
    const onceki = k.cevap[i];
    const cevapli = !bosMu(onceki);
    let kalan = k.kalan[i] ?? SURE[q.z];
    // cevaplanmış soruya dönüldüyse süre işlemez; boş bırakılan soru kalan süreden sürer; süresi dolan cevaplanamaz
    const sureDoldu = kayit.sureli && !cevapli && kalan <= 0;
    const sureli = kayit.sureli && !sureDoldu && !(tekrarGor && cevapli);
    // gerçek sınavdaki gibi: zorluk gösterilmez, süre yalnız son 10 saniyede sağ üstte çıkar
    ciz(`${ustBar(i, SINAVLAR[n].length, 0, sureli ? `<span class="saat"></span>` : "")}
      ${soruKutusu(q)}
      <div class="secenekler${ikili(q)}">${q.sec.map((s, j) => `<button class="sec ${onceki === j ? "secildi" : ""}" data-j="${j}" ${sureDoldu ? "disabled" : ""}><span class="harf">${HARF[j]}</span>${s.h}</button>`).join("")}</div>
      ${sureDoldu ? '<p class="alt sure-bitti">Bu sorunun süresi dolmuştu.</p>' : ""}
      <div class="sira gezinme"><button class="dugme acik" id="onceki" ${i ? "" : "disabled"}>‹ Önceki soru</button>
      <button class="dugme acik" id="gec">${cevapli || sureDoldu ? "Sonraki soru ›" : "Boş bırak, geç"}</button></div>`);
    // çift dokunma sonraki soruyu yanlışlıkla işaretlemesin
    let kilit = true;
    setTimeout(() => { kilit = false; }, 350);
    const sec = (cevap, el) => {
      if (kilit) return;
      asim = 0;
      kilit = true;
      clearInterval(zamanlayici);
      k.kalan[i] = kalan;
      if (el) {
        ekran.querySelectorAll(".sec.secildi").forEach((b) => b.classList.remove("secildi"));
        el.classList.add("secildi");
      }
      const ilk = el || ekran.querySelector("#gec");
      setTimeout(() => { if (ilk.isConnected) ilerle(n, cevap); }, el ? 450 : 0);
    };
    tikla(".sec", (el) => sec(Number(el.dataset.j), el));
    tikla("#gec", () => sec(cevapli ? onceki : null));
    tikla("#onceki", () => {
      if (kilit || !i) return;
      kilit = true;
      asim = 0;
      k.gorulen[i] = true;
      k.kalan[i] = kalan;
      k.i--;
      sakla();
      soru(n);
    });
    tikla(".cik", anaSayfa);

    if (sureli) {
      zamanlayici = setInterval(() => {
        kalan--;
        const s = ekran.querySelector(".saat");
        s.textContent = kalan <= 10 ? kalan : "";
        if (kalan <= 0) {
          clearInterval(zamanlayici);
          k.kalan[i] = 0;
          if (++asim >= 2) { k.kalan[i] = SURE[q.z]; return duraklat(n); }
          ilerle(n, cevapli ? onceki : null);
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
  function sonuc(n, x) {
    durdur();
    const s = SINAVLAR[n], d = kayit.sinav[n].gecmis[x];
    const p = sayim(n, d.cevap);
    const yan = hatalar(p);
    const alan = alanSayimi(n, d.cevap);
    const zayif = Object.entries(alan).sort((a, b) => a[1].d / a[1].t - b[1].d / b[1].t).slice(0, 2).filter(([, v]) => v.d < v.t);
    const oran = p.dogru / s.length;
    const mesaj = oran >= 0.8 ? `Harika düşündün, ${AYAR.ad}! 🌟` : oran >= 0.55 ? `Güzel gidiyorsun, ${AYAR.ad}! 👏` : `Denemen çok değerli, ${AYAR.ad}. Birlikte bakalım! 💪`;
    const numaralar = (l) => l.map((i) => i + 1).join(", ");
    ciz(`<div class="sonuc"><h2>Sınav ${n + 1} · ${x + 1}. deneme</h2><p class="not">${tarih(d.t)}</p><p class="puan">${p.dogru} / ${s.length}</p><p class="metin">${mesaj}</p>
      <div class="uclu"><div class="d"><b>${p.dogru}</b>doğru</div><div class="y"><b>${p.yanlis.length}</b>yanlış</div><div class="b"><b>${p.bos.length}</b>boş</div></div>
      ${p.yanlis.length ? `<p>Yanlış sorular: ${numaralar(p.yanlis)}</p>` : ""}${p.bos.length ? `<p>Boş sorular: ${numaralar(p.bos)}</p>` : ""}
      <div class="alanlar">${alanCubuklari(alan)}</div>
      ${zayif.length ? `<div class="oneri"><b>En çok çalışılacak alanlar (anne-baba için):</b>${zayif.map(([a]) => `<p><b>${ALAN[a][0]}:</b> ${ALAN[a][1]}</p>`).join("")}</div>` : ""}
      <div class="sira">${yan.length ? `<button class="dugme" id="coz">🔊 Yanlışları birlikte çözelim (${yan.length})</button>` : ""}
      <button class="dugme acik" id="gonder">📤 Sonucu gönder</button>
      <button class="dugme acik" id="sayfa">Sınav ${n + 1} sayfası</button><button class="dugme acik" id="ana">Ana sayfa</button></div></div>`);
    tikla("#coz", () => anlat(n, yan, 0, d.cevap, () => sonuc(n, x)));
    tikla("#gonder", () => gonder(rapor(n, x)));
    tikla("#sayfa", () => sinavSayfasi(n));
    tikla("#ana", anaSayfa);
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

  function anlat(n, liste, sira, cevap, don) {
    durdur();
    const i = liste[sira], q = SINAVLAR[n][i];
    const secilen = cevap ? cevap[i] : null; // cevap yoksa: çözmeden bakılıyor
    const secenekler = q.sec.map((s, j) => {
      const sinif = j === q.d ? "dogru" : j === secilen ? "yanlis" : "";
      const etiket = j === q.d ? "✓ Doğru cevap" : j === secilen ? "✗ Senin cevabın" : "";
      return `<div class="sec ${sinif}"><span class="harf">${HARF[j]}</span>${s.h}${etiket ? `<span class="etiket">${etiket}</span>` : ""}</div>`;
    }).join("");
    const neden = !cevap ? "" : bosMu(secilen) ? "Bu soruyu boş bırakmıştın. Şimdi birlikte bakalım." : secilen === q.d ? "Bunu doğru yapmıştın. 🌟" : q.sec[secilen].n;
    ciz(`${ustBar(sira, liste.length, q.z, "")}
      <p class="alt">${i + 1}. soru · ${q.tipAd}</p>
      ${soruKutusu(q)}
      ${q.ezber ? `<div class="soru" style="margin-top:12px"><p>Gösterilen buydu:</p><div class="gorsel">${q.ezber.h}</div></div>` : ""}
      <div class="secenekler${ikili(q)}">${secenekler}</div>
      <div class="anlatim"><button class="dinle">🔊 Tekrar dinle</button>
        ${neden ? `<p class="neden${secilen === q.d ? " iyi" : ""}">${neden}</p>` : ""}
        ${q.coz ? `<div class="gorsel">${q.coz}</div>` : ""}
        ${q.ac.map((p) => `<p>${p}</p>`).join("")}</div>
      <div class="sira"><button class="dugme acik" id="geri" ${sira ? "" : "disabled"}>‹ Önceki</button>
      <button class="dugme" id="ileri">${sira + 1 < liste.length ? "Anladım, sıradaki ›" : "Bitirdim ✓"}</button></div>`);
    tikla(".dinle", () => oku(q));
    tikla("#geri", () => anlat(n, liste, sira - 1, cevap, don));
    tikla("#ileri", () => (sira + 1 < liste.length ? anlat(n, liste, sira + 1, cevap, don) : don()));
    tikla(".cik", don);
    oku(q);
  }

  anaSayfa();
})();
