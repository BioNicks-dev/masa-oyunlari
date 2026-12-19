# itch.io yayin kontrol listesi (5 oyun)

Isaretler: [x] hazir | [ ] yapilacak | [KULLANICI] kullanicinin isi | **DOGRULANMADI** = itch.io resmi dokumanindan bu oturumda teyit edilmedi.

## 1. Paket
- [x] Ayni zip itch.io'da calisir: `/home/claude/oyunlar/paketler/<oyun>.zip` (pisti, duz-okey, okey101, batak, pis-yedili). Bridge desteklenmeyen ortamda kendi mock platformunu kullanir (reklam gosterilmez). **DOGRULANMADI**: itch.io iframe'inde gercek calistirma testi yapilmadi.
- [x] Zip kokunde `index.html` olmali (okey101.zip icinde kokte, dogrulandi).
- [ ] itch.io HTML5 siniri: zip boyutu / dosya sayisi (genelde 1000 dosya, 500 MB) **DOGRULANMADI**; oyunlar kucuk (ses + bridge ~0.4 MB).
- [ ] Zip yollari buyuk/kucuk harf duyarli ve bosluksuz; dosya adlari ASCII.

## 2. Gorseller (/home/claude/oyunlar/kapak/)
- [x] Kapak 630x500: `pisti_itch_630x500.png`, `okey_itch_630x500.png`, `okey101_itch_630x500.png`, `batak_itch_630x500.png`, `pisyedili_itch_630x500.png` (itch.io onerilen: 630x500; minimum 315x250). **DOGRULANMADI**: guncel onerilen boyut.
- [x] Ekran goruntuleri: `/home/claude/oyunlar/ekran-goruntuleri/<oyun>/` (masaustu 1280x720, dikey 390x844, kare 800x800 vb.). itch.io en fazla 5-ish ekran goruntusu onerir; en iyi 3-5'ini sec: ana ekran, oyun, nasil oynanir, el sonu.
- [x] Yatay 1920x1080 / dikey 1080x1920 gorseller: itch banner/sosyal paylasim icin kullanilabilir.

## 3. Proje formu (itch.io -> Create new project)
| Alan | Deger |
|---|---|
| Title | `Pisti`, `Okey`, `101 Okey`, `Batak`, `Pis Yedili` (yayin/<oyun>.md) |
| Project URL | pisti / okey / 101-okey / batak / pis-yedili (musait degilse sonek ekle) |
| Short description | yayin/<oyun>.md EN kisa aciklama |
| Classification | Games |
| Kind of project | **HTML** |
| Release status | Released |
| Pricing | **No payments** (free); fiyat 0 |
| Uploads | zip yukle; **"This file will be played in the browser"** isaretle |
| Genre | Card Game (Okey/101 icin de en yakin; **DOGRULANMADI**) |
| Tags | yayin/<oyun>.md itch.io etiketleri (en fazla 10) |
| Community | Comments acik; (istege bagli) |
| Visibility | Once Draft/Restricted; test sonra Public |

## 4. Embed / goruntuleme ayarlari
- Embed options: **Click to launch in fullscreen** ya da **Embed in page** secenegi; oyunlar dikey agirlikli (390x844 mobil gorunum) ama masaustunde de calisiyor.
  - Onerilen: Embed in page, Viewport dimensions **390 x 844** (dikey, mobil odakli) ya da yatay icin **960 x 600**; plus **Fullscreen button** acik, **Mobile friendly** isareti, **Automatically start on page load: kapali** (ses tarayici kurali nedeniyle ilk dokunusu bekler). **DOGRULANMADI**: oyunlarin duyarli yerlesimi (yatay/dikey) itch.io iframe'inde denenmedi.
- [ ] Iframe icinde storage (localStorage) calisiyor mu: itch.io iframe'de genelde calisir; Bridge mock `localStorage` kullaniyorsa kontrol et **DOGRULANMADI**.
- [ ] Ses: ilk dokunusta calisir mi, test et.
- [ ] SharedArrayBuffer / ozel header gerekmiyor (oyunlar saf JS).

## 5. Sayfa metni
- [x] Aciklama: yayin/<oyun>.md uzun aciklama (EN; TR bolumu istege bagli ikinci dil olarak altina eklenebilir).
- [ ] "No AI" etiketi / "Made with AI" beyani: itch.io yeni politikada AI beyan alani var **DOGRULANMADI**; kullanici gercege gore doldurmali (metinlerde 'yapay zeka uretimi' yazilmadi, ama form dogru doldurulmali).
- [x] Dis marka/oyun adi yok.

## 6. Hesap ve yukleme (KULLANICI)
- [KULLANICI] itch.io hesabi acma, giris, 2FA, vergi/odeme (ucretsiz oyunlar icin gerekmez; **DOGRULANMADI**).
- [KULLANICI] Zip, kapak, ekran goruntusu yukleme; formu kaydetme; sayfayi yayinlama (Public).
- [KULLANICI] Yayindan sonra: tarayicida oyunu ac, ses/dil/kayit test et, Playgama/Yandex surumuyle karistirma (itch.io'da reklam yok).

## 7. Oyun bazli
| Oyun | zip | kapak 630x500 | ekranlar | metin |
|---|---|---|---|---|
| Pisti | [x] | [x] | [x] | [x] |
| Okey | [x] | [x] | [x] | [x] |
| 101 Okey | [x] | [x] | [x] | [x] |
| Batak | [x] | [x] | [x] | [x] |
| Pis Yedili | [x] | [x] | [x] | [x] |
