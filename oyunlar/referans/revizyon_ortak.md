# Revizyon: tüm oyunlar için ortak kurallar (alt ajanlar okur)

Klasör: /home/claude/oyunlar/. Oyunlar: pisti/, duz-okey/, okey101/, batak/, pis-yedili/. Ortak kod: ortak/ (ortak.css, font/, ses.js, ogretici.js, zar.js, deste.js, platform.js), kart-motoru/, okey-motoru/. Kopyalama: ortak/senkronla.sh ve okey-motoru/sync.mjs. Referans araştırması: referans/arastirma.md (kural bölümü B1–B6 ve sondaki öneriler).

## Sınırlar (paralel çalışan başka ajanlar var)
- YALNIZ sana verilen oyun klasör(ler)ini değiştir. ortak/ ve kart-motoru/ altındaki dosyaları değiştirme. Ortak modülde hata ya da eksik bulursan oyunun içinde çözme; raporda yaz. (Okey ajanı okey-motoru/'nu değiştirebilir.)
- Senkron betiğini yalnız kendi oyunun için çalıştır ya da dosyaları elle kopyala; başka oyunun klasörüne yazma.
- test_paket/ ve paketler/ klasörlerine dokunma, sonra toplu güncellenecek.

## Playgama kuralları (zorunlu)
Dış kaynak yok. Depolama yalnız platform.js (Bridge). Ses yalnız kayıtlı ogg dosyası. Varsayılan dil İngilizce, Türkçe de olsun, dil platform.language'dan gelsin. Esc kullanılmaz. 1:1 dahil her pencerede taşma ve kayma olmaz (dikey 390x844, yatay 1280x720, kare 600x600, küçük 360x360). Masaüstünde dokunma, mobilde klavye ipucu gösterilmez. Açılan pencerelerde kapat tuşu olur. Öğretici zorunlu ve atlanabilir. Reklam yalnız Bridge'le, doğal duraklarda. Arayüz hazır yapay zekâ şablonuna ya da emoji ikonlara benzemez.

## Kullanıcının istekleri (her oyunda)
1. **4'lü masa düzeni:** oyuncular masanın KENARLARINDA (alt = kullanıcı, sol, üst, sağ), köşelerde değil. Pişti 2 kişilik kalır (alt ve üst).
2. **Rakiplerin elleri:** her kenarda kapalı kart/taş yelpazesi ya da sırası, gerçek sayısı kadar, oynadıkça azalır. Rakibin adı, seviyesi ve sırası kendisindeyse vurgusu görünür.
3. **Deste sayacı:** ortak/deste.js rozeti, tüm oyunlarda aynı biçimde ve aynı yerde (ortadaki desteye yakın).
4. **Öğretici:** ortak/ogretici.js ile ilk oyunda otomatik açılan 3–5 adımlık, oynatarak öğreten alıştırma. Önceden ayarlanmış örnek dağıtım kullanılır. Kullanıcıya gerçek bir hamle yaptırılır (örn. Batak: "koz seç"). Her zaman "Geç" tuşu bulunur. Menüdeki "Nasıl oynanır" öğreticiyi yeniden açar. Metinler madde madde, kısa ve TR+EN.
5. **Kurallar/yardım metni madde madde.** Özel kartların ne işe yaradığı net yazılır.
6. **Masa ve arka plan ("alt görünüm"):** her oyunun kendine özgü, kaliteli bir masa yüzeyi (çuha dokusu, kenar/ahşap çerçeve, yumuşak ışık) ve arka planı olur. Tümü aynı ailenin parçası gibi durur, renkleri farklıdır: Pişti yeşil, Düz Okey koyu yeşil ve ahşap, 101 bordo, Batak lacivert, Pis Yedili mor. Doku CSS gradyan/desenle ya da üretilmiş görselle yapılır; dış görsel kullanılmaz.
7. **Okunurluk:** ortak.css'teki Rubik kullanılır. Oyun içi düğmeler en az 18px, HUD yazıları en az 14px, çuha üstünde kontrast yüksek.
8. **Bot isimleri dile göre:** dil.js'te TR ve EN için ayrı isim listeleri olur. TR'de mevcut isimler (Ayşe Teyze, Mehmet Abi, Kahveci Rıza...) kalır. EN için kültüre uygun sıcak isim ya da lakaplar seçilir (kolay: sevimli; usta: ünvanlı, örn. "Grandma Rose", "Uncle Joe", "Ace Walter"). Diğer diller sonra eklenecek, yapı buna hazır olsun (dil → liste).
9. Yeni kurallar ve arayüz için testler yazılır. Mevcut testler güncellenir ve hepsi geçer (`node --test <dosya yolu>`).
10. Playwright ile (ortak/test/ altındaki betikleri örnek alarak) oyunu dikey, yatay ve kare pencerede oyna. Menü, öğretici ilk adımı, oyun ortası ve el sonu ekranlarını `ekran-goruntuleri/<oyun>/rev_*.png` olarak kaydet. Konsol hatası olmamalı. Görüntülere kendin bak, taşma ve üst üste binme varsa düzelt.
11. KURALLAR.md'yi yeni kurallarla güncelle, varyant seçimlerini yaz.

## Rapor
En fazla 25 satır: ne değişti, test sayıları, ekran görüntüsü yolları, doğrulayamadıkların, ortak modülde gördüğün sorunlar.
