durum: yapiliyor:oc-51690363622
oncelik: yuksek
uygun: kod
kaynak: Playgama kalite testi, okey-1.0.2: dik telefonda masa kısalınca (390x760) alttaki atık taşı "Indicator" yazısının ilk harfini örtüyor (18 px)
onaylayan: Claude 25.12 (kullanıcı son görünüm kararını Claude'a bıraktı)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/duz-okey/gosterge-yazisi/*.png
---
## Çalışma kuralı (uymayan tur yarıda kesiliyor)
- Hep depo kökünde kal, `cd` kullanma; geçici betikler yalnız `/tmp/opencode/` altına.
- Testler: `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')`.
- "Sonuç" bölümü ve `durum: bitti` yazılmadan iş bitmez.

## Hedef
Değişiklik tarayıcıda 6 ekran boyutunda denendi. Aynen uygula, yeniden tasarlama.

1. `oyunlar/duz-okey/js/main.js`, `ortaUyarla()`, `let ctw = tekSira ? ...` satırının SONUNDA yalnız şu parçayı değiştir:
   `(h - 118) / 4.3` yerine `(h - 122) / 5.52`
2. `oyunlar/duz-okey/test/gorunum-25d.test.js`: `main.js` içinde `(h - 122) / 5.52` bulunduğunu denetleyen küçük bir test.

## Dokunma
- Başka hiçbir dosya ve satır; 101 ve kart oyunları.

## Bitti sayılır, eğer
- 5 oyunun tüm testleri geçiyor.
- Görüntüler `oyunlar/ekran-goruntuleri/duz-okey/gosterge-yazisi/`: 390x760 ve 390x844, `?lang=en`, oyuncu sırası.
