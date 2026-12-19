# masa-oyunlari — ajanlar için ortak çalışma alanı

Beş Türk kart/taş oyunu (Pişti, Batak, Pis Yedili, Okey, 101 Okey); hedef Playgama. Kod `oyunlar/`, işler `is/`.
Herkese açık depo: şifre, anahtar, kişisel bilgi buraya yazılmaz. Veri toplama ve diğer işler kapalı `nis-gecmis` deposunda kalır.

## Dallar
- `main`: kullanıcının onayladığı kod (Playgama'ya giden). Ajan doğrudan yazmaz.
- `deneme`: testleri geçen ajan işleri burada birleşir; test sayfası buradan yayınlanır.
- `oc/<run>`: her OpenCode turunun kod dalı (akış açar).

## İş dosyası (`is/kuyruk/<tarih>_<ad>.md`)
```
durum: bekliyor | bekliyor-antigravity | yapiliyor:<ajan> | bitti | takildi
oncelik: normal | gece
uygun: kod | gorsel
kanit: <ekran görüntüsü yolu, glob>   (varsa: görüntü üretilmeden iş bitmiş sayılmaz)
---
## Hedef · ## Bitti sayılır, eğer · ## Sonuç
```

## Akış
1. OpenCode (GitHub Actions, ücretsiz model): `durum: bekliyor` işleri alır, kodu yazar, testleri çalıştırır, `kanit:` görüntülerini üretir. Gemini görüntüleri kullanıcının notuyla karşılaştırır (`scripts/kanit_kontrol.py`). Testleri geçen kod `deneme`'ye.
2. Antigravity (kullanıcının bilgisayarı, gece, Gemini modeli): `durum: bekliyor-antigravity` işleri alır — oyunu gerçek tarayıcıda oynar, kayıt/görüntü alır, GEÇTİ/KALDI yazar. Ayrıntı: `ANTIGRAVITY.md`.
3. Claude: işi başlatır, sonuca son bakar, `main`'e alma kararını kullanıcıya getirir.

İşi alırken `durum: yapiliyor:<adın>` yap ve push et (iki ajan aynı işi almasın). Bitince `durum: bitti`, dosyayı `is/bitti/`'ye taşı, `is/gunluk.md`'ye bir satır ekle.
