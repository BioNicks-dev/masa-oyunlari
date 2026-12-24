// Tüm metinler burada. Dil, kayıtlı oyuncu seçimi varsa ondan, yoksa platform.dil()'den gelir (tarayıcı dili kullanılmaz).
// Varsayılan ve yedek dil: İngilizce.
export const SOZLUK = {
  en: {
    baslik: 'Pisti', marka: 'Masa Games',
    oyna: 'Play', nasil: 'How to play', ayarlar: 'Settings', kapat: 'Close', dilSec: 'Language',
    istatistik: 'Played {a} · Won {b} · Pisti {c}',
    kurallar: 'Rules', ogretici: 'Tutorial', ogrBaslat: 'Play the tutorial',
    demoYazi: 'Match the card: take the pile', demoPisti: 'PISTI! +10',
    kBaslikAkis: 'How a hand goes', kBaslikAlma: 'Taking the pile', kBaslikPuan: 'Points', kBaslikSon: 'End of a hand',
    kAkis: [
      'Two players, 52 cards. 4 cards go face-up/face-down to the table, 4 to each player.',
      'You and your opponent take turns playing one card onto the pile.',
      'When both hands are empty, 4 more cards are dealt to each player.',
    ],
    kAlma: [
      'Play a card with the same number as the top card: you take the whole pile.',
      'A Jack (J) takes the whole pile, whatever the top card is.',
      'A Jack played on an empty table stays there.',
      'Pisti: the pile has only ONE card and you match it by number: +10 points.',
      'Jack on a single Jack: +20 points. A Jack on a single non-Jack card is not a pisti.',
    ],
    kPuanSatirlari: [
      ['A', null, 'Each Ace', '1'], ['J', null, 'Each Jack', '1'], ['2', 'sinek', 'Club 2', '2'], ['10', 'karo', 'Diamond 10', '3'],
      [null, null, 'Most cards at the end of the hand', '+3'], [null, null, 'Each pisti', '+10'], ['J', null, 'Jack on a single Jack', '+20'],
      [null, null, 'All other cards', '0'],
    ],
    kSon: [
      'The last cards left on the table go to the player who took last.',
      'The player with the most cards gets +3 (nobody on a tie).',
      'First to reach the target score wins; the target is set in Settings.',
    ],
    puanEt: 'Points', kartlarKisa: 'Cards: {a}', pistiKisa: 'Pisti: {b}', seviye_kolay: 'Easy', seviye_normal: 'Normal', seviye_usta: 'Master',
    deste: 'Deck', toplamPuan: 'Total',
    ogr_giris: ['Play one of your 4 cards onto the pile each turn.'],
    ogr_esle: ['Play a matching card to take the whole pile.'],
    ogr_vale: ['A Jack takes the whole pile.'],
    ogr_pisti: ['One card on the table and you match it: PISTI, 10 points.'],
    ogr_bitti: 'Well done! Now play a real game.',
    zorluk: 'Difficulty', kolay: 'Easy', normal: 'Normal', usta: 'Master',
    hedefPuan: 'Target score', muzik: 'Music', efekt: 'Sound effects', acik: 'On', kapali: 'Off',
    skor: 'Score', sen: 'You', rakip: 'Opponent', hedef: 'Goal {n}',
    sira: 'Your turn! Pick a card.', oynuyor: '{ad} is playing...',
    vale: 'Jack!', pisti: 'PISTI!', hizli: 'Fast!', kartAldi: '+{n} cards',
    ipucu: 'Hint', ses: 'Sound', menu: 'Menu',
    elBitti: 'Hand over', kartSayisi: 'Cards taken', rAs: 'Aces (1 each)', rVale: 'Jacks (1 each)', rSinek: 'Club 2 (2)', rKaro: 'Diamond 10 (3)',
    enCok: 'Most cards (+3)', pistiSatir: 'Pisti (10; J on J 20)', buEl: 'This hand', genel: 'Total',
    sonrakiEl: 'Next hand', sonucuGor: 'See result',
    geriAlDugme: '↶ Undo (ad)',
    reklamYok: 'No ad available right now. Try again later.',
    reklamDugme: 'Watch an ad: get 3 hints',
    reklamNot: 'A short ad will play. Reward: 3 hints.',
    odulAlindi: 'Reward received: +3 hints',
    kazandin: 'You win!', kaybettin: 'You lose', tekrar: 'Play again', anaEkran: 'Home',
    duraklatildi: 'Paused', devam: 'Resume', anaDon: 'Back to home',
  },
  tr: {
    baslik: 'Pisti', marka: 'Masa Games',
    oyna: 'Oyna', nasil: 'Nasıl oynanır', ayarlar: 'Ayarlar', kapat: 'Kapat', dilSec: 'Dil',
    istatistik: 'Oynanan {a} · Kazanılan {b} · Pişti {c}',
    kurallar: 'Kurallar', ogretici: 'Öğretici', ogrBaslat: 'Öğreticiyi oyna',
    demoYazi: 'Aynı sayıyı at, yığını al', demoPisti: 'PİŞTİ! +10',
    kBaslikAkis: 'Bir el nasıl geçer', kBaslikAlma: 'Yığını almak', kBaslikPuan: 'Puanlar', kBaslikSon: 'El sonu',
    kAkis: [
      '2 oyuncu, 52 kart. Yere 4 kart (üstteki açık), her oyuncuya 4 kart verilir.',
      'Sen ve rakip sırayla yığının üstüne bir kart atarsınız.',
      'İki el de bitince herkese 4 kart daha dağıtılır.',
    ],
    kAlma: [
      'Üstteki kartla aynı sayıda kart atarsan tüm yığını alırsın.',
      'Vale (J) üstte ne olursa olsun tüm yığını alır.',
      'Boş masaya atılan Vale yerde kalır.',
      'Pişti: yerde TEK kart varken aynı sayıyla alırsan +10 puan.',
      'Tek Vale\'nin üstüne Vale ile pişti: +20 puan. Tek (Vale olmayan) karta Vale ile almak pişti sayılmaz.',
    ],
    kPuanSatirlari: [
      ['A', null, 'Her As', '1'], ['J', null, 'Her Vale', '1'], ['2', 'sinek', 'Sinek 2', '2'], ['10', 'karo', 'Karo 10', '3'],
      [null, null, 'El sonunda en çok kart', '+3'], [null, null, 'Her pişti', '+10'], ['J', null, 'Tek Vale üstüne Vale pişti', '+20'],
      [null, null, 'Diğer tüm kartlar', '0'],
    ],
    kSon: [
      'Son kartlardan sonra yerde kalanlar en son alan oyuncuya gider.',
      'En çok kartı toplayan +3 alır (eşitlikte kimse almaz).',
      'Hedef puana ilk ulaşan kazanır; hedefi Ayarlar\'dan seçersin.',
    ],
    puanEt: 'Puan', kartlarKisa: 'Kartlar: {a}', pistiKisa: 'Pişti: {b}', seviye_kolay: 'Kolay', seviye_normal: 'Normal', seviye_usta: 'Usta',
    deste: 'Deste', toplamPuan: 'Toplam',
    ogr_giris: ['Elindeki 4 karttan birini sırayla yığının üstüne at.'],
    ogr_esle: ['Yerdeki kartla aynı kartı at, yığını al.'],
    ogr_vale: ['Vale ile tüm yığını alırsın.'],
    ogr_pisti: ['Yerde tek kart varken aynısını atarsan: PİŞTİ, 10 puan.'],
    ogr_bitti: 'Aferin! Şimdi gerçek bir oyun oyna.',
    zorluk: 'Zorluk', kolay: 'Kolay', normal: 'Normal', usta: 'Usta',
    hedefPuan: 'Hedef puan', muzik: 'Müzik', efekt: 'Ses efektleri', acik: 'Açık', kapali: 'Kapalı',
    skor: 'Skor', sen: 'Sen', rakip: 'Rakip', hedef: 'Hedef {n}',
    sira: 'Sıra sende! Bir kart seç.', oynuyor: '{ad} oynuyor...',
    vale: 'Vale!', pisti: 'PİŞTİ!', hizli: 'Hızlı!', kartAldi: '+{n} kart',
    ipucu: 'İpucu', ses: 'Ses', menu: 'Menü',
    elBitti: 'El bitti', kartSayisi: 'Toplanan kart', rAs: 'As (her biri 1)', rVale: 'Vale (her biri 1)', rSinek: 'Sinek 2 (2)', rKaro: 'Karo 10 (3)',
    enCok: 'En çok kart (+3)', pistiSatir: 'Pişti (10; Vale-Vale 20)', buEl: 'Bu el', genel: 'Genel',
    sonrakiEl: 'Sonraki el', sonucuGor: 'Sonucu gör',
    geriAlDugme: '↶ Geri al (reklam)',
    reklamYok: 'Şu an reklam yok. Biraz sonra yeniden dene.',
    reklamDugme: 'Reklam izle: 3 ipucu kazan',
    reklamNot: 'Kısa bir reklam gösterilecek. Ödül: 3 ipucu.',
    odulAlindi: 'Ödül alındı: +3 ipucu',
    kazandin: 'Kazandın!', kaybettin: 'Kaybettin', tekrar: 'Tekrar Oyna', anaEkran: 'Ana ekran',
    duraklatildi: 'Duraklatıldı', devam: 'Devam', anaDon: 'Ana ekrana dön',
  },
};
/** Bot isimleri: dil -> seviye -> ad. Yeni dil eklemek için yalnız bir anahtar daha eklenir (yedek: en). */
export const BOT_ISIMLERI = {
  en: { kolay: 'Grandma Rose', normal: 'Uncle Joe', usta: 'Ace Walter' },
  tr: { kolay: 'Ayşe Teyze', normal: 'Mehmet Abi', usta: 'Kahveci Rıza' },
  ru: { kolay: 'Баба Нина', normal: 'Дядя Петя', usta: 'Мастер Иван' },
  es: { kolay: 'Abuela Rosa', normal: 'Tío Paco', usta: 'Maestro Rafael' },
  pt: { kolay: 'Vovó Rosa', normal: 'Tio Zé', usta: 'Mestre Raimundo' },
};
let dil = 'en';
const gecerliDil = (kod) => { const k = String(kod || '').toLowerCase().slice(0, 2); return (SOZLUK[k] || BOT_ISIMLERI[k]) ? k : null; };
/** Başlangıç dili: kayıtlı oyuncu seçimi portal dilinden önce gelir; geçersizse portal, o da yoksa 'en'. */
export function baslangicDili(secim, portalDil = 'en') { return gecerliDil(secim) || gecerliDil(portalDil) || 'en'; }
/** Dil kodunu ayarlar: sözlükte ya da bot adlarında olan 2 harfli kod; yoksa 'en'. */
export function dilAyarla(kod) { dil = gecerliDil(kod) || 'en'; if (typeof document !== 'undefined') document.documentElement.lang = dil; return dil; }
export const aktifDil = () => dil;
/** Bot adı: botAdi('kolay') -> aktif dilin listesinden. */
export function botAdi(seviye, kod = dil) { const l = BOT_ISIMLERI[kod] || BOT_ISIMLERI.en; return l[seviye] || l.normal; }
/** Metin listesi (madde madde anahtarlar): l('kAlma') -> dizi. */
export function l(anahtar, kod = dil) { const v = (SOZLUK[kod] || SOZLUK.en)[anahtar] ?? SOZLUK.en[anahtar]; return Array.isArray(v) ? v : [v]; }
export function t(anahtar, p = {}) {
  const s = (((SOZLUK[dil] || SOZLUK.en)[anahtar]) ?? SOZLUK.en[anahtar] ?? anahtar);
  return s.replace(/\{(\w+)\}/g, (_, k) => (p[k] ?? ''));
}
/** HTML'de data-t="anahtar" olan öğelerin metnini (ve data-t-aria olanların aria-label'ını) doldurur. */
export function sayfayiCevir(kok = document) {
  kok.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
  kok.querySelectorAll('[data-t-aria]').forEach((e) => { e.setAttribute('aria-label', t(e.dataset.tAria)); });
}
