// TR / EN sözlük. Varsayılan İngilizce; dil platform.language'dan gelir (ayarlardan değiştirilebilir).
// Bot adları dile göre ayrı listelerdir (dil -> ad); yeni dil eklemek için aynı anahtarlarla bir blok eklemek yeterli.
const S = {
  en: {
    baslik: 'Okey', play: 'Play', howto: 'How to play', rules: 'Rules', settings: 'Settings', back: 'Back', close: 'Close',
    istatistik: 'Played {0} · Won {1}',
    nasil1: 'Each hand, take 14 tiles: draw one, discard one.',
    nasil2: 'Play goes counter-clockwise around the table.',
    nasil3: 'The indicator sets the okey: same color, one higher.',
    nasil4: 'Make runs, sets, or seven pairs, then discard.',
    nasil5: 'Opponents lose 2; okey or pairs 4; both 8.',
    nasil6: 'At zero points the highest score wins.',
    zorluk: 'Difficulty', kolay: 'Easy', normal: 'Normal', usta: 'Master',
    hizliDag: 'Fast deal', muzik: 'Music', sesEfekt: 'Sound effects', dilAd: 'Language', acik: 'On', kapali: 'Off',
    ayse: 'Grandma Rose', mehmet: 'Uncle Joe', riza: 'Ace Walter', sen: 'You',
    el: 'Hand {0}', egitimEl: 'Tutorial', gosterge: 'Indicator', okeyYazi: 'Okey', puanEt: 'Score', tasEt: 'Tiles in hand', dagiticiEt: 'Dealer',
    dizRenk: 'Colors', dizSayi: 'Numbers', dizPer: 'Auto', dizPerK: 'Auto', dizCift: 'Pairs', atDugme: 'Discard', bitir: 'Finish', gostergeGoster: 'Show indicator',
    ipucu: 'Hint', skorTablosu: 'Scores', menu: 'Menu',
    sirada1: 'Draw: pile or glowing discard', sirada1d: 'Draw from the pile', sirada2: 'Now discard a tile to your right', sirada2e: 'Discard a glowing tile',
    oynuyor: '{0} is playing...', egitimYanlis: 'Not that one: discard a glowing tile',
    gostergeSen: 'You showed the indicator!', gostergeBot: '{0} showed the indicator!',
    cifteDondun: 'Finished with the Okey!', cifteDondu: '{0} finished with the Okey!', cifteGittin: 'Seven pairs!', cifteGitti: '{0} won with seven pairs!',
    ipucuGosterge: 'Press "Show indicator": you hold its twin, +1 point', ipucuAtik: 'Take the glowing discard', ipucuDeste: 'Draw from the pile', ipucuAt: 'Try discarding the glowing tile', ipucuBitir: 'Discard the glowing tile to finish!',
    elBitti: 'Hand over', ozBerabere: 'The pile ran out. No points.', ozKazanSen: 'You won the hand', ozKazan: '{0} won the hand',
    ozNormal: 'Normal finish: each opponent loses {0}', ozOkey: 'Finished with the okey ("double turn"): each opponent loses {0}',
    ozCift: 'Seven pairs: each opponent loses {0}', ozIkisi: 'Okey and seven pairs together: each opponent loses {0}',
    ozGosterge: '{0} showed the indicator: {1}',
    devam: 'Next hand', sonuc: 'Result', kazandin: 'You win!', yerin: 'You finished #{0}', tekrar: 'Play again', anaEkran: 'Main menu', tebrik: 'Well played!',
    duraklat: 'Paused', devamEt: 'Resume', ana: 'Main menu', baslangic: 'Start', elK: 'Hand {0}', toplamCol: 'Total',
    skorNot: 'Everyone starts with 20. The game ends when someone reaches 0; the highest score wins.',
    geriAlDugme: '↶ Undo (ad)',
    reklamYok: 'No ad available right now. Try again later.',
    reklamIzle: 'Watch an ad: earn 3 hints', reklamOdul: 'Earned: +3 hints',
  },
  tr: {
    baslik: 'Okey', play: 'Oyna', howto: 'Nasıl oynanır', rules: 'Kurallar', settings: 'Ayarlar', back: 'Geri', close: 'Kapat',
    istatistik: 'Oynanan {0} · Kazanılan {1}',
    nasil1: 'Her elde 14 taş al, bir taş çekip bir taş at.',
    nasil2: 'Oyun saat yönünün tersine döner.',
    nasil3: 'Gösterge okeyi belirler: aynı renk, bir büyük.',
    nasil4: 'Tüm taşları per ya da 7 çift yap, son taşı at.',
    nasil5: 'Bitişte rakipler 2, çifte 4, ikisi 8 puan kaybeder.',
    nasil6: 'Biri 0 puana düşünce en yüksek puan kazanır.',
    zorluk: 'Zorluk', kolay: 'Kolay', normal: 'Normal', usta: 'Usta',
    hizliDag: 'Hızlı dağıtım', muzik: 'Müzik', sesEfekt: 'Ses efektleri', dilAd: 'Dil', acik: 'Açık', kapali: 'Kapalı',
    ayse: 'Ayşe Teyze', mehmet: 'Mehmet Abi', riza: 'Kahveci Rıza', sen: 'Sen',
    el: 'El {0}', egitimEl: 'Öğretici', gosterge: 'Gösterge', okeyYazi: 'Okey', puanEt: 'Puan', tasEt: 'Eldeki taş', dagiticiEt: 'Dağıtıcı',
    dizRenk: 'Renk', dizSayi: 'Sayı', dizPer: 'Otomatik', dizPerK: 'Oto', dizCift: 'Çift', atDugme: 'At', bitir: 'Bitir', gostergeGoster: 'Göstergeyi göster',
    ipucu: 'İpucu', skorTablosu: 'Skor tablosu', menu: 'Menü',
    sirada1: 'Çek: deste ya da parlayan atık', sirada1d: 'Desteden çek', sirada2: 'Şimdi bir taşı sağına at', sirada2e: 'Parlayan taşlardan birini at',
    oynuyor: '{0} oynuyor...', egitimYanlis: 'O değil: parlayan taşlardan birini at',
    gostergeSen: 'Göstergeyi gösterdin!', gostergeBot: '{0} göstergeyi gösterdi!',
    cifteDondun: 'Çifte döndün!', cifteDondu: '{0} çifte döndü!', cifteGittin: 'Çifte gittin!', cifteGitti: '{0} çifte gitti!',
    ipucuGosterge: '"Göstergeyi göster"e bas: aynısı sende, +1 puan', ipucuAtik: 'Parlayan atığı al', ipucuDeste: 'Desteden çek', ipucuAt: 'Parlayan taşı atmayı dene', ipucuBitir: 'Parlayan taşı at, bitir!',
    elBitti: 'El bitti', ozBerabere: 'Deste bitti. Puan yok.', ozKazanSen: 'Eli sen kazandın', ozKazan: 'Eli {0} kazandı',
    ozNormal: 'Normal bitiş: rakiplerin her biri {0} puan kaybeder', ozOkey: 'Okey atarak bitiş ("çifte dönme"): rakiplerin her biri {0} puan kaybeder',
    ozCift: '7 çiftle bitiş ("çifte gitme"): rakiplerin her biri {0} puan kaybeder', ozIkisi: 'Okey atarak ve 7 çiftle bitiş: rakiplerin her biri {0} puan kaybeder',
    ozGosterge: '{0} göstergeyi gösterdi: {1}',
    devam: 'Sonraki el', sonuc: 'Sonuç', kazandin: 'Kazandın!', yerin: '{0}. oldun', tekrar: 'Tekrar oyna', anaEkran: 'Ana ekran', tebrik: 'Güzel oyundu!',
    duraklat: 'Duraklatıldı', devamEt: 'Devam', ana: 'Ana ekrana dön', baslangic: 'Başlangıç', elK: 'El {0}', toplamCol: 'Toplam',
    skorNot: 'Herkes 20 puanla başlar. Biri 0\'a düşünce oyun biter; en yüksek puanlı kazanır.',
    geriAlDugme: '↶ Geri al (reklam)',
    reklamYok: 'Şu an reklam yok. Biraz sonra yeniden dene.',
    reklamIzle: 'Reklam izle: 3 ipucu kazan', reklamOdul: 'Kazandın: +3 ipucu',
  },
  // Bot adları yalnız bu dillerde çevrilir; diğer arayüz metinleri EN'ye düşer (R27).
  ru: { ayse: 'Баба Нина', mehmet: 'Дядя Петя', riza: 'Мастер Иван' },
  es: { ayse: 'Abuela Rosa', mehmet: 'Tío Paco', riza: 'Maestro Rafael' },
  pt: { ayse: 'Vovó Rosa', mehmet: 'Tio Zé', riza: 'Mestre Raimundo' },
};
let kod = 'en';
export const dil = {
  get kod() { return kod; },
  ayarla(k) { kod = S[k] ? k : 'en'; if (typeof document !== 'undefined') { document.documentElement.lang = kod; uygula(); } },
  t(k, ...a) {
    let s = S[kod][k] ?? S.en[k] ?? k;
    a.forEach((v, i) => { s = s.split('{' + i + '}').join(v); });
    return s;
  },
};
export const t = (k, ...a) => dil.t(k, ...a);
export function uygula() {
  document.querySelectorAll('[data-i]').forEach((e) => { e.textContent = dil.t(e.dataset.i); });
  document.title = dil.t('baslik');
}
export const SOZLUK = S;
