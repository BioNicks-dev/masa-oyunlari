import { yeniOyun, elBaslat, yenidenDagit, ihaleVer, oyna, elBitir, gorunum, yasalKartlar } from '../js/mantik.js';
import { ihaleKarar, kartSec, kozKarar } from '../js/bot.js';
import { kozSec } from '../js/mantik.js';

/** Dört botla tam oyun. seviyeler: 4 elemanlı dizi. Her hamlede yasallık denetlenir. */
export function botOyunu(tohum, seviyeler, ayar = {}) {
  const oyun = yeniOyun(ayar, tohum);
  const istatistik = { ihaleciTuttu: 0, ihaleSayisi: 0, zorunlu: 0, ihaleToplam: 0, eller: 0 };
  while (!oyun.bitti) {
    elBaslat(oyun);
    let el = oyun.el;
    let guvenlik = 0;
    while (el.evre === 'ihale') {
      if (++guvenlik > 20) throw new Error('ihale bitmiyor');
      const o = el.ihale.sira, g = gorunum(oyun, o);
      const sn = ihaleVer(oyun, o, ihaleKarar(g, seviyeler[o], oyun.botRng));
      if (sn.yeniden) { istatistik.yeniden = (istatistik.yeniden || 0) + 1; el = yenidenDagit(oyun); guvenlik = 0; }
    }
    if (el.evre === 'koz') kozSec(oyun, kozKarar(gorunum(oyun, el.ihale.kazanan)));
    while (el.evre === 'oyun') {
      if (++guvenlik > 100) throw new Error('el bitmiyor');
      const o = el.sira, g = gorunum(oyun, o);
      const id = kartSec(g, seviyeler[o], oyun.botRng);
      if (!yasalKartlar(el, o).some((k) => k.id === id)) throw new Error('bot kural dışı oynadı');
      oyna(oyun, o, id);
    }
    const r = elBitir(oyun);
    istatistik.eller++; istatistik.ihaleSayisi++; istatistik.ihaleToplam += r.ihale;
    if (r.tuttu) istatistik.ihaleciTuttu++;
    if (el.ihale.zorunlu) istatistik.zorunlu++;
  }
  return { oyun, istatistik };
}
