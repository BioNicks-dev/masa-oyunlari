import { yeniOyun, elBaslat, gorunum, cek, at, bitisTasi, sonrakiEl, yer, gostergeGosterebilir, gostergeGoster, macKaydi, macGecerli, macSurdur, geriAlKaydet, geriAlinabilir, geriAl, geriAlTemizle } from './mantik.js';
import { botCek, botAt, ipucuHamle } from './bot.js';
import { tasEl, perTasEl, IKON, modalAc, modalKapat, konfeti, yerlesimHesapla, IstakaUI, bekle, $, dokunmatikMi } from './motor/arayuz.js';
import * as MS from './motor/masa.js';
import { yeniIstaka, ekle, ekleSaga, cikar, araya, tasi, gruplar, diz, yenidenBoyutla } from './motor/istaka.js';
import { bolumle, ciftlerMi, perCoz, SEC_DUZ } from './motor/per.js';
import { platform } from './platform.js';
import { ses, muzikAyarla, muzikDuraklat } from './okey_ses.js';
import { kutla } from './kutlama.js';
import { dil, t, uygula } from './dil.js';
import { ogretici } from './ogretici.js';
import * as EG from './egitim.js';

const ANAHTAR = 'duzokey.v2';
const PARAM = new URLSearchParams(location.search);
const HIZLI = !!PARAM.get('hizli'), OTO_MODAL = PARAM.get('hizli') === '1';           // hata ayıklama / test: insan yerine bot oynar, bekleme yok
const MIN_YUVA = 22, MAX_TAS = 15;

let kayit = { ayar: { zorluk: 'normal', ses: true, muzik: true, hizliDagitim: false, dil: null }, istatistik: { oynanan: 0, kazanilan: 0 }, ipucu: 3 };
let oyun = null, oyunId = 0, bekleyen = null, secili = null, ist = yeniIstaka(11, 2), duraklatildi = false, ipucuTas = null, ipucuKaynak = null, ipucuGost = false;
let rackUI = null, rozet = null, dagitiliyor = false, og = null, egitimde = false;
let parlayanYuva = null, parlayanZaman = null;
let geriAlHazir = false, geriAlKaydedildi = false, geriAlIsliyor = false, geriAlBeklemeZaman = null;
const OW = { ust: 20, yan: 22, altUst: 200, altYan: 200 };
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
  const goster = !HIZLI && !!platform.odulluDestek && !egitimde && !oyun?.bitti && !!e && !e.bitti
    && e.sira === 0 && e.asama === 'cek' && geriAlHazir && geriAlinabilir(oyun) && $('#modal').hidden;
  b.hidden = !goster; b.disabled = geriAlIsliyor || platform.odulluBeklemeKaldi() > 0;
  b.textContent = t('geriAlDugme');
  $('#masa')?.classList.toggle('geri-acik', goster);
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
    secili = null; ipucuTas = null; ipucuKaynak = null; ipucuGost = false;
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

/** Koltuk 1 sağ, 2 karşı, 3 sol. Seçilen zorluğun kişisi karşıda oturur. */
function koltukKisi(s) {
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
      kayit.ayar[k] = ['ses', 'muzik', 'hizliDagitim'].includes(k) ? v === 'true' : v;
      ses.ayarla(kayit.ayar.ses); muzikAyarla(kayit.ayar.muzik);
      if (k === 'zorluk' && kayit.mac) { kayit.mac = null; anaCiz(); }   // kural değişti: eski maç sürmez
    }
    ses.tikla(); ayarCiz(); sakla();
  }));
}
function metinleriYenile() {
  uygula(); anaCiz(); butonMetinleri(); rozet && rozet.dilYenile();
  if (oyun && oyun.el) { bilgiCiz(); seritYenile(); yerlesim(); }
}
function butonMetinleri() {
  $('#bRenk').innerHTML = '<span>' + t('dizRenk') + '</span>';
  $('#bSayi').innerHTML = '<span>' + t('dizSayi') + '</span>';
  $('#bPer').innerHTML = '<span class="u">' + t('dizPer') + '</span><span class="k">' + t('dizPerK') + '</span>';
  $('#bCift').innerHTML = '<span>' + t('dizCift') + '</span>';
  $('#bAt').innerHTML = IKON.at + '<span>' + t('atDugme') + '</span>';
  $('#bBitir').innerHTML = IKON.kupa.replace('class="rozet"', '') + '<span>' + t('bitir') + '</span>';
  $('#bGosterge').innerHTML = '<span>' + t('gostergeGoster') + '</span>';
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
  const yanDugme = H < 460 && W > H * 1.3;             // telefon yatay: düğmeler ıstakanın yanında
  const { sut, satir, tw } = yerlesimHesapla(W, H, MIN_YUVA, yanDugme ? 200 : 0, [2]);
  const yan = (H < 430 || W < 380) ? 34 : (W <= H * 1.15 && H < 700) ? 52 : H < 460 ? 70 : W > H * 1.15 ? 112 : W < 400 ? 76 : 112;
  masa.style.setProperty('--tw', tw + 'px'); masa.style.setProperty('--yan', yan + 'px');
  const minik = H < 430 || W < 380, sirali = minik || W < H * 0.8 || (W <= H * 1.15 && W <= 900);   // sirali: rakip plakaları üst şeritte
  masa.classList.toggle('yan-dugme', yanDugme); masa.classList.toggle('minik', minik); masa.classList.toggle('sirali', sirali); MS.plakalariYerlestir(sirali);
  if (ist.sut !== sut || ist.satir !== satir) yenidenBoyutla(ist, sut, satir);
  const alan = $('#masaAlan');
  // 1) üst oyuncunun taş boyu
  const merkezW = alan.clientWidth - 2 * yan - 8;
  OW.ust = Math.max(10, Math.min(minik ? 15 : H < 460 ? 18 : 34, Math.floor((merkezW - 4) / (1 + 0.5 * (MAX_TAS - 1)))));
  OW.altUst = merkezW - 4;
  if (oyun && oyun.el) elleriCiz(); else bosEller();
  // 2) yan oyuncular ve orta
  const k1 = $('.k1'), plakaY = sirali ? 0 : ($('#kutu1').offsetHeight || 70);
  const altYan = Math.max(40, k1.clientHeight - plakaY - 6);
  OW.altYan = altYan;
  OW.yan = Math.max(10, Math.min(Math.floor((yan - (sirali ? 4 : 10)) / 1.38), minik ? 20 : H < 460 ? 18 : 32, Math.floor(altYan / (1 + 0.42 * (MAX_TAS - 1)))));
  if (oyun && oyun.el) elleriCiz(); else bosEller();
  ortaUyarla();
  rackCiz();
  if (og && og.aktif) og.yenile();
}
function bosEller() { [1, 2, 3].forEach((s) => MS.yelpazeCiz($('#el' + s), 0, s === 2 ? 'yatay' : 'dikey', OW[s === 2 ? 'ust' : 'yan'], 100, 0.5)); }
function ortaUyarla() {
  const orta = $('#orta'); if (!orta) return;
  const h = orta.clientHeight, w = orta.clientWidth;
  const yanlama = $('#masa').classList.contains('minik') || w > h * 1.15 || h < 250;   // deste grubu ortada dikey sütun; atıklar iki yanda
  orta.classList.toggle('yanlama', yanlama);
  const tekSira = yanlama && h < 150 && w > 420;   // alçak masa: atıklar iki yanda yan yana, taşlar okunur boyda kalır
  orta.classList.toggle('tek-sira', tekSira);
  let ctw = tekSira ? Math.min((h - 22) / 1.38, (w - 330) / 4 - 12, 46) : yanlama ? Math.min((h - 34) / 2.76, (h - 56) / 1.38, (w - 40) / 6, 52) : Math.min((w - 36) / 3.3, (h - 122) / 5.52, 52);
  ctw = Math.max(14, Math.floor(ctw));
  // yanlama kipinde orta sütun tüm yüksekliği kullanır: deste ve gösterge atık taşlarından büyük olabilir
  const dtw = yanlama ? Math.max(ctw, Math.floor(Math.min((h - 18) / 1.38, 46))) : ctw;
  const gtw = yanlama ? Math.max(ctw, Math.floor(Math.min((h - 28) / 1.38, 54, (w - 2 * (ctw + 14) - dtw - 170) / 2.3))) : ctw;
  orta.style.setProperty('--tw', ctw + 'px'); orta.style.setProperty('--dtw', dtw + 'px'); orta.style.setProperty('--gtw', gtw + 'px');
  orta.style.setProperty('--gdz-w', Math.max(12, Math.min(26, Math.floor((w - 24) / 8))) + 'px');
  orta.style.setProperty('--gdz-gw', Math.max(30, Math.min(54, Math.floor(h * 0.18))) + 'px');
}

/* ---------- Çizim ---------- */
function plakaCiz(s) {
  const e = oyun.el, sayi = dagitiliyor ? 0 : e.eller[s].length;
  MS.kutuYaz($('#kutu' + s), { ad: ad(s), plaka: true, avatar: s === 0 ? 'sen' : koltukKisi(s), skor: oyun.skor[s], say: sayi, sirada: e.sira === s && !e.bitti,
    dagitici: oyun.dagitici === s, skorEtiket: t('puanEt'), tasEtiket: t('tasEt'), daEtiket: t('dagiticiEt') });
}
function elleriCiz() {
  const e = oyun.el;
  [1, 2, 3].forEach((s) => {
    const n = dagitiliyor ? 0 : e.eller[s].length;
    MS.yelpazeCiz($('#el' + s), n, s === 2 ? 'yatay' : 'dikey', OW[s === 2 ? 'ust' : 'yan'], s === 2 ? OW.altUst : OW.altYan, s === 2 ? 0.5 : 0.42);
    $('#el' + s).classList.toggle('sirada', e.sira === s && !e.bitti);
  });
}
function bilgiCiz() {
  if (!oyun || !oyun.el) return;
  const e = oyun.el;
  [0, 1, 2, 3].forEach(plakaCiz);
  elleriCiz();
  $('#elNo').textContent = egitimde ? t('egitimEl') : t('el', oyun.elNo);
  if (!dagitiliyor) MS.gostergeCiz($('#gostergeBuyuk'), e.gosterge, e.okey, { gosterge: t('gosterge'), okey: t('okeyYazi') });
  else $('#gostergeBuyuk').innerHTML = '';
  $('#ipucuSay').textContent = kayit.ipucu; $('#bIpucu').classList.toggle('kapali', kayit.ipucu <= 0 || egitimde);
  $('#istaka').classList.toggle('sirada', e.sira === 0 && !e.bitti);
  geriAlDugmeCiz();
}
function pileCiz() {
  if (!oyun || !oyun.el) return;
  const e = oyun.el;
  MS.atiklariCiz(e, e.okey, { alinabilir: !!(bekleyen && bekleyen.tur === 'cek' && cekIzni('atik')), ipucu: ipucuKaynak === 'atik' });
  for (let s = 0; s < 4; s++) {
    const a = e.atik[s]; if (!a.length) continue;
    const id = a[a.length - 1];
    if (!ATIK_ACILARI.has(id)) ATIK_ACILARI.set(id, dusmeAcisi());
    const aci = ATIK_ACILARI.get(id);
    const kap = $(s === 0 ? '#atikBolge' : '#pile' + s), tas = kap && kap.querySelector('.tas');
    if (tas) { tas.style.setProperty('--drop-rot', aci); tas.classList.add('yerles'); }
  }
}
function desteCiz() {
  if (!oyun || !oyun.el) return;
  MS.desteCiz($('#deste'), rozet, dagitiliyor ? 0 : oyun.el.deste.length, { alinabilir: !!(bekleyen && bekleyen.tur === 'cek'), ipucu: ipucuKaynak === 'deste' });
}
function isaretler() {
  const m = new Map();
  for (const g of gruplar(ist)) if (g.length >= 3 && perCoz(g, oyun.el.okey, SEC_DUZ)) g.forEach((x) => m.set(x, 'per-ok'));
  return m;
}
function rackCiz() {
  if (!rackUI) return;
  const okey = oyun && oyun.el ? oyun.el.okey : { renk: 0, sayi: 1 };
  const vurgu = new Set(ipucuTas !== null ? [ipucuTas] : []);
  if (egitimde && bekleyen && bekleyen.tur === 'at') EG.izinliAtis(oyun.el).forEach((x) => vurgu.add(x));
  const sec = { vurgu, isaret: oyun && oyun.el && !dagitiliyor ? isaretler() : new Map() };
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
  const atabilir = !!bekleyen && bekleyen.tur === 'at';
  $('#bAt').disabled = !(atabilir && secili !== null);
  const bt = atabilir && oyun && oyun.el && !egitimde ? bitisTasi(oyun.el.eller[0], oyun.el.okey) : null;
  $('#bBitir').hidden = !bt;
  $('#bGosterge').hidden = !(bekleyen && oyun && oyun.el && gostergeGosterebilir(oyun, 0));
  $('#bGosterge').classList.toggle('nabiz', ipucuGost || !$('#bGosterge').hidden);
  $('#atikBolge').classList.toggle('hazir', atabilir && secili !== null);
  ['#bRenk', '#bSayi', '#bPer', '#bCift'].forEach((s) => { $(s).disabled = !(oyun && oyun.el) || dagitiliyor; });
}
let seritAnahtar = null, reklamYokZaman = 0, reklamYokBekleyen = null, reklamYokOnceki = null;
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
async function beklePause() { while (duraklatildi || platform.duraklatildi()) await bekle(120); } // pencere / platform duraklatması / reklam açıkken akış bekler
const gecikme = (ms) => (HIZLI ? bekle(0) : bekle(ms));

/* ---------- İnsan hamleleri ---------- */
const cekIzni = (kaynak) => !egitimde || kaynak === 'deste' && true || (kaynak === 'atik' && EG.ikinciTur(oyun.el) === false);
function bekleAksiyon(tur) {
  return new Promise((res) => {
    if (HIZLI) { // test kipi: insan yerine usta bot
      const g = gorunum(oyun, 0);
      res(tur === 'cek' ? botCek(g, 'usta', oyun.botRng) : botAt(g, 'usta', oyun.botRng)); return;
    }
    bekleyen = { tur, res };
    desteCiz(); pileCiz(); dugmeDurumu(); rackCiz();
  });
}
function aksiyonVer(deger) {
  if (!bekleyen) return false;
  const r = bekleyen.res; bekleyen = null; ipucuTas = null; ipucuKaynak = null; ipucuGost = false; secili = null;
  r(deger); return true;
}
function tasTikla(id) { secili = secili === id ? null : id; ses.tikla(); rackCiz(); }
function atmaDene(id) {
  if (!bekleyen || bekleyen.tur !== 'at' || !oyun.el.eller[0].includes(id)) return;
  if (egitimde && !EG.izinliAtis(oyun.el).includes(id)) { ses.uyari(); mesaj(t('egitimYanlis')); rackCiz(); return; }
  aksiyonVer(id);
}
function mesaj(m) {
  document.querySelectorAll('.mesaj').forEach((x) => x.remove());
  const d = document.createElement('div'); d.className = 'mesaj'; d.textContent = m;
  const balon = document.querySelector('.ogr-balon');
  if (balon) { balon.appendChild(d); if (og && og.aktif) og.yenile(); }
  else $('#masa').appendChild(d);
  setTimeout(() => d.remove(), 2200);
}
function gostergeGosterIslem(p) {
  const r = gostergeGoster(oyun, p); ses.per();
  MS.duyuru($('#masa'), p === 0 ? t('gostergeSen') : t('gostergeBot', ad(p)), '+' + r.puan);
  bilgiCiz(); dugmeDurumu();
}

async function insanTur() {
  const e = oyun.el;
  platform.oyuncuSirasi(true);
  if (e.asama === 'cek') {
    seritK(egitimde && EG.ikinciTur(e) ? 'sirada1d' : 'sirada1'); bilgiCiz();
    const kaynak = await bekleAksiyon('cek');
    if (!oyun || oyun.el !== e) return;
    if (!egitimde && !HIZLI) { geriAlKaydet(oyun); geriAlKaydedildi = true; geriAlHazir = false; geriAlDugmeCiz(); }
    const kay = kaynak === 'atik' ? $('#pile3') : $('#deste');
    const r = cek(oyun, kaynak);
    ses.cek();
    await ucur(kaynak === 'atik' ? r.tas : null, kay, $('#istaka'), 300);
    const yuva = ekleSaga(ist, r.tas);
    secili = null; pileCiz(); desteCiz(); bilgiCiz(); yuvaParla(yuva);
    if (og) og.bildir('cekti');
  }
  seritK(egitimde ? 'sirada2e' : 'sirada2'); bilgiCiz();
  const id = await bekleAksiyon('at');
  platform.oyuncuSirasi(false);
  if (!oyun || oyun.el !== e) return;
  const kaynakEl = rackUI.kap.querySelector(`.tas[data-id="${id}"]`);
  const baslangic = kaynakEl ? kaynakEl.getBoundingClientRect() : null;   // taş ıstakadan silinmeden konumu al
  cikar(ist, id); rackCiz();
  const olay = at(oyun, id);
  ses.at();
  if (og) { og.bildir('atti'); if (olay.bitti) og.bildir('bitti'); }
  await ucur(id, baslangic || $('#istaka'), $('#atikBolge'), 240);   // ıstakadaki taşın yerinden atık yere uç
  pileCiz(); desteCiz(); bilgiCiz();
  if (geriAlKaydedildi && !oyun.bitti && !e.bitti) geriAlHazir = true;
  geriAlDugmeCiz();
  return olay;
}
async function botTur(s) {
  const e = oyun.el, seviye = kayit.ayar.zorluk;
  seritK('oynuyor', ad(s)); bilgiCiz();
  await gecikme(egitimde ? 600 : 750); await beklePause();
  if (!oyun || oyun.el !== e) return;
  const el = $('#el' + s);
  if (e.asama === 'cek') {
    const kaynak = egitimde ? 'deste' : botCek(gorunum(oyun, s), seviye, oyun.botRng);
    const onc = (s + 3) % 4, atikEl = onc === 0 ? $('#atikBolge') : $('#pile' + onc);
    const r = cek(oyun, kaynak); ses.cek();
    await ucur(kaynak === 'atik' ? r.tas : null, kaynak === 'atik' ? atikEl : $('#deste'), el, 260);
    pileCiz(); desteCiz(); bilgiCiz();
    await gecikme(350); await beklePause();
    if (!oyun || oyun.el !== e) return;
  }
  if (!egitimde && gostergeGosterebilir(oyun, s)) { gostergeGosterIslem(s); await gecikme(900); await beklePause(); if (!oyun || oyun.el !== e) return; }
  const id = egitimde ? EG.betikAt(oyun, s) : botAt(gorunum(oyun, s), seviye, oyun.botRng);
  const olay = at(oyun, id); ses.at();
  await ucur(id, el, $('#pile' + s), 260);
  pileCiz(); desteCiz(); bilgiCiz();
  return olay;
}

/* ---------- El / oyun akışı ---------- */
function elHazirla() {
  const e = oyun.el;
  yerlesim();
  ist = yeniIstaka(ist.sut, ist.satir);
  e.eller[0].forEach((id) => ekle(ist, id));
  secili = null; ipucuTas = null; ipucuKaynak = null; ipucuGost = false; bekleyen = null;
  bilgiCiz(); pileCiz(); desteCiz(); rackCiz();
}
async function dagitimGoster() {
  // gösterge belirleme: iki zar atışı animasyonu (~3-4 sn); ayarlardan "hızlı dağıtım" ya da dokunmayla atlanır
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
  window.__okey = { oyun, durum: () => ({ elNo: oyun.elNo, bitti: oyun.bitti }) };
  if (!egitimde) { await dagitimGoster(); if (id !== oyunId) return null; ses.dagit(); }
  await gecikme(400);
  while (!oyun.el.bitti && id === oyunId) {
    const s = oyun.el.sira;
    if (s === 0) await insanTur(); else await botTur(s);
    if (id !== oyunId) return null;
    await beklePause();
  }
  return oyun.el;
}

/* ---------- El sonu ---------- */
function kazananDizi(s) { // kazananın 14 taşını perleriyle göster
  const e = oyun.el, el = e.eller[s];
  const kap = document.createElement('div'); kap.className = 'kazanan-dizi';
  const bol = bolumle(el, e.okey, SEC_DUZ);
  const ekleG = (liste) => { const gr = document.createElement('div'); gr.className = 'kd-grup'; liste.forEach((x) => gr.appendChild(x)); kap.appendChild(gr); };
  if (bol) bol.forEach((p) => ekleG(p.siralama.map((x) => perTasEl(x, 'mini'))));
  else (ciftlerMi(el, e.okey) || []).forEach((c) => ekleG(c.map((id) => tasEl(id, e.okey, 'mini'))));
  return kap.outerHTML;
}
const isar = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
/** El sonu özeti: madde madde. */
function ozetMaddeleri() {
  const e = oyun.el, r = e.sonuc, m = [];
  if (r.tur === 'berabere') { m.push(t('ozBerabere')); }
  else {
    m.push(r.kazanan === 0 ? t('ozKazanSen') : t('ozKazan', ad(r.kazanan)));
    if (r.okeyAtti && r.bitisTuru === 'cift') m.push(t('ozIkisi', r.kayip));
    else if (r.okeyAtti) m.push(t('ozOkey', r.kayip));
    else if (r.bitisTuru === 'cift') m.push(t('ozCift', r.kayip));
    else m.push(t('ozNormal', r.kayip));
  }
  for (const p of r.gostergeGosteren || []) m.push(t('ozGosterge', p === 0 ? t('sen') : ad(p), isar(oyun.ayar.gostergePuan)));
  for (let s = 0; s < 4; s++) {
    if (r.tur === 'bitis' && s === r.kazanan && !(r.gostergeGosteren || []).includes(s)) { m.push(`<b>${ad(s)}</b>: ${oyun.skor[s]}`); continue; }
    const d = r.deltalar[s];
    m.push(`<b>${ad(s)}</b>: <span class="${d < 0 ? 'kotu' : d > 0 ? 'iyi' : ''}">${isar(d)}</span> → ${oyun.skor[s]}`);
  }
  return m;
}
async function elSonuModal() {
  geriAlHazir = false; geriAlDugmeCiz();
  const e = oyun.el, r = e.sonuc, sonOyun = oyun.bitti;
  const dizi = r.tur === 'bitis' ? kazananDizi(r.kazanan) : '';
  const maddeler = '<ul class="ozet">' + ozetMaddeleri().map((x) => '<li>' + x + '</li>').join('') + '</ul>';
  const devam = () => { modalKapat(); res(); };
  let res;
  const bekle2 = new Promise((x) => { res = x; });
  const kutu = modalAc(`${IKON.yildiz}<h2>${t('elBitti')}</h2>${dizi}${maddeler}
    <button class="dugme" id="bDevam" disabled>${sonOyun ? t('sonuc') : t('devam')}</button>
    <button class="dugme ikincil" id="bOdul" ${sonOyun || !platform.odulluDestek ? 'hidden' : ''}>${t('reklamIzle')}</button>
    <p class="not" id="bOdulNot" hidden></p>`, devam);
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
  if (!sonOyun) await platform.araReklam('hand_end'); // el sonu (doğal durak, oyuncu sırasında değil); sıklığı Bridge belirler
  d.disabled = false;
  await bekle2;
}
async function oyunSonuModal() {
  const kazandi = oyun.kazanan === 0, yerim = yer(oyun, 0);
  kayit.istatistik.oynanan++; if (kazandi) kayit.istatistik.kazanilan++; sakla();
  await platform.araReklam('game_end'); // oyun sonu (doğal durak)
  kazandi ? ses.kazan() : ses.kaybet();
  if (kazandi) { buyukYazi('OKEY!', t('kazandin')); MS.kutlamaYap($('#masa'), 60); }
  const maddeler = '<ul class="ozet">' + oyun.siralama.map((s, i) => `<li><b>${i + 1}.</b> ${ad(s)}: ${oyun.skor[s]}</li>`).join('') + '</ul>';
  const kutu = modalAc(`${kazandi ? IKON.kupa : IKON.yildiz}<h2>${kazandi ? t('kazandin') : t('yerin', yerim)}</h2>${maddeler}
    <button class="dugme" id="bTekrar">${t('tekrar')}</button><button class="dugme ikincil" id="bAna">${t('anaEkran')}</button>`, () => { modalKapat(); anaGit(false); });
  kutu.querySelector('#bTekrar').onclick = () => { modalKapat(); oyunBaslat(); };
  kutu.querySelector('#bAna').onclick = () => { modalKapat(); anaGit(false); };
}
/** Skor tablosu: el el değişimler + toplam. */
function skorTablosu() {
  if (!oyun) return;
  const bas = oyun.ayar.baslangic;
  let satir = `<tr><td>${t('baslangic')}</td>${[0, 1, 2, 3].map(() => `<td>${bas}</td>`).join('')}</tr>`;
  for (const g of oyun.gecmis) satir += `<tr><td>${t('elK', g.el)}</td>${g.deltalar.map((d) => `<td class="${d < 0 ? 'kotu' : d > 0 ? 'iyi' : ''}">${isar(d)}</td>`).join('')}</tr>`;
  satir += `<tr class="toplam"><td>${t('toplamCol')}</td>${oyun.skor.map((x) => `<td>${x}</td>`).join('')}</tr>`;
  duraklatildi = true;
  const kapat = () => { duraklatildi = false; modalKapat(); };
  const kutu = modalAc(`<h2>${t('skorTablosu')}</h2><table class="tablo skor-tablo"><tr><th></th>${[0, 1, 2, 3].map((s) => `<th>${ad(s)}</th>`).join('')}</tr>${satir}</table>
    <p class="not">${t('skorNot')}</p><button class="dugme ikincil" id="bTamam">${t('close')}</button>`, kapat);
  kutu.querySelector('#bTamam').onclick = kapat;
}
async function bitisKutla(e) {
  const r = e.sonuc;
  if (r.tur !== 'bitis') return;
  const ben = r.kazanan === 0;
  const ciftDonus = ben && r.okeyAtti;   // okey atarak bitiş: "Çifte döndün!" (R17 kutlama, güç 4)
  if (r.okeyAtti || r.bitisTuru === 'cift') {
    const m = r.okeyAtti ? (ben ? t('cifteDondun') : t('cifteDondu', ad(r.kazanan))) : (ben ? t('cifteGittin') : t('cifteGitti', ad(r.kazanan)));
    if (!ciftDonus) MS.duyuru($('#masa'), m, r.okeyAtti && r.bitisTuru === 'cift' ? (ben ? t('cifteGittin') : t('cifteGitti', ad(r.kazanan))) : '');
  }
  if (ciftDonus) {
    kutla(4, { yazi: t('cifteDondun'), sesCal: () => ses.okey() });
  } else {
    if (ben) { ses.okey(); buyukYazi(r.okeyAtti ? 'OKEY!' : t('tebrik')); } else ses.kazan();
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
  oyun = devam ? macSurdur(devam, tp ? Number(tp) : (Date.now() ^ (Math.random() * 1e9)) >>> 0)
    : yeniOyun({ zorluk: kayit.ayar.zorluk }, tp ? Number(tp) : (Date.now() ^ (Math.random() * 1e9)) >>> 0);
  geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false; geriAlIsliyor = false; geriAlDugmeCiz();
  const hizBaslangic = PARAM.get('baslangic'); if (hizBaslangic) { oyun.ayar.baslangic = Number(hizBaslangic); oyun.skor.fill(Number(hizBaslangic)); }
  modalKapat(); ekran('masa');
  let ilk = !devam;                             // yarım maçta ilk el, kaldığı elden sonraki eldir
  while (!oyun.bitti && id === oyunId) {
    const e = await elOyna(id, ilk);
    ilk = false;
    if (id !== oyunId || !e) return;
    kayit.mac = macKaydi(oyun); sakla();        // el sonu penceresi açılmadan önce yarım maç kaydı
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
  if (reklam) await platform.araReklam('back_to_menu'); // oyun ortasında ana menüye dönüş (doğal durak)
}

/* ---------- Öğretici ---------- */
async function egitimOyna(sonrasiOyun) {
  const id = ++oyunId; egitimde = true;
  oyun = EG.egitimOyunu(); modalKapat(); ekran('masa');
  ogBitis = null;
  const bitti = new Promise((r) => { ogBitis = r; });
  elOyna(id, true).then(async (e) => {
    if (!e || id !== oyunId) return;
    MS.kutlamaYap($('#masa'), 40); ses.kazan();
    await bekle(1500);
  });
  await og.baslat();
  await bitti;
  if (id !== oyunId) return;
  if (oyun.el && oyun.el.bitti) await bekle(1800);   // kutlama görünsün
  if (id !== oyunId) return;
  egitimde = false; oyunId++;
  if (sonrasiOyun) await gercekOyun(); else await anaGit(false, true);
}
let ogBitis = null;
function ogreticiKur() {
  og = ogretici({
    anahtar: 'ogretici_duzokey', sozluk: EG.SOZLUK, adimlar: EG.ADIMLAR, dil: () => dil.kod, dokunmatik: () => dokunmatikMi(),
    onBitir: async () => { if (ogBitis) { const f = ogBitis; ogBitis = null; f(); } },
  });
}

/* ---------- İpucu ---------- */
function ipucuVer() {
  if (!bekleyen || kayit.ipucu <= 0 || egitimde) return;
  const h = ipucuHamle(oyun, 0);
  if (!h) return;
  kayit.ipucu--; sakla();
  ipucuKaynak = null; ipucuTas = null; ipucuGost = false;
  if (h.tur === 'gosterge') { ipucuGost = true; seritK('ipucuGosterge'); }
  else if (h.tur === 'cek') { ipucuKaynak = h.kaynak; seritK(h.kaynak === 'atik' ? 'ipucuAtik' : 'ipucuDeste'); }
  else { ipucuTas = h.id; seritK(h.bitis ? 'ipucuBitir' : 'ipucuAt'); }
  desteCiz(); pileCiz(); rackCiz(); bilgiCiz();
}

/* ---------- Menü ---------- */
function menuAc() {
  duraklatildi = true;
  const devam = () => { duraklatildi = false; modalKapat(); };
  const kutu = modalAc(`<h2>${t('duraklat')}</h2>
    <button class="dugme" id="bDev">${t('devamEt')}</button>
    <button class="dugme ikincil" id="bSkorM">${t('skorTablosu')}</button>
    <div class="satir"><span>${t('sesEfekt')}</span><div class="segment" id="mSes"><button data-v="true">${t('acik')}</button><button data-v="false">${t('kapali')}</button></div></div>
    <div class="satir"><span>${t('muzik')}</span><div class="segment" id="mMuzik"><button data-v="true">${t('acik')}</button><button data-v="false">${t('kapali')}</button></div></div>
    <button class="dugme ikincil" id="bAnaM">${t('ana')}</button>`, devam);
  const isle = (id, k) => {
    const g = kutu.querySelector(id);
    const ciz = () => g.querySelectorAll('button').forEach((b) => b.classList.toggle('secili', b.dataset.v === String(kayit.ayar[k])));
    g.querySelectorAll('button').forEach((b) => { b.onclick = () => { kayit.ayar[k] = b.dataset.v === 'true'; ses.ayarla(kayit.ayar.ses); muzikAyarla(kayit.ayar.muzik); sakla(); ayarCiz(); ciz(); ses.tikla(); }; });
    ciz();
  };
  isle('#mSes', 'ses'); isle('#mMuzik', 'muzik');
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
  if (!macGecerli(kayit.mac) || kayit.mac.ayar.zorluk !== kayit.ayar.zorluk) kayit.mac = null;
  const dilP = PARAM.get('dil');
  dil.ayarla(dilP === 'tr' || dilP === 'en' ? dilP : (kayit.ayar.dil || platform.language)); // dil: bridge.platform.language (initialize'dan sonra bir kez)
  platform.yuklemeIlerleme(40);
  ses.ayarla(kayit.ayar.ses); muzikAyarla(kayit.ayar.muzik);
  platform.reklamDinle((acik) => muzikDuraklat('reklam', acik));
  platform.duraklatDinle((d) => muzikDuraklat('platform', d));
  platform.sesDinle((a) => muzikDuraklat('platformSes', !a));
  muzikDuraklat('platformSes', !platform.isAudioEnabled()); // platform sesi kapalıysa sessiz başla
  $('#masaYer').innerHTML = MS.masaHtml();
  rozet = MS.desteRozetKur($('#desteRozet'), () => dil.kod);
  butonMetinleri(); uygula(); ayarBagla(); ayarCiz(); anaCiz();
  ogreticiKur();

  rackUI = new IstakaUI($('#istaka'), {
    onTas: (id) => tasTikla(id),
    onYuva: (i) => { if (secili !== null && ist.yuva[i] === null) { tasi(ist, secili, i); secili = null; ses.tikla(); rackCiz(); if (og) og.bildir('dizildi'); } },
    onBirakYuva: (id, i) => { araya(ist, id, i); secili = null; ses.tikla(); rackCiz(); },
    onBirak: (id, h) => { if (h === 'at') atmaDene(id); else rackCiz(); },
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
  const dizTikla = (mod) => { if (!oyun || !oyun.el || dagitiliyor) return; diz(ist, oyun.el.okey, mod, SEC_DUZ); ses.tikla(); secili = null; rackCiz(); if (og) og.bildir('dizildi'); };
  $('#bRenk').onclick = () => dizTikla('renk');
  $('#bSayi').onclick = () => dizTikla('sayi');
  $('#bPer').onclick = () => dizTikla('per');
  $('#bCift').onclick = () => dizTikla('cift');
  $('#bAt').onclick = () => { if (secili !== null) atmaDene(secili); };
  $('#bBitir').onclick = () => { const b = bitisTasi(oyun.el.eller[0], oyun.el.okey); if (b) atmaDene(b.id); };
  $('#bGosterge').onclick = () => { if (bekleyen && gostergeGosterebilir(oyun, 0)) { ipucuGost = false; gostergeGosterIslem(0); } };
  $('#atikBolge').onclick = () => { if (secili !== null) atmaDene(secili); };
  $('#deste').onclick = () => { if (bekleyen && bekleyen.tur === 'cek') aksiyonVer('deste'); };
  $('#pile3').onclick = () => { if (bekleyen && bekleyen.tur === 'cek' && oyun.el.atik[3].length && cekIzni('atik')) aksiyonVer('atik'); };
  window.addEventListener('resize', () => { if ($('#masa').classList.contains('acik')) yerlesim(); });
  if (window.ResizeObserver) new ResizeObserver(() => { if ($('#masa').classList.contains('acik')) ortaUyarla(); }).observe($('#orta'));

  // ana ekran yelpazesi: dört renkte taşlar
  [[0, 12, -10, 6], [1, 13, -5, 2], [3, 1, 0, 0], [2, 11, 5, 2], [0, 7, 10, 6]].forEach(([r, s, rot, yo]) => {
    const el = perTasEl({ id: 0, renk: r, sayi: s, joker: false });
    el.style.setProperty('--rot', rot + 'deg'); el.style.setProperty('--yo', yo + 'px');
    $('#anaYelpaze').appendChild(el);
  });
  ekran('ana');
  platform.yuklemeIlerleme(100);
  platform.oyunHazir();                       // 3) ilk oynanabilir ekran göründü
  window.__okeyHazir = true;
  if (PARAM.get('egitim') === '1') egitimOyna(false);
}
basla();
