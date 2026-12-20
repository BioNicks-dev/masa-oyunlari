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
0. **Panodan gelen iş (kullanıcı 20 Ara):** onaysız kuyruğa girmez. Gemini önerir → `ortak-beyin/gelen/istekler.md`'de `[ ]` bekler → Claude (denetçi) ya da Claude yokken kullanıcı panodan onaylar (`[onay]`) → `scripts/pano_istek_al.py` 2 saatte bir kuyruğa alır (`[x]`). Tur sonucu `scripts/pano_sonuc_yaz.py` ile panodaki Oyunlar sohbetine yazılır. Bu yoldan gelen işte `claude-denetimi: bekliyor` satırı vardır: Claude sonuca bakınca `tamam` ya da bulduğunu yazar.
1. OpenCode (GitHub Actions, ücretsiz model): `durum: bekliyor` işleri alır, kodu yazar, testleri çalıştırır, `kanit:` görüntülerini üretir. Gemini görüntüleri kullanıcının notuyla karşılaştırır (`scripts/kanit_kontrol.py`). Testleri geçen kod `deneme`'ye.
2. Antigravity (kullanıcının bilgisayarı, gece, Gemini modeli): `durum: bekliyor-antigravity` işleri alır — oyunu gerçek tarayıcıda oynar, kayıt/görüntü alır, GEÇTİ/KALDI yazar. Ayrıntı: `ANTIGRAVITY.md`.
3. Claude: işi başlatır, sonuca son bakar, `main`'e alma kararını kullanıcıya getirir.

İşi alırken `durum: yapiliyor:<adın>` yap ve push et (iki ajan aynı işi almasın). Bitince `durum: bitti`, dosyayı `is/bitti/`'ye taşı, `is/gunluk.md`'ye bir satır ekle.

## Çalışma düzeni (kullanıcı kararı 19 Ara 02:28) — her yeni not/fikir için
1. **Sorgula:** Kod yazmadan önce Gemini notları didikler; belirsizlikler kullanıcıya **tek mesajda** sorulur. Basit tasarım kararları sorulmaz, öneri olarak yazılır.
2. **Şartname + tek iş:** Her iş dosyası **tek madde**, kendi kabul şartıyla (`kanit:` görüntüsü ya da çalışan test). Birden çok madde = birden çok iş dosyası.
3. **Uygula:** Bir ajan bir iş (OpenCode/DeepSeek; zor işte Claude).
4. **Kanıtlı denetim:** Kodu yazmayan model (Gemini, Antigravity) inceler. "Eksik/hata" demek için hatayı gösteren **test ya da ekran görüntüsü eklemek zorunlu**; kanıtsız geri gönderme yok. Ses gibi ölçülemeyen şey "görülmüyor" yazılır, kullanıcıya kalır.
