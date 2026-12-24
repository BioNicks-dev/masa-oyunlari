durum: bitti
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
- **Yan plakalar:** `max-width:460px` dar dikeyde `.k-sol`/`.k-sag .plaka` iki satır (üstte ad, altta puan), `flex-direction:column`, `plaka-ayrac` gizli; adlar `white-space:normal` ve tam genişlikte sarılıyor. `390px`'te tüm adlar tek satır tam (`Selma Abla`, `Kemal Abi`, `Professor Gus`, `Ace Walter`); `320px`'te iki kelimeli adlar iki satır (ilk kelime dahil tam), tek kelimeliler tek satır. Yan/alt `puan-rozet` ve `.puan` hizası taşma yapmıyor.
- **İhale şeridi:** `.sira-serit` dar dikeyde `width:100%`, `min-height:26px`, `font-size:.84rem`, `line-height:16px`, `padding:2px 6px` (<=340px `2px 4px`); 320x568'de "İhale sırası sende!" tek satır ve tam görünür, 390px'te de tek satır. Uzun sıra yazıları gerekirse iki satıra sarıyor.
- **Düğmeler/panel:** 341–460px dar dikeyde `.ip-sayilar` boşluğu 4px, `.dugme.kucuk` yatay dolgu 0 ve 1.2rem; düğme yüksekliği 44px (>=34px). 360px'te 144px panel sınırı yalnız <=340px'e indirildi; 360x640'ta düğmeler "10/11/12/13" tek satır, 320x568'de 144px panel ve 44px düğmeler korunuyor. `.kp-baslik` satır yüksekliği 1.25 ile iki satırlı başlık taşmıyor; `--yan:70px` yalnız <=370px ve <=700px yükseklikte.
- **Ölçüm:** 320x568, 360x640, 390x844 × TR/EN × kolay/normal/usta × ihale/koz/sıra = 54 durum; `scrollWidth<=clientWidth`, `scrollHeight<=clientHeight`, taşma/çakışma/ellipsis/ilk kelime kesme = 0 sorun. 320 ihale serit tek satır. 640x640, 768x1024, 844x390, 1280x720'de mevcut CSS'e karşı DOM ölçümü ve ekran görüntüsü birebir aynı (0 fark).
- **Testler:** `cd oyunlar && node --test $(find . -name '*.test.js' -not -path '*/node_modules/*')` → **429 pass, 0 fail**.
- **Kanıt:** `oyunlar/ekran-goruntuleri/batak/25d-dar/`: 320x568 ve 390x844 için `tr-normal_{ihale,koz,sira}` (6 PNG); ek olarak 360x640 `tr-normal` ve 390x844 `en-usta` üç durum (3 PNG).
- **Kapsam:** Yalnız `oyunlar/batak/style.css`, iş dosyası ve kanıt PNG'leri değişti; commit/push yapılmadı.
