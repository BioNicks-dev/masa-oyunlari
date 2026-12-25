# Antigravity talimatı (masa-oyunlari)

Antigravity web'de (antigravity.google.com) çalışır; kullanıcı yeni sohbet açıp işi verir. Bu dosyayı her işin başında oku.

## EN ÖNEMLİ KURAL: iş GitHub'da görünmüyorsa YAPILMAMIŞ sayılır (kullanıcı 23 Ara)
23 Ara: Antigravity Pişti'de görsel düzenlemeler yaptı ama hiçbir dala/PR'a göndermedi; Claude'un kotası bitince değişiklikler kayboldu sayıldı. Bu yüzden:
1. **İlk 5 dakikada** dal aç ve push et: `deneme`'den `antigravity/<kısa-iş-adı>` dalı. İlk commit'te `is/antigravity/<tarih>_<iş>.md` dosyası: ne istendi, kim istedi, hangi model. Sonra hemen **taslak PR** aç (base: `deneme`). Böylece iş başladığı anda panoda ve GitHub'da görünür.
2. **Her anlamlı adımdan sonra commit + push** (en geç 15 dakikada bir). Oturum kapanırsa, kota biterse yapılan iş dalda kalır.
3. `BioNicks-dev/ortak-beyin` → `takip.json` → `isler`'e satır aç/güncelle: `kimde` = "Antigravity <model>", `durum` = çalışıyor → denetimde (PR hazır) → bitti, `link` = PR adresi.
4. Bitince: testleri çalıştır (`cd oyunlar && node --test $(find . -name '*.test.js' -not -path '*/node_modules/*' -not -path './test_paket/*')`), sonucu ve önce/sonra ekran görüntülerini PR açıklamasına yaz, PR'ı taslaktan çıkar. `deneme`'ye birleştirmeyi Claude (denetçi) ya da kullanıcı yapar; `main`'e yalnız kullanıcı onayıyla.
5. Push yapamıyorsan (izin, bağlantı): DUR ve kullanıcıya hemen yaz; değişikliği sohbette yama (diff) olarak ver. Sessizce bitirme.

## Rapor biçimi: tahminler en üstte (kullanıcı 25 Ara)
Her PR açıklaması, kontrol raporu ve iş sonu mesajı `## Tahminler` bölümüyle başlar; sonuç, testler ve ekran görüntüleri ondan sonra gelir.
- Tahmin: iş dosyasında, kullanıcının mesajında ya da depoda dayanağı olmayan, senin doldurduğun her karar. Biçim: `- tahmin: <ne varsaydım> · neden: <...> · nasıl kesinleşir: <kime sorulur / neye bakılır>`
- Hiç yoksa `Tahmin yok` yaz.

## İş türleri
- **Kontrol işi** (`is/kuyruk/` içinde `durum: bekliyor-antigravity`): oyunu `https://raw.githack.com/BioNicks-dev/masa-oyunlari/deneme/oyunlar/<oyun>/index.html` adresinden aç (390x844 ve 1280x720), dosyadaki Senaryo'yu oyna, ekran görüntülerini `oyunlar/ekran-goruntuleri/<oyun>/ag/` altına koy, her madde için tamam / eksik / görülmüyor yaz. Eksik varsa bağlı OpenCode işini `is/kuyruk/`'a geri al (`durum: bekliyor`, sonuna `## Antigravity notu`). Kontrol işinde oyun kodunu değiştirme.
- **Değişiklik işi** (kullanıcı doğrudan istedi, ör. görsel düzenleme): yukarıdaki 1–5 adımları; yalnız istenen oyunun klasörü. Ortak dosya (`oyunlar/ortak/`) değişirse `ortak/senkronla.sh` ile 5 oyuna dağıt ve tüm testler geçsin.

Ses kontrol edilemez, "görülmüyor" yaz. Şifre yazma; giriş isteyen adımda dur.
