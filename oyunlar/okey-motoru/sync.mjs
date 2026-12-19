// Ortak dosyaları oyunlara kopyalar:  node okey-motoru/sync.mjs
// Motor js -> <oyun>/js/motor/, ortak/ses.js -> <oyun>/js/ses.js, okey_ses.js -> <oyun>/js/, ortak/platform.js -> <oyun>/js/platform.js, ortak/bridge/playgama-bridge.js -> <oyun>/, css -> <oyun>/, ortak/ses -> <oyun>/ses + js/ses_liste.js
import { copyFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const motor = join(kok, 'okey-motoru');
const oyunlar = ['duz-okey', 'okey101'];
const motorDosyalar = ['rng.js', 'tas.js', 'per.js', 'degerlendir.js', 'istaka.js', 'arayuz.js', 'dagit.js', 'masa.js'];
const sesKaynak = join(kok, 'ortak', 'ses');
for (const o of oyunlar) {
  const d = join(kok, o);
  mkdirSync(join(d, 'js', 'motor'), { recursive: true });
  for (const f of motorDosyalar) copyFileSync(join(motor, f), join(d, 'js', 'motor', f));
  copyFileSync(join(kok, 'ortak', 'platform.js'), join(d, 'js', 'platform.js'));   // tek kaynak: ortak/platform.js (Playgama Bridge adaptörü)
  copyFileSync(join(kok, 'ortak', 'bridge', 'playgama-bridge.js'), join(d, 'playgama-bridge.js'));
  copyFileSync(join(kok, 'ortak', 'ses.js'), join(d, 'js', 'ses.js'));       // tek ortak ses motoru
  copyFileSync(join(motor, 'okey_ses.js'), join(d, 'js', 'okey_ses.js'));    // okey eşlemesi
  copyFileSync(join(motor, 'tema.css'), join(d, 'tema.css'));
  copyFileSync(join(motor, 'okey-ortak.css'), join(d, 'okey-ortak.css'));
  copyFileSync(join(kok, 'ortak', 'ortak.css'), join(d, 'ortak.css'));
  mkdirSync(join(d, 'font'), { recursive: true });
  for (const f of readdirSync(join(kok, 'ortak', 'font'))) if (/\.(woff2|txt)$/.test(f)) copyFileSync(join(kok, 'ortak', 'font', f), join(d, 'font', f));
  for (const f of ['ogretici.js', 'zar.js', 'deste.js']) if (existsSync(join(kok, 'ortak', f))) copyFileSync(join(kok, 'ortak', f), join(d, 'js', f));
  mkdirSync(join(d, 'ses'), { recursive: true });
  const kaynakSes = new Set(existsSync(sesKaynak) ? readdirSync(sesKaynak) : []);
  for (const f of readdirSync(join(d, 'ses'))) if (/\.(mp3|ogg|wav|m4a)$/i.test(f) && !kaynakSes.has(f)) rmSync(join(d, 'ses', f));   // eski parçalar silinir
  for (const f of kaynakSes) if (/\.(mp3|ogg|wav|m4a)$/i.test(f)) copyFileSync(join(sesKaynak, f), join(d, 'ses', f));
  rmSync(join(d, 'js', 'ses_liste.js'), { force: true });   // artık kullanılmıyor
}
console.log('sync tamam:', oyunlar.join(', '));
