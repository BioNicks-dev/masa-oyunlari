import { yeniOyun, elBaslat, oyna, cek, pas, elBitir, gorunum } from '../js/mantik.js';
import { karar } from '../js/bot.js';

/** Botlarla tam oyun. Her adımda kart sayısı korunumu (52) denetlenir. */
export function botOyunu(tohum, seviyeler, ayar = {}) {
  const oyun = yeniOyun(ayar, tohum);
  let adim = 0;
  while (!oyun.bitti) {
    const el = elBaslat(oyun);
    while (!el.bitti) {
      if (++adim > 20000) throw new Error('oyun bitmiyor');
      const o = el.sira, d = karar(gorunum(oyun, o), seviyeler[o], oyun.botRng);
      if (d.tur === 'oyna') oyna(oyun, o, d.kart, d.renk);
      else if (d.tur === 'cek') cek(oyun, o);
      else pas(oyun, o);
      const toplam = el.cekme.length + el.atilan.length + el.eller.reduce((s, e) => s + e.length, 0);
      if (toplam !== 52) throw new Error('kart sayısı bozuldu: ' + toplam);
    }
    elBitir(oyun);
  }
  return { oyun, adim };
}
