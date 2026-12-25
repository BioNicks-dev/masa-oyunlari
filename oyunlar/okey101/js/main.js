import * as M from './mantik.js';
import { botCek, botAc, botIsle, botKoy, botAt, botTurunuOyna, ipucuHamle } from './bot.js';
import { tasEl, perTasEl, IKON, modalAc, modalKapat, konfeti, yerlesimHesapla, IstakaUI, bekle, $, dokunmatikMi } from './motor/arayuz.js';
import * as MS from './motor/masa.js';
import { yeniIstaka, ekle, ekleSaga, cikar, araya, tasi, gruplar, diz, yenidenBoyutla } from './motor/istaka.js';
import { perCoz, SEC_101 } from './motor/per.js';
import { platform } from './platform.js';
import { ses, muzikAyarla, muzikDuraklat } from './okey_ses.js';
import { kutla } from './kutlama.js';
import { dil, t, uygula } from './dil.js';
import { ogretici } from './ogretici.js';
import * as EG from './egitim.js';

const { yeniOyun, elBaslat, sonrakiEl, gorunum, cek, at, ac, isle, perKoy, atikKullanilabilir, acisDene, isleAdaylari, atisCezasi, ciftGecerliMi, yer, macKaydi, macGecerli, macSurdur, geriAlKaydet, geriAlinabilir, geriAl, geriAlTemizle } = M;

const ANAHTAR = 'okey101.v2';
const PARAM = new URLSearchParams(location.search);
const HIZLI = !!PARAM.get('hizli'), OTO_MODAL = PARAM.get('hizli') === '1';   // test kipi: insan yerine bot oynar
const MIN_YUVA = 28, MAX_TAS = 22;

let kayit = { ayar: { zorluk: 'normal', elSayisi: 3, ses: true, muzik: true, hizliDagitim: false, dil: null }, istatistik: { oynanan: 0, kazanilan: 0 }, ipucu: 3 };
let oyun = null, oyunId = 0, bekleyen = null, secili = null, ist = yeniIstaka(12, 2), duraklatildi = false, ipucuTas = null, ipucuKaynak = null, ipucuAc = false, ipucuMasa = null;
let rackUI = null, rozet = null, dagitiliyor = false, og = null, egitimde = false, seritAnahtar = null, ogBitis = null, reklamYokZaman = 0, reklamYokBekleyen = null, reklamYokOnceki = null;
let parlayanYuva = null, parlayanZaman = null;
let geriAlHazir = false, geriAlKaydedildi = false, geriAlIsliyor = false, geriAlBeklemeZaman = null;
const OW = { ust: 16, yan: 16, altUst: 200, altYan: 200 };
const ATIK_ACILARI = new Map();
const dusmeAcisi = () => ((Math.random() * 8) - 4).toFixed(2) + 'deg';
const atikHedefi = (hedef) => !!hedef && (hedef.id === 'atikBolge' || /^pile[123]$/.test(hedef.id));
const KISILER = { kolay: 'ayse', normal: 'mehmet', usta: 'riza' };
const SIRA_KISI = ['ayse', 'mehmet', 'riza'];
const sakla = () => platform.kaydet(ANAHTAR, kayit);

/* ---------- Geri al (reklam ödülü) ---------- */
function geriAlDugmeCiz() {
  const b = $('#bGeriAl'); if (!b) return;
  const e = oyun && oyun.el;
  const goster = !HIZLI && !!platform.odulluDestek && !egitimde && !dagitiliyor && !oyun?.bitti && !!e && !e.bitti
    && e.sira === 0 && e.asama === 'cek' && geriAlHazir && geriAlinabilir(oyun) && $('#modal').hidden;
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
    const r = bekleyen && bekleyen.res; bekleyen = null;
    secili = null; ipucuTas = null; ipucuKaynak = null; ipucuAc = false; ipucuMasa = null;
    elHazirla();
    if (r) r(null);
  } else if (id === oyunId) {
    platform.oyuncuSirasi(true);
    if (!ok && platform.odulluSonuc() === 'yok') {
      reklamYokGoster();
      geriAlBeklemeKur(platform.odulluBeklemeKaldi());
    }
  }
  geriAlIsliyor = false; geriAlDugmeCiz();
}

function koltukKisi(s) { // koltuk 1 sağ, 2 karşı, 3 sol; seçilen zorluğun kişisi karşıda oturur
  const secilen = SIRA_KISI.indexOf(KISILER[kayit.ayar.zorluk]);
  if (s === 2) return SIRA_KISI[secilen];
  return SIRA_KISI[(secilen + (s === 1 ? 1 : 2)) % 3];
}
const ad = (s) => (s === 0 ? t('sen') : t(koltukKisi(s)));

/* ---------- Ekranlar ---------- */
function ekran(adi) { document.querySelectorAll('.ekran').forEach((e) => e.classList.toggle('acik', e.id === adi)); if (adi === 'masa') yerlesim(); }
function anaCiz() {
  $('#istatistik').textContent = t('istatistik', kayit.istatistik.oynanan, kayit.istatistik.kazanilan);
  const b = $('#bOyna');
  if (b) { b.dataset.i = kayit.mac ? 'devamEt' : 'play'; b.textContent = t(b.dataset.i); }   // yarım kalan maç varsa düğme 'Devam'
}
function ayarCiz() {
  document.querySelectorAll('.segment').forEach((g) => {
    const k = g.dataset.ayar, v = k === 'dil' ? dil.kod : String(kayit.ayar[k]);
    g.querySelectorAll('button').forEach((b) => b.classList.toggle('secili', b.dataset.v === v));
  });
}
function ayarBagla() {
  document.querySelectorAll('.segment button').forEach((b) => b.addEventListener('click', () => {
    const k = b.parentElement.dataset.ayar, v = b.dataset.v;
    if (k === 'dil') { kayit.ayar.dil = v; dil.ayarla(v); metinleriYenile(); }
    else {
      kayit.ayar[k] = k === 'elSayisi' ? Number(v) : ['ses', 'muzik', 'hizliDagitim'].includes(k) ? v === 'true' : v;
      ses.ayarla(kayit.ayar.ses); muzikAyarla(kayit.ayar.muzik);
      if (['zorluk', 'elSayisi'].includes(k) && kayit.mac) { kayit.mac = null; anaCiz(); }   // kural değişti: eski maç sürmez
    }
    ses.tikla(); ayarCiz(); sakla();
  }));
}
function metinleriYenile() { uygula(); anaCiz(); butonMetinleri(); rozet && rozet.dilYenile(); if (oyun && oyun.el) { bilgiCiz(); seritYenile(); dugmeDurumu(); masaCiz(); yerlesim(); } }
function butonMetinleri() {
  $('#bRenk').innerHTML = '<span>' + t('dizRenk') + '</span>';
  $('#bSayi').innerHTML = '<span>' + t('dizSayi') + '</span>';
  $('#bPer').innerHTML = '<span class="u">' + t('dizPer') + '</span><span class="k">' + t('dizPerK') + '</span>';
  $('#bCift').innerHTML = '<span>' + t('dizCift') + '</span>';
  $('#bAt').innerHTML = IKON.at + '<span>' + t('atDugme') + '</span>';
  if (!oyun || !oyun.el) $('#bAc').innerHTML = '<span>' + t('ac') + '</span>';
  $('#bIpucu').innerHTML = IKON.ipucu + '<i id="ipucuSay"></i>';
  $('#bSkor').innerHTML = IKON.tablo;
  $('#bMenu').innerHTML = IKON.menu;
  ['#nasilX', '#ayarX'].forEach((s) => { $(s).innerHTML = IKON.kapat; });
  $('#bIpucu').setAttribute('aria-label', t('ipucu')); $('#bSkor').setAttribute('aria-label', t('skorTablosu')); $('#bMenu').setAttribute('aria-label', t('menu'));
}

/* ---------- Yerleşim ---------- */
function yerlesim() {
  if (oyun && oyun.el) [1, 2, 3].forEach(plakaCiz);
  const kok = $('#uygulama'), W = kok.clientWidth, H = kok.clientHeight, masa = $('#masa');
  const yanDugme = H < 460 && W > H * 1.3;
  const yerl = yerlesimHesapla(W, H, MIN_YUVA, yanDugme ? 200 : 0, [2]);
  const { sut, satir } = yerl;
  const tw = yanDugme ? Math.max(22, Math.min(yerl.tw, Math.floor(H * 0.06))) : yerl.tw;
  const minik = H < 430 || W < 380, sirali = minik || W < H * 0.8 || (W <= H * 1.15 && H < 700);
  const yan = minik ? 34 : sirali ? 52 : H < 460 ? 70 : W > H * 1.15 ? 112 : W < 400 ? 76 : 92;
  masa.style.setProperty('--tw', tw + 'px'); masa.style.setProperty('--yan', yan + 'px');
  masa.classList.toggle('yan-dugme', yanDugme); masa.classList.toggle('minik', minik); masa.classList.toggle('sirali', sirali); MS.plakalariYerlestir(sirali);
  if (ist.sut !== sut || ist.satir !== satir) yenidenBoyutla(ist, sut, satir);
  const alan = $('#masaAlan');
  const merkezW = alan.clientWidth - 2 * yan - 8;
  const ORAN_UST = 0.45, ORAN_YAN = 0.36;     // 22 taşlık yelpaze: taşlar daha çok üst üste biner
  OW.ust = Math.max(9, Math.min(minik ? 14 : H < 460 ? 16 : 28, Math.floor((merkezW - 4) / (1 + ORAN_UST * (MAX_TAS - 1)))));
  OW.altUst = merkezW - 4;
  if (oyun && oyun.el) elleriCiz(); else bosEller();
  const k1 = $('.k1'), k3 = $('.k3');
  const yanPlaka = Math.max(sirali ? 0 : ($('#kutu1').offsetHeight || 70), sirali ? 0 : ($('#kutu3').offsetHeight || 70));
  OW.altYan = Math.max(40, Math.min(k1.clientHeight, k3.clientHeight) - yanPlaka - 4);
  OW.yan = Math.max(9, Math.min(Math.floor((yan - (sirali ? 4 : 10)) / 1.38), minik ? 18 : H < 460 ? 16 : 28, Math.floor(OW.altYan / (1 + ORAN_YAN * (MAX_TAS - 1)))));
  if (oyun && oyun.el) elleriCiz(); else bosEller();
  ortaUyarla(); rackCiz(); masaCiz();
  if (og && og.aktif) og.yenile();
}
const adimUst = 0.45, adimYan = 0.36;
function bosEller() { [1, 2, 3].forEach((s) => MS.yelpazeCiz($('#el' + s), 0, s === 2 ? 'yatay' : 'dikey', OW[s === 2 ? 'ust' : 'yan'], 100, 0.4)); }
function ortaUyarla() {
  const orta = $('#orta'); if (!orta) return;
  orta.classList.add('melds');
  const h = orta.clientHeight, w = orta.clientWidth;
  const yanlama = $('#masa').classList.contains('minik') || w > h * 1.15 || h < 250;
  orta.classList.toggle('yanlama', yanlama);
  // Perler paneli için yer bırakılır: orta taşlar daha küçük
  const yatayTelefon = $('#masa').classList.contains('yan-dugme');
  const panelPay = yanlama && yatayTelefon ? 48 : 0;
  let ctw = yanlama ? Math.min((h - 34) / 2.76, (h - 56) / 1.38, (w - 40) / 6, 40) : Math.min((w - 36) / 3.6, (h - 100) / 7, 40);
  ctw = Math.max(14, Math.floor(ctw));
  if (panelPay) {
    const kalan = h - 4 - panelPay;
    ctw = Math.max(14, Math.min(ctw, Math.floor((kalan - 48 - 14) / 1.38)));
  }
  let dtw = yanlama ? Math.max(ctw, Math.floor(Math.min((h - 18) / 1.38, 40))) : ctw;
  let gtw = yanlama ? Math.max(ctw, Math.floor(Math.min((h - 28) / 1.38, 44, (w - 2 * (ctw + 14) - dtw - 170) / 2.3))) : ctw;
  if (panelPay) {
    const tepe = Math.max(30, h - 4 - panelPay - (ctw * 1.38 + 14));
    dtw = Math.max(ctw, Math.min(dtw, Math.floor((tepe - 8) / 1.38)));
    gtw = Math.max(ctw, Math.min(gtw, Math.floor(tepe / 1.38)));
  }
  orta.style.setProperty('--tw', ctw + 'px'); orta.style.setProperty('--dtw', dtw + 'px'); orta.style.setProperty('--gtw', gtw + 'px');
  orta.style.setProperty('--gdz-w', Math.max(12, Math.min(24, Math.floor((w - 24) / 8))) + 'px');
  orta.style.setProperty('--gdz-gw', Math.max(30, Math.min(54, Math.floor(h * 0.18))) + 'px');
  meldBoyutla();
}
/** Masadaki perlerin mini taş boyu: panele sığacak en büyük boy. */
function meldBoyutla() {
  const p = $('#acikPerler'); if (!p || !oyun || !oyun.el) return;
  const siki = $('#masa').classList.contains('yan-dugme');   // yatay telefon: dar boşluklarla iki sıra sığar
  const W = p.clientWidth - 12, H = p.clientHeight - (siki ? 2 : 12);
  const sayilar = oyun.el.masa.map((m) => m.siralama.length);
  let secilen = 12;
  for (let mw = 30; mw >= 12; mw -= 1) {
    const gh = mw * 1.38 + (siki ? 4 : 10), gap = 8; let satir = 1, x = 0;
    for (const n of sayilar) { const gw = n * (mw + 1) + 8; if (x > 0 && x + gw > W) { satir++; x = 0; } x += gw + gap; }
    if (satir * (gh + (siki ? 2 : 6)) <= H || !sayilar.length) { secilen = mw; break; }
  }
  p.style.setProperty('--mw', secilen + 'px');
}

/* ---------- Çizim ---------- */
function plakaCiz(s) {
  const e = oyun.el, sayi = dagitiliyor ? 0 : e.eller[s].length;
  const acik = e.acilan[s] ? `<span class="ac-rozet" title="${t('ac1')}"><svg viewBox="0 0 24 24"><path d="M9.5 17.3 4.7 12.5l1.8-1.8 3 3 8-8 1.8 1.8z"/></svg></span>` : '';
  MS.kutuYaz($('#kutu' + s), { ad: ad(s), avatar: s === 0 ? 'sen' : koltukKisi(s), skor: oyun.skor[s], say: sayi, sirada: e.sira === s && !e.bitti,
    dagitici: oyun.dagitici === s, rozet: acik, plaka: true, skorEtiket: t('puanEt'), tasEtiket: t('tasEt'), daEtiket: t('dagiticiEt') });
}
function elleriCiz() {
  const e = oyun.el;
  [1, 2, 3].forEach((s) => {
    const n = dagitiliyor ? 0 : e.eller[s].length;
    MS.yelpazeCiz($('#el' + s), n, s === 2 ? 'yatay' : 'dikey', OW[s === 2 ? 'ust' : 'yan'], s === 2 ? OW.altUst : OW.altYan, s === 2 ? adimUst : adimYan);
    $('#el' + s).classList.toggle('sirada', e.sira === s && !e.bitti);
  });
}
function bilgiCiz() {
  if (!oyun || !oyun.el) return;
  const e = oyun.el;
  [0, 1, 2, 3].forEach(plakaCiz);
  elleriCiz();
  $('#elNo').textContent = egitimde ? t('egitimEl') : t('el', oyun.elNo, oyun.ayar.elSayisi);
  if (!dagitiliyor) MS.gostergeCiz($('#gostergeBuyuk'), e.gosterge, e.okey, { gosterge: t('gosterge'), okey: t('okeyYazi') });
  else $('#gostergeBuyuk').innerHTML = '';
  $('#ipucuSay').textContent = kayit.ipucu; $('#bIpucu').classList.toggle('kapali', kayit.ipucu <= 0 || egitimde);
  $('#istaka').classList.toggle('sirada', e.sira === 0 && !e.bitti);
  geriAlDugmeCiz();
}
function pileCiz() {
  if (!oyun || !oyun.el) return;
  const e = oyun.el;
  const cekiyor = !!(bekleyen && bekleyen.tur === 'cek');
  const u = e.atik[3].length ? e.atik[3][e.atik[3].length - 1] : null;
  const kullanilabilir = !!(cekiyor && u !== null && atikKullanilabilir(oyun, 0, u));
  MS.atiklariCiz(e, e.okey, { alinabilir: kullanilabilir, ipucu: ipucuKaynak === 'atik' && kullanilabilir });
  for (let s = 0; s < 4; s++) {
    const a = e.atik[s]; if (!a.length) continue;
    const id = a[a.length - 1];
    if (!ATIK_ACILARI.has(id)) ATIK_ACILARI.set(id, dusmeAcisi());
    const aci = ATIK_ACILARI.get(id);
    const kap = $(s === 0 ? '#atikBolge' : '#pile' + s), tas = kap && kap.querySelector('.tas');
    if (tas) { tas.style.setProperty('--drop-rot', aci); tas.classList.add('yerles'); }
  }
  const p3 = $('#pile3');
  if (p3) {
    const alinamaz = !!(cekiyor && u !== null && !kullanilabilir);
    p3.classList.toggle('alinamaz', alinamaz);
    p3.classList.toggle('soluk', alinamaz);
    p3.setAttribute('aria-disabled', String(alinamaz));
  }
}
function desteCiz() {
  if (!oyun || !oyun.el) return;
  MS.desteCiz($('#deste'), rozet, dagitiliyor ? 0 : oyun.el.deste.length, { alinabilir: !!(bekleyen && bekleyen.tur === 'cek'), ipucu: ipucuKaynak === 'deste' });
}
/** Masadaki açılmış perler. yeni: parlayacak pid kümesi. */
function masaCiz(yeni = new Set()) {
  const p = $('#acikPerler'); if (!oyun || !oyun.el || !p) return;
  const e = oyun.el;
  p.dataset.bos = t('masaBos');
  p.innerHTML = '';
  const uygun = new Set(bekleyen && bekleyen.tur === 'at' && secili !== null && e.acilan[0] ? isleAdaylari(oyun, 0, secili) : []);
  e.masa.forEach((m, i) => {
    const g = document.createElement('div');
    g.className = 'per-grup s' + m.sahip + (uygun.has(i) || ipucuMasa === i ? ' uygun' : '') + (yeni.has(m.pid) ? ' yeni' : '');
    g.dataset.hedef = 'per:' + i; g.dataset.i = i;
    m.siralama.forEach((x) => g.appendChild(perTasEl(x, 'mini' + (x.joker ? ' joker-ph' : ''))));
    p.appendChild(g);
  });
  meldBoyutla();
}
/** Istaka yan yana grupları: geçerli per ve çiftler. */
function acisDurumu() {
  const e = oyun.el, okey = e.okey, perSegs = [], ciftSegs = []; let puan = 0;
  for (const g of gruplar(ist)) {
    if (g.length >= 3) { const c = perCoz(g, okey, SEC_101); if (c) { perSegs.push(g); puan += c.puan; } }
    else if (g.length === 2 && ciftGecerliMi(g[0], g[1], okey)) ciftSegs.push(g);
  }
  return { perSegs, ciftSegs, puan };
}
function isaretler() {
  const m = new Map(), d = acisDurumu();
  d.perSegs.forEach((g) => g.forEach((x) => m.set(x, 'per-ok')));
  if (!oyun.el.acilan[0]) d.ciftSegs.forEach((g) => g.forEach((x) => m.set(x, 'per-ok')));
  return m;
}
function rackCiz() {
  if (!rackUI) return;
  const okey = oyun && oyun.el ? oyun.el.okey : { renk: 0, sayi: 1 };
  const sec = { vurgu: new Set(ipucuTas !== null ? [ipucuTas] : []), isaret: oyun && oyun.el && !dagitiliyor ? isaretler() : new Map() };
  rackUI._sec = sec; rackUI.sec(secili);
  rackUI.ciz(ist, okey, sec);
  if (parlayanYuva !== null) rackUI.kap.querySelector(`.yuva[data-yuva="${parlayanYuva}"]`)?.classList.add('parla');
  dugmeDurumu();
}
/** Yeni çekilen taşın yuvasını kısa süre parlatır. */
function yuvaParla(i) {
  if (i == null || i < 0 || !rackUI) return;
  parlayanYuva = i; clearTimeout(parlayanZaman);
  rackCiz();
  parlayanZaman = setTimeout(() => {
    const eski = parlayanYuva; parlayanYuva = null;
    rackUI?.kap.querySelector(`.yuva[data-yuva="${eski}"]`)?.classList.remove('parla');
  }, 700);
}
function dugmeDurumu() {
  if (!oyun || !oyun.el) return;
  const e = oyun.el, atabilir = !!bekleyen && bekleyen.tur === 'at';
  const bAt = $('#bAt'), bAc = $('#bAc');
  const ceza = atabilir && secili !== null ? atisCezasi(oyun, 0, secili) : 0;
  bAt.disabled = !(atabilir && secili !== null);
  bAt.classList.toggle('tehlike', ceza > 0);
  bAt.innerHTML = IKON.at + '<span>' + (ceza > 0 ? t('atCeza') : t('atDugme')) + '</span>';
  $('#atikBolge').classList.toggle('hazir', atabilir && secili !== null);
  ['#bRenk', '#bSayi', '#bPer', '#bCift'].forEach((s) => { $(s).disabled = dagitiliyor; });
  // Aç / İndir düğmesi
  if (!atabilir || (e.acilan[0] && e.aciciTur[0] === 'cift')) { bAc.hidden = !atabilir || e.acilan[0]; if (!atabilir) bAc.disabled = true; }
  const d = acisDurumu();
  if (atabilir && !(e.acilan[0] && e.aciciTur[0] === 'cift')) {
    bAc.hidden = false; bAc.disabled = false;
    let gecerli = false;
    if (e.acilan[0]) { // indir
      bAc.firstElementChild.textContent = t('koy'); gecerli = d.perSegs.length > 0 && M.perKoyDene(oyun, 0, d.perSegs).gecerli;
    } else if (d.puan >= oyun.ayar.acisPuani) { bAc.firstElementChild.textContent = t('acPuan', d.puan, oyun.ayar.acisPuani); gecerli = acisDene(oyun, 0, d.perSegs, 'per').gecerli; }
    else if (d.ciftSegs.length >= oyun.ayar.ciftMin) { bAc.firstElementChild.textContent = t('acCift', d.ciftSegs.length); gecerli = acisDene(oyun, 0, d.ciftSegs, 'cift').gecerli; }
    else { bAc.firstElementChild.textContent = t('acPuan', d.puan, oyun.ayar.acisPuani); }
    bAc.classList.toggle('nabiz', gecerli);
    bAc.classList.toggle('pasif', !gecerli);
  }
  $('#bPer').classList.toggle('nabiz', ipucuAc);
  document.querySelectorAll('#acikPerler .per-grup').forEach((g) => {
    const uygun = (atabilir && secili !== null && e.acilan[0] && isleAdaylari(oyun, 0, secili).includes(Number(g.dataset.i))) || ipucuMasa === Number(g.dataset.i);
    g.classList.toggle('uygun', uygun);
  });
}
function seritYenile() { if (seritAnahtar) $('#siraSerit').textContent = t(seritAnahtar[0], ...seritAnahtar.slice(1)); }
function seritK(...a) {
  if (Date.now() < reklamYokZaman) { reklamYokBekleyen = a; return; }
  seritAnahtar = a.length ? a : null;
  $('#siraSerit').textContent = a.length ? t(a[0], ...a.slice(1)) : '';
}
function reklamYokGoster() {
  if (Date.now() >= reklamYokZaman && $('#siraSerit').textContent !== t('reklamYok')) {
    reklamYokOnceki = seritAnahtar; reklamYokBekleyen = null;
  }
  reklamYokZaman = Date.now() + 2500;
  seritAnahtar = ['reklamYok']; $('#siraSerit').textContent = t('reklamYok');
  setTimeout(() => {
    if (Date.now() < reklamYokZaman) return;
    if ($('#siraSerit').textContent !== t('reklamYok')) return;
    if (reklamYokBekleyen) { const a = reklamYokBekleyen; reklamYokBekleyen = null; seritK(...a); }
    else {
      seritAnahtar = reklamYokOnceki;
      $('#siraSerit').textContent = seritAnahtar ? t(seritAnahtar[0], ...seritAnahtar.slice(1)) : '';
    }
    reklamYokOnceki = null;
  }, 2500);
}
function mesaj(metin) {
  document.querySelectorAll('.mesaj').forEach((x) => x.remove());
  const d = document.createElement('div'); d.className = 'mesaj'; d.textContent = metin; $('#masa').appendChild(d);
  setTimeout(() => d.remove(), 2400);
}
const HATA_MSJ = { puanAz: 'msjPuanAz', ciftAz: 'msjPuanAz', atikKullan: 'msjAlinanTas', birTasKalmali: 'msjBirTas', perGecersiz: 'msjPerGecersiz', perYok: 'msjPerGecersiz', ciftGecersiz: 'msjPerGecersiz', uymuyor: 'msjUymuyor', per: 'msjUymuyor' };
const hataMesaj = (h) => mesaj(t(HATA_MSJ[h] || 'msjPerGecersiz'));

/* ---------- Animasyon ---------- */
const ucur = (id, kaynak, hedef, ms) => {
  if (HIZLI) return Promise.resolve();
  if (id !== null && atikHedefi(hedef)) {
    if (!ATIK_ACILARI.has(id)) ATIK_ACILARI.set(id, dusmeAcisi());
    return MS.ucur(id, kaynak, hedef, ms, oyun.el.okey, undefined, { aci: ATIK_ACILARI.get(id) });
  }
  return MS.ucur(id, kaynak, hedef, ms, oyun.el.okey);
};
function buyukYazi(m, alt) {
  const e = $('#buyukYazi'); e.innerHTML = m + (alt ? `<small>${alt}</small>` : '');
  e.classList.remove('goster'); void e.offsetWidth; e.classList.add('goster');
  konfeti($('#konfeti'));
}
async function beklePause() { while (duraklatildi || platform.duraklatildi()) await bekle(120); }
const gecikme = (ms) => (HIZLI ? bekle(0) : bekle(ms));

/* ---------- İnsan hamleleri ---------- */
function bekleAksiyon(tur) {
  return new Promise((res) => {
    bekleyen = { tur, res };
    desteCiz(); pileCiz(); masaCiz(); dugmeDurumu(); rackCiz();
  });
}
function aksiyonVer(deger) {
  if (!bekleyen) return false;
  const r = bekleyen.res; bekleyen = null; ipucuTas = null; ipucuKaynak = null; ipucuAc = false; ipucuMasa = null; secili = null;
  r(deger); return true;
}
function tasTikla(id) { secili = secili === id ? null : id; ses.tikla(); rackCiz(); masaCiz(); }
function atmaDene(id) {
  if (!bekleyen || bekleyen.tur !== 'at' || !oyun.el.eller[0].includes(id)) return;
  aksiyonVer({ tip: 'at', id });
}
function acTikla() {
  if (!bekleyen || bekleyen.tur !== 'at') return;
  const e = oyun.el, d = acisDurumu();
  let r;
  if (e.acilan[0]) {
    if (e.aciciTur[0] !== 'per') return;
    if (!d.perSegs.length) return mesaj(t('msjPerGecersiz'));
    r = perKoy(oyun, d.perSegs);
  } else {
    let tur = 'per', perler = d.perSegs;
    if (d.puan < oyun.ayar.acisPuani && d.ciftSegs.length >= oyun.ayar.ciftMin) { tur = 'cift'; perler = d.ciftSegs; }
    r = ac(oyun, perler, tur);
  }
  if (r.hata) { ses.uyari(); hataMesaj(r.hata); return; }
  for (const m of r.perler) for (const x of m.siralama) cikar(ist, x.id);
  secili = null; ipucuAc = false; ses.per();
  masaCiz(new Set(r.perler.map((m) => m.pid))); bilgiCiz(); rackCiz();
  mesaj(e.acilan[0] && e.bu.acti ? t('msjAcildi') : t('msjKoyuldu'));
  if (og) og.bildir('acildi');
}
function isleDene(id, idx) {
  if (!bekleyen || bekleyen.tur !== 'at') return;
  const r = isle(oyun, id, idx);
  if (r.hata) { ses.uyari(); if (r.hata !== 'acik degil') hataMesaj(r.hata); return; }
  cikar(ist, id); secili = null; ses.per();
  masaCiz(new Set([r.masa.pid])); bilgiCiz(); rackCiz();
}

async function insanTur() {
  const e = oyun.el;
  platform.oyuncuSirasi(true);
  for (let koruma = 0; koruma < 200; koruma++) {
    if (e.asama === 'cek') {
      seritK(egitimde ? 'sirada1d' : 'sirada1'); bilgiCiz();
      const kaynak = await bekleAksiyon('cek');
      if (!oyun || oyun.el !== e) return;
      if (!egitimde && !HIZLI) { geriAlKaydet(oyun); geriAlKaydedildi = true; geriAlHazir = false; geriAlDugmeCiz(); }
      const kay = kaynak === 'atik' ? $('#pile3') : $('#deste');
      const r = cek(oyun, kaynak); ses.cek();
      await ucur(kaynak === 'atik' ? r.tas : null, kay, $('#istaka'), 300);
      const yuva = ekleSaga(ist, r.tas);
      secili = null; pileCiz(); desteCiz(); bilgiCiz(); yuvaParla(yuva);
      if (og) og.bildir('cekti');
    }
    seritK('sirada2'); bilgiCiz();
    const x = await bekleAksiyon('at');
    if (!oyun || oyun.el !== e) return;
    const kaynakEl = rackUI.kap.querySelector(`.tas[data-id="${x.id}"]`);
    const olay = at(oyun, x.id);
    if (olay.hata) { hataMesaj(olay.hata); continue; }
    platform.oyuncuSirasi(false);
    const baslangic = kaynakEl ? kaynakEl.getBoundingClientRect() : null;   // taş ıstakadan silinmeden konumu al
    cikar(ist, x.id); rackCiz(); ses.at();
    if (olay.ceza) { mesaj(t('msjCeza')); }
    await ucur(x.id, baslangic || $('#istaka'), $('#atikBolge'), 240);   // ıstakadaki taşın yerinden atık yere uç
    pileCiz(); desteCiz(); masaCiz(); bilgiCiz();
    if (geriAlKaydedildi && !oyun.bitti && !e.bitti) geriAlHazir = true;
    geriAlDugmeCiz();
    return olay;
  }
}
function istakayiEsle() { // test kipi: eldeki taşlara göre ıstakayı yeniden kur
  ist = yeniIstaka(ist.sut, ist.satir);
  oyun.el.eller[0].forEach((id) => ekle(ist, id)); rackCiz();
}
async function hizliInsanTur() {
  botTurunuOyna(oyun, 0, 'usta', oyun.botRng, M);
  istakayiEsle(); pileCiz(); desteCiz(); masaCiz(); bilgiCiz();
  await bekle(0);
}
async function botTur(s) {
  const e = oyun.el, sv = kayit.ayar.zorluk;
  seritK('oynuyor', ad(s)); bilgiCiz();
  await gecikme(egitimde ? 600 : 700); await beklePause();
  if (!oyun || oyun.el !== e) return;
  const el = $('#el' + s);
  if (e.asama === 'cek') {
    const kaynak = egitimde ? 'deste' : botCek(oyun, s, sv, oyun.botRng);
    const onc = (s + 3) % 4, atikEl = onc === 0 ? $('#atikBolge') : $('#pile' + onc);
    const r = cek(oyun, kaynak); ses.cek();
    await ucur(kaynak === 'atik' ? r.tas : null, kaynak === 'atik' ? atikEl : $('#deste'), el, 260);
    pileCiz(); desteCiz(); bilgiCiz(); await gecikme(300); await beklePause();
    if (!oyun || oyun.el !== e) return;
  }
  if (egitimde) {
    const id = EG.betikAt(oyun, s), olay = at(oyun, id); ses.at();
    await ucur(id, el, $('#pile' + s), 260); pileCiz(); desteCiz(); bilgiCiz(); return olay;
  }
  const a = botAc(oyun, s, sv, oyun.botRng);
  if (a) {
    const r = ac(oyun, a.perler, a.tur);
    if (r.hata) throw new Error('bot açış hatası ' + r.hata);
    ses.per(); masaCiz(new Set(r.perler.map((m) => m.pid))); bilgiCiz(); pileCiz(); meldBoyutla();
    await gecikme(800); await beklePause(); if (!oyun || oyun.el !== e) return;
  }
  for (let g = 0; g < 8; g++) {
    const k = botKoy(oyun, s, sv, oyun.botRng);
    if (k) { const r = perKoy(oyun, k); if (r.hata) break; ses.per(); masaCiz(new Set(r.perler.map((m) => m.pid))); bilgiCiz(); await gecikme(550); await beklePause(); if (!oyun || oyun.el !== e) return; }
    const x = botIsle(oyun, s, sv, oyun.botRng);
    if (x) { const r = isle(oyun, x.id, x.masaIndeks); if (r.hata) break; ses.per(); masaCiz(new Set([r.masa.pid])); bilgiCiz(); await gecikme(450); await beklePause(); if (!oyun || oyun.el !== e) return; }
    if (!k && !x) break;
  }
  const id = botAt(oyun, s, sv, oyun.botRng);
  const olay = at(oyun, id);
  if (olay.hata) throw new Error('bot atış hatası ' + olay.hata);
  ses.at();
  await ucur(id, el, $('#pile' + s), 260);
  if (olay.ceza) mesaj(ad(s) + ': ' + t('msjCeza'));
  pileCiz(); desteCiz(); masaCiz(); bilgiCiz();
  return olay;
}

/* ---------- El / oyun akışı ---------- */
function elHazirla() {
  const e = oyun.el;
  yerlesim();
  ist = yeniIstaka(ist.sut, ist.satir);
  e.eller[0].forEach((id) => ekle(ist, id));
  secili = null; ipucuTas = null; ipucuKaynak = null; ipucuAc = false; ipucuMasa = null; bekleyen = null;
  bilgiCiz(); pileCiz(); desteCiz(); masaCiz(); rackCiz();
}
async function dagitimGoster() {
  if (HIZLI || egitimde) return;
  dagitiliyor = true; bilgiCiz(); desteCiz(); rackCiz();
  $('#istaka').style.visibility = 'hidden';
  if (!kayit.ayar.hizliDagitim) {
    await MS.gostergeAnimasyonu({ kok: $('#orta'), z: oyun.el.zar, rng: Math.random, dil: dil.kod, sesCal: () => { if (kayit.ayar.ses) ses.zar(); } });
  }
  dagitiliyor = false; ses.dagit();
  bilgiCiz(); desteCiz();
  if (!kayit.ayar.hizliDagitim) await MS.dagitimUc(oyun.el.okey, null, 0.7);
  $('#istaka').style.visibility = ''; rackCiz(); pileCiz();
}
async function elOyna(id, ilk) {
  geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false; geriAlIsliyor = false;
  const e = egitimde ? oyun.el : (ilk ? elBaslat(oyun) : sonrakiEl(oyun));
  elHazirla(); seritK();
  window.__okey = { oyun: () => oyun, yenile: () => { istakayiEsle(); pileCiz(); desteCiz(); masaCiz(); bilgiCiz(); } };
  if (!egitimde) { await dagitimGoster(); if (id !== oyunId) return null; }
  await gecikme(400);
  while (!oyun.el.bitti && id === oyunId) {
    const s = oyun.el.sira;
    if (s === 0 && !HIZLI) await insanTur(); else if (s === 0) await hizliInsanTur(); else await botTur(s);
    if (id !== oyunId) return null;
    await beklePause();
  }
  return oyun.el;
}

/* ---------- El sonu ---------- */
const isar = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
/** El sonu özeti: madde madde. */
function ozetMaddeleri() {
  const e = oyun.el, r = e.sonuc, m = [];
  if (r.tur === 'deste') m.push(t('ozBerabere')); else m.push(r.kazanan === 0 ? t('ozKazanSen') : t('ozKazan', ad(r.kazanan)));
  if (r.tur === 'bitis' && r.carpan > 1) {
    const nedenler = []; if (r.okeyAtti) nedenler.push(t('okeyAtmaCarpan')); if (r.cift) nedenler.push(t('ciftCarpan')); if (r.direkt) nedenler.push(t('direktCarpan'));
    m.push(t('ozCarpan', r.carpan, nedenler.join(', ')));
  }
  for (let s = 0; s < 4; s++) {
    const d = r.deltalar[s];
    m.push(`<b>${ad(s)}</b>: <span class="${d < 0 ? 'iyi' : d > 0 ? 'kotu' : ''}">${isar(d)}</span> → ${oyun.skor[s]}`);
  }
  return m;
}
function kazananDizi(s) {
  const e = oyun.el;
  const kap = document.createElement('div'); kap.className = 'kazanan-dizi';
  const son = e.atik[s].at(-1);
  if (son !== undefined) { const g = document.createElement('div'); g.className = 'kd-grup'; g.appendChild(tasEl(son, e.okey, 'mini')); kap.appendChild(g); }
  return son !== undefined ? kap.outerHTML : '';
}
async function elSonuModal() {
  geriAlHazir = false; geriAlDugmeCiz();
  const e = oyun.el, r = e.sonuc, sonOyun = oyun.bitti;
  const maddeler = '<ul class="ozet">' + ozetMaddeleri().map((x) => '<li>' + x + '</li>').join('') + '</ul>';
  let res; const bekle2 = new Promise((x) => { res = x; });
  const devam = () => { modalKapat(); geriAlDugmeCiz(); res(); };
  const kutu = modalAc(`${IKON.yildiz}<h2>${t('elBitti')}</h2>${maddeler}
    <button class="dugme" id="bDevam" disabled>${sonOyun ? t('sonuc') : t('devam')}</button>
    <button class="dugme ikincil" id="bOdul" ${sonOyun || !platform.odulluDestek ? 'hidden' : ''}>${t('reklamIzle')}</button>
    <p class="not" id="bOdulNot" hidden></p>`, devam);
  void r;
  const d = kutu.querySelector('#bDevam'), odul = kutu.querySelector('#bOdul'), not = kutu.querySelector('#bOdulNot');
  const kalan = platform.odulluBeklemeKaldi();
  if (kalan > 0) { odul.disabled = true; setTimeout(() => { if (odul.isConnected) odul.disabled = false; }, kalan); }
  odul.onclick = async () => {
    odul.disabled = true;
    if (await platform.odulluReklam()) { kayit.ipucu += 3; sakla(); odul.textContent = t('reklamOdul'); bilgiCiz(); }
    else if (platform.odulluSonuc() === 'yok') {
      reklamYokGoster(); not.hidden = false; not.textContent = t('reklamYok');
      setTimeout(() => { if (odul.isConnected) odul.disabled = false; }, platform.odulluBeklemeKaldi());
    } else odul.disabled = false;
  };
  d.onclick = devam;
  if (OTO_MODAL) { devam(); return; }
  if (HIZLI) { d.disabled = false; await bekle2; return; }
  if (!sonOyun) await platform.araReklam('hand_end');
  d.disabled = false;
  await bekle2;
}
async function oyunSonuModal() {
  const kazandi = oyun.kazanan === 0, yerim = yer(oyun, 0);
  kayit.istatistik.oynanan++; if (kazandi) kayit.istatistik.kazanilan++; sakla();
  await platform.araReklam('game_end');
  kazandi ? ses.kazan() : ses.kaybet();
  if (kazandi) { buyukYazi('101', t('kazandin')); MS.kutlamaYap($('#masa'), 60); }
  const maddeler = '<ul class="ozet">' + oyun.siralama.map((s, i) => `<li><b>${i + 1}.</b> ${ad(s)}: ${oyun.skor[s]}</li>`).join('') + '</ul>';
  const kutu = modalAc(`${kazandi ? IKON.kupa : IKON.yildiz}<h2>${kazandi ? t('kazandin') : t('yerin', yerim)}</h2>${maddeler}
    <button class="dugme" id="bTekrar">${t('tekrar')}</button><button class="dugme ikincil" id="bAna">${t('anaEkran')}</button>`, () => { modalKapat(); anaGit(false); });
  kutu.querySelector('#bTekrar').onclick = () => { modalKapat(); oyunBaslat(); };
  kutu.querySelector('#bAna').onclick = () => { modalKapat(); anaGit(false); };
}
function skorTablosu() {
  if (!oyun) return;
  let satir = '';
  for (const g of oyun.gecmis) satir += `<tr><td>${t('elK', g.el)}</td>${g.deltalar.map((d) => `<td class="${d < 0 ? 'iyi' : d > 0 ? 'kotu' : ''}">${isar(d)}</td>`).join('')}</tr>`;
  satir += `<tr class="toplam"><td>${t('toplamCol')}</td>${oyun.skor.map((x) => `<td>${x}</td>`).join('')}</tr>`;
  duraklatildi = true;
  const kapat = () => { duraklatildi = false; modalKapat(); geriAlDugmeCiz(); };
  const kutu = modalAc(`<h2>${t('skorTablosu')}</h2><table class="tablo skor-tablo"><tr><th></th>${[0, 1, 2, 3].map((s) => `<th>${ad(s)}</th>`).join('')}</tr>${satir}</table>
    <p class="not">${t('skorNot')}</p><button class="dugme ikincil" id="bTamam">${t('close')}</button>`, kapat);
  geriAlDugmeCiz();
  kutu.querySelector('#bTamam').onclick = kapat;
}
async function bitisKutla(e) {
  const r = e.sonuc;
  if (r.tur !== 'bitis') return;
  const ben = r.kazanan === 0;
  const ciftDonus = ben && r.okeyAtti;   // okey atarak bitiş: "Çifte döndün!" (R17 kutlama, güç 4)
  if (r.okeyAtti && !ciftDonus) MS.duyuru($('#masa'), t('cifteDondu', ad(r.kazanan)), 'x' + r.carpan);
  if (ciftDonus) {
    kutla(4, { yazi: t('cifteDondun'), alt: 'x' + r.carpan, sesCal: () => ses.okey() });
  } else {
    if (ben) { ses.okey(); buyukYazi('101', t('kazandiElSen')); } else ses.kazan();
    MS.kutlamaYap($('#masa'), ben ? 48 : 22);
  }
  await gecikme(ben ? 1700 : 1300);
}
async function oyunBaslat() {
  if (!HIZLI && PARAM.get('ogretici') !== '0' && !(await og.gorulduMu())) { await egitimOyna(true); return; }
  await gercekOyun();
}
async function gercekOyun() {
  await platform.araReklam('game_start');     // ara reklam: öğreticiden önce değil, masa açılmadan önce
  const id = ++oyunId; egitimde = false;
  const tp = PARAM.get('tohum');
  if (kayit.mac && !macGecerli(kayit.mac)) kayit.mac = null;
  const devam = kayit.mac;
  const tohum = tp ? Number(tp) : (Date.now() ^ (Math.random() * 1e9)) >>> 0;
  oyun = devam ? macSurdur(devam, tohum)
    : yeniOyun({ elSayisi: Number(PARAM.get('el')) || kayit.ayar.elSayisi, zorluk: kayit.ayar.zorluk }, tohum);
  geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false; geriAlIsliyor = false; geriAlDugmeCiz();
  modalKapat(); ekran('masa');
  let ilk = !devam;                            // yarım maçta ilk el, kaldığı elden sonraki eldir
  while (!oyun.bitti && id === oyunId) {
    const e = await elOyna(id, ilk);
    ilk = false;
    if (id !== oyunId || !e) return;
    kayit.mac = macKaydi(oyun); sakla();       // el sonu penceresi açılmadan önce yarım maç kaydı
    await bitisKutla(e);
    if (id !== oyunId) return;
    await elSonuModal();
    if (id !== oyunId) return;
  }
  if (id === oyunId) await oyunSonuModal();
}
async function anaGit(reklam, egitimDonusu = false) {
  if (!egitimDonusu && !egitimde && kayit.mac) { kayit.mac = null; sakla(); }   // oyuncu maçı kendisi bıraktı
  oyunId++; bekleyen = null; egitimde = false; if (og) og.yokEt(); platform.oyuncuSirasi(false);
  geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false; geriAlIsliyor = false; geriAlDugmeCiz();
  anaCiz(); ekran('ana');
  if (reklam) await platform.araReklam('back_to_menu');
}

/* ---------- Öğretici ---------- */
async function egitimOyna(sonrasiOyun) {
  const id = ++oyunId; egitimde = true;
  oyun = EG.egitimOyunu();
  geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false; geriAlIsliyor = false; geriAlDugmeCiz();
  modalKapat(); ekran('masa');
  ogBitis = null;
  const bitti = new Promise((r) => { ogBitis = r; });
  elOyna(id, true);
  await og.baslat();
  await bitti;
  if (id !== oyunId) return;
  MS.kutlamaYap($('#masa'), 36); ses.per();
  await bekle(1500);
  if (id !== oyunId) return;
  egitimde = false; oyunId++;
  if (sonrasiOyun) await gercekOyun(); else await anaGit(false, true);
}
function ogreticiKur() {
  og = ogretici({
    anahtar: 'ogretici_okey101', sozluk: EG.SOZLUK, adimlar: EG.ADIMLAR, dil: () => dil.kod, dokunmatik: () => dokunmatikMi(),
    onBitir: async () => { if (ogBitis) { const f = ogBitis; ogBitis = null; f(); } },
  });
}

/* ---------- İpucu ---------- */
function ipucuVer() {
  if (!bekleyen || kayit.ipucu <= 0 || egitimde) return;
  const h = ipucuHamle(oyun, 0);
  if (!h) return;
  kayit.ipucu--; sakla();
  ipucuKaynak = null; ipucuTas = null; ipucuAc = false; ipucuMasa = null;
  if (h.tur === 'cek') { ipucuKaynak = h.kaynak; seritK(h.kaynak === 'atik' ? 'ipucuAtik' : 'ipucuDeste'); }
  else if (h.tur === 'ac') { ipucuAc = true; seritK('ipucuAc'); }
  else if (h.tur === 'koy') { ipucuAc = true; seritK('ipucuKoy'); }
  else if (h.tur === 'isle') { ipucuTas = h.id; ipucuMasa = h.masaIndeks; seritK('ipucuIsle'); }
  else { ipucuTas = h.id; seritK('ipucuAt'); }
  desteCiz(); pileCiz(); masaCiz(); rackCiz(); bilgiCiz();
}

/* ---------- Menü ---------- */
function menuAc() {
  duraklatildi = true;
  const devam = () => { duraklatildi = false; modalKapat(); geriAlDugmeCiz(); };
  const kutu = modalAc(`<h2>${t('duraklat')}</h2>
    <button class="dugme" id="bDev">${t('devamEt')}</button>
    <button class="dugme ikincil" id="bSkorM">${t('skorTablosu')}</button>
    <div class="satir"><span>${t('sesEfekt')}</span><div class="segment" id="mSes"><button data-v="true">${t('acik')}</button><button data-v="false">${t('kapali')}</button></div></div>
    <div class="satir"><span>${t('muzik')}</span><div class="segment" id="mMuzik"><button data-v="true">${t('acik')}</button><button data-v="false">${t('kapali')}</button></div></div>
    <button class="dugme ikincil" id="bAnaM">${t('ana')}</button>`, devam);
  geriAlDugmeCiz();
  const isleT = (id, k) => {
    const g = kutu.querySelector(id);
    const ciz = () => g.querySelectorAll('button').forEach((b) => b.classList.toggle('secili', b.dataset.v === String(kayit.ayar[k])));
    g.querySelectorAll('button').forEach((b) => { b.onclick = () => { kayit.ayar[k] = b.dataset.v === 'true'; ses.ayarla(kayit.ayar.ses); muzikAyarla(kayit.ayar.muzik); sakla(); ayarCiz(); ciz(); ses.tikla(); }; });
    ciz();
  };
  isleT('#mSes', 'ses'); isleT('#mMuzik', 'muzik');
  kutu.querySelector('#bDev').onclick = devam;
  kutu.querySelector('#bSkorM').onclick = () => { modalKapat(); skorTablosu(); };
  kutu.querySelector('#bAnaM').onclick = () => { duraklatildi = false; modalKapat(); anaGit(true); };
}

/* ---------- Başlangıç ---------- */
async function basla() {
  await platform.init();                      // 1) Bridge başlatılır; bundan önce hiçbir şey çizilmez/yüklenmez
  platform.yuklemeIlerleme(10);
  const k = await platform.yukle(ANAHTAR);    // 2) tüm kayıt tek storage.get ile okunur
  if (k) kayit = { ...kayit, ...k, ayar: { ...kayit.ayar, ...k.ayar }, istatistik: { ...kayit.istatistik, ...k.istatistik } };
  const zp = PARAM.get('zorluk'); if (['kolay', 'normal', 'usta'].includes(zp)) kayit.ayar.zorluk = zp;
  if (PARAM.get('hizlidagitim') === '1') kayit.ayar.hizliDagitim = true;
  if (!macGecerli(kayit.mac) || kayit.mac.ayar.zorluk !== kayit.ayar.zorluk || kayit.mac.ayar.elSayisi !== kayit.ayar.elSayisi) kayit.mac = null;
  const dilP = PARAM.get('dil');
  dil.ayarla(dilP === 'tr' || dilP === 'en' ? dilP : (kayit.ayar.dil || platform.language));
  platform.yuklemeIlerleme(40);
  ses.ayarla(kayit.ayar.ses); muzikAyarla(kayit.ayar.muzik);
  platform.reklamDinle((acik) => muzikDuraklat('reklam', acik));
  platform.duraklatDinle((d) => muzikDuraklat('platform', d));
  platform.sesDinle((a) => muzikDuraklat('platformSes', !a));
  muzikDuraklat('platformSes', !platform.isAudioEnabled());
  $('#masaYer').innerHTML = MS.masaHtml();
  $('#ortaIcerik').innerHTML = '<div class="acik-perler" id="acikPerler"></div>';
  rozet = MS.desteRozetKur($('#desteRozet'), () => dil.kod);
  butonMetinleri(); uygula(); ayarBagla(); ayarCiz(); anaCiz();
  ogreticiKur();

  rackUI = new IstakaUI($('#istaka'), {
    onTas: (id) => tasTikla(id),
    onYuva: (i) => { if (secili !== null && ist.yuva[i] === null) { tasi(ist, secili, i); secili = null; ses.tikla(); rackCiz(); masaCiz(); } },
    onBirakYuva: (id, i) => { araya(ist, id, i); secili = null; ses.tikla(); rackCiz(); },
    onBirak: (id, h) => { if (h === 'at') atmaDene(id); else if (h.startsWith('per:')) isleDene(id, Number(h.slice(4))); else rackCiz(); },
  });
  $('#bOyna').onclick = () => { ses.tikla(); oyunBaslat(); };
  $('#bNasil').onclick = () => { ses.tikla(); egitimOyna(false); };
  $('#bKurallar').onclick = () => { ses.tikla(); ekran('nasil'); };
  $('#bAyarlar').onclick = () => { ses.tikla(); ayarCiz(); ekran('ayarlar'); };
  document.querySelectorAll('[data-geri]').forEach((b) => { b.onclick = () => { ses.tikla(); ekran('ana'); }; });
  $('#bMenu').onclick = menuAc;
  $('#bSkor').onclick = skorTablosu;
  $('#bIpucu').onclick = ipucuVer;
  $('#bGeriAl').onclick = geriAlTikla;
  const dizTikla = (mod) => { if (!oyun || !oyun.el || dagitiliyor) return; diz(ist, oyun.el.okey, mod, SEC_101); ses.tikla(); secili = null; ipucuAc = false; rackCiz(); };
  $('#bRenk').onclick = () => dizTikla('renk');
  $('#bSayi').onclick = () => dizTikla('sayi');
  $('#bPer').onclick = () => dizTikla(oyun.el.acilan[0] ? 'per' : 'acis');
  $('#bCift').onclick = () => dizTikla('cift');
  $('#bAc').onclick = acTikla;
  $('#bAt').onclick = () => { if (secili !== null) atmaDene(secili); };
  $('#atikBolge').onclick = () => { if (secili !== null) atmaDene(secili); };
  $('#deste').onclick = () => { if (bekleyen && bekleyen.tur === 'cek') aksiyonVer('deste'); };
  $('#pile3').onclick = () => {
    if (!bekleyen || bekleyen.tur !== 'cek') return;
    const atik = oyun.el.atik[3];
    if (!atik.length) return;
    if (!atikKullanilabilir(oyun, 0, atik[atik.length - 1])) { ses.uyari(); mesaj(t('msjKullanilamaz')); return; }
    aksiyonVer('atik');
  };
  $('#acikPerler').addEventListener('click', (ev) => {
    const g = ev.target.closest('.per-grup'); if (!g || secili === null) return;
    isleDene(secili, Number(g.dataset.i));
  });
  let yerlesimBekliyor = 0;
  const yerlesimIste = () => {
    if (yerlesimBekliyor) return;
    yerlesimBekliyor = requestAnimationFrame(() => {
      yerlesimBekliyor = 0;
      if ($('#masa').classList.contains('acik')) yerlesim();
    });
  };
  window.addEventListener('resize', yerlesimIste);
  if (window.ResizeObserver) {
    new ResizeObserver(() => { if ($('#masa').classList.contains('acik')) ortaUyarla(); }).observe($('#orta'));
    const serefYenile = new ResizeObserver(yerlesimIste);
    [$('#siraSerit'), $('#kutu1'), $('#kutu3')].forEach((e) => e && serefYenile.observe(e));
  }
  document.fonts?.ready.then(yerlesimIste);
  document.fonts?.addEventListener?.('loadingdone', yerlesimIste);

  [[0, 12, -10, 6], [1, 13, -5, 2], [3, 1, 0, 0], [2, 11, 5, 2], [0, 7, 10, 6]].forEach(([r, s, rot, yo]) => {
    const el = perTasEl({ id: 0, renk: r, sayi: s, joker: false });
    el.style.setProperty('--rot', rot + 'deg'); el.style.setProperty('--yo', yo + 'px');
    $('#anaYelpaze').appendChild(el);
  });
  ekran('ana');
  platform.yuklemeIlerleme(100);
  platform.oyunHazir();
  window.__okeyHazir = true;
  if (PARAM.get('egitim') === '1') egitimOyna(false);
}
basla();
