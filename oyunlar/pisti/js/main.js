import { yeniOyun, macKaydi, macGecerli, macSurdur, turBaslat, oyna, turuBitir, gorunum, canliPuan, olayPuani, puanKart, geriAlKaydet, geriAlinabilir, geriAl, geriAlTemizle } from './mantik.js';
import { dusmeAcisi } from './motor/kart.js';
import { desteRozeti } from './deste.js';
import { ogretici } from './ogretici.js';
import { ogrOyunu, SAHNELER } from './ogr_sahne.js';
import { botSec } from './bot.js';
import { kartEl, sembolleriKur } from './kartcizim.js';
import { ses, muzikAyarla, muzikDuraklat, efektAyarla } from './pisti_ses.js';
import { kutla } from './kutlama.js';
import { t as L, l as LL, dilAyarla, sayfayiCevir, botAdi, aktifDil, baslangicDili } from './dil.js';
import { platform } from './platform.js';

const $ = (s) => document.querySelector(s);
const bekle = async (ms) => { await new Promise((r) => setTimeout(r, ms * HIZ)); await platform.devamBekle(); }; // platform duraklattıysa / reklam açıksa akış bekler
const ANAHTAR = 'pisti.v1';
const HIZ = Number(new URLSearchParams(location.search).get('hiz')) || 1; // test: ?hiz=0.2 bekleme/animasyonu hızlandırır

let kayit = { ayar: { zorluk: 'normal', hedef: 101, ses: true, muzik: true }, istatistik: { oynanan: 0, kazanilan: 0, pisti: 0 }, ipucu: 0, mac: null };   // mac: yarım kalan maç (eller arasında yazılır)
let oyun = null, oyunId = 0, secimBekleyen = null;
let geriAlHazir = false, geriAlKaydedildi = false, geriAlIsliyor = false, geriAlBeklemeZaman = null;
const RAKIP_TUR = { kolay: 'ayse', normal: 'mehmet', usta: 'riza' };
const seviyeAdi = () => (RAKIP_TUR[kayit.ayar.zorluk] ? kayit.ayar.zorluk : 'normal');
const rakipAd = () => botAdi(seviyeAdi());      // dile göre isim listesi (dil.js BOT_ISIMLERI)
let izinli = null, ogrAktif = false, ogrOyundan = false, desteR = null, puanOnce = [0, 0];
const ROZET_KUPA = '<svg class="rozet" viewBox="0 0 24 24"><path d="M7 3h10v2h3v3a4 4 0 0 1-4 4 5 5 0 0 1-3 2.9V17h3v3H8v-3h3v-2.1A5 5 0 0 1 8 12a4 4 0 0 1-4-4V5h3zm-1 4v1a2 2 0 0 0 1 1.7V7zm12 0h-1v2.7A2 2 0 0 0 18 8z"/></svg>';
const ROZET_YILDIZ = '<svg class="rozet" viewBox="0 0 24 24"><path d="m12 2 2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/></svg>';
const SES_ACIK = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
const SES_KAPALI = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9zm12.6 3 2.2-2.2-1.4-1.4-2.2 2.2-2.2-2.2-1.4 1.4 2.2 2.2-2.2 2.2 1.4 1.4 2.2-2.2 2.2 2.2 1.4-1.4z"/></svg>';

const sakla = () => platform.kaydet(ANAHTAR, kayit);
/* ---------- Geri al (reklam ödülü) ---------- */
function geriAlDugmeCiz() {
  const b = $('#bGeriAl'); if (!b) return;
  const tur = oyun && oyun.tur;
  const goster = !!platform.odulluDestek && !ogrAktif && !oyun?.bitti && !!tur && !tur.bitti && tur.sira === 0
    && geriAlHazir && geriAlinabilir(oyun) && $('#modal').hidden;
  b.hidden = !goster; b.disabled = geriAlIsliyor || platform.odulluBeklemeKaldi() > 0;
  b.textContent = L('geriAlDugme');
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
    hepsiniCiz(); seritYaz(L('sira'));
    document.querySelectorAll('.ipucu').forEach((e) => e.classList.remove('ipucu'));
  } else if (!ok && platform.odulluSonuc() === 'yok') {
    reklamYokGoster();
    geriAlBeklemeKur(platform.odulluBeklemeKaldi());
  }
  if (id === oyunId) platform.oyuncuSirasi(true);   // geri alma sonrası oyuncu hâlâ kart seçiyor
  geriAlIsliyor = false; geriAlDugmeCiz();
}


/* ---------- Ekranlar ---------- */
function ekran(ad) {
  document.querySelectorAll('.ekran').forEach((e) => e.classList.toggle('acik', e.id === ad));
}
function modalAc(html, kapatFn) { // her pencerede kapatma düğmesi
  const k = $('#modalKutu');
  k.innerHTML = `<button class="kapat" aria-label="${L('kapat')}">&times;</button>${html}`;
  k.querySelector('.kapat').onclick = kapatFn || modalKapat;
  $('#modal').hidden = false; return k;
}
function modalKapat() { $('#modal').hidden = true; }

function anaCiz() {
  const s = kayit.istatistik, o = $('#bOyna');
  o.dataset.t = kayit.mac ? 'devam' : 'oyna'; o.textContent = L(o.dataset.t);   // yarım kalan maç varsa düğme 'Devam'
  $('#istatistik').textContent = L('istatistik', { a: s.oynanan, b: s.kazanilan, c: s.pisti });
}
function ayarCiz() {
  document.querySelectorAll('.segment').forEach((g) => {
    const k = g.dataset.ayar;
    const v = k === 'dil' ? String(kayit.ayar.dil || aktifDil()) : String(kayit.ayar[k]);
    g.querySelectorAll('button').forEach((b) => b.classList.toggle('secili', b.dataset.v === v));
  });
}
function dilUygula() {
  sayfayiCevir(); demoKur(); kurallarCiz(); desteR?.dilYenile(); anaCiz();
  if (oyun?.tur) bilgiCiz();
}
function ayarBagla() {
  document.querySelectorAll('.segment button').forEach((b) => b.addEventListener('click', () => {
    const k = b.parentElement.dataset.ayar, v = b.dataset.v;
    if (k === 'dil') {
      kayit.ayar.dil = dilAyarla(v); ses.tikla(); dilUygula(); sakla(); ayarCiz(); return;
    }
    kayit.ayar[k] = k === 'hedef' ? Number(v) : k === 'ses' || k === 'muzik' ? v === 'true' : v;
    if ((k === 'zorluk' || k === 'hedef') && kayit.mac) { kayit.mac = null; anaCiz(); }   // kural değişti: eski maç sürmez
    efektAyarla(kayit.ayar.ses); muzikAyarla(kayit.ayar.muzik); muzikCiz(); ses.tikla(); ayarCiz(); sakla();
  }));
}

/* ---------- Masa çizimi ---------- */
const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

function yerOfset(kartId) {
  const h = hash(kartId);
  return {
    dx: Number((((h % 21) - 10) / 100).toFixed(2)),
    dy: Number(((((h >> 5) % 21) - 10) / 100).toFixed(2)),
  };
}

function senEliCiz(yeni = false, kaydir = false) {
  const t = oyun.tur, kendi = $('#elSen');
  const onceki = new Map();
  if (kaydir) {
    kendi.querySelectorAll('.kart[data-id]').forEach((e) => {
      const r = e.getBoundingClientRect();
      onceki.set(e.dataset.id, {
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2,
        rot: e.style.getPropertyValue('--rot') || '0deg',
      });
    });
  }
  kendi.innerHTML = '';
  const n = t.eller[0].length;
  const yeniler = [];
  t.eller[0].forEach((k, i) => {
    const el = kartEl(k, yeni ? 'yeni' : ''), m = i - (n - 1) / 2;
    const rot = (m * 7).toFixed(1) + 'deg';
    el.style.setProperty('--rot', rot);
    el.style.setProperty('--yo', (m * m * 0.035).toFixed(3));
    el.style.zIndex = i + 1;
    if (izinli && izinli.has(k.id)) el.classList.add('ogr-izin');
    el.addEventListener('click', () => {
      if (izinli && !izinli.has(k.id)) return;      // öğretici: yalnız gösterilen kart oynanır
      if (secimBekleyen) { const r = secimBekleyen; secimBekleyen = null; kendi.classList.remove('oynanabilir'); r({ id: k.id, el }); }
    });
    kendi.appendChild(el);
    yeniler.push({ id: k.id, el, rot });
  });
  kendi.classList.toggle('oynanabilir', !!secimBekleyen);
  kendi.classList.toggle('ogr-kilit', !!izinli);
  if (kaydir && onceki.size) {
    for (const { id, el, rot } of yeniler) {
      const p = onceki.get(id);
      if (!p || !el.animate) continue;
      const r = el.getBoundingClientRect();
      const dx = p.cx - (r.left + r.width / 2), dy = p.cy - (r.top + r.height / 2);
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && p.rot === rot) continue;
      el.animate([
        { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) translateY(calc(var(--kg) * var(--yo))) rotate(${p.rot})` },
        { transform: `translate(0px, 0px) translateY(calc(var(--kg) * var(--yo))) rotate(${rot})` },
      ], { duration: 200, easing: 'ease-out' });
    }
  }
}
function rakipEliCiz(yeni = false) {
  const t = oyun.tur, rakip = $('#elRakip');
  rakip.innerHTML = '';
  const nr = t.eller[1].length;
  for (let i = 0; i < nr; i++) {
    const el = kartEl(null, yeni ? 'yeni' : ''), m = i - (nr - 1) / 2;
    el.style.transform = `rotate(${(-m * 5).toFixed(1)}deg)`;
    rakip.appendChild(el);
  }
}
function elleriCiz(yeni = false) {
  senEliCiz(yeni, false);
  rakipEliCiz(yeni);
}
function desteCiz() {
  const d = $('#deste'), n = oyun.tur.deste.length;
  d.innerHTML = '';
  if (n > 0) {
    for (let i = 0; i < Math.min(3, Math.ceil(n / 8)); i++) {
      const k = kartEl(null); k.style.transform = `translate(${i * 3}px,${-i * 3}px)`; d.appendChild(k);
    }
  }
  if (desteR) desteR.guncelle(n);                  // ortak/deste.js rozeti: destede kalan kart
}
const yerAcilar = new Map();
function yerCiz(liste, sonKartId = null) { // liste: [{kart, gizli}]
  const y = $('#yer'); y.querySelectorAll('.kart').forEach((e) => e.remove());
  if (!liste.length) yerAcilar.clear();
  liste.slice(-8).forEach(({ kart, gizli }) => {
    const el = kartEl(gizli ? null : kart);
    const { dx, dy } = yerOfset(kart.id);
    if (!yerAcilar.has(kart.id)) yerAcilar.set(kart.id, dusmeAcisi());
    el.style.setProperty('--dx', dx.toFixed(2));
    el.style.setProperty('--dy', dy.toFixed(2));
    el.style.setProperty('--drop-rot', yerAcilar.get(kart.id));
    if (kart.id === sonKartId) el.classList.add('yerles');
    y.appendChild(el);
  });
}
function kutuHtml(ad, seviye, p, alinan, pisti) {
  return `<div class="plaka"><span class="plaka-ad">${ad}</span><span class="plaka-ayrac">•</span><b class="puan">${p}</b></div>
    <div class="alt">${seviye ? `<em class="sev">${seviye}</em> · ` : ''}${L('kartlarKisa', { a: alinan })} · ${L('pistiKisa', { b: pisti })}</div>`;
}
function bilgiCiz() {
  const t = oyun.tur, a = oyun.ayar;
  $('#skorSen').textContent = oyun.toplam[0]; $('#skorRakip').textContent = oyun.toplam[1];
  $('#hedef').textContent = L('hedef', { n: oyun.ayar.hedef });
  const kr = $('#kutuRakip'), ks = $('#kutuSen');
  const c = [canliPuan(t, a, 0), canliPuan(t, a, 1)];
  kr.innerHTML = kutuHtml(rakipAd(), ogrAktif ? '' : L('seviye_' + seviyeAdi()), c[1].toplam, c[1].kartSayisi, t.pisti[1]);
  ks.innerHTML = kutuHtml(L('sen'), '', c[0].toplam, c[0].kartSayisi, t.pisti[0]);
  [ks, kr].forEach((k, j) => { const i = j === 0 ? 0 : 1; if (c[i].toplam > puanOnce[i]) { const e = k.querySelector('.puan'); e.classList.add('artti'); } puanOnce[i] = c[i].toplam; });
  // sıra vurgusu
  kr.classList.toggle('sirada', t.sira === 1 && !t.bitti); ks.classList.toggle('sirada', t.sira === 0 && !t.bitti);
  $('#bIpucu').hidden = ogrAktif || !(kayit.ipucu > 0);
  $('#ipucuSay').textContent = kayit.ipucu;
  $('#bSes').innerHTML = kayit.ayar.ses ? SES_ACIK : SES_KAPALI;
  geriAlDugmeCiz();
}
/** Kart toplanınca oyuncunun yanında "+3" gibi uçan yazı. */
function ucanPuan(oyuncu, n) {
  const hedef = $(oyuncu === 0 ? '#kutuSen .puan' : '#kutuRakip .puan'); if (!hedef || n <= 0) return;
  const r = hedef.getBoundingClientRect();
  const e = document.createElement('div'); e.className = 'puan-uc'; e.textContent = '+' + n;
  e.style.left = (r.left + r.width / 2) + 'px'; e.style.top = r.top + 'px';
  document.body.appendChild(e);
  const yon = oyuncu === 0 ? -1 : 1;
  const bit = () => e.remove();
  if (!e.animate) return setTimeout(bit, 900);
  e.animate([
    { transform: 'translate(-50%, 0) scale(.55)', opacity: 0 },
    { transform: `translate(-50%, ${yon * 18}px) scale(1.35)`, opacity: 1, offset: .2 },
    { transform: `translate(-50%, ${yon * 28}px) scale(1.08)`, opacity: 1, offset: .72 },
    { transform: `translate(-50%, ${yon * 52}px) scale(1)`, opacity: 0 },
  ], { duration: 1350 * HIZ + 150, easing: 'ease-out', fill: 'forwards' }).finished.then(bit, bit);
}
const MUZIK_ACIK = '<svg viewBox="0 0 24 24"><path d="M9 3v11.3A3.5 3.5 0 1 0 11 17.5V7h7v7.3a3.5 3.5 0 1 0 2 3.2V3z"/></svg>';
const MUZIK_KAPALI = '<svg viewBox="0 0 24 24"><path d="M9 3v11.3A3.5 3.5 0 1 0 11 17.5V7h2.2l6.6 6.6V3zM3.3 4.7 2 6l19 19 1.3-1.3z"/></svg>';
function muzikCiz() { $('#bMuzik').innerHTML = kayit.ayar.muzik ? MUZIK_ACIK : MUZIK_KAPALI; $('#bMuzik').classList.toggle('kapali', !kayit.ayar.muzik); }
let reklamYokZaman = 0, reklamYokBekleyen = null, reklamYokOnceki = '';
function seritYaz(m) {
  if (Date.now() < reklamYokZaman) { reklamYokBekleyen = m || ''; return; }
  $('#siraSerit').textContent = m || '';
}
function reklamYokGoster() {
  if (Date.now() >= reklamYokZaman && $('#siraSerit').textContent !== L('reklamYok')) {
    reklamYokOnceki = $('#siraSerit').textContent; reklamYokBekleyen = null;
  }
  reklamYokZaman = Date.now() + 2500;
  $('#siraSerit').textContent = L('reklamYok');
  setTimeout(() => {
    if (Date.now() < reklamYokZaman) return;
    if ($('#siraSerit').textContent !== L('reklamYok')) return;
    $('#siraSerit').textContent = reklamYokBekleyen !== null ? reklamYokBekleyen : reklamYokOnceki;
    reklamYokBekleyen = null; reklamYokOnceki = '';
  }, 2500);
}
function hepsiniCiz(yeni = false) {
  const t = oyun.tur;
  elleriCiz(yeni); desteCiz(); bilgiCiz();
  yerCiz(t.yer.map((k) => ({ kart: k, gizli: t.yerGizli.has(k.id) })));
}

/* ---------- Animasyon ---------- */
async function pistiYazisi(metin, alt) {
  const e = $('#pistiYazi'); e.innerHTML = metin + (alt ? `<small>${alt}</small>` : '');
  e.classList.remove('goster'); void e.offsetWidth; e.classList.add('goster');
  konfeti();
}
function konfeti() {
  const k = $('#konfeti'); k.innerHTML = '';
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 190;
    p.style.background = `var(--konfeti-${1 + (i % 4)})`;
    k.appendChild(p);
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 40}px) rotate(${Math.random() * 720}deg)`, opacity: 1, offset: .7 },
      { transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d + 60}px) rotate(900deg)`, opacity: 0 }],
      { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
  }
}
/** Kazanılan yığının üstünde "+5 kart" etiketi (puansız kazançta da görünür). */
function aldinEtiketi(vale, n) {
  const e = $('#valeEtiket'); e.textContent = (vale ? L('vale') + ' ' : '') + L('kartAldi', { n }); e.classList.remove('goster'); void e.offsetWidth; e.classList.add('goster');
}
let sarsZaman = null;
function masaSars() {
  const m = $('#masa'); if (!m) return;
  clearTimeout(sarsZaman);
  m.classList.remove('table-shake'); void m.offsetWidth; m.classList.add('table-shake');
  sarsZaman = setTimeout(() => m.classList.remove('table-shake'), 150);
}
function sicakSeriGuncelle() {
  const m = $('#masa'); if (!m) return;
  m.classList.toggle('sicak-seri', !!(oyun && oyun.pistiStreak >= 2));
}
function hizBonusuGoster() {
  const y = $('#yer'); if (!y) return;
  const r = y.getBoundingClientRect();
  const e = document.createElement('div');
  e.className = 'hiz-yazi';
  e.textContent = L('hizli');
  e.style.left = (r.left + r.width / 2) + 'px';
  e.style.top = (r.top + r.height / 2) + 'px';
  document.body.appendChild(e);
  const bit = () => e.remove();
  e.addEventListener('animationend', bit, { once: true });
  setTimeout(bit, 750);
}
async function kartUc(kart, kaynakEl, rot = '0deg') {
  const r0 = kaynakEl.getBoundingClientRect(), h = $('#yer').getBoundingClientRect();
  const cx0 = r0.left + r0.width / 2, cy0 = r0.top + r0.height / 2;
  const rot0 = kaynakEl.style.getPropertyValue('--rot') || '0deg';
  const desteEl = $('#deste');
  const w = (desteEl && desteEl.offsetWidth) || parseFloat(getComputedStyle($('#uygulama')).getPropertyValue('--kg')) || kw;
  const kh = w * 1.4;
  const { dx: ox, dy: oy } = yerOfset(kart.id);
  const cx1 = h.left + h.width / 2 + w * ox;
  const cy1 = h.top + h.height / 2 + w * oy;
  const uc = kartEl(kart, 'ucan');
  Object.assign(uc.style, { left: (cx1 - w / 2) + 'px', top: (cy1 - kh / 2) + 'px', width: w + 'px', height: kh + 'px', transformOrigin: '50% 50%' });
  document.body.appendChild(uc);
  await uc.animate([
    { transform: `translate(${(cx0 - cx1).toFixed(2)}px,${(cy0 - cy1).toFixed(2)}px) rotate(${rot0})` },
    { transform: `translate(0px,0px) rotate(${rot})` },
  ], { duration: 380, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'forwards' }).finished;
  uc.remove();
}
async function topla(alan) {
  const yon = alan === 0 ? 1 : -1;
  const ler = [...document.querySelectorAll('#yer .kart')];
  await Promise.all(ler.map((e) => e.animate(
    [{ opacity: 1 }, { opacity: 0, transform: e.style.transform + ` translateY(${yon * 45}vh) scale(.6)` }],
    { duration: 480, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished));
}

async function hamle(oyuncu, kartId, kaynakEl, id, hizli = false) {
  const t = oyun.tur;
  kaynakEl.style.visibility = 'hidden';
  const olay = oyna(oyun, oyuncu, kartId);
  const rot = dusmeAcisi();
  yerAcilar.set(olay.kart.id, rot);
  ses.cevir();
  await kartUc(olay.kart, kaynakEl, rot);
  if (id !== oyunId) return olay;
  ses.at();
  const liste = [...olay.yerOnce.map((x) => ({ kart: x.kart, gizli: !olay.aldi && x.gizli })), { kart: olay.kart, gizli: false }];
  yerCiz(liste, olay.kart.id);
  if (hizli) hizBonusuGoster();
  sicakSeriGuncelle();
  if (olay.aldi) {
    const kz = olayPuani(olay, oyun.ayar);
    bilgiCiz(); if (kz > 0) ucanPuan(oyuncu, kz);   // canlı puan hemen artar, "+N" uçar
    if (olay.pisti) {
      masaSars();
      const valePisti = olay.pistiPuan >= (oyun.ayar.valeValePistiPuan || 20);
      pistiYazisi(L('pisti'), `+${olay.pistiPuan}`);
      kutla(valePisti ? 3 : 2, { yazi: '', sesCal: () => ses.pisti() });
      await bekle(1000);
    } else {
      ses.al(); aldinEtiketi(olay.kart.deger === 11, olay.alinan.length);
      await bekle(620);
    }
    if (id !== oyunId) return olay;
    await topla(oyuncu);
    yerCiz([]);
  }
  if (olay.turBitti && olay.kalanlar && olay.kalanlar.length) {
    yerCiz(olay.kalanlar.map((k) => ({ kart: k, gizli: false })));
    bilgiCiz(); ucanPuan(olay.kalanlariAlan, olay.kalanlar.reduce((x, k) => x + puanKart(k, oyun.ayar), 0));
    await bekle(500); await topla(olay.kalanlariAlan); yerCiz([]);
  }
  if (olay.yeniDagitim) { ses.dagit(); elleriCiz(true); desteCiz(); }
  else if (oyuncu === 0) { senEliCiz(false, true); desteCiz(); }
  else { rakipEliCiz(false); desteCiz(); }
  bilgiCiz();
  void t;
  return olay;
}

/* ---------- Oyun akışı ---------- */
function insanSec() {
  platform.oyuncuSirasi(true);
  if (oyun) oyun.turnStartTime = Date.now();
  seritYaz(L('sira')); bilgiCiz();
  return new Promise((r) => {
    secimBekleyen = (v) => { platform.oyuncuSirasi(false); r(v); };
    $('#elSen').classList.add('oynanabilir');
  });
}

async function turOyna(id) {
  geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false;
  turBaslat(oyun); puanOnce = [0, 0]; yerAcilar.clear();
  hepsiniCiz(true); ses.dagit();
  await bekle(500);
  while (!oyun.tur.bitti && id === oyunId) {
    const t = oyun.tur, s = t.sira;
    if (s === 0) {
      bilgiCiz();
      const { id: kid, el } = await insanSec();
      if (id !== oyunId) return;
      const sure = oyun.turnStartTime ? Date.now() - oyun.turnStartTime : Infinity;
      oyun.turnStartTime = null;
      const hizli = sure < 3000;
      if (hizli) oyun.speedBonus = (oyun.speedBonus || 0) + 5;
      seritYaz('');
      document.querySelectorAll('.ipucu').forEach((e) => e.classList.remove('ipucu'));
      if (!ogrAktif) { geriAlKaydet(oyun); geriAlKaydedildi = true; geriAlHazir = false; geriAlDugmeCiz(); }
      await hamle(0, kid, el, id, hizli);
      if (id !== oyunId) return;
      if (geriAlKaydedildi && oyun.tur && !oyun.tur.bitti && !oyun.bitti) geriAlHazir = true;
      geriAlDugmeCiz();
    } else {
      seritYaz(L('oynuyor', { ad: rakipAd() })); bilgiCiz();
      await bekle(800);
      if (id !== oyunId) return;
      const kid = botSec(gorunum(oyun, 1), kayit.ayar.zorluk, oyun.botRng);
      const bots = $('#elRakip').children;
      const kaynak = bots[Math.floor(Math.random() * bots.length)];
      await hamle(1, kid, kaynak, id);
    }
  }
}

function turSonuModal(r, sonOyun) {
  const [a, b] = r, o = oyun;
  const satir = (ad, x, y) => `<tr><td>${ad}</td><td>${x}</td><td>${y}</td></tr>`;
  let bitti; const biter = new Promise((res) => { bitti = res; });
  let hazir = false;
  const devamEt = () => { if (!hazir) return; modalKapat(); bitti(); };
  const kutu = modalAc(`${ROZET_YILDIZ}<h2>${L('elBitti')}</h2>
    <table class="tablo"><tr><th></th><th>${L('sen')}</th><th>${rakipAd()}</th></tr>
    ${satir(L('kartSayisi'), a.kartSayisi, b.kartSayisi)}
    ${satir(L('rAs'), '+' + a.as, '+' + b.as)}
    ${satir(L('rVale'), '+' + a.vale, '+' + b.vale)}
    ${satir(L('rSinek'), '+' + a.sinek2, '+' + b.sinek2)}
    ${satir(L('rKaro'), '+' + a.karo10, '+' + b.karo10)}
    ${satir(L('enCok'), '+' + a.cogunluk, '+' + b.cogunluk)}
    ${satir(L('pistiSatir'), `+${a.pistiPuan} (${a.pisti}×)`, `+${b.pistiPuan} (${b.pisti}×)`)}
    <tr class="toplam"><td>${L('buEl')}</td><td>${a.toplam}</td><td>${b.toplam}</td></tr>
    <tr class="toplam"><td>${L('genel')}</td><td>${o.toplam[0]}</td><td>${o.toplam[1]}</td></tr></table>
    <button class="dugme" id="bDevam" disabled>${sonOyun ? L('sonucuGor') : L('sonrakiEl')}</button>`, devamEt);
  const devam = kutu.querySelector('#bDevam');
  devam.onclick = devamEt;
  (async () => {
    if (!sonOyun) await platform.araReklam('hand_end'); // el sonu (doğal durak, oyuncu sırasında değil); sıklığı Bridge belirler
    hazir = true; devam.disabled = false;
  })();
  return biter;
}

async function oyunSonuModal() {
  const kazandi = oyun.kazanan === 0;
  kayit.istatistik.oynanan++; if (kazandi) kayit.istatistik.kazanilan++; sakla();
  await platform.araReklam('game_end'); // oyun sonu (doğal durak)
  kazandi ? ses.kazan() : ses.kaybet();
  const kutu = modalAc(`${kazandi ? ROZET_KUPA : ROZET_YILDIZ}<h2>${kazandi ? L('kazandin') : L('kaybettin')}</h2>
    <p class="buyuk-yazi">${L('sen')} <b class="${kazandi ? 'iyi' : ''}">${oyun.toplam[0]}</b> · ${rakipAd()} <b class="${kazandi ? '' : 'kotu'}">${oyun.toplam[1]}</b></p>
    <button class="dugme" id="bTekrar">${L('tekrar')}</button>
    <button class="dugme ikincil" id="bAna">${L('anaEkran')}</button>`, () => { modalKapat(); anaGit(false); });
  kutu.querySelector('#bTekrar').onclick = () => { modalKapat(); oyunBaslat(); };
  kutu.querySelector('#bAna').onclick = () => { modalKapat(); anaGit(false); };
}

async function oyunBaslat(ogrAtla = false) {
  if (!ogrAtla && !(await og.gorulduMu())) { ogrOyundan = true; return ogrBaslat(); }   // ilk oyunda öğretici otomatik açılır
  await platform.araReklam('game_start');     // ara reklam: öğreticiden önce değil, masa açılmadan önce
  const id = ++oyunId; ogrAktif = false; izinli = null;
  $('#yer').classList.remove('ogr-hedef-yer'); $('#elSen').classList.remove('ogr-tanit');
  $('#masa').classList.remove('sicak-seri', 'table-shake');
  const tp = new URLSearchParams(location.search).get('tohum'); // hata ayıklama: ?tohum=123
  const tohum = tp ? Number(tp) : (Date.now() ^ (Math.random() * 1e9)) >>> 0;
  oyun = kayit.mac ? macSurdur(kayit.mac, tohum) : yeniOyun({ hedef: kayit.ayar.hedef }, tohum);
  geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false; geriAlIsliyor = false;
  ekran('masa'); modalKapat();
  while (!oyun.bitti && id === oyunId) {
    await turOyna(id);
    if (id !== oyunId) return;
    geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false; geriAlDugmeCiz();
    const r = turuBitir(oyun);
    kayit.istatistik.pisti += r[0].pisti; kayit.mac = macKaydi(oyun); sakla();
    bilgiCiz();
    await turSonuModal(r, oyun.bitti);
    if (id !== oyunId) return;
  }
  if (id === oyunId) await oyunSonuModal();
}

async function anaGit(reklam) {
  if (kayit.mac && !ogrAktif) { kayit.mac = null; sakla(); }   // oyuncu maçı kendisi bıraktı (öğreticiden çıkmak maçı silmez)
  oyunId++; secimBekleyen = null; platform.oyuncuSirasi(false); ogrAktif = false; izinli = null; og.yokEt(); modalKapat();
  geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false; geriAlIsliyor = false; geriAlDugmeCiz();
  $('#yer').classList.remove('ogr-hedef-yer'); $('#elSen').classList.remove('ogr-tanit');
  $('#masa').classList.remove('sicak-seri', 'table-shake');
  anaCiz(); ekran('ana');
  if (reklam) await platform.araReklam('back_to_menu'); // oyun ortasında ana menüye dönüş (doğal durak)
}

/* ---------- Öğretici (4 adım, sabit dağıtım, gerçek hamle) ---------- */
const kartSec = (id) => `#elSen .kart[data-id="${id}"]`;
function ogrSahne(ad) {                      // sabit sahneyi masaya kurar
  oyunId++; secimBekleyen = null; ogrAktif = true;
  oyun = ogrOyunu(ad, { hedef: kayit.ayar.hedef }); puanOnce = [0, 0];
  izinli = null; ekran('masa'); modalKapat(); seritYaz('');
  $('#yer').classList.remove('ogr-hedef-yer');
  hepsiniCiz(false); $('#elSen').classList.add('ogr-tanit');   // R2: kartlar tek tek vurgulanır
  document.querySelectorAll('.ipucu').forEach((e) => e.classList.remove('ipucu'));
}
function ogrHamleBekle(ad) {                 // yalnız izinli kartı oynatır; hamle bitince 'kart_oynandi' bildirir
  const tid = oyunId; $('#elSen').classList.remove('ogr-tanit'); izinli = new Set(SAHNELER[ad].izin); elleriCiz();
  $('#yer').classList.add('ogr-hedef-yer');   // "oraya": yığın ayrıca vurgulanır
  new Promise((r) => { secimBekleyen = r; $('#elSen').classList.add('oynanabilir'); }).then(async ({ id: kid, el }) => {
    if (tid !== oyunId) return;
    izinli = null; $('#elSen').classList.remove('ogr-kilit'); $('#yer').classList.remove('ogr-hedef-yer');
    og.gizle();
    await hamle(0, kid, el, tid);
    if (tid === oyunId) og.bildir('kart_oynandi');
  });
}
const ogrSozluk = () => ({ tr: { giris: LL('ogr_giris', 'tr'), esle: LL('ogr_esle', 'tr'), vale: LL('ogr_vale', 'tr'), pisti: LL('ogr_pisti', 'tr') },
                           en: { giris: LL('ogr_giris', 'en'), esle: LL('ogr_esle', 'en'), vale: LL('ogr_vale', 'en'), pisti: LL('ogr_pisti', 'en') } });
const og = ogretici({
  anahtar: 'ogretici_pisti', sozluk: ogrSozluk(),
  adimlar: [
    { id: 'giris', metin: 'giris', hedef: () => [...document.querySelectorAll('#elSen .kart')], bekle: 'devam', hazirla: async () => { ogrSahne('A'); $('#yer').classList.add('ogr-hedef-yer'); } },
    { id: 'esle', metin: 'esle', hedef: kartSec('ma5'), bekle: { olay: 'kart_oynandi' }, hazirla: async () => ogrHamleBekle('A') },
    { id: 'vale', metin: 'vale', hedef: kartSec('ma11'), bekle: { olay: 'kart_oynandi' }, hazirla: async () => { ogrSahne('B'); ogrHamleBekle('B'); } },
    { id: 'pisti', metin: 'pisti', hedef: kartSec('ka6'), bekle: { olay: 'kart_oynandi' }, gecikme: 300, hazirla: async () => { ogrSahne('C'); ogrHamleBekle('C'); } },
  ],
  onBitir: async () => {
    const oyundan = ogrOyundan; ogrOyundan = false; ogrAktif = false; izinli = null; secimBekleyen = null; oyunId++;
    $('#yer').classList.remove('ogr-hedef-yer'); $('#elSen').classList.remove('ogr-tanit');
    if (oyundan) oyunBaslat(true); else anaGit(false);
  },
});
async function ogrBaslat() {
  platform.oyuncuSirasi(false); og.yokEt();
  await og.baslat();
}

/* ---------- Ana ekran demosu (CSS animasyonu) ve kurallar sayfası ---------- */
function demoKur() {
  const d = $('#demo');
  const yer = kartEl({ id: 'ku7', renk: 'kupa', deger: 7 }, 'd-yer'), atan = kartEl({ id: 'ma7', renk: 'maca', deger: 7 }, 'd-atan');
  d.innerHTML = '<div class="demo-masa"><i class="d-halka"></i></div>';
  const m = d.firstChild; m.append(yer, atan);
  const y = document.createElement('div'); y.className = 'd-yazi'; y.textContent = L('demoPisti'); m.appendChild(y);
  const c = document.createElement('p'); c.className = 'demo-alt'; c.textContent = L('demoYazi'); d.appendChild(c);
}
const mini = (e, renk) => `<span class="mini ${renk === 'karo' ? 'k-kirmizi' : 'k-siyah'}"><b>${e}</b>${renk ? `<svg viewBox="0 0 100 100"><use href="#s-${renk}"/></svg>` : ''}</span>`;
function kurallarCiz() {
  const ul = (x) => `<ul>${LL(x).map((m) => `<li>${m}</li>`).join('')}</ul>`;
  const satirlar = LL('kPuanSatirlari').map(([e, r, ad, p]) => `<tr><td class="mc">${e ? mini(e, r) : ''}</td><td>${ad}</td><td class="pn">${p}</td></tr>`).join('');
  $('#kurallarIcerik').innerHTML = `<h3>${L('kBaslikAkis')}</h3>${ul('kAkis')}<h3>${L('kBaslikAlma')}</h3>${ul('kAlma')}
    <h3>${L('kBaslikPuan')}</h3><table class="puan-tablo">${satirlar}</table><h3>${L('kBaslikSon')}</h3>${ul('kSon')}`;
}

/* ---------- Başlangıç ---------- */
async function basla() {
  await platform.init();                      // 1) Bridge başlatılır; bundan önce hiçbir şey çizilmez/yüklenmez
  platform.yuklemeIlerleme(10);
  const k = await platform.yukle(ANAHTAR);    // 2) tüm kayıt tek storage.get ile okunur
  if (k) kayit = { ...kayit, ...k, ayar: { ...kayit.ayar, ...k.ayar }, istatistik: { ...kayit.istatistik, ...k.istatistik } };
  if (!macGecerli(kayit.mac)) kayit.mac = null;
  platform.yuklemeIlerleme(30);
  dilAyarla(baslangicDili(kayit.ayar.dil, platform.dil())); sayfayiCevir();  // dil: kayıtlı seçim > bridge.platform.language
  sembolleriKur();
  platform.reklamDinle((acik) => muzikDuraklat('reklam', acik));
  platform.duraklatDinle((d) => muzikDuraklat('platform', d));
  platform.sesDinle((a) => muzikDuraklat('platformSes', !a));
  muzikDuraklat('platformSes', !platform.isAudioEnabled()); // platform sesi kapalıysa sessiz başla
  efektAyarla(kayit.ayar.ses); muzikAyarla(kayit.ayar.muzik);
  await ses.kur();                            // 3) ilk sahnenin varlıkları (ses dosyaları)
  platform.yuklemeIlerleme(90);
  ayarBagla(); ayarCiz(); anaCiz();
  $('#bOyna').onclick = () => { ses.tikla(); oyunBaslat(); };
  desteR = desteRozeti({ kok: document.querySelector('.deste-kutu'), sayi: 0, dil: () => aktifDil() });
  demoKur(); kurallarCiz();
  $('#bNasil').onclick = () => { ses.tikla(); ogrOyundan = false; ogrBaslat(); };
  $('#bKurallar').onclick = () => { ses.tikla(); ekran('kurallar'); };
  $('#bKurOgr').onclick = () => { ses.tikla(); ogrOyundan = false; ogrBaslat(); };
  $('#bAyarlar').onclick = () => { ses.tikla(); ayarCiz(); ekran('ayarlar'); };
  document.querySelectorAll('[data-geri]').forEach((b) => b.onclick = () => { ses.tikla(); ekran('ana'); });
  $('#bMenu').onclick = () => {
    const kutu = modalAc(`<h2>${L('duraklatildi')}</h2><button class="dugme" id="bDev">${L('devam')}</button>
      <button class="dugme ikincil" id="bAnaM">${L('anaDon')}</button>`);
    kutu.querySelector('#bDev').onclick = modalKapat;
    kutu.querySelector('#bAnaM').onclick = () => { modalKapat(); anaGit(true); };
  };
  $('#bGeriAl').onclick = geriAlTikla;
  $('#bIpucu').onclick = () => {
    if (!secimBekleyen || kayit.ipucu <= 0) return;
    const id = botSec(gorunum(oyun, 0), 'usta', Math.random);
    kayit.ipucu--; sakla(); bilgiCiz();
    document.querySelector(`#elSen .kart[data-id="${id}"]`)?.classList.add('ipucu');
  };
  $('#bMuzik').onclick = () => {
    kayit.ayar.muzik = !kayit.ayar.muzik; muzikAyarla(kayit.ayar.muzik); sakla(); muzikCiz(); ayarCiz();
  };
  muzikCiz();
  $('#bSes').onclick = () => {
    kayit.ayar.ses = !kayit.ayar.ses; efektAyarla(kayit.ayar.ses); ses.tikla(); sakla();
    $('#bSes').innerHTML = kayit.ayar.ses ? SES_ACIK : SES_KAPALI; ayarCiz();
  };
  ekran('ana');
  platform.yuklemeIlerleme(100);
  platform.oyunHazir();                       // 4) ilk oynanabilir ekran göründü
}
basla();
