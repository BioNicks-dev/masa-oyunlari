durum: bitti
deneme: 1
oncelik: yuksek
uygun: kod
kaynak: Claude denetimi (24 Ara): 640x640'ta "Mehmet Abi" adı ortadan bölünüyor; 640x640 ve 768x1024'te sağdaki kart sayısı ekran dışına taşıyor; `game_start` reklam yeri ayar dosyasında yok
onaylayan: Claude 24.12 (kullanıcı son görünüm kararını Claude'a bıraktı)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/pis-yedili/genis-dik/*.png
---
## Çalışma kuralı (uymayan tur yarıda kesiliyor)
- Hep depo kökünde kal, `cd` kullanma; depo dışına çıkan komut (`cd /tmp`, `cd ../x`) reddediliyor ve tur bitiyor. Geçici betikler yalnız `/tmp/opencode/` altına.
- Testler: `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')`.
- "Sonuç" bölümü ve `durum: bitti` yazılmadan iş bitmez.

## Hedef
Değişiklik tarayıcıda denendi (640x640, 768x1024, 480x800, 600x560; hata yok). Aynen uygula, yeniden tasarlama.

1. `oyunlar/pis-yedili/style.css` dosyasının SONUNA ekle:
```css
/* Geniş dik ve kareye yakın ekran (461 px ve üstü): yan sütun genişler, ad bölünmez, sağ sayaç ekran içinde kalır */
@media (min-width: 461px) and (max-aspect-ratio: 6/5) {
  #uygulama.gorunum-25d { --yan: 126px; }
  #uygulama.gorunum-25d .k-sol .plaka,
  #uygulama.gorunum-25d .k-sag .plaka { flex-direction: column; align-items: center; justify-content: center; gap: 0; padding: 3px 8px 4px; }
  #uygulama.gorunum-25d .k-sol .plaka .plaka-ayrac,
  #uygulama.gorunum-25d .k-sag .plaka .plaka-ayrac { display: none; }
  #uygulama.gorunum-25d .k-sol .plaka .plaka-ad,
  #uygulama.gorunum-25d .k-sag .plaka .plaka-ad { overflow-wrap: normal; white-space: nowrap; }
  #uygulama.gorunum-25d .k-sag .kart-say { left: 0; right: auto; transform: translate(-80%, -15%); }
}
```
2. `oyunlar/pis-yedili/playgama-bridge-config.json`: `interstitial.placements` listesine `{ "id": "game_start" }` ekle (öteki 4 oyundaki gibi).
3. Test: `pis-yedili/test/gorunum-25d.test.js`'e bu medya kuralının varlığı; ayrıca `araReklam('...')` ile istenen her yerin ayar dosyasında bulunduğu.

## Dokunma
- Başka hiçbir dosya. Oyun kuralı, `id`, `data-*`, 460 px ve altı ile yatay ekran kuralları.

## Bitti sayılır, eğer
- 5 oyunun tüm testleri geçiyor.
- Görüntüler `oyunlar/ekran-goruntuleri/pis-yedili/genis-dik/`: 640x640 ve 768x1024, Türkçe ve İngilizce, oyuncu sırası.
(deneme 1: 45 dk sure doldu)

## Sonuç
- `oyunlar/pis-yedili/style.css` sonuna istenen `@media (min-width: 461px) and (max-aspect-ratio: 6/5)` kuralı aynen eklendi: yan sütun `--yan: 126px`, yan plakalar dikey ve ortalanmış, ayraç gizli, ad `nowrap` (bölünmez), sağ sayacı aynalanıp ekran içinde kaldı (`translate(-80%, -15%)`).
- `oyunlar/pis-yedili/playgama-bridge-config.json`: `interstitial.placements` listesinde `game_start` var (öteki 4 oyundaki gibi).
- `oyunlar/pis-yedili/test/gorunum-25d.test.js`: geniş dik medya kuralının varlığını ve `araReklam('...')` ile istenen her yerleşimin ayar dosyasında bulunduğunu denetleyen 2 test eklendi.
- Testler: `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')` → 455 pass, 0 fail.
- Görüntüler: `oyunlar/ekran-goruntuleri/pis-yedili/genis-dik/` altında 4 PNG — `oyuncu_sirasi_{640x640,768x1024}_{tr,en}.png`; Playwright ile 640x640 ve 768x1024, TR/EN, oyuncu sırasında alındı (konsol/sayfa hatası yok, ad bölünmüyor, sağ kart sayacı ekran içinde).
- Ajan: opencode/deepseek-v4.1-flash-free; commit/push yapılmadı.
