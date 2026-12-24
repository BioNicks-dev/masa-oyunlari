import { yeniOyun, macKaydi, macGecerli, macSurdur, elBaslat, yenidenDagit, ihaleVer, ihaleSecenekleri, kozSec, oyna, elBitir, gorunum, yasalKartlar, elSirala, renkSayilari, kalanEl, kesinHepsi, hepsiniAl, RENK_SIRASI, geriAlKaydet, geriAlinabilir, geriAl, geriAlTemizle } from './mantik.js';
import { ihaleKarar, kartSec, kozKarar } from './bot.js';
import { kartEl, sembolleriKur, avatarSvg } from './kartcizim.js';
import { ses, muzikAyarla, muzikDuraklat, efektAyarla } from './batak_ses.js';
import { kutla } from './kutlama.js';
import { platform } from './platform.js';
import { t, SOZLUK, dilAyarla, sayfayiCevir, botAdi, OGRETICI_SOZLUK, OGRETICI_ELI } from './dil.js';
import { desteRozeti } from './deste.js';
import { ogretici } from './ogretici.js';
import { yeniDeste, karistir, seedliRng, dusmeAcisi } from './motor/kart.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const HIZ = Number(params.get('hiz')) > 0 ? Number(params.get('hiz')) : 1;   // test için: ?hiz=0.1 her beklemeyi kısaltır
let duraklat = false;   // duraklat penceresi açıkken oyun akışı bekler
const bekle = async (ms) => { await new Promise((r) => setTimeout(r, ms * HIZ)); while (duraklat || platform.duraklatildi()) await new Promise((r) => setTimeout(r, 100)); }; // pencere / platform duraklatması / reklam açıkken akış bekler
const ANAHTAR = 'batak.v1';
const DOKUNMATIK = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

let kayit = { ayar: { zorluk: 'normal', elSayisi: 5, ses: true, muzik: true, kozMaca: false }, istatistik: { oynanan: 0, kazanilan: 0, enIyi: 0 }, ipucu: 0, ogrGoruldu: false, mac: null };   // mac: yarım kalan maç (tur aralarında yazılır)
let oyun = null, oyunId = 0, secimBekleyen = null, ihaleBekleyen = null, kozBekleyen = null, modalKapatFn = null;
let bekleyenKazanan = null;   // el 4. kart atılınca bellidir ama kartlar kazananın tarafına kayana dek sayaç artmaz
let ogrDeal = false;          // öğretici açıkken ilk dağıtım sabit, botlar ihalede pas der
let kalanRozet = null;
let geriAlHazir = false, geriAlKaydedildi = false, geriAlIsliyor = false, geriAlBeklemeZaman = null;
const KALAN_EL_SIMGE = '<svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true" focusable="false"><rect x="3" y="3" width="22" height="22" rx="5" fill="#1a6fb0" stroke="#fff" stroke-width="1.6"/><path d="M8 14.5 l4 4 8-9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let ogrIstek = false, ogrElAlindi = null;   // öğretici: ilk dağıtımda başlat; ilk el alınınca kazananın indeksi
let ogrOtomatik = false, ogrTrick = 0;     // öğreticide ilk kartı oyuncu oynar, sonra 2. el alınana dek otomatik oynanır
/* ---------- Geri al (reklam ödülü) ---------- */
function masaCiz() {
  tahtaTemizle();
  if (!oyun || !oyun.el) return;
  for (const m of oyun.el.masa || []) {
    const slot = $(`#tahta .slot[data-o="${m.oyuncu}"]`);
    if (slot) slot.appendChild(kartEl(m.kart, 'masada'));
  }
}
function geriAlDugmeCiz() {
  const b = $('#bGeriAl'); if (!b) return;
  const el = oyun && oyun.el;
  const goster = !!platform.odulluDestek && !ogrDeal && !oyun?.bitti && !!el && !el.bitti && el.evre === 'oyun' && el.sira === 0
    && geriAlHazir && geriAlinabilir(oyun) && $('#modal').hidden;
  b.hidden = !goster; b.disabled = geriAlIsliyor || platform.odulluBeklemeKaldi() > 0;
  b.textContent = t('geriAlDugme');
}
function geriAlBeklemeKur(ms) {
  if (geriAlBeklemeZaman) clearTimeout(geriAlBeklemeZaman);
  geriAlBeklemeZaman = setTimeout(() => { geriAlBeklemeZaman = null; geriAlDugmeCiz(); }, ms);
}
async function geriAlTikla() {
  if (geriAlIsliyor || platform.odulluBeklemeKaldi() > 0 || !geriAlHazir || !oyun || !geriAlinabilir(oyun)) return;
  const id = oyunId;
  geriAlIsliyor = true; geriAlDugmeCiz();
  platform.oyuncuSirasi(false);   // oyuncunun başlattığı ödüllü reklam; sıra koruması reklamı engellemesin
  let ok = false;
  try { ok = await platform.odulluReklam(); } catch { ok = false; }
  if (ok && id === oyunId && geriAl(oyun, true)) {
    geriAlHazir = false; geriAlKaydedildi = false; bekleyenKazanan = null;
    merkez('tahta'); masaCiz(); elCiz(); bilgiCiz();
    const b = $('#bHepsiniAc');
    if (secimBekleyen) {
      const n = oyun.el.eller[0].length, kesin = kesinHepsi(gorunum(oyun, 0), 0);
      b.textContent = t('hepsiniAc', { n }); b.hidden = !kesin;
    }
  } else if (!ok && platform.odulluSonuc() === 'yok') {
    reklamYokGoster();
    geriAlBeklemeKur(platform.odulluBeklemeKaldi());
  }
  if (id === oyunId) platform.oyuncuSirasi(true);   // geri alma sonrası oyuncu hâlâ kart seçiyor
  geriAlIsliyor = false; geriAlDugmeCiz();
}
const beklePesinde = async (kosul, ms = 20000) => { const t0 = Date.now(); while (!kosul() && Date.now() - t0 < ms) await new Promise((r) => setTimeout(r, 100)); };
/** Öğretici adımı bir oyun olayını beklerken eski balon ekranı kapatmasın: bekleme boyunca gizlenir. */
const ogrBekle = async (kosul) => { const k = document.querySelector('.ogr-kok'); if (k) k.style.display = 'none'; await beklePesinde(kosul); if (k) k.style.display = ''; };
const gorunurMu = (sel) => {
  const e = document.querySelector(sel);
  if (!e || e.disabled || e.hidden) return false;
  const r = e.getBoundingClientRect(), s = getComputedStyle(e);
  return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden';
};

/* Koltuklar: 0 sen (alt), 1 sağ, 2 üst, 3 sol. Botların adları/yüzleri seçilen zorluğa ve dile göre gelir (hepsi o seviyede oynar). */
const YUZLER = { kolay: ['ayse', 'abla', 'mehmet'], normal: ['riza', 'mehmet', 'abla'], usta: ['mehmet', 'riza', 'hoca'] };
const koltuk = (i) => (i === 0 ? ['sen', 'sen'] : [i - 1, YUZLER[kayit.ayar.zorluk][i - 1]]);
const adi = (i) => (i === 0 ? t('ad_sen') : botAdi(kayit.ayar.zorluk, i - 1));
const renkAdi = (r) => t({ maca: 'renk_maca', kupa: 'renk_kupa', sinek: 'renk_sinek', karo: 'renk_karo' }[r]);
const ROZET_KUPA = '<svg class="rozet" viewBox="0 0 24 24"><path d="M7 3h10v2h3v3a4 4 0 0 1-4 4 5 5 0 0 1-3 2.9V17h3v3H8v-3h3v-2.1A5 5 0 0 1 8 12a4 4 0 0 1-4-4V5h3zm-1 4v1a2 2 0 0 0 1 1.7V7zm12 0h-1v2.7A2 2 0 0 0 18 8z"/></svg>';
const ROZET_YILDIZ = '<svg class="rozet" viewBox="0 0 24 24"><path d="m12 2 2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/></svg>';
const SES_ACIK = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
const SES_KAPALI = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9zm12.6 3 2.2-2.2-1.4-1.4-2.2 2.2-2.2-2.2-1.4 1.4 2.2 2.2-2.2 2.2 1.4 1.4 2.2-2.2 2.2 2.2 1.4-1.4z"/></svg>';
const MUZIK_ACIK = '<svg viewBox="0 0 24 24"><path d="M9 3v11.3A3.5 3.5 0 1 0 11 17.5V7h7v7.3a3.5 3.5 0 1 0 2 3.2V3z"/></svg>';
const MUZIK_KAPALI = '<svg viewBox="0 0 24 24"><path d="M9 3v11.3A3.5 3.5 0 1 0 11 17.5V7h2.2l6.6 6.6V3zM3.3 4.7 2 6l19 19 1.3-1.3z"/></svg>';
const X_IKON = '<svg viewBox="0 0 24 24"><path d="M5.7 4.3 12 10.6l6.3-6.3 1.4 1.4-6.3 6.3 6.3 6.3-1.4 1.4-6.3-6.3-6.3 6.3-1.4-1.4 6.3-6.3-6.3-6.3z"/></svg>';
const rSvg = (r, sinif = 'renk-ikon') => `<svg class="${sinif}" viewBox="0 0 100 100" aria-hidden="true"><use href="#s-${r}"/></svg>`;
const KIRMIZI = (r) => r === 'kupa' || r === 'karo';

const sakla = () => platform.kaydet(ANAHTAR, kayit);

/* ---------- Öğretici (ortak/ogretici.js): ilk oyunda otomatik; "Nasıl oynanır" > "Öğreticiyi oyna" yeniden açar ---------- */
const og = ogretici({
  anahtar: 'ogretici_batak', sozluk: OGRETICI_SOZLUK,
  depo: { kaydet: async () => { kayit.ogrGoruldu = true; sakla(); }, yukle: async () => kayit.ogrGoruldu },   // görüldü bilgisi ana kayıtla birlikte (tek storage anahtarı)
  adimlar: [
    { id: 'kartlar', metin: 'kartlar', hedef: '#elSen', kacin: '.alt-bolge', bekle: 'devam' },
    { id: 'ihale', metin: 'ihale', hedef: '#ihalePanel', kacin: '.alt-bolge', bekle: { olay: 'ihale_verildi' }, hazirla: () => ogrBekle(() => gorunurMu('#ihalePanel .dugme:not([disabled])')) },
    { id: 'koz', metin: 'koz', hedef: '#kozPanel', kacin: '.alt-bolge', bekle: { olay: 'koz_secildi' }, hazirla: () => ogrBekle(() => gorunurMu('#kozPanel')) },
    { id: 'oyna', metin: 'oyna', hedef: '#elSen', kacin: '.alt-bolge', bekle: { olay: 'kart_oynandi' }, hazirla: () => ogrBekle(() => !!secimBekleyen) },
    { id: 'al', metin: 'al', hedef: () => document.querySelector(`#kutu${ogrElAlindi} .sayac`) || '#tahta', kacin: '.alt-bolge', bekle: 'devam', hazirla: () => ogrBekle(() => ogrElAlindi !== null && ogrTrick >= 2) },
  ],
  onBasla: () => { const s = $('#siraSerit'); if (s) s.hidden = true; },   // öğretici boyunca sıra şeridi balonun gerisinde görünmesin
  onBitir: () => {
    const s = $('#siraSerit'); if (s) s.hidden = false;
    if (!ogrDeal) return;
    ogrDeal = false; ogrOtomatik = false; ogrTrick = 0;
    oyunId++; platform.oyuncuSirasi(false);   // öğretici eli sayılmaz: eski akışı iptal et, normal yeni oyun aç
    setTimeout(() => oyunBaslat(false), 0);
  },
});

/* ---------- Ekranlar ve pencereler ---------- */
function ekran(ad) { document.querySelectorAll('.ekran').forEach((e) => e.classList.toggle('acik', e.id === ad)); }
/** Pencere aç. kapat: X düğmesinin yaptığı iş (her pencerede X vardır). */
function modalAc(html, kapat) {
  $('#modalIc').innerHTML = html; $('#modal').hidden = false;
  modalKapatFn = kapat || modalKapat;
  $('#modal .modal-kutu').scrollTop = 0;
  return $('#modalIc');
}
function modalKapat() { $('#modal').hidden = true; modalKapatFn = null; duraklat = false; }

function anaCiz() {
  const s = kayit.istatistik, o = $('#bOyna');
  o.dataset.t = kayit.mac ? 'devam' : 'oyna'; o.textContent = t(o.dataset.t);   // yarım kalan maç varsa düğme 'Devam'
  $('#istatistik').textContent = t('istatistik', { a: s.oynanan, b: s.kazanilan, c: s.enIyi });
}
function segmentHtml(ad, secenekler) {
  return `<div class="segment" data-ayar="${ad}">${secenekler.map(([v, e]) => `<button data-v="${v}">${e}</button>`).join('')}</div>`;
}
function ayarlarAc() {
  const k = modalAc(`<h2>${t('ayarlar')}</h2>
    <div class="satir"><span>${t('zorluk')}</span>${segmentHtml('zorluk', [['kolay', t('kolay')], ['normal', t('normal')], ['usta', t('usta')]])}</div>
    <div class="satir"><span>${t('elSayisi')}</span>${segmentHtml('elSayisi', [[3, 3], [5, 5], [10, 10]])}</div>
    <div class="satir"><span>${t('kozAyari')}</span>${segmentHtml('kozMaca', [[false, t('kozIhaleci')], [true, t('kozMacaAyar')]])}</div>
    <div class="satir"><span>${t('muzik')}</span>${segmentHtml('muzik', [[true, t('acik')], [false, t('kapali')]])}</div>
    <div class="satir"><span>${t('efekt')}</span>${segmentHtml('ses', [[true, t('acik')], [false, t('kapali')]])}</div>`);
  const ciz = () => k.querySelectorAll('.segment').forEach((g) => {
    const v = String(kayit.ayar[g.dataset.ayar]);
    g.querySelectorAll('button').forEach((b) => b.classList.toggle('secili', b.dataset.v === v));
  });
  k.querySelectorAll('.segment button').forEach((b) => b.addEventListener('click', () => {
    const a = b.parentElement.dataset.ayar, v = b.dataset.v;
    kayit.ayar[a] = a === 'elSayisi' ? Number(v) : (a === 'ses' || a === 'muzik' || a === 'kozMaca') ? v === 'true' : v;
    if (['zorluk', 'elSayisi', 'kozMaca'].includes(a) && kayit.mac) { kayit.mac = null; anaCiz(); }   // kural değişti: eski maç sürmez
    efektAyarla(kayit.ayar.ses); muzikAyarla(kayit.ayar.muzik); muzikCiz(); sesCiz(); ses.tikla(); ciz(); sakla();
  }));
  ciz();
}
/** Kurallar (madde madde) + öğreticiyi yeniden başlatan düğme. */
function nasilAc() {
  const k = modalAc(`<h2>${t('nasil')}</h2>
    <button class="dugme" id="bOgr">${t('ogreticiBaslat')}</button>
    <ul>${['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7'].map((k) => `<li>${t(k)}</li>`).join('')}</ul>`);
  k.querySelector('#bOgr').onclick = () => { ses.tikla(); modalKapat(); oyunBaslat(true); };
}

/* ---------- Masa çizimi ---------- */
const seviye = () => kayit.ayar.zorluk;
const elAlinan = (i) => (oyun.el ? oyun.el.kazanilan[i] - (bekleyenKazanan === i ? 1 : 0) : 0);   // 4. kart atıldı ama kartlar henüz toplanmadıysa sayaç beklemede

/** Rakibin kapalı kart yelpazesi: gerçek kart sayısı kadar. */
function yelpazeDoldur(kap, n) {
  kap.innerHTML = '';
  for (let j = 0; j < n; j++) {
    const m = document.createElement('div'); m.className = 'mini';
    m.appendChild(kartEl(null)); kap.appendChild(m);
  }
  const say = document.createElement('b'); say.className = 'yel-say'; say.textContent = n; kap.appendChild(say);
  kap.dataset.n = n;
}
function sayacHtml(i) {
  const el = oyun.el, ih = el && el.ihale;
  if (!el || !ih.deger || el.evre === 'ihale' || el.evre === 'yeniden') return '';
  const a = elAlinan(i), ihaleci = ih.kazanan === i;
  return `<div class="sayac${ihaleci ? ' ihaleci' : ''}" data-o="${i}">${ihaleci ? t('alinanIhale', { a, b: ih.deger }) : t('alinanSavunma', { a })}</div>`;
}
function kutuHtml(i) {
  const el = oyun && oyun.el, ih = el && el.ihale;
  const ihaleci = ih && ih.kazanan === i && ih.deger;
  const skor = oyun ? oyun.toplam[i] : 0;
  let rozet = '';
  if (el && el.evre === 'ihale' && ih.teklif[i] != null) rozet = ih.teklif[i] === 0 ? t('pas') : String(ih.teklif[i]);
  else if (ihaleci && el.evre !== 'yeniden') rozet = String(ih.deger);
  return `<div class="av-kap"><div class="av">${avatarSvg(koltuk(i)[1])}</div>${rozet ? `<b class="puan-rozet${ihaleci ? ' ihaleci' : ''}">${rozet}</b>` : ''}</div>
    <div class="metin"><div class="ad">${adi(i)}</div><div class="alt">${t('skor', { n: skor })}</div>${sayacHtml(i)}</div>${i ? '<div class="yel"></div>' : ''}`;
}
function kozRozetCiz() {
  const r = oyun && oyun.el && oyun.el.koz, kr = $('#kozRozet');
  if ((kr.dataset.r || '') === (r || '')) return;
  kr.dataset.r = r || '';
  kr.classList.toggle('bos', !r);
  kr.innerHTML = r ? `<span class="koz-daire ${KIRMIZI(r) ? 'kirmizi' : 'siyah'}">${rSvg(r, 'koz-buyuk')}</span><span class="koz-yazi"><small>${t('kozEtiket')}</small><b>${renkAdi(r)}</b></span>` : '';
  if (r) { kr.classList.remove('yeni'); void kr.offsetWidth; kr.classList.add('yeni'); }
}
function bilgiCiz() {
  if (!oyun || !oyun.el) return;
  const el = oyun.el;
  for (let i = 0; i < 4; i++) {
    const k = $('#kutu' + i);
    k.innerHTML = kutuHtml(i);
    if (i) yelpazeDoldur(k.querySelector('.yel'), el.eller[i].length);
    const ihaleSira = el.evre === 'ihale' && el.ihale.sira === i, oynaSira = el.evre === 'oyun' && el.sira === i, kozSira = el.evre === 'koz' && el.ihale.kazanan === i;
    k.classList.toggle('sirada', !oyun.bitti && (ihaleSira || oynaSira || kozSira));
  }
  const ih = el.ihale;
  const ihaleMetin = ih.deger ? t('ihaleBilgi', { ad: adi(ih.kazanan), n: ih.deger }) : (ih.enYuksek ? t('ihaleBilgi', { ad: adi(ih.enYuksek.oyuncu), n: ih.enYuksek.deger }) : t('ihaleYok'));
  $('#elBilgi').innerHTML = `<div>${t('elNo', { a: Math.min(el.kapandi ? oyun.elNo : oyun.elNo + 1, oyun.ayar.elSayisi), b: oyun.ayar.elSayisi })} · ${t(seviye())}</div><div class="alt">${ihaleMetin}</div>`;
  kozRozetCiz();
  if (kalanRozet) kalanRozet.guncelle(kalanEl(el) + (bekleyenKazanan !== null ? 1 : 0));
  $('#bIpucu').hidden = !(kayit.ipucu > 0);
  $('#ipucuSay').textContent = kayit.ipucu;
  geriAlDugmeCiz();
}
function sayacZipla(i) {
  const e = document.querySelector(`#kutu${i} .sayac`); if (!e) return;
  e.classList.remove('artti'); void e.offsetWidth; e.classList.add('artti');
}
function sesCiz() { $('#bSes').innerHTML = kayit.ayar.ses ? SES_ACIK : SES_KAPALI; $('#bSes').classList.toggle('kapali', !kayit.ayar.ses); }
function muzikCiz() { $('#bMuzik').innerHTML = kayit.ayar.muzik ? MUZIK_ACIK : MUZIK_KAPALI; $('#bMuzik').classList.toggle('kapali', !kayit.ayar.muzik); }
let reklamYokZaman = 0, reklamYokBekleyen = null, reklamYokOnceki = '';
function seritYaz(m) {
  if (Date.now() < reklamYokZaman) { reklamYokBekleyen = m || ''; return; }
  $('#siraSerit').textContent = m || '';
}
function reklamYokGoster() {
  if (Date.now() >= reklamYokZaman && $('#siraSerit').textContent !== t('reklamYok')) {
    reklamYokOnceki = $('#siraSerit').textContent; reklamYokBekleyen = null;
  }
  reklamYokZaman = Date.now() + 2500;
  $('#siraSerit').textContent = t('reklamYok');
  setTimeout(() => {
    if (Date.now() < reklamYokZaman) return;
    if ($('#siraSerit').textContent !== t('reklamYok')) return;
    $('#siraSerit').textContent = reklamYokBekleyen !== null ? reklamYokBekleyen : reklamYokOnceki;
    reklamYokBekleyen = null; reklamYokOnceki = '';
  }, 2500);
}

/** Eldeki kartların üst üste binme miktarını ekran genişliğine göre ayarlar (tek sıra yelpaze). */
function elSigdir() {
  const kap = $('#elSen'), kartlar = [...kap.children];
  if (!kartlar.length) return;
  const w = kartlar[0].offsetWidth, mevcut = kap.clientWidth - 14 - w * 0.5;   // dönmüş uç kartlar için pay
  const n = kartlar.length;
  const adim = n > 1 ? Math.min(w * 0.62, (mevcut - w) / (n - 1)) : 0;
  kartlar.forEach((e, i) => {
    e.style.marginLeft = i === 0 ? '0' : `${(adim - w).toFixed(1)}px`;
  });
}
function elCiz(yeni = false) {
  const kap = $('#elSen'); kap.innerHTML = '';
  if (!oyun || !oyun.el) return;
  const el = oyun.el, eli = el.eller[0], n = eli.length;
  const yasal = new Set(secimBekleyen && el.evre === 'oyun' ? yasalKartlar(el, 0).map((k) => k.id) : []);
  eli.forEach((k, i) => {
    const e = kartEl(k, yeni ? 'yeni' : ''), m = i - (n - 1) / 2;
    e.style.setProperty('--rot', (m * 0.9).toFixed(1) + 'deg');
    e.style.setProperty('--yo', 0);
    e.style.zIndex = i + 1;
    e.setAttribute('role', 'button'); e.tabIndex = secimBekleyen && yasal.has(k.id) ? 0 : -1;
    if (secimBekleyen) e.classList.add(yasal.has(k.id) ? 'yasal' : 'kapali');
    const sec = () => {
      if (!secimBekleyen || !yasal.has(k.id)) return;
      const r = secimBekleyen; secimBekleyen = null; kap.classList.remove('oynanabilir');
      r({ id: k.id, el: e });
    };
    e.addEventListener('click', sec);
    e.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); sec(); } });
    kap.appendChild(e);
  });
  kap.classList.toggle('oynanabilir', !!secimBekleyen);
  elSigdir();
}
function tahtaTemizle() { document.querySelectorAll('#tahta .slot').forEach((s) => { s.innerHTML = ''; }); }

/* ---------- Animasyon ---------- */
function buyukYazi(metin, alt) {
  const e = $('#buyukYazi'); e.innerHTML = `<span>${metin}</span>${alt ? `<small><span>${alt}</span></small>` : ''}`;
  e.classList.remove('goster'); void e.offsetWidth; e.classList.add('goster');
}
function konfeti() {
  const k = $('#konfeti'); k.innerHTML = '';
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 190;
    p.style.background = `var(--konfeti-${1 + (i % 4)})`;
    k.appendChild(p);
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 40}px) rotate(${Math.random() * 720}deg)`, opacity: 1, offset: .7 },
      { transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d + 60}px) rotate(900deg)`, opacity: 0 }],
      { duration: (900 + Math.random() * 500) * HIZ + 1, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
  }
}
/** Kartı kaynak dikdörtgenden hedef öğeye uçurur. */
async function kartUc(kart, kaynak, hedefEl, rot = '0deg') {
  const h = hedefEl.getBoundingClientRect();
  const uc = kartEl(kart, 'ucan');
  Object.assign(uc.style, { left: h.left + 'px', top: h.top + 'px', width: h.width + 'px', height: h.height + 'px' });
  document.body.appendChild(uc);
  const dx = kaynak.left + kaynak.width / 2 - (h.left + h.width / 2), dy = kaynak.top + kaynak.height / 2 - (h.top + h.height / 2);
  const s0 = Math.max(.3, kaynak.width / h.width);
  uc.style.transformOrigin = '50% 50%';
  await uc.animate([{ transform: `translate(${dx}px,${dy}px) scale(${s0}) rotate(0deg)` }, { transform: `translate(0,0) scale(1) rotate(${rot})` }],
    { duration: 320 * HIZ + 1, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }).finished;
  uc.remove();
}
async function elTopla(kazanan) {
  const hedef = $('#kutu' + kazanan).getBoundingClientRect();
  const kartlar = [...document.querySelectorAll('#tahta .slot .kart')];
  await Promise.all(kartlar.map((e) => {
    const r = e.getBoundingClientRect();
    const dx = hedef.left + hedef.width / 2 - (r.left + r.width / 2), dy = hedef.top + hedef.height / 2 - (r.top + r.height / 2);
    const rot = e.style.getPropertyValue('--drop-rot') || '0deg';
    return e.animate([{ opacity: 1, transform: `translate(0,0) rotate(${rot}) scale(1)` }, { opacity: 0, transform: `translate(${dx}px,${dy}px) rotate(${rot}) scale(.35)` }],
      { duration: 450 * HIZ + 1, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished;
  }));
  tahtaTemizle();
}

/** "Elleri aç": kalan kartları birlikte masaya açar, toplar, sayacı tek tek artırır; alınan kart sayısını döndürür (iptal: null). */
async function hepsiAc(o, id) {
  const el = oyun.el, kartlar = el.eller[o].slice(), n = kartlar.length;
  const kutu = $('#kutu' + o), kap = $('#hepsiAc');
  const eskiKaz = el.kazanilan[o], eskiSayac = el.elSayaci;
  kap.innerHTML = '';
  kartlar.forEach((k, i) => {
    const e = kartEl(k, 'masada');
    e.style.setProperty('--rot', ((i - (n - 1) / 2) * 1.5).toFixed(1) + 'deg');
    e.style.zIndex = String(i + 1);
    kap.appendChild(e);
  });
  kap.hidden = false;
  kutu.classList.add('kazandi');
  await bekle(1700);                               // kalan kartlar açıkça masada bekler
  if (id !== oyunId) { kap.hidden = true; kap.innerHTML = ''; kutu.classList.remove('kazandi'); return null; }
  hepsiniAl(oyun, o);
  el.kazanilan[o] = eskiKaz; el.elSayaci = eskiSayac;   // sayaç toplama bitince tek tek artacak
  elCiz(); bilgiCiz();
  const hedef = kutu.getBoundingClientRect();
  await Promise.all([...kap.children].map((e, i) => {
    const r = e.getBoundingClientRect();
    const dx = hedef.left + hedef.width / 2 - (r.left + r.width / 2), dy = hedef.top + hedef.height / 2 - (r.top + r.height / 2);
    const rot = e.style.getPropertyValue('--rot') || '0deg';
    e.style.animation = 'none';
    return e.animate([{ opacity: 1, transform: `translate(0,0) rotate(${rot}) scale(1)` }, { opacity: 0, transform: `translate(${dx}px,${dy}px) rotate(${rot}) scale(.3)` }],
      { duration: 480 * HIZ + 1, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished;
  }));
  if (id !== oyunId) { kap.hidden = true; kap.innerHTML = ''; kutu.classList.remove('kazandi'); return null; }
  kap.hidden = true; kap.innerHTML = '';
  for (let i = 0; i < n; i++) {
    el.kazanilan[o]++; el.elSayaci++;
    bilgiCiz(); sayacZipla(o);
    await bekle(240);
    if (id !== oyunId) { kutu.classList.remove('kazandi'); return null; }
  }
  kutu.classList.remove('kazandi');
  return n;
}

async function hamle(o, kartId, kaynakRect, id) {
  const olay = oyna(oyun, o, kartId);
  if (olay.elBitti) bekleyenKazanan = olay.kazanan;   // sayaç, kartlar kazananın tarafına kayınca artar
  ses.at();
  const slot = $(`#tahta .slot[data-o="${o}"]`);
  const kart = kartEl(olay.kart, 'masada');
  const rot = dusmeAcisi();
  kart.style.setProperty('--drop-rot', rot);
  kart.style.visibility = 'hidden';
  slot.appendChild(kart);
  if (o === 0) elCiz(); else bilgiCiz();   // rakibin yelpazesi hemen bir kart azalır
  await kartUc(olay.kart, kaynakRect, kart, rot);
  kart.style.visibility = '';
  kart.classList.add('yerles');
  if (id !== oyunId) return olay;
  bilgiCiz();
  if (olay.elBitti) {
    await bekle(650);
    if (id !== oyunId) return olay;
    $('#kutu' + olay.kazanan).classList.add('kazandi');
    ses.al();
    await elTopla(olay.kazanan);
    if (id !== oyunId) return olay;
    $('#kutu' + olay.kazanan).classList.remove('kazandi');
    bekleyenKazanan = null;
    bilgiCiz(); sayacZipla(olay.kazanan);
    ogrElAlindi = olay.kazanan;
    if (ogrDeal) ogrTrick++;
    await bekle(420);
  }
  return olay;
}

/* ---------- İhale ---------- */
function ihalePanelCiz(benimSiram) {
  const el = oyun.el, ih = el.ihale, sec = benimSiram ? ihaleSecenekleri(oyun) : [];
  const p = $('#ihalePanel');
  const enYuksek = ih.enYuksek ? t('enYuksek', { ad: adi(ih.enYuksek.oyuncu), n: ih.enYuksek.deger }) : t('teklifYok');
  let dugmeler = '';
  for (let d = oyun.ayar.minIhale; d <= oyun.ayar.maxIhale; d++) {
    dugmeler += `<button class="dugme kucuk" data-d="${d}" ${benimSiram && sec.includes(d) ? '' : 'disabled'}>${d}</button>`;
  }
  p.innerHTML = `<div class="ip-baslik">${t('ihale')}</div><div class="ip-bilgi">${enYuksek}</div>
    <div class="ip-soru">${benimSiram ? t('ihaleSoru') : '&nbsp;'}</div>
    <div class="ip-sayilar">${dugmeler}</div>
    <button class="dugme ikincil pas" id="bPas" ${benimSiram ? '' : 'disabled'}>${t('pas')}</button>`;
  if (benimSiram) {
    p.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => { if (ihaleBekleyen) { const r = ihaleBekleyen; ihaleBekleyen = null; ses.tikla(); r(Number(b.dataset.d)); } }));
    p.querySelector('#bPas').addEventListener('click', () => { if (ihaleBekleyen) { const r = ihaleBekleyen; ihaleBekleyen = null; ses.tikla(); r(0); } });
  }
}
function insanIhale() {
  platform.oyuncuSirasi(true);
  seritYaz(t('ihaleSira')); bilgiCiz(); ihalePanelCiz(true);
  return new Promise((r) => { ihaleBekleyen = (v) => { platform.oyuncuSirasi(false); r(v); og.bildir('ihale_verildi'); }; });
}
/** Ortadaki alan: 'tahta' (oynanan kartlar), 'ihale' (ihale paneli) ya da 'koz' (kozu seç penceresi). */
function merkez(mod) {
  $('#tahta').hidden = mod !== 'tahta'; $('#ihalePanel').hidden = mod !== 'ihale'; $('#kozPanel').hidden = mod !== 'koz';
}

/* ---------- Koz seçimi ---------- */
/** Kullanıcı ihaleyi aldıysa ekranın ortasında 4 büyük renk düğmesiyle "Kozu seç" penceresi. Gizle düğmesi pencereyi küçültür (eli rahat görmek için). */
function kozPanelCiz() {
  const p = $('#kozPanel'), sayi = renkSayilari(oyun.el, 0);
  p.classList.remove('kucuk');
  p.setAttribute('aria-label', t('kozBaslik'));
  p.innerHTML = `<button class="kapat-mini" id="kzKapat" aria-label="${t('kozKucult')}">${X_IKON}</button>
    <div class="kp-baslik">${t('kozBaslik')}</div><div class="kp-bilgi">${t('kozAcik')}</div>
    <div class="kp-renkler">${RENK_SIRASI.map((r) => `<button class="koz-dugme ${KIRMIZI(r) ? 'kirmizi' : 'siyah'}" data-r="${r}">${rSvg(r, 'koz-d-ikon')}<b>${renkAdi(r)}</b><small>${t('kartSay', { n: sayi[r] })}</small></button>`).join('')}</div>
    <button class="dugme kp-ac" id="kzAc">${t('kozAc')}</button>`;
  p.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => {
    if (!kozBekleyen) return;
    const r = kozBekleyen; kozBekleyen = null; ses.tikla(); r(b.dataset.r);
  }));
  p.querySelector('#kzKapat').addEventListener('click', () => { ses.tikla(); p.classList.add('kucuk'); });
  p.querySelector('#kzAc').addEventListener('click', () => { ses.tikla(); p.classList.remove('kucuk'); });
}
function insanKozSec() {
  platform.oyuncuSirasi(true);
  seritYaz(''); kozPanelCiz(); merkez('koz'); bilgiCiz();
  return new Promise((r) => { kozBekleyen = (v) => { platform.oyuncuSirasi(false); r(v); }; });
}

/* ---------- Oyun akışı ---------- */
function insanSec() {
  platform.oyuncuSirasi(true);
  seritYaz(t('sira', { e: DOKUNMATIK ? t('dokun') : t('tikla') })); bilgiCiz();
  return new Promise((r) => {
    const bitir = (v) => { $('#bHepsiniAc').hidden = true; platform.oyuncuSirasi(false); r(v); };
    secimBekleyen = bitir;
    elCiz();
    const b = $('#bHepsiniAc'), n = oyun.el.eller[0].length;
    const kesin = kesinHepsi(gorunum(oyun, 0), 0);
    b.textContent = t('hepsiniAc', { n });
    b.hidden = !kesin;
    b.onclick = () => {
      if (!secimBekleyen) return;
      ses.tikla(); secimBekleyen = null;
      bitir({ hepsi: true });
    };
  });
}
function botKaynak(o) { return ($('#kutu' + o + ' .yel') || $('#kutu' + o + ' .av')).getBoundingClientRect(); }

/** Öğretici için sabit dağıtım: senin elin hazır, kalan kartlar botlara karışık dağıtılır. */
function ogreticiDagit() {
  const el = oyun.el, ids = new Set(OGRETICI_ELI), tum = yeniDeste();
  const kalan = karistir(tum.filter((k) => !ids.has(k.id)), seedliRng(2024));
  el.eller = [elSirala(tum.filter((k) => ids.has(k.id))), elSirala(kalan.slice(0, 13)), elSirala(kalan.slice(13, 26)), elSirala(kalan.slice(26))];
}

async function elOyna(id) {
  geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false;
  if (ogrDeal) oyun.dagitici = 3;   // öğreticide ihaleye sen başlarsın
  elBaslat(oyun);
  if (ogrDeal) ogreticiDagit();
  bekleyenKazanan = null; ogrElAlindi = null; ogrOtomatik = false; ogrTrick = 0;
  $('#bHepsiniAc').hidden = true;
  tahtaTemizle(); merkez('ihale');
  elCiz(true); bilgiCiz(); ses.dagit();
  ihalePanelCiz(false);
  await bekle(550);
  if (id !== oyunId) return false;
  if (ogrIstek) { ogrIstek = false; og.baslat(); }
  // ---- ihale
  while (oyun.el.evre === 'ihale' && id === oyunId) {
    const s = oyun.el.ihale.sira;
    let v;
    if (s === 0) v = await insanIhale();
    else {
      seritYaz(t('ihaleDusunuyor', { ad: adi(s) })); bilgiCiz(); ihalePanelCiz(false);
      await bekle(750);
      if (id !== oyunId) return false;
      v = ogrDeal ? 0 : (ihaleKarar(gorunum(oyun, s), seviye(), oyun.botRng) || 0);
    }
    if (id !== oyunId) return false;
    document.querySelectorAll('.ipucu').forEach((e) => e.classList.remove('ipucu'));
    const sonuc = ihaleVer(oyun, s, v);
    ses.tikla(); bilgiCiz(); ihalePanelCiz(false);
    if (sonuc.yeniden) {
      seritYaz(t('herkesPas')); await bekle(1400);
      if (id !== oyunId) return false;
      yenidenDagit(oyun); elCiz(true); ses.dagit(); bilgiCiz(); ihalePanelCiz(false); await bekle(500);
    } else await bekle(450);
  }
  if (id !== oyunId) return false;
  const ih = oyun.el.ihale;
  if (ih.zorunlu) seritYaz(ih.kazanan === 0 ? t('zorunluSen', { n: ih.deger }) : t('zorunluBot', { ad: adi(ih.kazanan), n: ih.deger }));
  else seritYaz(ih.kazanan === 0 ? t('ihaleSen', { n: ih.deger }) : t('ihaleBot', { ad: adi(ih.kazanan), n: ih.deger }));
  bilgiCiz(); ses.pisti();
  await bekle(1300);
  if (id !== oyunId) return false;
  // ---- koz: ihaleyi alan seçer (kullanıcıysa pencere açılır, botsa duyurulur)
  if (oyun.el.evre === 'koz') {
    let renk;
    if (ih.kazanan === 0) {
      renk = await insanKozSec();
      if (id !== oyunId) return false;
      kozSec(oyun, renk);
      seritYaz(t('kozSen', { r: renkAdi(renk) }));
    } else {
      seritYaz(t('kozDusunuyor', { ad: adi(ih.kazanan) })); merkez('tahta'); bilgiCiz();
      await bekle(900);
      if (id !== oyunId) return false;
      renk = kozSec(oyun, kozKarar(gorunum(oyun, ih.kazanan), seviye(), oyun.botRng));
      seritYaz(t('kozBot', { ad: adi(ih.kazanan), r: renkAdi(renk) }));
    }
    ses.pisti(); merkez('tahta'); bilgiCiz();
    buyukYazi(renkAdi(renk), adi(ih.kazanan));
    og.bildir('koz_secildi');
    await bekle(1500);
    if (id !== oyunId) return false;
  }
  merkez('tahta'); seritYaz(''); bilgiCiz();
  // ---- 13 el
  while (oyun.el.evre === 'oyun' && id === oyunId) {
    if (ogrDeal && ogrTrick >= 2) { await bekle(100); continue; }   // öğretici: 2. el alındı, "Bitir" beklenir
    const o = oyun.el.sira;
    if (o === 0) {
      if (ogrDeal && ogrOtomatik) {           // öğretici: ilk kartı oyuncu oynadı, devamı otomatik
        bilgiCiz();
        const g = gorunum(oyun, 0);
        const kid = kartSec(g, 'normal', oyun.botRng);
        const ke = [...document.querySelectorAll('#elSen .kart')].find((e) => e.dataset.id === kid) || $('#kutu0');
        await hamle(0, kid, ke.getBoundingClientRect(), id);
        if (id !== oyunId) return false;
        continue;
      }
      const sec = await insanSec();
      if (id !== oyunId) return false;
      seritYaz('');
      document.querySelectorAll('.ipucu').forEach((e) => e.classList.remove('ipucu'));
      if (sec.hepsi) {                       // kesin eller: kalan tüm elleri topla, el sonuna geç
        const n = await hepsiAc(0, id);
        if (n === null) return false;
        kutla(Math.min(5, Math.max(2, n)), { yazi: t('hepsiniAcYazi', { n }), sesCal: () => ses.al() });
        await bekle(2600);
        if (id !== oyunId) return false;
        continue;
      }
      og.bildir('kart_oynandi');
      if (ogrDeal) ogrOtomatik = true;
      if (!ogrDeal) { geriAlKaydet(oyun); geriAlKaydedildi = true; geriAlHazir = false; geriAlDugmeCiz(); }
      await hamle(0, sec.id, sec.el.getBoundingClientRect(), id);
      if (id !== oyunId) return false;
      if (geriAlKaydedildi && oyun.el && oyun.el.evre === 'oyun' && !oyun.bitti) geriAlHazir = true;
      geriAlDugmeCiz();
    } else {
      seritYaz(t('oynuyor', { ad: adi(o) })); bilgiCiz();
      await bekle(650);
      if (id !== oyunId) return false;
      const g = gorunum(oyun, o);
      if (kesinHepsi(g, o)) {                // bot da kesinse aynı yolu kullanır
        const n = await hepsiAc(o, id);
        if (n === null) return false;
        kutla(Math.min(5, Math.max(2, n)), { yazi: t('hepsiniAcYazi', { n }), alt: adi(o), sesCal: () => ses.al() });
        await bekle(2600);
        if (id !== oyunId) return false;
        continue;
      }
      const kid = kartSec(g, seviye(), oyun.botRng);
      await hamle(o, kid, botKaynak(o), id);
    }
  }
  seritYaz('');
  if (id === oyunId) { geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false; geriAlDugmeCiz(); }
  return id === oyunId;
}

const isaret = (n) => (n > 0 ? '+' : '') + n;
function sozMetni(x) {
  if (x.ihaleci) return x.zorunlu ? t('sozZorunlu', { n: x.soz }) : t('sozIhale', { n: x.soz });
  return x.soz > 0 ? t('sozGecildi', { n: x.soz }) : t('sozPas');
}
function nedenMetni(x) {
  if (x.neden === 'tuttu') return t('nedenTuttu', { n: x.puan });
  if (x.neden === 'yatti') return t('nedenYatti', { n: -x.puan });
  if (x.neden === 'sifir') return t('nedenSifir', { n: -x.puan });
  return t('nedenSavunma');
}
/** El sonu özeti madde madde: kim ne söyledi, kaç aldı, kaç puan kazandı/kaybetti. */
function ozetHtml(r) {
  return `<ul class="ozet">${r.satirlar.map((x) => `<li class="${x.oyuncu === 0 ? 'ben' : ''}">
    <div class="oz-ust"><b>${adi(x.oyuncu)}</b><span class="oz-puan ${x.puan >= 0 ? 'iyi' : 'kotu'}">${isaret(x.puan)}</span></div>
    <div class="oz-alt">${t('ozDedi')}: ${sozMetni(x)} · ${t('ozAldi')}: ${t('ozEl', { n: x.kazanilan })}</div>
    <div class="oz-neden ${x.puan >= 0 ? 'iyi' : 'kotu'}">${nedenMetni(x)}</div></li>`).join('')}</ul>`;
}
async function elSonuModal(r, sonOyun) {
  $('#buyukYazi').classList.remove('goster');   // büyük yazı pencerenin arkasında kalmasın
  const toplamlar = [0, 1, 2, 3].map((i) => `<span class="${i === 0 ? 'ben' : ''}">${adi(i)} <b class="${oyun.toplam[i] >= 0 ? '' : 'kotu'}">${oyun.toplam[i]}</b></span>`).join('');
  return new Promise((res) => {
    const bitir = () => { modalKapat(); res(); };
    const kutu = modalAc(`${r.tuttu ? ROZET_YILDIZ : ROZET_KUPA}<h2>${t('elBitti')}</h2>
      <p class="buyuk-yazi ${r.tuttu ? 'iyi' : 'kotu'}">${r.tuttu ? t('tuttuYazi') : t('yattiYazi')}</p>
      <p class="oz-koz-satir">${t('kozEtiket')}: <span class="${KIRMIZI(r.kozRenk) ? 'kirmizi' : ''}">${rSvg(r.kozRenk, 'oz-koz')} ${renkAdi(r.kozRenk)}</span></p>
      ${ozetHtml(r)}
      <div class="toplamlar"><em>${t('toplamlar')}</em>${toplamlar}</div>
      <button class="dugme" id="bDevam" disabled>${sonOyun ? t('sonucuGor') : t('sonrakiEl')}</button>`, bitir);
    const devam = kutu.querySelector('#bDevam');
    devam.onclick = bitir;
    (async () => {
      if (!sonOyun) await platform.araReklam('hand_end'); // el sonu (doğal durak); sıklığı Bridge belirler
      devam.disabled = false;
    })();
  });
}

async function oyunSonuModal() {
  const kazandi = oyun.kazanan === 0;
  const k = kayit.istatistik;
  k.oynanan++; if (kazandi) k.kazanilan++; k.enIyi = Math.max(k.enIyi, oyun.toplam[0]); sakla();
  await platform.araReklam('game_end'); // oyun sonu (doğal durak, oyuncu sırasında değil); sıklığı Bridge belirler
  kazandi ? (ses.kazan(), konfeti()) : ses.kaybet();
  const satirlar = oyun.sirala.map((i, s) => `<tr class="${i === 0 ? 'ben' : ''} ${s === 0 ? 'kazanan' : ''}"><td>${s + 1}. ${adi(i)}</td><td class="buyuk-sayi ${oyun.toplam[i] >= 0 ? '' : 'kotu'}">${oyun.toplam[i]}</td></tr>`).join('');
  const id = oyunId;
  const tekrar = () => { modalKapat(); oyunBaslat(); };
  const ana = () => { modalKapat(); anaGit(false); };
  const kutu = modalAc(`${kazandi ? ROZET_KUPA : ROZET_YILDIZ}<h2>${kazandi ? t('kazandin') : t('kaybettin')}</h2>
    <table class="tablo"><tr><th>${t('siralama')}</th><th>${t('genel')}</th></tr>${satirlar}</table>
    <button class="dugme" id="bTekrar">${t('tekrar')}</button>
    <button class="dugme ikincil" id="bAna">${t('anaEkran')}</button>`, ana);
  kutu.querySelector('#bTekrar').onclick = tekrar;
  kutu.querySelector('#bAna').onclick = ana;
  void id;
}

async function oyunBaslat(ogr = false) {
  const id = ++oyunId;
  const tp = params.get('tohum'); // hata ayıklama: ?tohum=123
  og.yokEt();
  { const s = $('#siraSerit'); if (s) s.hidden = false; }
  const goster = ogr || !kayit.ogrGoruldu;   // ilk oyunda öğretici otomatik açılır
  if (!goster) await platform.araReklam('game_start');   // ara reklam: öğreticiden önce değil, masa açılmadan önce
  ogrDeal = goster; ogrIstek = goster; ogrOtomatik = false; ogrTrick = 0;
  const tohum = tp ? Number(tp) : (goster ? 2024 : (Date.now() ^ (Math.random() * 1e9)) >>> 0);
  oyun = !goster && kayit.mac ? macSurdur(kayit.mac, tohum) : yeniOyun({ elSayisi: kayit.ayar.elSayisi, kozMaca: goster ? false : !!kayit.ayar.kozMaca }, tohum);
  geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false; geriAlIsliyor = false;
  bekleyenKazanan = null;
  ekran('masa'); modalKapat(); secimBekleyen = null; ihaleBekleyen = null; kozBekleyen = null;
  while (!oyun.bitti && id === oyunId) {
    const tamam = await elOyna(id);
    if (!tamam || id !== oyunId) return;
    if (ogrDeal) { ogrDeal = false; oyun.ayar.kozMaca = !!kayit.ayar.kozMaca; }   // öğretici dağıtımı bitti, sonrası normal oyun
    const r = elBitir(oyun);
    kayit.mac = macKaydi(oyun); if (kayit.mac) sakla();   // son turda kayıt oyunSonuModal'da temizlenip yazılır
    bilgiCiz();
    const ih = oyun.el.ihale;
    buyukYazi(r.tuttu ? t('tuttuYazi') : t('yattiYazi'), r.ihaleci === 0 ? '' : adi(ih.kazanan));
    r.tuttu ? ses.pisti() : ses.kaybet();
    await bekle(1300);
    if (id !== oyunId) return;
    await elSonuModal(r, oyun.bitti);
    if (id !== oyunId) return;
  }
  if (id === oyunId) await oyunSonuModal();
}

async function anaGit(reklam) {
  if (kayit.mac) { kayit.mac = null; sakla(); }   // oyuncu maçı kendisi bıraktı
  oyunId++; secimBekleyen = null; ihaleBekleyen = null; kozBekleyen = null; bekleyenKazanan = null; og.yokEt(); platform.oyuncuSirasi(false);
  geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false; geriAlIsliyor = false; geriAlDugmeCiz();
  $('#bHepsiniAc').hidden = true;
  tahtaTemizle();
  anaCiz(); ekran('ana');
  if (reklam) await platform.araReklam('back_to_menu'); // oyun ortasında ana menüye dönüş (doğal durak)
}

/* ---------- Başlangıç ---------- */
function anaYelpaze() {
  const y = $('#anaYelpaze'); y.innerHTML = '';
  [['ma1', -14, .1], ['ma13', 0, 0], ['ma12', 14, .1]].forEach(([id, rot, yo]) => {
    const el = kartEl({ id, renk: 'maca', deger: Number(id.slice(2)) });
    el.style.setProperty('--rot', rot + 'deg'); el.style.setProperty('--yo', yo);
    y.appendChild(el);
  });
}
function menuAc() {
  const kapa = () => { modalKapat(); };
  const kutu = modalAc(`<h2>${t('duraklatildi')}</h2><button class="dugme" id="bDev">${t('devam')}</button>
    <button class="dugme ikincil" id="bNasilM">${t('nasil')}</button>
    <button class="dugme ikincil" id="bAnaM">${t('anaDon')}</button>`, kapa);
  duraklat = !!(oyun && $('#masa').classList.contains('acik') && !oyun.bitti);
  kutu.querySelector('#bDev').onclick = kapa;
  kutu.querySelector('#bNasilM').onclick = () => { ses.tikla(); nasilAc(); };
  kutu.querySelector('#bAnaM').onclick = () => { modalKapat(); anaGit(true); };
}

async function basla() {
  await platform.init();                      // 1) Bridge başlatılır; bundan önce hiçbir şey çizilmez/yüklenmez
  platform.yuklemeIlerleme(10);
  const k = await platform.yukle(ANAHTAR);    // 2) tüm kayıt tek storage.get ile okunur
  if (k) kayit = { ...kayit, ...k, ayar: { ...kayit.ayar, ...k.ayar }, istatistik: { ...kayit.istatistik, ...k.istatistik } };
  if (!macGecerli(kayit.mac)) kayit.mac = null;
  platform.yuklemeIlerleme(30);
  dilAyarla(platform.dil());                  // dil: bridge.platform.language (initialize'dan sonra bir kez)
  sayfayiCevir();
  document.title = t('baslik');
  $('#modalKapat').innerHTML = X_IKON;
  sembolleriKur();
  platform.reklamDinle((acik) => muzikDuraklat('reklam', acik));
  platform.duraklatDinle((d) => muzikDuraklat('platform', d));
  platform.sesDinle((a) => muzikDuraklat('platformSes', !a));
  muzikDuraklat('platformSes', !platform.isAudioEnabled()); // platform sesi kapalıysa sessiz başla
  efektAyarla(kayit.ayar.ses); muzikAyarla(kayit.ayar.muzik);
  await ses.kur();                            // 3) ilk sahnenin varlıkları (ses dosyaları)
  platform.yuklemeIlerleme(90);
  // Batak'ta tüm kartlar dağıtıldığı için deste rozeti yok: ortak rozet stilinde "Kalan el: N" (ortak/deste.js metni burada değiştirilir)
  kalanRozet = desteRozeti({ kok: $('#kalanKap'), sayi: 13, dil: () => platform.dil(), etiket: { tr: SOZLUK.tr.kalanEl, en: SOZLUK.en.kalanEl }, simge: KALAN_EL_SIMGE });
  anaYelpaze(); anaCiz(); muzikCiz(); sesCiz();
  $('#bOyna').onclick = () => { ses.tikla(); oyunBaslat(); };
  $('#bNasil').onclick = () => { ses.tikla(); nasilAc(); };
  $('#bAyarlar').onclick = () => { ses.tikla(); ayarlarAc(); };
  $('#modalKapat').onclick = () => { ses.tikla(); (modalKapatFn || modalKapat)(); };
  $('#bMenu').onclick = menuAc;
  $('#bGeriAl').onclick = geriAlTikla;
  $('#bIpucu').onclick = () => {
    if (kayit.ipucu <= 0) return;
    if (secimBekleyen) {
      const kid = kartSec(gorunum(oyun, 0), 'usta', Math.random);
      kayit.ipucu--; sakla(); bilgiCiz();
      document.querySelector(`#elSen .kart[data-id="${kid}"]`)?.classList.add('ipucu');
    } else if (kozBekleyen) {
      kayit.ipucu--; sakla(); bilgiCiz();
      document.querySelector(`#kozPanel [data-r="${kozKarar(gorunum(oyun, 0), 'usta')}"]`)?.classList.add('ipucu');
    } else if (ihaleBekleyen) {
      const v = ihaleKarar(gorunum(oyun, 0), 'usta', Math.random);
      kayit.ipucu--; sakla(); bilgiCiz();
      (v ? document.querySelector(`#ihalePanel [data-d="${v}"]`) : $('#bPas'))?.classList.add('ipucu');
    }
  };
  $('#bMuzik').onclick = () => { kayit.ayar.muzik = !kayit.ayar.muzik; muzikAyarla(kayit.ayar.muzik); sakla(); muzikCiz(); };
  $('#bSes').onclick = () => { kayit.ayar.ses = !kayit.ayar.ses; efektAyarla(kayit.ayar.ses); ses.tikla(); sakla(); sesCiz(); };
  addEventListener('resize', () => { if (oyun && $('#masa').classList.contains('acik')) elSigdir(); });
  ekran('ana');
  platform.yuklemeIlerleme(100);
  platform.oyunHazir();                       // 4) ilk oynanabilir ekran göründü
}
basla();
