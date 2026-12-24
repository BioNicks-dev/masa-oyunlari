durum: yapiliyor:oc-51548099206
oncelik: normal
uygun: kod
kaynak: Claude denetimi (24 Ara): Batak 2,5D görünümü kabul, telefonda iki kusur kaldı
onaylayan: Claude 24.12 (kullanıcı son görünüm kararını Claude'a bıraktı)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/batak/25d-dar/*.png
---
## Hedef
Yalnız `oyunlar/batak/style.css` (gerekirse `js/main.js`'te plaka HTML'i). İki kusuru düzelt, başka hiçbir şeyi değiştirme.

1. **Yan oyuncu adları okunmuyor:** 320 ve 390 px genişlikte yan plakalarda "Ke…", "Sel…", "Big…", "Miss…" yazıyor. Dar dikey ekranda (genişlik 460 px ve altı) YAN plakalar iki satır olsun: üstte ad, altta skor; ayraç nokta gizlensin. Adın ilk kelimesi hiçbir zaman kısalmasın ("Kemal", "Selma", "Dave" gibi); tam ad sığmıyorsa iki kelime alt alta yazılabilir. Karşı oyuncunun adı 390 px'te tam, 320 px'te en az ilk kelimesi tam görünsün. Plaka ortadaki ihale/koz paneline ve karta binmesin.
2. **320x568, ihale ekranı:** alttaki "İhale sırası sende!" yazısı iki satıra bölünüyor, ikinci satır oyuncunun plakasının altında kalıyor. Yazı tek satır ve tamamen görünür olsun (ihale panelinin boşlukları küçülebilir, düğme yüksekliği 34 px altına inmesin).

## Bitti sayılır, eğer
- 5 oyunun tüm testleri geçiyor.
- 320x568, 360x640, 390x844'te (Türkçe ve İngilizce; ihale, koz seçimi, oyun sırası; kolay, normal ve usta bot adlarıyla) yan plakalarda "…" yok, yazılar kesilmiyor (`scrollWidth <= clientWidth`, `scrollHeight <= clientHeight`), plaka, rozet, sayaç, yazı şeridi, panel ve kartlar birbirine binmiyor.
- 640x640, 768x1024, 844x390 ve 1280x720 görünümü değişmedi.
- Görüntüler `oyunlar/ekran-goruntuleri/batak/25d-dar/`: 320x568 ve 390x844'te ihale, koz seçimi ve oyuncu sırası.

## Sonuç
