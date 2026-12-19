import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { oyna, canliPuan, olayPuani, turPuanla, VARSAYILAN_AYARLAR as A } from '../js/mantik.js';
import { ogrOyunu, SAHNELER } from '../js/ogr_sahne.js';
import { SOZLUK, BOT_ISIMLERI, dilAyarla, botAdi } from '../js/dil.js';

test('öğretici sahne A: 5 ile yığın alınır, canlı puan 0 (5 puanlı değil)', () => {
  const o = ogrOyunu('A'); const e = oyna(o, 0, 'ma5');
  assert.equal(e.aldi, true); assert.equal(e.pisti, false);
  assert.equal(canliPuan(o.tur, A, 0).kartSayisi, 5);
});
test('sahne B: Vale hepsini alır, canlı puan = Vale 1', () => {
  const o = ogrOyunu('B'); const e = oyna(o, 0, 'ma11');
  assert.equal(e.alinan.length, 3); assert.equal(olayPuani(e, A), 1); assert.equal(canliPuan(o.tur, A, 0).toplam, 1);
});
test('sahne C: tek kart aynısıyla pişti +10, canlı toplam 10', () => {
  const o = ogrOyunu('C'); const e = oyna(o, 0, 'ka6');
  assert.equal(e.pisti, true); assert.equal(e.pistiPuan, 10);
  const c = canliPuan(o.tur, A, 0); assert.equal(c.toplam, 10); assert.equal(c.pistiPuan, 10);
});
test('sahneler: izinli kart elde, yerde tek açık üst kart', () => {
  for (const [ad, s] of Object.entries(SAHNELER)) { const o = ogrOyunu(ad); assert.ok(o.tur.eller[0].some((k) => k.id === s.izin[0])); assert.equal(o.tur.yer.length - o.tur.yerGizli.size, 1); }
});
test('canlı puan: As, Vale, Sinek 2, Karo 10 ve pişti; çok kart bonusu yok; el sonu turPuanla ile tutarlı', () => {
  const o = ogrOyunu('A'); const t = o.tur;
  const K = (id, renk, deger) => ({ id, renk, deger });
  t.alinan[0] = [K('ku1', 'kupa', 1), K('ma11', 'maca', 11), K('sn2', 'sinek', 2), K('ka10', 'karo', 10), K('ku5', 'kupa', 5)];
  t.pistiPuan[0] = 20; t.pisti[0] = 1;
  const c = canliPuan(t, A, 0);
  assert.equal(c.kartPuani, 1 + 1 + 2 + 3); assert.equal(c.toplam, 27); assert.equal(c.kartSayisi, 5);
  const r = turPuanla(t, A); assert.equal(r[0].toplam, c.toplam + 3); // el sonunda +3 çok kart
});
test('bot isimleri dile göre: TR, EN, RU, ES, PT; yapı dil -> seviye, bilinmeyen dil İngilizce', () => {
  assert.deepEqual(BOT_ISIMLERI.tr, { kolay: 'Ayşe Teyze', normal: 'Mehmet Abi', usta: 'Kahveci Rıza' });
  assert.deepEqual(BOT_ISIMLERI.en, { kolay: 'Grandma Rose', normal: 'Uncle Joe', usta: 'Ace Walter' });
  assert.deepEqual(BOT_ISIMLERI.ru, { kolay: 'Баба Нина', normal: 'Дядя Петя', usta: 'Мастер Иван' });
  assert.deepEqual(BOT_ISIMLERI.es, { kolay: 'Abuela Rosa', normal: 'Tío Paco', usta: 'Maestro Rafael' });
  assert.deepEqual(BOT_ISIMLERI.pt, { kolay: 'Vovó Rosa', normal: 'Tio Zé', usta: 'Mestre Raimundo' });
  dilAyarla('ru'); assert.equal(botAdi('usta'), 'Мастер Иван');
  dilAyarla('pt'); assert.equal(botAdi('kolay'), 'Vovó Rosa');
  dilAyarla('de'); assert.equal(botAdi('normal'), 'Uncle Joe');
  dilAyarla('en');
});
test('kurallar madde madde ve puan tablosu tüm kartları içerir (TR+EN)', () => {
  for (const d of ['tr', 'en']) {
    const S = SOZLUK[d]; assert.ok(Array.isArray(S.kAlma) && S.kAlma.length >= 4); assert.ok(Array.isArray(S.kAkis));
    const p = S.kPuanSatirlari.map((x) => x[3]); for (const v of ['1', '2', '3', '+3', '+10', '+20', '0']) assert.ok(p.includes(v), d + v);
    assert.equal(S.ogr_giris.length > 0 && S.ogr_esle.length > 0 && S.ogr_vale.length > 0 && S.ogr_pisti.length > 0, true);
    for (const k of Object.keys(SOZLUK.en)) assert.ok(k in S, d + ' eksik ' + k);
  }
});
test('öğretici metinleri tek kısa cümle: her adım en çok 12 kelime (TR+EN)', () => {
  for (const d of ['tr', 'en']) for (const k of ['ogr_giris', 'ogr_esle', 'ogr_vale', 'ogr_pisti']) {
    for (const s of [].concat(SOZLUK[d][k])) assert.ok(String(s).trim().split(/\s+/).length <= 12, d + ' ' + k + ': ' + s);
  }
});
test('öğretici R2/R3: kart bazlı vurgu, ok, hafif karartma (Pişti CSS)', () => {
  const c = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  assert.match(c, /\.ogr-kok \.ogr-k \{[^}]*\.36/);                       // R3: .72 yerine ~yarısı
  assert.match(c, /\.kart\.ogr-izin::after/);                             // R2: elindeki karttan ok
  assert.match(c, /#yer\.ogr-hedef-yer \.kart:last-child::after/);        // R2: yığının üst kartı
  assert.doesNotMatch(c, /#yer\.ogr-hedef-yer::after/);                   // R2: tek büyük kare yok
  assert.match(c, /\.ogr-kok \.ogr-halka \{ display: none/);              // R2: ortak büyük halka kapalı
  assert.match(c, /#elSen\.ogr-tanit \.kart/);                            // R2: tanıtımda tek tek
});
test('arayüz: demo, deste rozeti, canlı puan, 4 adımlı öğretici ve dosya eşitliği', () => {
  const m = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8'), h = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), c = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  assert.match(h, /id="demo"/); assert.match(m, /desteRozeti\(/); assert.match(m, /canliPuan\(/); assert.match(m, /ucanPuan\(/);
  assert.equal((m.match(/\{ id: '(giris|esle|vale|pisti)'/g) || []).length, 4);
  assert.match(c, /@keyframes dAtan/); assert.match(c, /prefers-reduced-motion/);
  for (const f of ['deste.js', 'ogretici.js']) assert.ok(readFileSync(new URL('../js/' + f, import.meta.url)).equals(readFileSync(new URL('../../ortak/' + f, import.meta.url))));
  assert.ok(!/Esc|Escape/.test(m));
});
