# Antigravity görevi: gece "oynayıp bak" kontrolü

Bu talimatı Antigravity'deki "Masa Oyunları Kontrol" görevi okur; görev saatle değil, kullanıcı ▶ basınca çalışır (kullanıcı 20 Ara). Model: **Gemini** (Claude modeli seçme; o kota küçük).

1. Depoyu GitHub MCP ile oku: `BioNicks-dev/masa-oyunlari`, `is/kuyruk/` içinde `durum: bekliyor-antigravity` olan dosyaları bul. Yoksa dur.
2. Her biri için önce dosyadaki **Ön koşul**a bak (bağlı OpenCode işi `is/bitti/` içinde mi). Tutmuyorsa o işe dokunma.
3. İşi al: `durum: yapiliyor:antigravity` yap, commit + push.
4. Yerel sunucu açma, depo indirme. Oyunu tarayıcı ajanıyla doğrudan aç: `https://raw.githack.com/BioNicks-dev/masa-oyunlari/deneme/oyunlar/<oyun>/index.html` (ara sayfada "Open the page"). Telefon boyutu (390x844) ve masaüstü (1280x720).
5. Dosyadaki **Senaryo**yu adım adım oyna. Her kritik anda ekran görüntüsü al; mümkünse kısa kayıt. Dosyaları `oyunlar/ekran-goruntuleri/<oyun>/ag/` altına koy.
6. **Kullanıcının notu** bölümündeki her madde için: tamam / eksik / görülmüyor + bir cümle.
7. Sonuç: hepsi tamam → `durum: bitti`, dosyayı `is/bitti/`'ye taşı. Bir madde eksik → `durum: bitti` + "KALDI" yaz ve bağlı OpenCode işini `is/bitti/`'den `is/kuyruk/`'a geri taşı, `durum: bekliyor` yap, eksikleri onun sonuna `## Antigravity notu` olarak ekle (OpenCode bir sonraki turda düzeltir).
8. `is/gunluk.md`'ye bir satır, commit + push. Sunucuyu kapat, geçici klasörü sil.

Sonucu GitHub'a yazmadan iş bitmiş sayılmaz (20 Ara ilk denemede yazılmamıştı). Kurallar: oyun kodunu değiştirme (yalnız bakar ve yazar). Ses kontrol edilemez, "görülmüyor" yaz. 07:30'dan sonra yeni işe başlama.
