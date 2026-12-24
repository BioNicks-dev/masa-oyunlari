// Tüm metinler burada (TR + EN). Dil YALNIZ platform.dil()'den gelir (tarayıcı dili kullanılmaz). Varsayılan ve yedek: İngilizce.
// Not: "tur" = bir dağıtım (13 kartın oynandığı bölüm), "el" = tek bir alınan el (4 kartlık tur; İngilizcede trick).
export const SOZLUK = {
  en: {
    baslik: 'Batak', marka: 'Masa Games',
    oyna: 'Play', nasil: 'How to play', ayarlar: 'Settings', kapat: 'Close',
    istatistik: 'Played {a} · Won {b} · Best {c}',
    n1: 'Everyone gets 13 cards. Bid how many tricks you will take (5 to 13) or pass.',
    n2: 'If everyone passes, the first bidder must take 4.',
    n3: 'The highest bidder picks the trump suit, then leads the first card.',
    n4: 'Follow the suit that was led, and play a higher card if you can.',
    n5: 'No card of that suit? You must play a trump. Trump beats every other suit.',
    n6: 'Trump cannot be led until someone has played one (unless it is all you hold).',
    n7: 'Score: bid made = +tricks taken, bid failed = -bid. Defenders get +1 per trick; a defender with no tricks loses the bid.',
    ogreticiBaslat: 'Play the tutorial',
    hizli: 'Take at least as many tricks as you bid. Trump beats every other suit.',
    zorluk: 'Difficulty', kolay: 'Easy', normal: 'Normal', usta: 'Master',
    elSayisi: 'Rounds per game', muzik: 'Music', efekt: 'Sound effects', acik: 'On', kapali: 'Off',
    kozAyari: 'Trump', kozIhaleci: 'Bidder picks', kozMacaAyar: 'Spades only',
    ipucu: 'Hint', ses: 'Sound', menu: 'Menu',
    hepsiniAc: 'Claim all ({n})', hepsiniAcYazi: 'Claimed the last {n} tricks',
    ad_sen: 'You',
    zorlukBilgi: 'Level: {z}',
    elNo: 'Round {a}/{b}', koz: 'Trump', ihaleYok: 'Bidding...', ihaleBilgi: 'Bid: {ad} {n}',
    skor: 'Score {n}', alinan: 'Tricks {a}', alinanIhale: '{a} / {b}', alinanSavunma: '{a}',
    kalanEl: 'Tricks left: {n}', kozEtiket: 'Trump',
    renk_maca: 'Spades', renk_kupa: 'Hearts', renk_sinek: 'Clubs', renk_karo: 'Diamonds',
    kartSay: '{n} cards',
    ihale: 'Bidding', ihaleSoru: 'How many tricks will you win?', enYuksek: 'Highest bid: {ad} {n}', teklifYok: 'No bid yet',
    pas: 'Pass', teklif: 'Bid {n}',
    kozBaslik: 'Pick the trump', kozAcik: 'Pick the suit where you have many and high cards.', kozAc: 'Pick the trump', kozKucult: 'Hide',
    kozSen: 'You picked {r} as trump', kozBot: '{ad} picked {r} as trump', kozDusunuyor: '{ad} is picking the trump...',
    sira: 'Your turn! {e} a card.', oynuyor: '{ad} is playing...', ihaleSira: 'Your bid!', ihaleDusunuyor: '{ad} is bidding...',
    dokun: 'Tap', tikla: 'Click',
    herkesPas: 'Everyone passed. Dealing again...',
    zorunluSen: 'Everyone passed. You must take {n}.', zorunluBot: 'Everyone passed. {ad} must take {n}.',
    ihaleSen: 'You won the bid: {n}', ihaleBot: '{ad} won the bid: {n}',
    tuttuYazi: 'Bid made!', yattiYazi: 'Bid failed!', tuttu: 'Made', yatti: 'Failed',
    elBitti: 'Round over', oyuncu: 'Player', elSutunu: 'Tricks', buEl: 'Round', genel: 'Total',
    ihaleSonuc: '{ad} bid {n} and took {m}: {s}', sonrakiEl: 'Next round', sonucuGor: 'See result',
    ozDedi: 'Said', ozAldi: 'Took', ozEl: '{n} tricks', ozPuan: '{n} pts',
    sozIhale: 'Bid {n}', sozZorunlu: 'Forced bid {n}', sozPas: 'Pass', sozGecildi: 'Bid {n}, outbid',
    nedenTuttu: 'Bid made: +{n} (tricks taken)', nedenYatti: 'Bid failed: -{n} (the bid)',
    nedenSavunma: 'Defending: 1 point per trick', nedenSifir: 'No tricks: loses the bid, -{n}',
    toplamlar: 'Totals',
    geriAlDugme: '↶ Undo (ad)',
    reklamYok: 'No ad available right now. Try again later.',
    reklamDugme: 'Watch an ad: get 3 hints', reklamNot: 'An ad will play. Reward: 3 hints.', odulAlindi: 'Reward received: +3 hints',
    kazandin: 'You win!', kaybettin: 'Game over', tekrar: 'Play again', anaEkran: 'Home', siralama: 'Final standings',
    duraklatildi: 'Paused', devam: 'Resume', anaDon: 'Back to home',
  },
  tr: {
    baslik: 'Batak', marka: 'Masa Games',
    oyna: 'Oyna', nasil: 'Nasıl oynanır', ayarlar: 'Ayarlar', kapat: 'Kapat',
    istatistik: 'Oynanan {a} · Kazanılan {b} · En iyi {c}',
    n1: 'Herkese 13 kart dağıtılır. Kaç el alacağını söyle (5 ile 13 arası) ya da pas geç.',
    n2: 'Herkes pas geçerse ilk konuşan 4 el almak zorundadır.',
    n3: 'İhaleyi alan kozu seçer, sonra ilk kartı o açar.',
    n4: 'Açılan renge uy, elinde varsa daha büyük kart at.',
    n5: 'O renkten kartın yoksa koz atmak zorundasın. Koz diğer tüm renkleri yener.',
    n6: 'Biri koz atmadan koz ile el açılmaz (elinde yalnız koz kaldıysa açılır).',
    n7: 'Puan: ihale tutarsa aldığın tüm eller kadar puan alırsın, yatarsa -ihale. Savunmacı aldığı her el için +1 alır; hiç el alamayan ihale kadar kaybeder.',
    ogreticiBaslat: 'Öğreticiyi oyna',
    hizli: 'İhale ettiğin kadar el al. Koz diğer tüm renkleri yener.',
    zorluk: 'Zorluk', kolay: 'Kolay', normal: 'Normal', usta: 'Usta',
    elSayisi: 'Oyun kaç tur', muzik: 'Müzik', efekt: 'Ses efektleri', acik: 'Açık', kapali: 'Kapalı',
    kozAyari: 'Koz', kozIhaleci: 'İhaleci seçer', kozMacaAyar: 'Koz maça',
    ipucu: 'İpucu', ses: 'Ses', menu: 'Menü',
    hepsiniAc: 'Hepsini aç ({n})', hepsiniAcYazi: 'Kalan {n} el alındı',
    ad_sen: 'Sen',
    zorlukBilgi: 'Seviye: {z}',
    elNo: 'Tur {a}/{b}', koz: 'Koz', ihaleYok: 'İhale...', ihaleBilgi: 'İhale: {ad} {n}',
    skor: 'Puan {n}', alinan: 'El {a}', alinanIhale: '{a} / {b}', alinanSavunma: '{a}',
    kalanEl: 'Kalan el: {n}', kozEtiket: 'Koz',
    renk_maca: 'Maça', renk_kupa: 'Kupa', renk_sinek: 'Sinek', renk_karo: 'Karo',
    kartSay: '{n} kart',
    ihale: 'İhale', ihaleSoru: 'Kaç el alacaksın?', enYuksek: 'En yüksek: {ad} {n}', teklifYok: 'Henüz teklif yok',
    pas: 'Pas', teklif: 'İhale {n}',
    kozBaslik: 'Kozu seç', kozAcik: 'Hangi renkte çok ve büyük kartın varsa onu seç.', kozAc: 'Kozu seç', kozKucult: 'Gizle',
    kozSen: 'Kozu {r} seçtin', kozBot: '{ad} kozu {r} seçti', kozDusunuyor: '{ad} kozu seçiyor...',
    sira: 'Sıra sende! Bir karta {e}.', oynuyor: '{ad} oynuyor...', ihaleSira: 'İhale sırası sende!', ihaleDusunuyor: '{ad} düşünüyor...',
    dokun: 'dokun', tikla: 'tıkla',
    herkesPas: 'Herkes pas geçti. Yeniden dağıtılıyor...',
    zorunluSen: 'Herkes pas geçti. {n} almak zorundasın.', zorunluBot: 'Herkes pas geçti. {ad} {n} almak zorunda.',
    ihaleSen: 'İhaleyi sen aldın: {n}', ihaleBot: '{ad} ihaleyi aldı: {n}',
    tuttuYazi: 'İhale tuttu!', yattiYazi: 'İhale yattı!', tuttu: 'Tuttu', yatti: 'Yattı',
    elBitti: 'Tur bitti', oyuncu: 'Oyuncu', elSutunu: 'El', buEl: 'Bu tur', genel: 'Genel',
    ihaleSonuc: '{ad} {n} ihale etti, {m} el aldı: {s}', sonrakiEl: 'Sonraki tur', sonucuGor: 'Sonucu gör',
    ozDedi: 'Dedi', ozAldi: 'Aldı', ozEl: '{n} el', ozPuan: '{n} puan',
    sozIhale: 'İhale {n}', sozZorunlu: 'Zorunlu ihale {n}', sozPas: 'Pas', sozGecildi: '{n} dedi, geçildi',
    nedenTuttu: 'İhale tuttu: +{n} (aldığın el kadar)', nedenYatti: 'İhale yattı: -{n} (ihale kadar)',
    nedenSavunma: 'Savunma: her el 1 puan', nedenSifir: 'Hiç el alamadı: ihale kadar kayıp, -{n}',
    toplamlar: 'Toplam',
    geriAlDugme: '↶ Geri al (reklam)',
    reklamYok: 'Şu an reklam yok. Biraz sonra yeniden dene.',
    reklamDugme: 'Reklam izle: 3 ipucu kazan', reklamNot: 'Kısa bir reklam gösterilecek. Ödül: 3 ipucu.', odulAlindi: 'Ödül alındı: +3 ipucu',
    kazandin: 'Kazandın!', kaybettin: 'Oyun bitti', tekrar: 'Tekrar oyna', anaEkran: 'Ana ekran', siralama: 'Son sıralama',
    duraklatildi: 'Duraklatıldı', devam: 'Devam', anaDon: 'Ana ekrana dön',
  },
};

/** Bot adları: dil -> seviye -> 3 isim (sıra: sağ, karşı, sol; main.js YUZLER ile aynı sıra: normal = erkek, erkek, kadın). Yeni dil eklemek için yalnız buraya bir kol eklenir; bulunamazsa İngilizce. */
export const BOT_ADLARI = {
  tr: {
    kolay: ['Hatice Hala', 'Ayşe Teyze', 'Cemil Amca'],
    normal: ['Kemal Abi', 'Mehmet Abi', 'Selma Abla'],
    usta: ['Usta Hasan', 'Kahveci Rıza', 'Usta Nuri'],
  },
  en: {
    kolay: ['Grandma Rose', 'Aunt Betty', 'Uncle Joe'],
    normal: ['Big Dave', 'Frank', 'Miss Carol'],
    usta: ['Ace Walter', 'Captain Hank', 'Professor Gus'],
  },
  ru: {
    kolay: ['Баба Нина', 'Тётя Валя', 'Дядя Петя'],
    normal: ['Дядя Коля', 'Михалыч', 'Тётя Люда'],
    usta: ['Мастер Иван', 'Капитан Семён', 'Профессор Глеб'],
  },
  es: {
    kolay: ['Abuela Rosa', 'Tía Carmen', 'Tío Paco'],
    normal: ['Don Miguel', 'Pepe', 'Doña Laura'],
    usta: ['Maestro Rafael', 'Capitán Álvaro', 'Profesor Néstor'],
  },
  pt: {
    kolay: ['Vovó Rosa', 'Tia Cida', 'Tio Zé'],
    normal: ['Seu Manoel', 'Zeca', 'Dona Lurdes'],
    usta: ['Mestre Raimundo', 'Capitão Joaquim', 'Professor Nélson'],
  },
};

/** Öğretici metinleri (ortak/ogretici.js sözlüğü). Madde madde, kısa. */
export const OGRETICI_SOZLUK = {
  en: {
    kartlar: ['These are your 13 cards.', 'The ace is the highest card in each suit.', 'Look for a suit where you hold many cards.'],
    ihale: ['Say how many tricks you will take.', 'You hold many hearts, so try 5 or more.', 'Pass if your hand is weak. {Eylem} a number.'],
    koz: ['You won the bid, so you pick the trump.', 'Choose the suit where you have many and high cards.', 'Hearts are your longest suit here. {Eylem} a suit.'],
    oyna: ['You lead the first card.', 'Others must follow your suit and play higher if they can.', 'No card of that suit? They must play a trump. {Eylem} a card.'],
    al: ['The highest card of the suit wins the trick, but any trump beats it.', 'The winner collects the cards, the counter goes up, and the winner leads next.', 'Take at least as many tricks as you bid to score.'],
  },
  tr: {
    kartlar: ['Bunlar senin 13 kartın.', 'Her renkte As en büyük karttır.', 'Çok kartın olduğu bir renk ara.'],
    ihale: ['Kaç el alacağını söyle.', 'Elinde çok kupa var, 5 ve üstünü dene.', 'Eline güvenmiyorsan pas de. Bir sayıya {eylem}.'],
    koz: ['İhaleyi aldın, kozu sen seçersin.', 'Çok ve büyük kartın olduğu rengi seç.', 'Burada en uzun rengin kupa. Bir renge {eylem}.'],
    oyna: ['İlk kartı sen açarsın.', 'Diğerleri rengine uyar, varsa daha büyük atar.', 'O renkten kartı yoksa koz atmak zorunda. Bir karta {eylem}.'],
    al: ['Rengin en büyük kartı eli alır, ama her koz onu yener.', 'Kazanan kartları toplar, sayaç artar, sonraki eli o açar.', 'Puan için ihale ettiğin kadar el almalısın.'],
  },
};
/** Öğretici için sabit dağıtım: senin elin (koz için kupa uygun). Kalan kartlar botlara karışık dağıtılır. */
export const OGRETICI_ELI = ['ku1', 'ku13', 'ku12', 'ku10', 'ku7', 'ku4', 'ma1', 'ma5', 'sn13', 'sn9', 'sn3', 'ka6', 'ka2'];

let dil = 'en';
/** Dil kodunu ayarlar: sözlükte ya da bot adlarında olan 2 harfli kod; yoksa 'en'. Dil YALNIZ platform.dil()'den gelir. */
export function dilAyarla(kod) { const k = String(kod || '').toLowerCase().slice(0, 2); dil = (SOZLUK[k] || BOT_ADLARI[k]) ? k : 'en'; if (typeof document !== 'undefined') document.documentElement.lang = dil; return dil; }
export const dilKodu = () => dil;
/** seviye: kolay|normal|usta, n: 0..2 */
export const botAdi = (seviye, n) => ((BOT_ADLARI[dil] || BOT_ADLARI.en)[seviye] || BOT_ADLARI.en.normal)[n];
export function t(anahtar, p = {}) {
  const s = (((SOZLUK[dil] || SOZLUK.en)[anahtar]) ?? SOZLUK.en[anahtar] ?? anahtar);
  return String(s).replace(/\{(\w+)\}/g, (_, k) => (p[k] ?? ''));
}
/** data-t="anahtar" öğelerinin metnini, data-t-aria olanların aria-label'ını doldurur. */
export function sayfayiCevir(kok = document) {
  kok.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
  kok.querySelectorAll('[data-t-aria]').forEach((e) => { e.setAttribute('aria-label', t(e.dataset.tAria)); });
}
