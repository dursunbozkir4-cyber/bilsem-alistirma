"""Her sorunun çözüm anlatımını Türkçe sinir ağı sesiyle docs/<ad>/ses/<id>.mp3 olarak üretir.
Yalnız metni değişen ya da dosyası olmayanlar yeniden üretilir."""
import asyncio, hashlib, html, json, re, sys
from pathlib import Path
import edge_tts

AD = sys.argv[1]  # duru | oyku
KOK = Path(__file__).resolve().parent.parent / "docs" / AD
CIKTI = KOK / "ses"
SES = "tr-TR-EmelNeural"


def kucult(kelime):
    # BÜYÜK HARFLİ sözcükler harf harf okunmasın (Türkçe İ/I kuralıyla)
    return kelime.replace("I", "ı").replace("İ", "i").lower()


def konusma(paragraflar):
    metin = " ".join(paragraflar)
    metin = html.unescape(re.sub(r"<[^>]+>", "", metin))
    metin = re.sub(r"\b[A-ZÇĞİÖŞÜ]{2,}\b", lambda m: kucult(m.group()), metin)
    return metin


async def uret(q, metin, kilit):
    async with kilit:
        for deneme in range(4):
            try:
                await edge_tts.Communicate(metin, SES, rate="-8%").save(str(CIKTI / f"{q}.mp3"))
                return None
            except Exception as hata:  # ağ ya da servis hatası: bekle, yeniden dene
                son = repr(hata)
                await asyncio.sleep(2 * (deneme + 1))
        return f"{q}: {son}"


async def main():
    veri = (KOK / "sorular.js").read_text(encoding="utf-8")
    parca = dict(re.findall(r"^window\.(\w+)=(.*);$", veri, flags=re.M))
    sinavlar = json.loads(parca["SINAVLAR"])
    CIKTI.mkdir(exist_ok=True)
    iz_dosyasi = Path(__file__).with_name(f"ses-izleri-{AD}.json")
    iz = json.loads(iz_dosyasi.read_text()) if iz_dosyasi.exists() else {}
    isler, yeni = [], {}
    kilit = asyncio.Semaphore(5)
    metinler = {q["id"]: konusma(q["ac"]) for s in sinavlar for q in s}
    for ad, metin in metinler.items():
        yeni[ad] = hashlib.sha1(metin.encode()).hexdigest()
        dosya = CIKTI / f"{ad}.mp3"
        if iz.get(ad) != yeni[ad] or not dosya.exists() or dosya.stat().st_size < 2000:
            isler.append(uret(ad, metin, kilit))
    hatalar = [h for h in await asyncio.gather(*isler) if h]
    for h in hatalar:
        yeni.pop(h.split(":")[0], None)
    for eski in CIKTI.glob("*.mp3"):  # artık kullanılmayan sesler
        if eski.stem not in metinler:
            eski.unlink()
    iz_dosyasi.write_text(json.dumps(yeni, indent=0))
    toplam = sum(f.stat().st_size for f in CIKTI.glob("*.mp3"))
    print(f"üretilen {len(isler) - len(hatalar)}, hata {len(hatalar)}, toplam {toplam / 1e6:.1f} MB")
    if hatalar:
        print("\n".join(hatalar[:5]))
        sys.exit(1)


asyncio.run(main())
