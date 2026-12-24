# Görsel İyileştirme Önerileri (2,5D Çuha ve Masa Derinliği)

Mevcut DOM + SVG mimarisini koruyarak (Canvas veya harici kütüphane eklemeden) masa oyunlarının görsel derinliğini ve oyun hissini artırmak için önerilen geliştirmeler:

1. **2,5D Çuha Perspektifi ve Tepe Işığı (Masa Derinliği)**
   - **Ne değişir:** Masa yüzeyine (`#masa::before` / `.masa-yuzey`) hafif üstten-öne doğru parlama gradyanı, ahşap çerçeve iç kenarına daha belirgin gömülü pah gölgesi ve isteğe bağlı hafif perspektif hissi (üst kenarda hafif daralma / derinlik gölgesi) eklenir.
   - **Hangi oyunlar:** Tüm 5 oyun (`pisti`, `batak`, `pis-yedili`, `duz-okey`, `okey101`).
   - **Riski:** Düşük-orta. `perspective` / `rotateX` doğrudan `#masa` üzerine verilirse `position: fixed` alt öğelerin (modal, öğretici balonu) koordinatlarını bozabilir; bu yüzden yalnızca arka plan katmanında (pseudo-element / `.masa-yuzey`) ve renk-gölge katmanlarıyla uygulanmalıdır.

2. **Deste ve Yığın Kalınlığı (Katmanlı Kenar Gölgesi)**
   - **Ne değişir:** Kapalı deste (`.deste`) ve ortadaki kart yığınına kart sayısına orantılı 2–4 px kalınlık veren alt kenar katmanları (`box-shadow` yığını) eklenir; deste azaldıkça yığın fiziksel olarak incelir.
   - **Hangi oyunlar:** Kart oyunları (`pisti`, `batak`, `pis-yedili`).
   - **Riski:** Düşük. Yalnız CSS gölge/ofset katmanı olduğundan DOM seçicilerini veya tıklama alanlarını bozmaz; `360x360` gibi çok küçük ekranlarda taşmaması için ofset `clamp` ile sınırlandırılmalıdır.

3. **3B Kart Çevirme ve Yaylı Dağıtım (CSS `rotateY` Flip)**
   - **Ne değişir:** Desteden veya rakipten gelen kartlar havada uçarken arka yüzden ön yüze `transform: rotateY()` ile dönerek açılır; kart dağıtımı yelpaze şeklinde hafif gecikmeli (`animation-delay`) yay çizer.
   - **Hangi oyunlar:** Kart oyunları (`pisti`, `batak`, `pis-yedili`).
   - **Riski:** Orta. `backface-visibility: hidden` için kart DOM'unda ön/arka yüz sarmalayıcısı gerekebilir; mevcut `.kart.yuz` / `.kart.arka` seçicileri ve testleri bozulmadan yalnızca uçan `.ucan` klonunda uygulanması daha güvenlidir.

4. **Kart Yüzeyi Mikro-Doku ve Köşe Parlaması (Speküler Işık)**
   - **Ne değişir:** Sıcak kağıt tonundaki (`#fcfaf5`) kart yüzüne çok hafif iç kenar parlaması (`inset 0 1px 0 rgba(255,255,255,.8)`) ve oynanabilir kartların üzerine gelindiğinde çapraz hafif parlama geçişi eklenir.
   - **Hangi oyunlar:** Kart oyunları (`pisti`, `batak`, `pis-yedili`).
   - **Riski:** Çok düşük. Saf CSS; `prefers-reduced-motion: reduce` altında geçiş animasyonu kapatılarak erişilebilirlik korunur.

5. **Sıra ve Hamle Vurgusu (Yumuşak Masa Nefesi + Kazanma Çekişi)**
   - **Ne değişir:** Sıra oyuncudayken el altındaki çuhada çok hafif sıcak ışık havuzu belirir; yığın kazanıldığında kartlar tek blok yerine kısa kademeli gecikmeyle (25–40 ms) kazananın avatarına doğru kıvrılarak toplanır.
   - **Hangi oyunlar:** `pisti`, `batak`, `pis-yedili`.
   - **Riski:** Düşük. Animasyon süresi `HIZ` parametresiyle ölçeklenmeli; testlerde ve hızlı art arda tıklamalarda `oyunId` kontrolü korunmalıdır.

6. **Okey Taşları ve Istaka İçin 2,5D Kabartma & Gölge Derinliği**
   - **Ne değişir:** Istaka rafına ahşap kenar parlaması ve derinlik gölgesi, taşların alt/yan yüzüne sıcak fildişi kalınlık katmanı ve seçilen/sürüklenen taşta yumuşak yükselme gölgesi eklenir.
   - **Hangi oyunlar:** `duz-okey`, `okey101` (`okey-motoru/okey-ortak.css`).
   - **Riski:** Düşük-orta. Sürükle-bırak (`pointer` olayları) ve ıstaka taş hizalaması (`--tw`) etkilenmemesi için yalnızca görsel `box-shadow` ve `background` katmanları değiştirilmelidir.

7. **Tema Uyumlu Parçacık ve Kombo Geri Bildirimi**
   - **Ne değişir:** Pişti'deki "Sıcak Seri" (`.sicak-seri`) kenar parlamasına seri sayacını gösteren küçük, geçici bir rozet (ör. `2× Seri!`) ve seri bozulmadan ardışık piştilerde hafif artan konfeti yoğunluğu eklenir.
   - **Hangi oyunlar:** `pisti` (istenirse `batak` ihale tutturma / `pis-yedili` zincir cezası için uyarlanabilir).
   - **Riski:** Düşük. Mevcut skor/mantık testlerini etkilememesi için yalnızca arayüz katmanında ve `dil.js` anahtarlarıyla yönetilmelidir.
