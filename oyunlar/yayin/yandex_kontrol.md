# Yandex Games yayin kontrol listesi (5 oyun)

Isaretler: [x] hazir | [ ] yapilacak | [KULLANICI] kullanicinin isi | **DOGRULANMADI** = kural/bilgi resmi kaynaktan teyit edilmedi, Console'da kontrol et.

## 1. Gorseller (kapak klasoru: /home/claude/oyunlar/kapak/)
- [x] Ikon 512x512 PNG: `pisti_ikon_512.png`, `okey_ikon_512.png`, `okey101_ikon_512.png`, `batak_ikon_512.png`, `pisyedili_ikon_512.png`
- [x] Kapak 800x470 PNG: `*_kapak_800x470.png` (5 oyun)
- [x] Ekran goruntuleri yatay + dikey: `/home/claude/oyunlar/ekran-goruntuleri/<oyun>/` ve `/home/claude/oyunlar/pisti/ekran_*.png` (en az 3-4 adet, hem yatay hem dikey yukle; her oyunda var)
- [x] Dosya adlarinda bosluk/Kiril yok (hepsi ASCII, kucuk harf, altcizgi/tire)
- [x] Gorselde durum cubugu, rozet (magaza/yas rozeti vb.), tarayici cercevesi yok (kural 8.3.4). Kapaktaki "101" altin-kirmizi rozet oyunun OYUN-ICI adidir, platform rozeti degil; yine de moderasyon "rozet" diye itiraz ederse rozetsiz surum uretilebilir (uret.py'de build101). **DOGRULANMADI** (8.3.4 metni resmi sayfadan okunmadi).
- [ ] Ekran goruntulerinde Rusca metin yok mu kontrol et; oyun Rusca desteklenince Rusca ekran goruntuleri alinmali (asagida madde 3).
- [ ] Dosya boyutu / sayi siniri **DOGRULANMADI**: Console yukleme ekraninda kontrol et.

## 2. SDK / Teknik
- [x] Playgama Bridge kullaniliyor (Bridge, Yandex platformunu kapsar; ayri Yandex SDK (ysdk) eklemeye gerek yok). **DOGRULANMADI**: Yandex'e ZIP olarak dogrudan yuklemede Bridge'in Yandex sarmalayicisini kullandigi Playgama dokumaninda var; Yandex moderasyonu SDK'yi gorup gormedigi teyit edilmedi. Gerekirse Yandex Console "SDK baglanti" gereksinimine bakilmali.
- [x] Sunucuda kayit/ilerleme: Bridge storage (platform storage) bunu saglar. **DOGRULANMADI**: Yandex'in "cloud save" gerekliligini nasil denetledigi.
- [x] Reklam yerlesimleri: gecis (hand_end, game_end, back_to_menu), odullu ipucu (hint_pack) - `playgama-bridge-config.json`. Yandex kurali: oyun baslarken/yuklenirken reklam yok, kullaniciyi yanilticu reklam butonu yok **DOGRULANMADI**.
- [ ] Zip paketi: `/home/claude/oyunlar/paketler/<oyun>.zip` (kok dizinde index.html olmali: dogrulandi okey101 zip icinde var). Yandex icin Playgama zip'i yeterli mi ya da Yandex'e ozel paket gerekir mi **DOGRULANMADI**.
- [ ] Yukleme/yayinlama "tum oyun tek dosya, dis kaynak/CDN yok" kurali **DOGRULANMADI**: oyunlar tamamen yerel dosya kullaniyor (dis istek yok), fakat denetim yapilmadi.

## 3. Dil (Rusca zorunlu)
- [ ] **YAPILACAK: RU cevirisi.** Oyunlar su an TR + EN. Yandex Games Rusca dil destegi zorunlu. Sozluk dosyalari: `js/dil.js` (her oyunda; Okey/101 icin ortak sozluk olabilir, kontrol et). Bu isi BEN YAPMADIM, ayri gorev.
- [ ] Dil secimi: tarayici/Yandex `environment.i18n.lang` -> ru ise Rusca. Bridge `platform.language` kullanilabilir (kodda zaten TR/EN secimi var; RU eklenecek).
- [ ] Rusca fontta Kiril karakterler (Archivo Black kapakta yalniz kapak icin; oyun UI fontu Kiril destekliyor mu kontrol et).
- [ ] Rusca nasil-oynanir ve ayar metinleri (`n1..n3`, `ayarlar`, `zorluk`...); oyun adi Latin kalabilir.
- [x] Rusca MAGAZA metinleri hazir: `yayin/<oyun>.md` icindeki RU baslik, kisa/uzun aciklama, nasil oynanir. **DOGRULANMADI**: anadili Rusca olan biri okumali.

## 4. Icerik / Politika
- [x] Gercek para, kumar, odul, satin alma yok; yas: genel.
- [x] Baska marka/oyun adi yok. Oyun adlari (Pisti, Okey, 101 Okey, Batak, Pis Yedili) genel kart/taş oyunu adlari.
- [ ] Ayni gelistiricinin oyunlari birbirinin kopyasi olmamali (Playgama 4.2.2; Yandex'te benzer kural **DOGRULANMADI**): Okey ve 101 Okey kapaklari/metinleri ayristirildi; oyun ici UI (yesil tahta) ayni; 101 Okey'de ek ozellikler (acma, isleme) var.
- [ ] Oyun ilk acilis suresi / hafiza: Yandex mobil testini yap **DOGRULANMADI** (siniri bilinmiyor).
- [ ] Yatay + dikey yerlesim, dokunma hedefleri, ses: oyun `ses/` ile calisiyor; Yandex "ilk dokunusa kadar sessiz" kurali olabilir **DOGRULANMADI**.

## 5. Hesap ve sozlesme (KULLANICI)
- [KULLANICI] Yandex Games Console hesabi: Console sozlesmesi yalniz Rus tuzel kisi/SS (ozel sahis girisimci) ve yabanci tuzel kisiler icindir. Bireyler dogrudan Console sozlesmesi yapamaz; gelir icin **Yandex Reklam Agi (YAN) yolu** (hesabi baglama). **DOGRULANMADI**: guncel sartlar ve vergi/odeme ayrintilari; Console'da kontrol et.
- [KULLANICI] Hesap acma, kimlik/vergi bilgisi, odeme bilgisi, sozlesme kabulu, yukleme: benim yapmam yasak.
- [KULLANICI] Taslak olusturma, zip yukleme, ekran goruntusu/ikon/kapak yukleme, formu gonderme.

## 6. Moderasyon
- Beklenen sure: 3-5 is gunu. **DOGRULANMADI** (degisebilir).
- Reddedilirse gerekce Console'da gelir; duzeltip tekrar gonder.
- Onerilen siralama: once Rusca ekle, sonra 1 oyunla (Pisti) test, sonra digerleri.

## 7. Oyun bazli son kontrol
| Oyun | zip | ikon | kapak | ekranlar | RU metin | RU oyun ici |
|---|---|---|---|---|---|---|
| Pisti | [x] | [x] | [x] | [x] | [x] | [ ] |
| Okey | [x] | [x] | [x] | [x] | [x] | [ ] |
| 101 Okey | [x] | [x] | [x] | [x] | [x] | [ ] |
| Batak | [x] | [x] | [x] | [x] | [x] | [ ] |
| Pis Yedili | [x] | [x] | [x] | [x] | [x] | [ ] |
