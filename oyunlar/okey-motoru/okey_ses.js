// Okey oyunlarının ses arayüzü: ortak motor (./ses.js = ortak/ses.js kopyası) üzerine ince eşleme. KODLA SES ÜRETİLMEZ.
// Dosya yoksa her çağrı sessizce hiçbir şey yapmaz. Pişti ile aynı müzik zinciri (tek parça, lowpass, yavaş açılma).
import { sesKur, efektCal, efektAyarla, muzikAyarla, muzikDuraklat } from './ses.js';
import { platform } from './platform.js';

export { efektAyarla, muzikAyarla, muzikDuraklat };
// tikla: seçim/onay (yumuşak tık), uyari: yalnız geçersiz hamle (ayrı ses, kısık)
export const UYARI_SEVIYE = 0.45;
sesKur({
  yol: './ses/',
  efektler: { cek: 'kart_cevir.ogg', at: 'kart_oyna.ogg', dagit: 'kart_dagit.ogg', zar: 'zar.ogg', per: 'kart_topla.ogg', okey: 'pisti.ogg', tikla: 'tikla.ogg', uyari: 'uyari.ogg', kazan: 'kazan.ogg', kaybet: 'kaybet.ogg' },
  seviyeler: { uyari: UYARI_SEVIYE },
  muzik: 'muzik.ogg',
  sesAcik: () => platform.isAudioEnabled(),
});
export const ses = {
  ayarla(v) { efektAyarla(v); },
  tikla: () => efektCal('tikla'), cek: () => efektCal('cek'), at: () => efektCal('at'), dagit: () => efektCal('dagit'), zar: () => efektCal('zar'),
  per: () => efektCal('per'), okey: () => efektCal('okey'), uyari: () => efektCal('uyari'), kazan: () => efektCal('kazan'), kaybet: () => efektCal('kaybet'),
};
