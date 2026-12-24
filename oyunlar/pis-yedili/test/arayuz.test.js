// Pis Yedili arayüz ve revizyon denetimleri (statik): 4 kenarlı masa, deste rozeti, kart rehberi, öğretici, bot adları, kurallar belgesi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SOZLUK, BOT_ISIMLERI, OGR_SOZLUK, dilAyarla, botAdi } from '../js/dil.js';
import { metinCoz } from '../js/ogretici.js';
import { desteMetni } from '../js/deste.js';
import { kartRozeti, kartIpucuAyarla, kartIpucuAcik } from '../js/kartcizim.js';

const KOK = new URL('..', import.meta.url).pathname;
const oku = (d) => readFileSync(join(KOK, d), 'utf8');
const html = oku('index.html'), main = oku('js/main.js'), css = oku('style.css'), tema = oku('tema.css');

test('masa: 4 oyuncu kutusu kenarlarda (alt, sol, üst, sağ); eski 3 kişilik köşe düzeni yok', () => {
  for (const [id, sinif] of [['kutu0', 'yatay'], ['kutu1', 'k-sol'], ['kutu2', 'k-ust'], ['kutu3', 'k-sag']]) assert.match(html, new RegExp(`class="oyuncu-kutu[^"]*${sinif}[^"]*" id="${id}"|id="${id}"[^>]*class="[^"]*${sinif}`), id);
  assert.match(css, /grid-template-areas: "sk ik ik" "kd ust \." "sol orta sag" "alt alt alt"/);
  assert.doesNotMatch(css, /\.mini-el/);
  assert.match(main, /const N = 4/);
});

test('rakip yelpazesi gerçek kart sayısı kadar kapalı kart çizer ve sayı rozeti taşır', () => {
  assert.match(main, /function yelpazeHtml\(i, n\)/);
  assert.match(main, /for \(let k = 0; k < say; k\+\+\)/);
  assert.match(main, /class="kart-say"/);
  assert.match(css, /\.yelpaze-oyuncu \.ac \{[^}]*flex: 0 1 var\(--ks\)/);   // sığmazsa kartlar üst üste biner
});

test('sırası gelen oyuncu vurgulanır; rakipte ad, seviye ve ceza görünür', () => {
  assert.match(main, /classList\.toggle\('sirada'/);
  assert.match(css, /\.oyuncu-kutu\.sirada \{/);
  assert.match(main, /class="alt seviye">\$\{t\(seviye\(\)\)\}/);
});

test('deste rozeti ortak/deste.js ile ortadaki desteye yakın, kalan kart sayısını gösterir', () => {
  assert.match(main, /import \{ desteRozeti \} from '\.\/deste\.js'/);
  assert.match(main, /desteR\.guncelle\(n\)/);
  assert.match(html, /class="deste-kolon">[\s\S]*id="deste"[\s\S]*id="desteRozetKok"/);
  assert.doesNotMatch(html + main, /desteSay/);
  assert.equal(desteMetni('tr', 23), 'Deste: 23'); assert.equal(desteMetni('en', 23), 'Deck: 23');
  assert.equal(oku('js/deste.js'), readFileSync(join(KOK, '../ortak/deste.js'), 'utf8'));
});

test('oyun yönü ok halkası sürekli görünür ve yön değişince aynalanır', () => {
  assert.match(html, /id="yonHalka"/);
  assert.match(main, /toggle\('ters', el\.yon === -1\)/);
  assert.match(css, /\.yon-halka svg \{[^}]*animation: yonDon/);
});

test('etki yazıları: özel kart oynanınca ortada kısa büyük yazı (TR + EN)', () => {
  const tr = SOZLUK.tr, en = SOZLUK.en;
  assert.equal(tr.e_yedi.replace('{n}', 3), '7: sıradaki 3 kart çeker');
  assert.equal(tr.e_sekiz, '8: sıra atladı'); assert.equal(tr.e_on, '10: yön değişti');
  assert.equal(tr.e_vale.replace('{r}', 'Kupa'), 'Vale: renk seçildi → Kupa'); assert.equal(tr.e_as, 'As: bir kart daha');
  assert.match(en.e_yedi, /^7: next player draws \{n\}$/); assert.match(en.e_sekiz, /^8:/); assert.match(en.e_on, /^10:/); assert.match(en.e_vale, /^Jack:.*\{r\}/); assert.match(en.e_as, /^Ace:/);
  for (const etki of ['yedi', 'sekiz', 'on', 'vale', 'as']) assert.match(main, new RegExp(`olay\\.etki === '${etki}'`));
  assert.match(main, /async function efektGoster/);
  assert.match(css, /#buyukYazi \.etki-ana \{[^}]*font-size: clamp\(20px/);
});

test('Kartlar rehberi: masada her zaman açılabilir, kart simgeli madde madde liste, X ile kapanır; her kural satırı TR+EN', () => {
  assert.match(html, /id="bKartlar"/);
  assert.match(main, /\$\('#bKartlar'\)\.onclick = /);
  assert.match(main, /function rehberAc/);
  assert.match(main, /kartEl\(id \? rk\(id\) : null\)/);
  for (const k of ['esle', 'yedi', 'sekiz', 'on', 'vale', 'as', 'cek', 'puan', 'son', 'bitis']) for (const dl of ['tr', 'en']) {
    assert.ok(SOZLUK[dl]['rb_' + k] && SOZLUK[dl]['rd_' + k], `${dl} rehber ${k}`);
  }
  assert.match(SOZLUK.tr.rd_yedi, /3 kart/); assert.match(SOZLUK.en.rd_yedi, /draws 3/);
  assert.match(SOZLUK.tr.rd_puan, /Vale 25, 7 20, As 15/); assert.match(SOZLUK.en.rd_puan, /Jack 25, 7 20, Ace 15/);
  assert.match(SOZLUK.tr.rd_son, /x3/); assert.match(SOZLUK.tr.rd_son, /x2/);
});

test('öğretici: 5 adım, hepsi gerçek hamle bekler, Geç ortak motordan gelir, menüdeki "Nasıl oynanır" yeniden açar', () => {
  const adimlar = [...main.matchAll(/\{ id: '(\w+)', metin: '(o\d)'/g)];
  assert.equal(adimlar.length, 5);
  assert.deepEqual(adimlar.map((a) => a[1]), ['uydur', 'ozel', 'vale', 'cek', 'bitir']);
  assert.equal([...main.matchAll(/bekle: \{ olay: '(kart_oynandi|cekildi)' \}/g)].length, 5);
  assert.equal([...main.matchAll(/hazirla: \(\) => ogrDagit\(OGR_DAGITIMLAR\[\d\]\)/g)].length, 5);   // her adım sabit dağıtım kurar
  assert.match(main, /\$\('#bNasil'\)\.onclick = async \(\) => \{[^}]*ogrCalis/);
  assert.match(main, /ogr\.gorulduMu\(\)/);                                                          // ilk oyunda otomatik
  assert.match(main, /ogr\.bildir\('kart_oynandi'\)/); assert.match(main, /ogr\.bildir\('cekildi'\)/);
  assert.match(oku('js/ogretici.js'), /ogr-gec/);
  for (const dl of ['tr', 'en']) for (const o of ['o1', 'o2', 'o3', 'o4', 'o5']) {
    const satir = metinCoz(OGR_SOZLUK, o, dl, false); assert.ok(satir.length >= 2 && satir.length <= 3, `${dl} ${o}`);
    for (const x of satir) assert.doesNotMatch(x, /\{|\}/);
  }
  assert.deepEqual(Object.keys(OGR_SOZLUK.tr), Object.keys(OGR_SOZLUK.en));
  // 2. adım 7, 3. adım Vale, 4. adım atacak kart yok (sabit dağıtımlar)
  assert.match(main, /el: \['ku7', .*ust: 'ku4'/); assert.match(main, /el: \['ka11', .*ust: 'ma6'/);
});

test('bot adları dile göre: TR, EN, RU, ES, PT ayrı listeler; yapı dil -> liste; bilinmeyen dil İngilizce', () => {
  assert.deepEqual(BOT_ISIMLERI.tr, ['Mehmet Abi', 'Ayşe Teyze', 'Kahveci Rıza']);
  assert.equal(BOT_ISIMLERI.en.length, 3);
  for (const dl of ['en', 'ru', 'es', 'pt']) {
    assert.equal(BOT_ISIMLERI[dl].length, 3, dl);
    assert.equal(new Set(BOT_ISIMLERI[dl]).size, 3, dl);
    for (let i = 0; i < 3; i++) assert.notEqual(BOT_ISIMLERI[dl][i], BOT_ISIMLERI.tr[i], dl + i);
  }
  dilAyarla('ru'); assert.equal(botAdi(2), 'Повар Гриша');
  dilAyarla('es'); assert.equal(botAdi(0), 'Tío Paco');
  dilAyarla('pt'); assert.equal(botAdi(1), 'Vovó Rosa');
  dilAyarla('de'); assert.deepEqual([botAdi(0), botAdi(1), botAdi(2)], BOT_ISIMLERI.en);
  dilAyarla('en');
  assert.match(oku('js/dil.js'), /export const botAdi = /);
  assert.doesNotMatch(main, /ad_mehmet|ad_ayse/);
});

test('masa: sıcak hardal/terakota çuha ve ahşap çerçeve CSS ile (dış görsel yok); HUD yazıları en az 14px, oyun içi düğmeler en az 18px', () => {
  assert.match(css, /\.masa-yuzey \{/); assert.match(css, /linear-gradient\(135deg, #8a5a2d/);
  assert.match(tema, /--masa-zemin: radial-gradient/);
  // HUD sınıfları .875rem (14px) altına inmez
  for (const m of css.matchAll(/(\.oyuncu-kutu[^{]*|\.skor-kutu[^{]*|\.kart-say|\.seviye[^{]*)\{[^}]*font-size: ([\d.]+)rem/g)) assert.ok(Number(m[2]) >= 0.875, m[1] + m[2]);
  assert.match(css, /\.pas-dugme \{[^}]*font-size: 1\.15rem/); assert.match(css, /\.kartlar-dugme \{[^}]*font-size: 1\.1rem/);
  assert.match(css, /\.renk-secim button \{[^}]*font-size: 1\.2rem/);
});

test('KURALLAR.md: "varsayılan varyant" başlığı ve B2 kuralları (7 = 3 kart, As bir kart daha, x3 / x2, puanlar)', () => {
  const k = oku('KURALLAR.md');
  assert.match(k, /varsayılan varyant/i);
  for (const parca of ['Herkese 7 kart', '3 kart çektirir', '3, 6, 9', 'bir kart daha oynar', 'Vale 25, 7 20, As 15', 'puanlar x3', 'x2', '100 / 150 / 200', 'son kart da ortadaki kartın rengine ya da sayısına uymalı']) assert.ok(k.includes(parca), parca);
});

test('kart oynanırken oyuncu kutusundaki "Kart n" ve rakip yelpazesi animasyondan önce güncellenir (uçuş sırasında eski sayı kalmaz)', () => {
  const g = main.slice(main.indexOf('async function oynaAnim'), main.indexOf('async function cekAnim'));
  const iOyna = g.indexOf('oyna(oyun, o, kartId, renk)'), iBilgi = g.indexOf('bilgiCiz()'), iUc = g.indexOf('await kartUc');
  assert.ok(iOyna >= 0 && iBilgi > iOyna && iBilgi < iUc, 'bilgiCiz, mantık güncellenince ve kartUc beklemesinden önce çağrılmalı');
  // kutu sayısı ile el aynı kaynaktan: oyun.el.eller[i].length
  assert.match(main, /const el = oyun\.el, skor = oyun\.toplam\[i\], n = el\.eller\[i\]\.length;/);
});

test('"Kart n" kök neden: oynaAnim kullanıcı elini (elCiz) kutu sayacından (bilgiCiz) önce ve uçuştan önce çizer; el ile sayaç aynı anda güncellenir', () => {
  const g = main.slice(main.indexOf('async function oynaAnim'), main.indexOf('async function cekAnim'));
  const iOyna = g.indexOf('oyna(oyun, o, kartId, renk)'), iEl = g.indexOf('elCiz()'), iBilgi = g.indexOf('bilgiCiz()'), iUc = g.indexOf('await kartUc');
  assert.ok(iOyna >= 0 && iEl > iOyna && iBilgi > iEl && iUc > iBilgi, 'sıra: oyna -> elCiz -> bilgiCiz -> kartUc');
  assert.equal(g.slice(iOyna, iUc).includes('await'), false, 'mantık güncellemesi ile iki çizim arasında await olmamalı');
});

test('R11: özel kartlarda saydam, büyük köşe simgesi (7 +3, 8 atla, 10 yön, Vale renk, As tekrar); "Kart ipuçları" açık varsayılan ve ayarlarda', () => {
  for (const [d, sinif] of [[7, 'arti3'], [8, 'atla'], [10, 'yon'], [11, 'renk'], [1, 'tekrar']]) {
    assert.ok(kartRozeti(d).includes('k-rozet-' + sinif), `${d} rozeti`);
    assert.match(kartRozeti(d), new RegExp(`data-deger="${d}"`));
    assert.doesNotMatch(kartRozeti(d), /k-rozet-arka|<circle/, `${d} saydam olmalı (dolgu/kutu yok)`);
  }
  assert.match(kartRozeti(7), /\+3/);
  assert.equal(kartRozeti(5), '');
  assert.equal(kartIpucuAcik(), true);
  kartIpucuAyarla(false); assert.equal(kartIpucuAcik(), false);
  kartIpucuAyarla(true); assert.equal(kartIpucuAcik(), true);
  assert.match(oku('js/kartcizim.js'), /kartIpucu \? kartRozeti\(b\.deger\)/);
  assert.match(oku('js/kartcizim.js'), /translate\(42 304\)/);                    // kartın köşesi
  assert.match(oku('js/kartcizim.js'), /scale\(3\.2\)/);                          // öncekinden belirgin büyük (~77 birim)
  assert.equal(SOZLUK.tr.kartIpucu, 'Kart ipuçları'); assert.equal(SOZLUK.en.kartIpucu, 'Card hints');
  assert.match(main, /kartIpucu: true/);
  assert.match(main, /segmentHtml\('kartIpucu'/);
  assert.match(main, /kartIpucuAyarla\(kayit\.ayar\.kartIpucu\)/);
  assert.match(main, /a === 'ses' \|\| a === 'muzik' \|\| a === 'kartIpucu'/);
  assert.match(css, /\.k-rozet \.k-rozet-ikon/);
  assert.doesNotMatch(css, /\.k-rozet \.k-rozet-arka/);
});

test('R3: hamle sonucu ilgili oyuncunun yanında duyuruyla ~1 sn görünür; bot hamleleri arasında okunur bekleme', () => {
  assert.match(main, /function oyuncuDuyuru/);
  assert.match(main, /oyuncuDuyuru\(olay\.sonraki/);                               // 7: sıradaki oyuncu
  assert.match(main, /oyuncuDuyuru\(olay\.atlanan/);                              // 8: atlanan oyuncu
  assert.match(main, /oyuncuDuyuru\(olay\.oyuncu, t\('e_on_kisa'\)\)/);
  assert.match(main, /oyuncuDuyuru\(olay\.oyuncu, t\('e_vale_kisa'/);
  assert.match(main, /oyuncuDuyuru\(olay\.oyuncu, t\('e_as_kisa'\)\)/);
  assert.match(main, /await bekle\(1250\)/);
  assert.match(main, /async function botTur[\s\S]*?await bekle\(850\)/);
  assert.match(css, /\.oyuncu-duyuru/);
  for (const k of ['e_yedi_kisa', 'e_sekiz_kisa', 'e_on_kisa', 'e_vale_kisa', 'e_as_kisa']) assert.ok(SOZLUK.tr[k] && SOZLUK.en[k], k);
});

test('R3: karartmalar hafif (Pişti R3 ~.36); duyuru, el sonu ve öğretici arkayı örtmez', () => {
  assert.match(css, /#modal \{[^}]*background: rgba\(0,0,0,\.36\)/);
  assert.match(css, /\.ogr-kok \.ogr-k \{[^}]*rgba\(34, 14, 2, \.36\)/);
  assert.match(css, /#buyukYazi \.etki \{[^}]*rgba\(42, 21, 7, \.78\)/);
  assert.match(tema, /--serit-zemin: rgba\(36, 18, 6, \.72\)/);
});

test('R3: kart simgesi ipucu (fareyle üzerine gelince / dokunmatikte basılı tutunca) TR+EN kısa yazı', () => {
  assert.match(main, /function rozetIpucuKur/);
  assert.match(main, /pointerover/); assert.match(main, /pointerdown/);
  assert.match(main, /rozetIpucuGoster/);
  assert.match(css, /\.rozet-ipucu/);
  assert.equal(SOZLUK.tr.tip_yedi, '+3 çektirir');
  assert.equal(SOZLUK.tr.tip_sekiz, 'Sıradakini atlar');
  assert.equal(SOZLUK.tr.tip_on, 'Yön değiştirir');
  assert.equal(SOZLUK.tr.tip_vale, 'Renk seçtirir');
  assert.equal(SOZLUK.tr.tip_as, 'Bir daha oynarsın');
  for (const k of ['tip_yedi', 'tip_sekiz', 'tip_on', 'tip_vale', 'tip_as']) assert.ok(SOZLUK.en[k], k);
});

test('R15: el sonu puan dökümü gerçek tablo (oyuncular × Bu el / Toplam), en iyi satır vurgulu, tek satır özet yok', () => {
  const g = main.slice(main.indexOf('function elSonuModal'), main.indexOf('async function oyunSonuModal'));
  assert.match(g, /<table class="tablo"><tr><th>\$\{t\('oyuncu'\)\}<\/th><th>\$\{t\('buEl'\)\}<\/th><th>\$\{t\('toplam'\)\}<\/th><\/tr>/);
  assert.match(g, /en-iyi/);
  assert.doesNotMatch(g, /buyuk-yazi|elKazandi|kilit/);
  assert.doesNotMatch(g, /ceza/i);
  assert.equal(SOZLUK.tr.buEl, 'Bu el'); assert.equal(SOZLUK.tr.toplam, 'Toplam');
  assert.equal(SOZLUK.en.buEl, 'This hand'); assert.equal(SOZLUK.en.toplam, 'Total');
  assert.match(css, /\.tablo tr\.en-iyi td/);
});
