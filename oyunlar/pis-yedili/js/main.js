import { yeniOyun, elBaslat, elKur, oyna, cek, pas, elBitir, gorunum, yasalKartlar, RENKLER, geriAlKaydet, geriAlinabilir, geriAl, geriAlTemizle, macKaydi, macGecerli, macSurdur } from './mantik.js';
import { karar } from './bot.js';
import { kartEl, sembolleriKur, kartIpucuAyarla } from './kartcizim.js';
import { ses, muzikAyarla, muzikDuraklat, efektAyarla } from './yedili_ses.js';
import { kutla } from './kutlama.js';
import { platform } from './platform.js';
import { t, dilAyarla, dilKodu, botAdi, sayfayiCevir, OGR_SOZLUK } from './dil.js';
import { ogretici } from './ogretici.js';
import { desteRozeti } from './deste.js';
import { yeniDeste, dusmeAcisi } from './motor/kart.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const HIZ = Number(params.get('hiz')) > 0 ? Number(params.get('hiz')) : 1;   // test için: ?hiz=0.1 her beklemeyi kısaltır
let duraklat = false;   // duraklat penceresi açıkken oyun akışı bekler
const bekle = async (ms) => { await new Promise((r) => setTimeout(r, ms * HIZ)); while (duraklat || platform.duraklatildi()) await new Promise((r) => setTimeout(r, 100)); }; // pencere / platform duraklatması / reklam açıkken akış bekler
const ANAHTAR = 'pisyedili.v1';
const DOKUNMATIK = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

let kayit = { ayar: { zorluk: 'normal', hedef: 100, ses: true, muzik: true, kartIpucu: true }, istatistik: { oynanan: 0, kazanilan: 0, enIyi: 0 }, ipucu: 0 };
let oyun = null, oyunId = 0, secimBekleyen = null, modalKapatFn = null, desteR = null;
let ogrIzin = null, ogrBitisFn = null;   // öğretici: oynanabilir kart kısıtı, bitince çözülen söz
let geriAlHazir = false, geriAlKaydedildi = false, geriAlIsliyor = false, geriAlBeklemeZaman = null;

/* Koltuklar (masanın kenarları): 0 sen (alt), 1 sol, 2 üst, 3 sağ. Yön: 0 -> 1 -> 2 -> 3 ekranda saat yönü. */
const adi = (i) => (i === 0 ? t('ad_sen') : botAdi(i - 1));
const N = 4;
const ROZET_KUPA = '<svg class="rozet" viewBox="0 0 24 24"><path d="M7 3h10v2h3v3a4 4 0 0 1-4 4 5 5 0 0 1-3 2.9V17h3v3H8v-3h3v-2.1A5 5 0 0 1 8 12a4 4 0 0 1-4-4V5h3zm-1 4v1a2 2 0 0 0 1 1.7V7zm12 0h-1v2.7A2 2 0 0 0 18 8z"/></svg>';
const ROZET_YILDIZ = '<svg class="rozet" viewBox="0 0 24 24"><path d="m12 2 2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/></svg>';
const SES_ACIK = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
const SES_KAPALI = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9zm12.6 3 2.2-2.2-1.4-1.4-2.2 2.2-2.2-2.2-1.4 1.4 2.2 2.2-2.2 2.2 1.4 1.4 2.2-2.2 2.2 2.2 1.4-1.4z"/></svg>';
const MUZIK_ACIK = '<svg viewBox="0 0 24 24"><path d="M9 3v11.3A3.5 3.5 0 1 0 11 17.5V7h7v7.3a3.5 3.5 0 1 0 2 3.2V3z"/></svg>';
const MUZIK_KAPALI = '<svg viewBox="0 0 24 24"><path d="M9 3v11.3A3.5 3.5 0 1 0 11 17.5V7h2.2l6.6 6.6V3zM3.3 4.7 2 6l19 19 1.3-1.3z"/></svg>';
const X_IKON = '<svg viewBox="0 0 24 24"><path d="M5.7 4.3 12 10.6l6.3-6.3 1.4 1.4-6.3 6.3 6.3 6.3-1.4 1.4-6.3-6.3-6.3 6.3-1.4-1.4 6.3-6.3-6.3-6.3z"/></svg>';
const renkSvg = (renk) => `<svg viewBox="0 0 100 100" class="${renk === 'kupa' || renk === 'karo' ? 'k-kirmizi' : 'k-siyah'}" aria-hidden="true"><use href="#s-${renk}"/></svg>`;

const sakla = () => platform.kaydet(ANAHTAR, kayit);

/* ---------- Geri al (reklam ödülü) ---------- */
function geriAlDugmeCiz() {
  const b = $('#bGeriAl'); if (!b) return;
  const el = oyun && oyun.el;
  const goster = !!platform.odulluDestek && !ogr.aktif && !oyun?.bitti && !!el && !el.bitti && el.sira === 0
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
    geriAlHazir = false; geriAlKaydedildi = false;
    const iptal = secimBekleyen; secimBekleyen = null;
    if (iptal) iptal({ tur: 'iptal' }); else { $('#deste').onclick = null; $('#bPas').onclick = null; }
    insanIpucuTemizle();
    $('#bPas').hidden = true; $('#deste').classList.remove('parla');
    seritYaz('');
    hepsiniCiz(); bilgiCiz();
  } else if (id === oyunId) {
    platform.oyuncuSirasi(true);
    if (!ok && platform.odulluSonuc() === 'yok') {
      reklamYokGoster();
      geriAlBeklemeKur(platform.odulluBeklemeKaldi());
    }
  }
  geriAlIsliyor = false; geriAlDugmeCiz();
}

/* ---------- Ekranlar ve pencereler ---------- */
function ekran(ad) { document.querySelectorAll('.ekran').forEach((e) => e.classList.toggle('acik', e.id === ad)); }
/** Pencere aç. kapat: X düğmesinin yaptığı iş (her pencerede X vardır). */
function modalAc(html, kapat) {
  $('#modalIc').innerHTML = html; $('#modal').hidden = false;
  modalKapatFn = kapat || modalKapat;
  $('#modal .modal-kutu').scrollTop = 0;
  geriAlDugmeCiz();
  return $('#modalIc');
}
function modalKapat() { $('#modal').hidden = true; modalKapatFn = null; duraklat = false; geriAlDugmeCiz(); }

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
    <div class="satir"><span>${t('hedefPuan')}</span>${segmentHtml('hedef', [[100, 100], [150, 150], [200, 200]])}</div>
    <div class="satir"><span>${t('muzik')}</span>${segmentHtml('muzik', [[true, t('acik')], [false, t('kapali')]])}</div>
    <div class="satir"><span>${t('efekt')}</span>${segmentHtml('ses', [[true, t('acik')], [false, t('kapali')]])}</div>
    <div class="satir"><span>${t('kartIpucu')}</span>${segmentHtml('kartIpucu', [[true, t('acik')], [false, t('kapali')]])}</div>`);
  const ciz = () => k.querySelectorAll('.segment').forEach((g) => {
    const v = String(kayit.ayar[g.dataset.ayar]);
    g.querySelectorAll('button').forEach((b) => b.classList.toggle('secili', b.dataset.v === v));
  });
  k.querySelectorAll('.segment button').forEach((b) => b.addEventListener('click', () => {
    const a = b.parentElement.dataset.ayar, v = b.dataset.v;
    kayit.ayar[a] = a === 'hedef' ? Number(v) : a === 'ses' || a === 'muzik' || a === 'kartIpucu' ? v === 'true' : v;
    if (a === 'kartIpucu') { kartIpucuAyarla(kayit.ayar.kartIpucu); kartIpuclariCiz(); }
    if ((a === 'zorluk' || a === 'hedef') && kayit.mac) { kayit.mac = null; anaCiz(); }   // kural değişti: eski maç sürmez
    efektAyarla(kayit.ayar.ses); muzikAyarla(kayit.ayar.muzik); muzikCiz(); sesCiz(); ses.tikla(); ciz(); sakla();
  }));
  ciz();
}
/** "Kart ipuçları" değişince açık kartları yeniden çiz (rozetler görünür/kaybolur). */
function kartIpuclariCiz() {
  if (oyun && oyun.el && $('#masa').classList.contains('acik')) { elCiz(); desteCiz(); atilanCiz(); bilgiCiz(); }
  anaYelpaze();
}
/* ---- R3: özel kart simgesi ipucu (fareyle üzerine gelince / dokunmatikte basılı tutunca) ---- */
const ROZET_IPUCU = { 7: 'tip_yedi', 8: 'tip_sekiz', 10: 'tip_on', 11: 'tip_vale', 1: 'tip_as' };
let rozetIpucuEl = null, rozetBasili = null, rozetGecikme = null;
function rozetIpucuGoster(g) {
  const anahtar = ROZET_IPUCU[Number(g.dataset.deger)];
  if (!anahtar) return;
  if (!rozetIpucuEl) {
    rozetIpucuEl = document.createElement('div'); rozetIpucuEl.className = 'rozet-ipucu';
    rozetIpucuEl.setAttribute('role', 'tooltip'); document.body.appendChild(rozetIpucuEl);
  }
  const r = g.getBoundingClientRect();
  rozetIpucuEl.textContent = t(anahtar);
  rozetIpucuEl.style.left = (r.left + r.width / 2) + 'px';
  rozetIpucuEl.style.top = (r.top - 6) + 'px';
  rozetIpucuEl.classList.add('goster');
}
function rozetIpucuGizle() {
  clearTimeout(rozetBasili); clearTimeout(rozetGecikme); rozetBasili = rozetGecikme = null;
  if (rozetIpucuEl) rozetIpucuEl.classList.remove('goster');
}
function rozetIpucuKur() {
  document.addEventListener('pointerover', (e) => {
    const g = e.target.closest && e.target.closest('.k-rozet');
    if (!g || (e.pointerType || 'mouse') === 'touch' || (e.relatedTarget && g.contains(e.relatedTarget))) return;
    clearTimeout(rozetGecikme); rozetIpucuGoster(g);
  });
  document.addEventListener('pointerout', (e) => {
    const g = e.target.closest && e.target.closest('.k-rozet');
    if (!g || (e.relatedTarget && g.contains(e.relatedTarget)) || (e.pointerType || 'mouse') === 'touch') return;
    rozetIpucuGizle();
  });
  document.addEventListener('pointerdown', (e) => {
    const g = e.target.closest && e.target.closest('.k-rozet');
    if (!g || (e.pointerType || 'mouse') !== 'touch') return;
    clearTimeout(rozetBasili);
    rozetBasili = setTimeout(() => { rozetIpucuGoster(g); rozetGecikme = setTimeout(rozetIpucuGizle, 1400); }, 320);
  });
  document.addEventListener('pointerup', () => { clearTimeout(rozetBasili); rozetBasili = null; });
  document.addEventListener('pointercancel', rozetIpucuGizle);
  addEventListener('resize', rozetIpucuGizle);
}
/** Kart rehberi: masada her zaman açılabilen, kart simgeli madde madde liste. */
const rk = (id) => { const m = id.match(/^(sn|ka|ku|ma)(\d+)$/); return { id: 'r_' + id, renk: { sn: 'sinek', ka: 'karo', ku: 'kupa', ma: 'maca' }[m[1]], deger: Number(m[2]) }; };
function rehberAc(geri) {
  const satirlar = [
    ['esle', ['ku9', 'ku5']], ['yedi', ['ku7']], ['sekiz', ['ma8']], ['on', ['ka10']], ['vale', ['sn11']], ['as', ['ma1']],
    ['cek', [null]], ['puan', ['sn11', 'ku7', 'ma1', 'ka13']], ['son', ['ku7', 'sn11']], ['bitis', []],
  ];
  const li = satirlar.map(([k, kartlar]) => `<li><span class="rehber-kartlar">${kartlar.length ? kartlar.map((id) => kartEl(id ? rk(id) : null).outerHTML).join('') : ROZET_KUPA}</span>
    <span class="rehber-yazi"><b>${t(`rb_${k}`)}</b><span>${t(`rd_${k}`, { n: oyun ? oyun.ayar.hedef : kayit.ayar.hedef })}</span></span></li>`).join('');
  modalAc(`<h2>${t('rehberBaslik')}</h2><ul class="rehber">${li}</ul>`, geri || modalKapat);
}

/* ---------- Masa çizimi ---------- */
const seviye = () => kayit.ayar.zorluk;
const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

function yelpazeHtml(i, n) {
  const dik = i !== 2, say = Math.min(n, 30);
  let h = '';
  for (let k = 0; k < say; k++) {
    const m = k - (say - 1) / 2, kart = kartEl(null);
    kart.style.setProperty('--rot', dik ? ((i === 1 ? 90 : -90) + m * 2.4).toFixed(1) + 'deg' : Math.max(-26, Math.min(26, m * 3.4)).toFixed(1) + 'deg');
    if (!dik) kart.style.setProperty('--yo', (m * m * 0.32).toFixed(1) + 'px');
    h += `<span class="ac">${kart.outerHTML}</span>`;
  }
  return `<div class="yelpaze-oyuncu ${dik ? 'yelpaze-dikey' : 'yelpaze-yatay'}" style="--n:${say}" aria-hidden="true">${h}</div>`;
}
function kutuHtml(i) {
  const el = oyun.el, skor = oyun.toplam[i], n = el.eller[i].length;
  return `<div class="plaka-kap">
    <div class="plaka-sar"><div class="plaka"><span class="plaka-ad">${adi(i)}</span><span class="plaka-ayrac">•</span><b class="puan">${skor}</b></div><b class="kart-say" title="${t('kartSay', { n })}">${n}</b></div>
    ${i > 0 ? `<div class="alt seviye">${t(seviye())}</div>` : ''}</div>${i > 0 ? yelpazeHtml(i, n) : ''}`;
}
function bilgiCiz() {
  if (!oyun || !oyun.el) return;
  const el = oyun.el;
  for (let i = 0; i < N; i++) {
    const k = $('#kutu' + i);
    k.innerHTML = kutuHtml(i);
    const sirada = !el.bitti && el.sira === i;
    k.classList.toggle('sirada', sirada);
    if (sirada) k.setAttribute('aria-label', t('siradaki')); else k.removeAttribute('aria-label');
  }
  $('#skorKutu').innerHTML = `<div>${t('elNo', { a: oyun.elNo + 1 })}</div><div class="alt">${t('hedef', { n: oyun.ayar.hedef })}</div>`;
  $('#bIpucu').hidden = !(kayit.ipucu > 0) || ogr.aktif;
  $('#ipucuSay').textContent = kayit.ipucu;
  geriAlDugmeCiz();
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
const eylem = () => (DOKUNMATIK ? t('dokun') : t('tikla'));

function elCiz(yeni = false) {
  const kap = $('#elSen'); kap.innerHTML = '';
  if (!oyun || !oyun.el) return;
  const el = oyun.el, eli = el.eller[0], n = eli.length;
  const yasal = new Set(secimBekleyen ? yasalKartlar(el, 0).filter((k) => !ogrIzin || ogrIzin.has(k.id)).map((k) => k.id) : []);
  const elems = eli.map((k, i) => {
    const e = kartEl(k, yeni ? 'yeni' : '');
    e.style.zIndex = i + 1;
    e.setAttribute('role', 'button'); e.tabIndex = secimBekleyen && yasal.has(k.id) ? 0 : -1;
    if (secimBekleyen) e.classList.add(yasal.has(k.id) ? 'yasal' : 'kapali');
    const sec = () => {
      if (!secimBekleyen || !yasal.has(k.id)) return;
      const r = secimBekleyen; secimBekleyen = null;
      r({ tur: 'oyna', id: k.id, el: e });
    };
    e.addEventListener('click', sec);
    e.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); sec(); } });
    return e;
  });
  if (!n) return;
  // ölçü: önce tek satır dene; çok kart varsa iki satıra böl
  const gecici = document.createElement('div'); gecici.className = 'el-sira'; kap.appendChild(gecici); gecici.appendChild(elems[0]);
  const w = elems[0].offsetWidth, mevcut = kap.clientWidth - 14 - w * 0.5;
  const iki = n > 10 && (mevcut - w) / (n - 1) < w * 0.3;
  kap.innerHTML = '';
  const parcalar = iki ? [elems.slice(0, Math.ceil(n / 2)), elems.slice(Math.ceil(n / 2))] : [elems];
  parcalar.forEach((p) => {
    const s = document.createElement('div'); s.className = 'el-sira';
    const adim = p.length > 1 ? Math.min(w * 1.06, (mevcut - w) / (p.length - 1)) : 0;
    p.forEach((e, i) => {
      const m = i - (p.length - 1) / 2;
      e.style.setProperty('--rot', (m * 1.2).toFixed(1) + 'deg');
      e.style.setProperty('--yo', (m * m * 0.004).toFixed(3));
      e.style.marginLeft = i === 0 ? '0' : `${(adim - w).toFixed(1)}px`;
      s.appendChild(e);
    });
    kap.appendChild(s);
  });
}
function desteCiz() {
  const d = $('#desteKartlar'), n = oyun.el.cekme.length;
  d.innerHTML = '';
  for (let i = 0; i < Math.min(3, Math.max(1, Math.ceil(n / 10))); i++) {
    const k = kartEl(null); k.style.transform = `translate(${i * 3}px,${-i * 3}px)`; d.appendChild(k);
  }
  if (desteR) desteR.guncelle(n);
  if (n === 0) d.innerHTML = '';
}
const atilanAcilar = new Map();
function atilanCiz(sonKartId = null) {
  const el = oyun.el, a = $('#atilan');
  a.querySelectorAll('.kart').forEach((e) => e.remove());
  el.atilan.slice(-4).forEach((k) => {
    const e = kartEl(k), h = hash(k.id);
    if (!atilanAcilar.has(k.id)) atilanAcilar.set(k.id, dusmeAcisi());
    e.style.setProperty('--dx', (((h % 21) - 10) / 100).toFixed(2));
    e.style.setProperty('--dy', ((((h >> 5) % 21) - 10) / 100).toFixed(2));
    e.style.setProperty('--drop-rot', atilanAcilar.get(k.id));
    if (k.id === sonKartId) e.classList.add('yerles');
    a.insertBefore(e, $('#renkRozet'));
  });
  $('#renkRozet').innerHTML = renkSvg(el.renk);
  $('#renkRozet').title = t('renk') + ': ' + t(el.renk);
  const c = $('#cezaRozet');
  if (el.ceza > 0) { const yeni = c.hidden || c.textContent !== '+' + el.ceza; c.hidden = false; c.textContent = '+' + el.ceza; if (yeni) { c.classList.remove('vur'); void c.offsetWidth; c.classList.add('vur'); } }
  else c.hidden = true;
  $('#yonHalka').classList.toggle('ters', el.yon === -1);
  $('#yonHalka').setAttribute('aria-label', el.yon === 1 ? t('yonSaat') : t('yonTers'));
}
function hepsiniCiz(yeni = false) { elCiz(yeni); desteCiz(); atilanCiz(); bilgiCiz(); }

/* ---------- Animasyon ---------- */
/** Özel kart oynanınca ortada kısa, büyük etki yazısı: kart + "7: sıradaki 3 kart çeker". */
let etkiZaman = null;
function etkiYazi(kart, ana, alt) {
  const e = $('#buyukYazi');
  clearTimeout(etkiZaman); etkiZaman = setTimeout(() => { e.classList.remove('goster'); e.innerHTML = ''; }, 1500 * HIZ + 50);
  e.innerHTML = `<div class="etki">${kartEl(kart).outerHTML}<div class="etki-ic"><b class="etki-ana">${ana}</b>${alt ? `<span class="etki-alt">${alt}</span>` : ''}</div></div>`;
  e.classList.remove('goster'); void e.offsetWidth; e.classList.add('goster');
}
/** Hamlenin sonucunu ilgili oyuncunun yanında kısa süre gösterir (7, 8, 10, Vale, As). */
let duyuruZaman = null;
function oyuncuDuyuru(i, metin) {
  if (i == null || i < 0 || !$('#kutu' + i)) return;
  document.querySelectorAll('.oyuncu-duyuru').forEach((e) => e.remove());
  const k = $('#kutu' + i).getBoundingClientRect();
  const e = document.createElement('div');
  e.className = 'oyuncu-duyuru' + (i === 2 ? ' alt' : '');
  e.textContent = metin;
  e.style.left = (k.left + k.width / 2) + 'px';
  e.style.top = (i === 2 ? k.bottom + 6 : k.top - 6) + 'px';
  document.body.appendChild(e);
  void e.offsetWidth;
  e.classList.add('goster');
  clearTimeout(duyuruZaman);
  duyuruZaman = setTimeout(() => e.remove(), 1350 * HIZ + 60);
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
/** Kartı (ya da arka yüzü) kaynak dikdörtgenden hedef dikdörtgene uçurur. */
async function kartUc(kart, kaynak, hedef, sure = 320, rot = '0deg') {
  const uc = kartEl(kart, 'ucan');
  Object.assign(uc.style, { left: hedef.left + 'px', top: hedef.top + 'px', width: hedef.width + 'px', height: hedef.height + 'px' });
  document.body.appendChild(uc);
  const dx = kaynak.left + kaynak.width / 2 - (hedef.left + hedef.width / 2), dy = kaynak.top + kaynak.height / 2 - (hedef.top + hedef.height / 2);
  uc.style.transformOrigin = '50% 50%';
  await uc.animate([{ transform: `translate(${dx}px,${dy}px) rotate(0deg)` }, { transform: `translate(0,0) rotate(${rot})` }],
    { duration: sure * HIZ + 1, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'forwards' }).finished;
  uc.remove();
}
const rect = (sel) => $(sel).getBoundingClientRect();
const hedefKutu = (o) => { const r = o === 0 ? rect('#elSen') : rect('#kutu' + o + ' .plaka'); return o === 0 ? { left: r.left + r.width / 2 - 25, top: r.top + r.height / 2 - 35, width: 50, height: 70 } : { left: r.left, top: r.top, width: r.width, height: r.width * 1.4 }; };

async function efektGoster(olay) {
  const el = oyun.el, k = olay.kart, kim = adi(olay.oyuncu);
  if (olay.etki === 'yedi') {
    ses.pisti(); etkiYazi(k, t('e_yedi', { n: el.ceza }), kim);
    oyuncuDuyuru(olay.sonraki ?? olay.oyuncu, t('e_yedi_kisa', { n: el.ceza }));
  } else if (olay.etki === 'sekiz') {
    ses.cevir(); etkiYazi(k, t('e_sekiz'), t('e_atlandi', { ad: adi(olay.atlanan ?? olay.sonraki ?? olay.oyuncu) }));
    oyuncuDuyuru(olay.atlanan ?? olay.sonraki ?? olay.oyuncu, t('e_sekiz_kisa'));
  } else if (olay.etki === 'on') {
    ses.cevir(); etkiYazi(k, t('e_on'), kim);
    oyuncuDuyuru(olay.oyuncu, t('e_on_kisa'));
  } else if (olay.etki === 'vale') {
    ses.cevir(); etkiYazi(k, t('e_vale', { r: t(olay.renk) }), kim);
    oyuncuDuyuru(olay.oyuncu, t('e_vale_kisa', { r: t(olay.renk) }));
  } else if (olay.etki === 'as') {
    ses.cevir(); etkiYazi(k, t('e_as'), kim);
    oyuncuDuyuru(olay.oyuncu, t('e_as_kisa'));
  } else { await bekle(550); return; }
  await bekle(1250);
}

async function oynaAnim(o, kartId, renk, kaynak, id) {
  const olay = oyna(oyun, o, kartId, renk);
  ses.at();
  if (o === 0) elCiz();
  bilgiCiz();   // kart uçarken sayaçlar (Kart n, rakip yelpazesi) elin gerçek durumunu göstersin
  const rot = dusmeAcisi();
  atilanAcilar.set(olay.kart.id, rot);
  const h = rect('#atilan');
  await kartUc(olay.kart, kaynak, { left: h.left, top: h.top, width: h.width, height: h.height }, 320, rot);
  if (id !== oyunId) return olay;
  atilanCiz(olay.kart.id); bilgiCiz();
  await efektGoster(olay);
  if (o === 0) ogr.bildir('kart_oynandi');
  return olay;
}
async function cekAnim(o, olay, id) {
  const d = rect('#deste'), n = olay.cekilen.length;
  ses.dagit();
  for (let i = 0; i < Math.min(n, 6); i++) {
    const kart = o === 0 ? olay.cekilen[i] : null;
    kartUc(kart, d, hedefKutu(o), 300);
    await bekle(110);
    if (id !== oyunId) return;
  }
  await bekle(300);
  if (id !== oyunId) return;
  desteCiz(); atilanCiz();
  if (o === 0) elCiz(); // yeni kartlar elde
  bilgiCiz();
  if (o === 0) ogr.bildir('cekildi');
}

/* ---------- Oyuncu sırası ---------- */
function secimBekle() {
  return new Promise((r) => {
    const bitir = (v) => { secimBekleyen = null; $('#deste').onclick = null; $('#bPas').onclick = null; r(v); };
    secimBekleyen = bitir;
    $('#deste').onclick = () => { if (secimBekleyen) bitir({ tur: 'cek' }); };
    $('#bPas').onclick = () => { if (secimBekleyen) bitir({ tur: 'pas' }); };
    elCiz();
  });
}
function renkSec() {
  return new Promise((r) => {
    let bitti = false;
    const bitir = (v) => { if (bitti) return; bitti = true; modalKapat(); r(v); };
    const k = modalAc(`<h2>${t('renkSec')}</h2><div class="renk-secim">${RENKLER.map((c) => `<button data-r="${c}">${renkSvg(c)}<span>${t(c)}</span></button>`).join('')}</div>`, () => bitir(null));
    k.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => { ses.tikla(); bitir(b.dataset.r); }));
  });
}
function insanIpucuTemizle() {
  document.querySelectorAll('.ipucu').forEach((e) => e.classList.remove('ipucu'));
}

async function insanTur(id) {
  platform.oyuncuSirasi(true);
  let ilkHamle = true;
  const geriAlNoktasi = () => {
    if (!ilkHamle) return;
    ilkHamle = false;
    if (ogr.aktif) return;
    geriAlKaydet(oyun); geriAlKaydedildi = true; geriAlHazir = false; geriAlDugmeCiz();
  };
  try {
    for (;;) {
      const el = oyun.el, yasal = yasalKartlar(el, 0);
      const cekmeZorunlu = !el.cekildi && (!yasal.length || el.ceza > 0);
      $('#bPas').hidden = !el.cekildi;
      $('#deste').classList.toggle('parla', !el.cekildi && (!yasal.length || el.ceza > 0));
      if (el.cekildi) seritYaz(t('siraCekildi'));
      else if (el.ceza > 0 && yasal.length) seritYaz(t('siraCeza', { e: eylem(), n: el.ceza }));
      else if (el.ceza > 0) seritYaz(t('siraCezaCek', { e: eylem(), n: el.ceza }));
      else if (!yasal.length) seritYaz(t('siraCek', { e: eylem() }));
      else if (el.asBonus) seritYaz(t('siraAs', { e: eylem() }));
      else seritYaz(t('sira', { e: eylem() }));
      bilgiCiz();
      const s = await secimBekle();
      if (id !== oyunId) return;
      if (s.tur === 'iptal') return;
      insanIpucuTemizle();
      $('#bPas').hidden = true; $('#deste').classList.remove('parla');
      if (s.tur === 'oyna') {
        const kart = el.eller[0].find((k) => k.id === s.id);
        let renk;
        if (kart.deger === 11) { renk = await renkSec(); if (!renk) { continue; } }
        if (id !== oyunId) return;
        geriAlNoktasi();
        seritYaz('');
        await oynaAnim(0, s.id, renk, s.el.getBoundingClientRect(), id);
        return;
      }
      if (s.tur === 'pas') { geriAlNoktasi(); pas(oyun, 0); seritYaz(''); bilgiCiz(); return; }
      if (s.tur === 'cek') {
        if (!cekmeZorunlu && yasal.length) { // atacak kart varken çekilemez
          seritYaz(t('kartVar')); const d = $('#deste'); d.classList.remove('titre'); void d.offsetWidth; d.classList.add('titre'); continue;
        }
        geriAlNoktasi();
        seritYaz('');
        const olay = cek(oyun, 0);
        await cekAnim(0, olay, id);
        if (olay.yok) { seritYaz(t('cekmeYok')); await bekle(700); }
        if (olay.oynanabilir) continue;   // çektiği kart atılabilir: aynı sıra sürer
        return;
      }
    }
  } finally { platform.oyuncuSirasi(false); $('#bPas').hidden = true; $('#deste').classList.remove('parla'); geriAlDugmeCiz(); }
}

async function botTur(o, id) {
  seritYaz(t('oynuyor', { ad: adi(o) })); bilgiCiz();
  await bekle(850);
  if (id !== oyunId) return;
  const d = karar(gorunum(oyun, o), seviye(), oyun.botRng);
  if (d.tur === 'oyna') {
    seritYaz('');
    await oynaAnim(o, d.kart, d.renk, rect('#kutu' + o + ' .plaka'), id);
  } else if (d.tur === 'cek') {
    const olay = cek(oyun, o);
    seritYaz(olay.yok ? t('cekmeYok') : t('cekti', { ad: adi(o), n: olay.cekilen.length }));
    await cekAnim(o, olay, id);
    await bekle(350);
  } else {
    pas(oyun, o); seritYaz(t('pasGecti', { ad: adi(o) })); bilgiCiz(); await bekle(500);
  }
}

async function elOyna(id) {
  elBaslat(oyun);
  geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false; geriAlIsliyor = false;
  window.__pisyedili = { oyun: () => oyun };
  hepsiniCiz(true); ses.dagit();
  await bekle(600);
  while (!oyun.el.bitti && id === oyunId) {
    const o = oyun.el.sira;
    if (o === 0) {
      await insanTur(id);
      if (id !== oyunId) return false;
      if (geriAlKaydedildi && oyun.el && !oyun.el.bitti && !oyun.bitti) geriAlHazir = true;
      geriAlDugmeCiz();
    } else await botTur(o, id);
    if (id !== oyunId) return false;
    bilgiCiz();
  }
  seritYaz('');
  return id === oyunId;
}

async function elSonuModal(r, sonOyun) {
  if (!sonOyun) await platform.araReklam('hand_end'); // el sonu (doğal durak, oyuncu sırasında değil); sıklığı Bridge belirler
  const enIyi = oyun.toplam.reduce((a, b, i) => (oyun.toplam[i] < oyun.toplam[a] || (oyun.toplam[i] === oyun.toplam[a] && r.delta[i] < r.delta[a]) ? i : a), 0);
  const satirlar = [0, 1, 2, 3].map((i) => {
    const sinif = [i === 0 ? 'ben' : '', i === enIyi ? 'en-iyi' : '', i === r.kazanan ? 'kazanan' : ''].filter(Boolean).join(' ');
    return `<tr class="${sinif}"><td>${adi(i)}</td><td class="${r.delta[i] === 0 ? 'iyi' : 'kotu'}">${r.delta[i] === 0 ? 0 : '+' + r.delta[i]}</td><td class="buyuk-sayi">${oyun.toplam[i]}</td></tr>`;
  }).join('');
  return new Promise((res) => {
    const bitir = () => { modalKapat(); res(); };
    const kutu = modalAc(`${r.kazanan === 0 ? ROZET_KUPA : ROZET_YILDIZ}<h2>${t('elBitti')}</h2>
      ${r.carpan === 3 ? `<p class="carpan-not">${t('carpan7')}</p>` : r.carpan === 2 ? `<p class="carpan-not">${t('carpanVale')}</p>` : ''}
      <table class="tablo"><tr><th>${t('oyuncu')}</th><th>${t('buEl')}</th><th>${t('toplam')}</th></tr>${satirlar}</table>
      <button class="dugme" id="bDevam">${sonOyun ? t('sonucuGor') : t('sonrakiEl')}</button>
      <button class="dugme ikincil" id="bOdul" ${sonOyun || !platform.odulluDestek ? 'hidden' : ''}>${t('reklamDugme')}</button>
      <p class="not" ${sonOyun || !platform.odulluDestek ? 'hidden' : ''}>${t('reklamNot')}</p>`, bitir);
    kutu.querySelector('#bDevam').onclick = bitir;
    const odul = kutu.querySelector('#bOdul');
    const not = kutu.querySelector('.not');
    const kalan = platform.odulluBeklemeKaldi();
    if (kalan > 0) { odul.disabled = true; setTimeout(() => { if (odul.isConnected) odul.disabled = false; }, kalan); }
    odul.onclick = async () => {
      odul.disabled = true;
      if (await platform.odulluReklam()) { kayit.ipucu += 3; sakla(); odul.textContent = t('odulAlindi'); bilgiCiz(); }
      else if (platform.odulluSonuc() === 'yok') {
        reklamYokGoster();
        if (not) not.textContent = t('reklamYok');
        setTimeout(() => { if (odul.isConnected) odul.disabled = false; }, platform.odulluBeklemeKaldi());
      } else odul.disabled = false;
    };
  });
}

async function oyunSonuModal() {
  const kazandi = oyun.kazanan === 0;
  const k = kayit.istatistik;
  k.oynanan++; if (kazandi) k.kazanilan++;
  k.enIyi = k.enIyi ? Math.min(k.enIyi, oyun.toplam[0]) : oyun.toplam[0]; sakla();   // en iyi = en düşük toplam
  await platform.araReklam('game_end'); // oyun sonu (doğal durak, oyuncu sırasında değil); sıklığı Bridge belirler
  if (kazandi) kutla(3, { yazi: t('kazandin'), sesCal: () => ses.kazan() }); else ses.kaybet();
  const satirlar = oyun.sirala.map((i, s) => `<tr class="${i === 0 ? 'ben' : ''} ${s === 0 ? 'kazanan' : ''}"><td>${s + 1}. ${adi(i)}</td><td class="buyuk-sayi">${oyun.toplam[i]}</td></tr>`).join('');
  const tekrar = () => { modalKapat(); oyunBaslat(); };
  const ana = () => { modalKapat(); anaGit(false); };
  const kutu = modalAc(`${kazandi ? ROZET_KUPA : ROZET_YILDIZ}<h2>${kazandi ? t('kazandin') : t('kaybettin')}</h2>
    <table class="tablo"><tr><th>${t('siralama')}</th><th>${t('genel')}</th></tr>${satirlar}</table><p class="not">${t('enAz')}</p>
    <button class="dugme" id="bTekrar">${t('tekrar')}</button>
    <button class="dugme ikincil" id="bAna">${t('anaEkran')}</button>`, ana);
  kutu.querySelector('#bTekrar').onclick = tekrar;
  kutu.querySelector('#bAna').onclick = ana;
}

/* ---------- Öğretici (5 adım, sabit dağıtım, her adımda gerçek hamle) ---------- */
const TUM_ID = yeniDeste().map((k) => k.id);
const kartOlustur = (id) => { const m = id.match(/^(sn|ka|ku|ma)(\d+)$/); return { id, renk: { sn: 'sinek', ka: 'karo', ku: 'kupa', ma: 'maca' }[m[1]], deger: Number(m[2]) }; };
/** Adım için sabit dağıtım: senin elin, açık kart, çekme destesinin sonu; rakiplere süs kartlar. */
function ogrDagit(d) {
  const kul = new Set([...d.el, d.ust, ...(d.cekme || [])]);
  const havuz = TUM_ID.filter((x) => !kul.has(x) && !/^(ku|ma|sn|ka)(7|8|10|11|1)$/.test(x));
  const rakipler = (d.sayilar || [5, 4, 6]).map((n) => havuz.splice(0, n));
  const dolgu = havuz.splice(0, 14);
  elKur(oyun, { eller: [d.el.map(kartOlustur), ...rakipler.map((l) => l.map(kartOlustur))], ust: kartOlustur(d.ust), cekme: [...dolgu, ...(d.cekme || [])].map(kartOlustur), sira: 0 });
  ogrIzin = d.izin ? new Set(d.izin) : null; secimBekleyen = null;
  seritYaz(''); hepsiniCiz(true);
}
const ogrYasal = () => { const l = [...document.querySelectorAll('#elSen .kart.yasal')]; return l.length ? l : '#elSen'; };
const OGR_DAGITIMLAR = [
  { el: ['ku9', 'ma5', 'sn2', 'ka13', 'ma3', 'sn12', 'ka4'], ust: 'ku5' },                       // 1: renge ya da sayıya uy (ku9 ve ma5 oynanır)
  { el: ['ku7', 'sn9', 'ma2', 'ka12', 'sn6', 'ka3', 'ma10'], ust: 'ku4' },                      // 2: özel kart: yalnız 7 oynanır
  { el: ['ka11', 'sn2', 'ku3', 'ka9', 'ku13', 'sn12', 'ka4'], ust: 'ma6' },                     // 3: Vale: yalnız Vale oynanır
  { el: ['ma9', 'sn2', 'ka13', 'sn12', 'ma3', 'ka4', 'sn8'], ust: 'ku5', cekme: ['sn10', 'ka7', 'ka2'] },   // 4: oynanacak kart yok, desteden çek (ka2 uymaz)
  { el: ['ku9'], ust: 'ku5', sayilar: [3, 2, 4] },                                                 // 5: son kart: eli bitir
];
const ogr = ogretici({
  anahtar: 'ogretici_pisyedili', sozluk: OGR_SOZLUK, dil: () => dilKodu(), gecikme: 500,
  adimlar: [
    { id: 'uydur', metin: 'o1', hedef: ogrYasal, kacin: '.alt-bolge', bekle: { olay: 'kart_oynandi' }, hazirla: () => ogrDagit(OGR_DAGITIMLAR[0]) },
    { id: 'ozel', metin: 'o2', hedef: ogrYasal, kacin: '.alt-bolge', bekle: { olay: 'kart_oynandi' }, hazirla: () => ogrDagit(OGR_DAGITIMLAR[1]) },
    { id: 'vale', metin: 'o3', kacin: '.alt-bolge', bekle: { olay: 'kart_oynandi' }, hedef: () => document.querySelector('#modal:not([hidden]) .modal-kutu') || ogrYasal(), hazirla: () => ogrDagit(OGR_DAGITIMLAR[2]) },
    { id: 'cek', metin: 'o4', hedef: '#deste', kacin: '.alt-bolge', bekle: { olay: 'cekildi' }, hazirla: () => ogrDagit(OGR_DAGITIMLAR[3]) },
    { id: 'bitir', metin: 'o5', hedef: ogrYasal, kacin: '.alt-bolge', bekle: { olay: 'kart_oynandi' }, hazirla: () => ogrDagit(OGR_DAGITIMLAR[4]) },
  ],
  onBasla: () => { const s = $('#siraSerit'); if (s) s.hidden = true; $('#uygulama').classList.add('ogr-acik'); },   // öğretici boyunca sıra şeridi balonun gerisinde görünmesin
  onBitir: async ({ atlandi }) => {
    const s = $('#siraSerit'); if (s) s.hidden = false; $('#uygulama').classList.remove('ogr-acik');
    ogrIzin = null; secimBekleyen = null; $('#deste').classList.remove('parla'); $('#bPas').hidden = true;
    if (!atlandi && oyun && oyun.el && oyun.el.bitti) { etkiYazi(oyun.el.atilan[oyun.el.atilan.length - 1], t('ogrBitti')); await bekle(1500); }
    if (ogrBitisFn) { const f = ogrBitisFn; ogrBitisFn = null; f(); }
  },
});
/** Öğreticinin tur motoru: yalnız senin sıran işler; rakipler adım arası dağıtımla yerinde durur. */
async function ogrOyna(id) {
  let calisiyor = false;
  while (ogr.aktif && id === oyunId) {
    const el = oyun.el;
    if (!calisiyor && el && !el.bitti && el.sira === 0) { calisiyor = true; try { await insanTur(id); } finally { calisiyor = false; } }
    else await bekle(120);
  }
}
/** Öğreticiyi çalıştırır; bitince (ya da Geç ile) çözülür. */
async function ogrCalis(id) {
  oyun = yeniOyun({ hedef: kayit.ayar.hedef }, 7);
  ekran('masa'); modalKapat(); secimBekleyen = null;
  const bitis = new Promise((r) => { ogrBitisFn = r; });
  if (!(await ogr.baslat())) { ogrBitisFn = null; return; }
  ogrOyna(id);
  await bitis;
}

async function oyunBaslat() {
  const id = ++oyunId;
  const tp = params.get('tohum'); // hata ayıklama: ?tohum=123
  if (!(await ogr.gorulduMu())) { await ogrCalis(id); if (id !== oyunId) return; }
  await platform.araReklam('game_start');     // ara reklam: öğreticiden önce değil, masa açılmadan önce
  const tohum = tp ? Number(tp) : (Date.now() ^ (Math.random() * 1e9)) >>> 0;
  oyun = kayit.mac ? macSurdur(kayit.mac, tohum) : yeniOyun({ hedef: kayit.ayar.hedef }, tohum);
  ekran('masa'); modalKapat(); secimBekleyen = null;
  while (!oyun.bitti && id === oyunId) {
    const tamam = await elOyna(id);
    if (!tamam || id !== oyunId) return;
    const r = elBitir(oyun);
    kayit.mac = macKaydi(oyun); sakla();   // el sonu: skor/el no/dağıtıcı pencere açılmadan önce saklanır; maç bittiyse kayıt silinir
    bilgiCiz();
    r.kazanan === 0 ? ses.kazan() : ses.kaybet();
    await bekle(700);
    if (id !== oyunId) return;
    await elSonuModal(r, oyun.bitti);
    if (id !== oyunId) return;
  }
  if (id === oyunId) await oyunSonuModal();
}

async function anaGit(reklam, kayitKoru = false) {
  if (kayit.mac && !kayitKoru) { kayit.mac = null; sakla(); }   // oyuncu maçı kendisi bıraktı (öğreticiden çıkışta maç korunur)
  oyunId++; secimBekleyen = null; platform.oyuncuSirasi(false); ogr.yokEt(); $('#uygulama').classList.remove('ogr-acik');
  geriAlHazir = false; geriAlKaydedildi = false; geriAlIsliyor = false;
  if (oyun) geriAlTemizle(oyun);
  anaCiz(); ekran('ana');
  geriAlDugmeCiz();
  if (reklam) await platform.araReklam('back_to_menu'); // oyun ortasında ana menüye dönüş (doğal durak)
}

/* ---------- Başlangıç ---------- */
function anaYelpaze() {
  const y = $('#anaYelpaze'); y.innerHTML = '';
  [['ku7', -16, .12], ['ma7', 0, 0], ['ka7', 16, .12]].forEach(([id, rot, yo]) => {
    const r = { ma: 'maca', ku: 'kupa', ka: 'karo' }[id.slice(0, 2)];
    const el = kartEl({ id, renk: r, deger: 7 });
    el.style.setProperty('--rot', rot + 'deg'); el.style.setProperty('--yo', yo);
    y.appendChild(el);
  });
}
function menuAc() {
  const kapa = () => { modalKapat(); };
  const kutu = modalAc(`<h2>${t('duraklatildi')}</h2><button class="dugme" id="bDev">${t('devam')}</button>
    <button class="dugme ikincil" id="bNasilM">${t('rehberBaslik')}</button>
    <button class="dugme ikincil" id="bAnaM">${t('anaDon')}</button>`, kapa);
  duraklat = !!(oyun && $('#masa').classList.contains('acik') && !oyun.bitti);
  kutu.querySelector('#bDev').onclick = kapa;
  kutu.querySelector('#bNasilM').onclick = () => { ses.tikla(); rehberAc(() => menuAc()); };
  kutu.querySelector('#bAnaM').onclick = () => { modalKapat(); anaGit(true); };
}

async function basla() {
  await platform.init();                      // 1) Bridge başlatılır; bundan önce hiçbir şey çizilmez/yüklenmez
  platform.yuklemeIlerleme(10);
  const k = await platform.yukle(ANAHTAR);    // 2) tüm kayıt tek storage.get ile okunur
  if (k) kayit = { ...kayit, ...k, ayar: { ...kayit.ayar, ...k.ayar }, istatistik: { ...kayit.istatistik, ...k.istatistik } };
  if (!macGecerli(kayit.mac)) kayit.mac = null;
  delete kayit.hizliGoruldu;
  kartIpucuAyarla(kayit.ayar.kartIpucu);
  platform.yuklemeIlerleme(30);
  dilAyarla(platform.dil());                  // dil: bridge.platform.language (initialize'dan sonra bir kez)
  sayfayiCevir();
  document.title = t('baslik');
  $('#modalKapat').innerHTML = X_IKON;
  sembolleriKur();
  rozetIpucuKur();
  desteR = desteRozeti({ kok: $('#desteRozetKok'), sayi: 0, dil: () => dilKodu() });
  platform.reklamDinle((acik) => muzikDuraklat('reklam', acik));
  platform.duraklatDinle((d) => muzikDuraklat('platform', d));
  platform.sesDinle((a) => muzikDuraklat('platformSes', !a));
  muzikDuraklat('platformSes', !platform.isAudioEnabled()); // platform sesi kapalıysa sessiz başla
  efektAyarla(kayit.ayar.ses); muzikAyarla(kayit.ayar.muzik);
  await ses.kur();                            // 3) ilk sahnenin varlıkları (ses dosyaları)
  platform.yuklemeIlerleme(90);
  anaYelpaze(); anaCiz(); muzikCiz(); sesCiz();
  $('#bOyna').onclick = () => { ses.tikla(); oyunBaslat(); };
  $('#bNasil').onclick = async () => { ses.tikla(); const id = ++oyunId; await ogrCalis(id); if (id === oyunId) anaGit(false, true); };
  $('#bKartlar').onclick = () => { ses.tikla(); duraklat = !!(oyun && oyun.el && !oyun.bitti); rehberAc(() => { modalKapat(); }); duraklat = !!(oyun && oyun.el && !oyun.bitti); };
  $('#bAyarlar').onclick = () => { ses.tikla(); ayarlarAc(); };
  $('#modalKapat').onclick = () => { ses.tikla(); (modalKapatFn || modalKapat)(); };
  $('#bMenu').onclick = menuAc;
  $('#bGeriAl').onclick = geriAlTikla;
  $('#bIpucu').onclick = () => {
    if (kayit.ipucu <= 0 || !secimBekleyen) return;
    const d = karar(gorunum(oyun, 0), 'usta', Math.random);
    kayit.ipucu--; sakla(); bilgiCiz();
    if (d.tur === 'oyna') document.querySelector(`#elSen .kart[data-id="${d.kart}"]`)?.classList.add('ipucu');
    else if (d.tur === 'cek') $('#deste').classList.add('ipucu');
    else $('#bPas').classList.add('ipucu');
  };
  $('#bMuzik').onclick = () => { kayit.ayar.muzik = !kayit.ayar.muzik; muzikAyarla(kayit.ayar.muzik); sakla(); muzikCiz(); };
  $('#bSes').onclick = () => { kayit.ayar.ses = !kayit.ayar.ses; efektAyarla(kayit.ayar.ses); ses.tikla(); sakla(); sesCiz(); };
  addEventListener('resize', () => { if (oyun && oyun.el && $('#masa').classList.contains('acik')) { elCiz(); } });
  ekran('ana');
  platform.yuklemeIlerleme(100);
  platform.oyunHazir();                       // 4) ilk oynanabilir ekran göründü
}
basla();
