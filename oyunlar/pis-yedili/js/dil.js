// Tüm metinler burada (TR + EN). Dil YALNIZ platform.dil()'den gelir (tarayıcı dili kullanılmaz). Varsayılan ve yedek: İngilizce.
export const SOZLUK = {
  en: {
    baslik: 'Pis Yedili', marka: 'Masa Games', slogan: 'Who gets stuck with the dirty seven?',
    oyna: 'Play', nasil: 'How to play', ayarlar: 'Settings', kapat: 'Close',
    istatistik: 'Played {a} · Won {b} · Best {c}',
    zorluk: 'Difficulty', kolay: 'Easy', normal: 'Normal', usta: 'Master',
    hedefPuan: 'Game ends at', muzik: 'Music', efekt: 'Sound effects', kartIpucu: 'Card hints', acik: 'On', kapali: 'Off',
    ipucu: 'Hint', ses: 'Sound', menu: 'Menu',
    ad_sen: 'You',
    elNo: 'Hand {a}', hedef: 'Goal {n}', yon: 'Direction', yonSaat: 'Clockwise', yonTers: 'Counter-clockwise',
    skor: 'Points {n}', kartlar: 'Cards {n}', kartSay: '{n} cards',
    deste: 'Draw pile', atilan: 'Top card', renk: 'Suit', siradaki: 'Playing now',
    renkSec: 'Pick a suit', maca: 'Spades', kupa: 'Hearts', sinek: 'Clubs', karo: 'Diamonds',
    pas: 'Pass', cek: 'Draw',
    sira: 'Your turn! {e} a card.', siraAs: 'Ace! Play one more card. {e} one.', siraCek: 'No card fits. {e} the pile to draw.',
    siraCeza: 'Add a 7, or {e} the pile to draw {n}.', siraCezaCek: 'Draw {n} cards! {e} the pile.',
    siraCekildi: 'Play the card you drew, or pass.', kartVar: 'You have a card to play.',
    dokun: 'Tap', tikla: 'Click',
    oynuyor: '{ad} is playing...', cekti: '{ad} draws {n}', pasGecti: '{ad} passes', cekmeYok: 'No cards left to draw',
    e_yedi: '7: next player draws {n}', e_sekiz: '8: turn skipped', e_on: '10: direction reversed', e_vale: 'Jack: suit chosen → {r}', e_as: 'Ace: one more card',
    e_atlandi: '{ad} is skipped',
    e_yedi_kisa: '+{n} cards', e_sekiz_kisa: 'Skipped', e_on_kisa: 'Reversed', e_vale_kisa: 'Suit: {r}', e_as_kisa: 'Again',
    tip_yedi: '+3 to next player', tip_sekiz: 'Skips next player', tip_on: 'Reverses direction', tip_vale: 'Lets you pick a suit', tip_as: 'Play again',
    kartlarDugme: 'Cards', rehberBaslik: 'Card guide',
    rb_esle: 'Match', rd_esle: 'Same suit or same number as the top card.',
    rb_yedi: '7', rd_yedi: 'Next player draws 3. Add your own 7 (3, 6, 9...) to pass it on; if you can\'t, you draw the total.',
    rb_sekiz: '8', rd_sekiz: 'The next player is skipped.',
    rb_on: '10', rd_on: 'The direction reverses.',
    rb_vale: 'Jack', rd_vale: 'Goes on any card; you pick the suit (not while a 7 draw is pending).',
    rb_as: 'Ace', rd_as: 'You play one more card.',
    rb_cek: 'No card?', rd_cek: 'No card to play? Draw 1; if it fits you may play it. Empty pile: discards are reshuffled.',
    rb_puan: 'Points', rd_puan: 'Cards left in hand: Jack 25, 7 20, Ace 15, King and Queen 10, others face value.',
    rb_son: 'Last card', rd_son: 'Finish with a 7: points x3. Finish with a Jack: x2. The last card must match the top card\'s suit or number; if it doesn\'t, only a Jack can finish (with + cards pending, only a 7).',
    rb_bitis: 'Game end', rd_bitis: 'Reaching {n} points ends the game. Fewest points wins.',
    elBitti: 'Hand over', oyuncu: 'Player', kalan: 'Cards', buEl: 'This hand', toplam: 'Total', genel: 'Total',
    elKazandi: '{ad} emptied the hand!', kilit: 'Nobody can draw. Fewest points wins the hand.',
    carpan7: 'Last card was a 7: points x3', carpanVale: 'Last card was a Jack: points x2',
    sonrakiEl: 'Next hand', sonucuGor: 'See result',
    geriAlDugme: '↶ Undo (ad)',
    reklamYok: 'No ad available right now. Try again later.',
    reklamDugme: 'Watch an ad: get 3 hints', reklamNot: 'An ad will play. Reward: 3 hints.', odulAlindi: 'Reward received: +3 hints',
    kazandin: 'You win!', kaybettin: 'Game over', tekrar: 'Play again', anaEkran: 'Home', siralama: 'Final standings', enAz: 'Fewest points wins',
    duraklatildi: 'Paused', devam: 'Resume', anaDon: 'Back to home',
    ogrBitti: 'You emptied your hand!',
  },
  tr: {
    baslik: 'Pis Yedili', marka: 'Masa Games', slogan: 'Pis yediliyi bu sefer kim yiyecek?',
    oyna: 'Oyna', nasil: 'Nasıl oynanır', ayarlar: 'Ayarlar', kapat: 'Kapat',
    istatistik: 'Oynanan {a} · Kazanılan {b} · En iyi {c}',
    zorluk: 'Zorluk', kolay: 'Kolay', normal: 'Normal', usta: 'Usta',
    hedefPuan: 'Oyun şu puanda biter', muzik: 'Müzik', efekt: 'Ses efektleri', kartIpucu: 'Kart ipuçları', acik: 'Açık', kapali: 'Kapalı',
    ipucu: 'İpucu', ses: 'Ses', menu: 'Menü',
    ad_sen: 'Sen',
    elNo: 'El {a}', hedef: 'Hedef {n}', yon: 'Yön', yonSaat: 'Saat yönü', yonTers: 'Saat yönünün tersi',
    skor: 'Puan {n}', kartlar: 'Kart {n}', kartSay: '{n} kart',
    deste: 'Çekme destesi', atilan: 'Üstteki kart', renk: 'Renk', siradaki: 'Sıra bunda',
    renkSec: 'Renk seç', maca: 'Maça', kupa: 'Kupa', sinek: 'Sinek', karo: 'Karo',
    pas: 'Pas', cek: 'Çek',
    sira: 'Sıra sende! Bir karta {e}.', siraAs: 'As! Bir kart daha at. Birine {e}.', siraCek: 'Atacak kart yok. Çekmek için desteye {e}.',
    siraCeza: 'Bir 7 ekle ya da {n} kart çekmek için desteye {e}.', siraCezaCek: '{n} kart çek! Desteye {e}.',
    siraCekildi: 'Çektiğin kartı at ya da pas de.', kartVar: 'Atacak kartın var.',
    dokun: 'dokun', tikla: 'tıkla',
    oynuyor: '{ad} oynuyor...', cekti: '{ad} {n} kart çekti', pasGecti: '{ad} pas dedi', cekmeYok: 'Çekilecek kart kalmadı',
    e_yedi: '7: sıradaki {n} kart çeker', e_sekiz: '8: sıra atladı', e_on: '10: yön değişti', e_vale: 'Vale: renk seçildi → {r}', e_as: 'As: bir kart daha',
    e_atlandi: '{ad} atlandı',
    e_yedi_kisa: '+{n} kart', e_sekiz_kisa: 'Atlandı', e_on_kisa: 'Yön değişti', e_vale_kisa: 'Renk: {r}', e_as_kisa: 'Bir daha',
    tip_yedi: '+3 çektirir', tip_sekiz: 'Sıradakini atlar', tip_on: 'Yön değiştirir', tip_vale: 'Renk seçtirir', tip_as: 'Bir daha oynarsın',
    kartlarDugme: 'Kartlar', rehberBaslik: 'Kart rehberi',
    rb_esle: 'Uydur', rd_esle: 'Üstteki kartla aynı renk ya da aynı sayı.',
    rb_yedi: '7', rd_yedi: 'Sıradaki 3 kart çeker. Kendi 7\'nle ekle (3, 6, 9...); ekleyemeyen toplamı çeker.',
    rb_sekiz: '8', rd_sekiz: 'Sıradaki oyuncu atlanır.',
    rb_on: '10', rd_on: 'Oyun yönü değişir.',
    rb_vale: 'Vale', rd_vale: 'Her kartın üstüne atılır, rengi sen seçersin (7 çekme sırası beklerken değil).',
    rb_as: 'As', rd_as: 'Bir kart daha oynarsın.',
    rb_cek: 'Kartın yok mu?', rd_cek: 'Atacak kartın yok mu? 1 kart çek; uyuyorsa atabilirsin. Deste biterse atılanlar karılır.',
    rb_puan: 'Puanlar', rd_puan: 'Elde kalan: Vale 25, 7 20, As 15, Papaz ve Kız 10, diğerleri yüz değeri.',
    rb_son: 'Son kart', rd_son: 'Eli 7 ile bitirirsen puanlar x3, Vale ile bitirirsen x2 olur. Son kart da ortadaki kartın rengine ya da sayısına uymalı; uymuyorsa yalnız Vale ile bitirilebilir (+ kart birikmişken yalnız 7).',
    rb_bitis: 'Oyun sonu', rd_bitis: '{n} puana ulaşan oyunu bitirir. En az puanlı kazanır.',
    elBitti: 'El bitti', oyuncu: 'Oyuncu', kalan: 'Kart', buEl: 'Bu el', toplam: 'Toplam', genel: 'Genel',
    elKazandi: '{ad} elini bitirdi!', kilit: 'Kimse kart çekemiyor. En az puanlı eli kazanır.',
    carpan7: 'Son kart 7: puanlar x3', carpanVale: 'Son kart Vale: puanlar x2',
    sonrakiEl: 'Sonraki el', sonucuGor: 'Sonucu gör',
    geriAlDugme: '↶ Geri al (reklam)',
    reklamYok: 'Şu an reklam yok. Biraz sonra yeniden dene.',
    reklamDugme: 'Reklam izle: 3 ipucu kazan', reklamNot: 'Kısa bir reklam gösterilecek. Ödül: 3 ipucu.', odulAlindi: 'Ödül alındı: +3 ipucu',
    kazandin: 'Kazandın!', kaybettin: 'Oyun bitti', tekrar: 'Tekrar oyna', anaEkran: 'Ana ekran', siralama: 'Son sıralama', enAz: 'En az puan kazanır',
    duraklatildi: 'Duraklatıldı', devam: 'Devam', anaDon: 'Ana ekrana dön',
    ogrBitti: 'Elini bitirdin!',
  },
};

/** Bot adları: dil -> 3 isim (sol, üst, sağ koltuk). Bot adı sırası sabit: Mehmet/Joe, Ayşe/Rose, Rıza/Charlie. Yeni dil eklemek = yeni liste. */
export const BOT_ISIMLERI = {
  tr: ['Mehmet Abi', 'Ayşe Teyze', 'Kahveci Rıza'],
  en: ['Uncle Joe', 'Grandma Rose', 'Cafe Charlie'],
  ru: ['Дядя Петя', 'Баба Нина', 'Повар Гриша'],
  es: ['Tío Paco', 'Abuela Rosa', 'Cafetero Julián'],
  pt: ['Tio Zé', 'Vovó Rosa', 'Zé do Café'],
};

/** Öğretici metinleri (ortak/ogretici.js sözlük biçimi). {eylem} = tıkla / dokun. */
export const OGR_SOZLUK = {
  en: {
    o1: ['Play a card with the same suit or the same number as the top card.', 'Glowing cards can be played. {Eylem} one.'],
    o2: ['A 7 is special: the next player draws 3 cards.', '8 skips a player, 10 reverses the direction, Ace lets you play again.', '{Eylem} the glowing 7.'],
    o3: ['A Jack goes on any card and you choose the suit.', '{Eylem} the Jack, then pick a suit.'],
    o4: ['No card fits? Draw one from the pile.', '{Eylem} the draw pile.'],
    o5: ['Empty your hand first to win the hand.', 'Cards left in hand are points: fewest wins.', '{Eylem} your last card.'],
  },
  tr: {
    o1: ['Üstteki kartla aynı renkten ya da aynı sayıdan bir kart oyna.', 'Parlayan kartlar oynanabilir. Birine {eylem}.'],
    o2: ['7 özel bir karttır: sıradaki 3 kart çeker.', '8 sıra atlatır, 10 yönü değiştirir, As bir kart daha oynatır.', 'Parlayan 7\'ye {eylem}.'],
    o3: ['Vale her kartın üstüne atılır, rengi sen seçersin.', 'Vale\'ye {eylem}, sonra bir renk seç.'],
    o4: ['Oynayacak kartın yok mu? Desteden bir kart çek.', 'Çekme destesine {eylem}.'],
    o5: ['Elini ilk bitiren eli kazanır.', 'Elde kalan kartlar puandır: en az puanlı kazanır.', 'Son kartına {eylem}.'],
  },
};

let dil = 'en';
/** Dil kodunu ayarlar: sözlükte ya da bot adlarında olan 2 harfli kod; yoksa 'en'. Dil YALNIZ platform.dil()'den gelir. */
export function dilAyarla(kod) { const k = String(kod || '').toLowerCase().slice(0, 2); dil = (SOZLUK[k] || BOT_ISIMLERI[k]) ? k : 'en'; if (typeof document !== 'undefined') document.documentElement.lang = dil; return dil; }
export const dilKodu = () => dil;
/** Botun adı (i = 0..2: sol, üst, sağ). Dil listesi yoksa İngilizce. */
export const botAdi = (i) => (BOT_ISIMLERI[dil] || BOT_ISIMLERI.en)[i];
export function t(anahtar, p = {}) {
  const s = (((SOZLUK[dil] || SOZLUK.en)[anahtar]) ?? SOZLUK.en[anahtar] ?? anahtar);
  return String(s).replace(/\{(\w+)\}/g, (_, k) => (p[k] ?? ''));
}
/** data-t="anahtar" öğelerinin metnini, data-t-aria olanların aria-label'ını doldurur. */
export function sayfayiCevir(kok = document) {
  kok.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
  kok.querySelectorAll('[data-t-aria]').forEach((e) => { e.setAttribute('aria-label', t(e.dataset.tAria)); });
}
