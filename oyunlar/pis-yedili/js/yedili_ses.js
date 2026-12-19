// Bu oyunun ses eşlemesi (ses.js oyundan bağımsız motordur; ses KODLA ÜRETİLMEZ, ses/ klasöründeki kayıtlar çalınır).
import { sesKur, efektCal, efektAyarla, muzikAyarla, muzikDuraklat } from './ses.js';
import { platform } from './platform.js';

export { efektAyarla, muzikAyarla, muzikDuraklat };
export const ses = {
  kur: () => sesKur({
    yol: './ses/',
    efektler: { oyna: 'kart_oyna.ogg', topla: 'kart_topla.ogg', cevir: 'kart_cevir.ogg', dagit: 'kart_dagit.ogg',
                tikla: 'tikla.ogg', pisti: 'pisti.ogg', kazan: 'kazan.ogg', kaybet: 'kaybet.ogg' },
    muzik: 'muzik.ogg',   // tek sakin döngü parçası (ortak/ses.js: lowpass + yavaş açılma + tek kaynak koruması)
    sesAcik: () => platform.isAudioEnabled(),
  }),
  at: () => efektCal('oyna'), al: () => efektCal('topla'), cevir: () => efektCal('cevir'), dagit: () => efektCal('dagit'),
  tikla: () => efektCal('tikla'), pisti: () => efektCal('pisti'), kazan: () => efektCal('kazan'), kaybet: () => efektCal('kaybet'),
};
