import test from 'node:test';
import assert from 'node:assert/strict';
import { dil, t, SOZLUK } from '../js/dil.js';

const DILLER = ['en', 'tr', 'ru', 'es', 'pt'];
const ANAHTARLAR = ['ayse', 'mehmet', 'riza'];
const BEKLENEN = {
  en: ['Grandma Rose', 'Uncle Joe', 'Ace Walter'],
  tr: ['Ayşe Teyze', 'Mehmet Abi', 'Kahveci Rıza'],
  ru: ['Баба Нина', 'Дядя Петя', 'Мастер Иван'],
  es: ['Abuela Rosa', 'Tío Paco', 'Maestro Rafael'],
  pt: ['Vovó Rosa', 'Tio Zé', 'Mestre Raimundo'],
};

test('bot adları 5 dilde: her dilde farklı ve dolu', () => {
  for (const d of DILLER) {
    dil.ayarla(d);
    assert.equal(dil.kod, d, d);
    assert.deepEqual(ANAHTARLAR.map((k) => t(k)), BEKLENEN[d], d);
  }
});

test('dil seçimi: listede olmayan dil EN kullanır, arayüz metni de EN\'ye düşer', () => {
  dil.ayarla('de');
  assert.equal(dil.kod, 'en');
  assert.deepEqual(ANAHTARLAR.map((k) => t(k)), BEKLENEN.en);
  dil.ayarla('ru');
  assert.equal(t('rules'), SOZLUK.en.rules);
  dil.ayarla('en');
});

test('Geri bırak kaldırıldı: eski anahtarlar ve metinler yok, yeni atık mesajı var', () => {
  for (const [d, sozluk] of Object.entries(SOZLUK)) {
    for (const k of ['geriBirak', 'msjAtik', 'ipucuGeri']) assert.equal(k in sozluk, false, d + '.' + k);
    for (const [k, v] of Object.entries(sozluk)) assert.doesNotMatch(String(v), /geri bırak|put it back|put back/i, d + '.' + k);
  }
  assert.equal(SOZLUK.tr.msjKullanilamaz, 'Bu taşı bu turda kullanamazsın');
  assert.ok(SOZLUK.en.msjKullanilamaz);
  assert.ok(SOZLUK.tr.msjAlinanTas && SOZLUK.en.msjAlinanTas);
});
