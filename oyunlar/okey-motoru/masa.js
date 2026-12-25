// Okey masası arayüzü (Okey ve 101 ortak): dört kenarda oyuncular, kapalı rakip ıstakaları, kapalı deste + rozet,
// dört köşede atık yeri, gösterge belirleme animasyonu (iki zar). Yalnız tarayıcıda çalışır.
import { tasEl, perTasEl, arkaTas, avatarSvg, bekle } from './arayuz.js';
import { zarKur } from '../zar.js';
import { desteRozeti } from '../deste.js';
import { platform } from '../platform.js';

/* ---------------- Yerleşim işaretlemesi ---------------- */
/**
 * Masa alanı. Koltuklar: 0 alt (ıstaka, burada yok), 1 sağ, 2 üst, 3 sol. Sıra saat yönünün tersine: 0 -> 1 -> 2 -> 3.
 * Atık yerleri her oyuncunun KENDİ sağ köşesindedir: 0 sağ-alt, 1 sağ-üst, 2 sol-üst, 3 sol-alt. Oyuncu p yalnız p-1'in atığını alır
 * (insan için bu sol-alt köşedeki #pile3).
 */
export function masaHtml() {
  const koltuk = (s, yon) => `<div class="koltuk k${s}"><div class="oyuncu-kutu ${yon === 'dikey' ? 'dikey' : ''}" id="kutu${s}"></div><div class="el-yelpaze ${yon}" id="el${s}" role="img"></div></div>`;
  return `<div class="masa-alan" id="masaAlan">
    <div class="plaka-serit" id="plakaSerit"></div>
    ${koltuk(2, 'yatay')}${koltuk(3, 'dikey')}${koltuk(1, 'dikey')}
    <div class="orta" id="orta">
      <div class="atik-yer a2"><div class="atik-bolge" id="pile2" data-sahip="2"></div></div>
      <div class="atik-yer a1"><div class="atik-bolge" id="pile1" data-sahip="1"></div></div>
      <div class="atik-yer a3"><div class="atik-bolge" id="pile3" data-sahip="3"></div></div>
      <div class="atik-yer a0"><div class="atik-bolge" id="atikBolge" data-hedef="at" data-sahip="0"></div></div>
      <div class="deste-grup" id="desteGrup">
        <div class="deste-kutu"><div class="deste" id="deste" role="button"></div><div id="desteRozet" class="deste-rozet-yer"></div></div>
        <div class="gosterge-yer" id="gostergeBuyuk"></div>
      </div>
      <div class="orta-icerik" id="ortaIcerik"></div>
    </div>
  </div>`;
}

/* ---------------- Ölçüler ---------------- */
/** Masa kutusu ve istenen taş sayısına göre rakip ıstaka ve orta taş boyları (px). */
export function masaOlcu(W, H, maxTas) {
  const kisa = H < 460, yatayGenis = W > H * 1.15;
  const adim = 0.6;                                             // yelpazede taşlar arası adım (taş genişliği oranı)
  const bol = 1 + adim * (maxTas - 1);
  const yan = kisa ? 62 : yatayGenis ? 112 : W < 400 ? 76 : 96;
  return { kisa, yatayGenis, adim, bol, yan };
}

/** n kapalı taşlık yelpaze. yon: 'yatay' (üst) ya da 'dikey' (yanlar, taşlar 90° döner). */
export function yelpazeCiz(kap, n, yon, ow, alan, adimOran = 0.6) {
  kap.innerHTML = '';
  kap.dataset.say = String(n);
  kap.setAttribute('aria-label', String(n));
  const oh = ow * 1.38, adim = n > 1 ? Math.min(ow * adimOran, (alan - ow) / (n - 1)) : 0;
  if (yon === 'yatay') { kap.style.width = ow + adim * (n - 1) + 'px'; kap.style.height = oh + 'px'; }
  else { kap.style.width = oh + 'px'; kap.style.height = ow + adim * (n - 1) + 'px'; }
  for (let i = 0; i < n; i++) {
    const t = arkaTas(yon === 'dikey' ? 'yan' : '');
    t.style.setProperty('--tw', ow + 'px');
    if (yon === 'yatay') { t.style.left = i * adim + 'px'; t.style.top = '0px'; }
    else { t.style.left = (oh - ow) / 2 + 'px'; t.style.top = i * adim + (ow - oh) / 2 + 'px'; }
    kap.appendChild(t);
  }
}

/* ---------------- Oyuncu kutusu ---------------- */
/** o: {ad, avatar, skor, say, sirada, dagitici, rozet, skorEtiket, tasEtiket} */
export function kutuYaz(kap, o) {
  const dRozet = o.dagitici ? `<span class="dagitici" title="${o.daEtiket || ''}">D</span>` : '';
  if (o.plaka) {
    kap.innerHTML = `<div class="plaka-kap">${o.rozet ? `<span class="plaka-rozet">${o.rozet}</span>` : ''}
      <div class="plaka"><span class="plaka-ad">${o.ad}</span><span class="plaka-ayrac">•</span><b class="puan" title="${o.skorEtiket || ''}">${o.skor}</b></div>
      <div class="alt">${o.say != null ? `<span class="say-tas" title="${o.tasEtiket || ''}">${o.say}</span>` : ''}${dRozet}</div></div>`;
  } else {
    kap.innerHTML = `<div class="av-kap"><div class="av">${avatarSvg(o.avatar)}</div>${o.rozet || ''}</div>
      <div class="metin"><div class="ad"><span class="ad-metin">${o.ad}</span>${dRozet}</div><div class="alt"><b class="puan" title="${o.skorEtiket || ''}">${o.skor}</b>${o.say != null ? `<span class="say-tas" title="${o.tasEtiket || ''}">${o.say}</span>` : ''}</div></div>`;
  }
  kap.classList.toggle('sirada', !!o.sirada);
}

/* ---------------- Deste ve atıklar ---------------- */
const OKEY_TASI_SIMGE = '<svg viewBox="0 0 28 34" width="22" height="26" aria-hidden="true" focusable="false">'
  + '<rect x="4" y="1.5" width="20" height="28" rx="4" fill="#b19f6e"/>'
  + '<rect x="4" y="1" width="20" height="27" rx="4" fill="#fffdf3" stroke="#cbb98a" stroke-width="1.6"/>'
  + '<text x="14" y="20" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="16" fill="#d4231f">7</text>'
  + '<circle cx="14" cy="24.5" r="1.8" fill="none" stroke="#d4231f" stroke-width="1.2"/></svg>';
const OKEY_TASI_ETIKET = { tr: 'Taş: {n}', en: 'Tiles: {n}' };
export function desteRozetKur(kok, dilFn) { return desteRozeti({ kok, sayi: 0, dil: dilFn, etiket: OKEY_TASI_ETIKET, simge: OKEY_TASI_SIMGE }); }

/** Kapalı deste: arka yüzlü taşlar (hiçbir taş görünmez) + sayı rozeti. */
export function desteCiz(kap, rozet, n, { alinabilir = false, ipucu = false } = {}) {
  kap.innerHTML = '';
  const kat = Math.min(4, Math.max(n > 0 ? 1 : 0, Math.ceil(n / 14)));
  for (let i = 0; i < kat; i++) { const k = arkaTas(); k.style.top = -i * 3 + 'px'; k.style.left = i * 2 + 'px'; kap.appendChild(k); }
  if (!kat) kap.classList.add('bos'); else kap.classList.remove('bos');
  kap.classList.toggle('alinabilir', alinabilir); kap.classList.toggle('ipucu', ipucu);
  kap.setAttribute('aria-label', rozet ? rozet.metin : String(n));
  if (rozet) rozet.guncelle(n);
}
/** Dört atık yeri: üstteki taş görünür. Yalnız alinabilir olan (insan için #pile3) vurgulanır ve tıklanabilir. */
export function atiklariCiz(e, okey, { alinabilir = false, ipucu = false } = {}) {
  for (let s = 0; s < 4; s++) {
    const kap = document.getElementById(s === 0 ? 'atikBolge' : 'pile' + s); if (!kap) continue;
    kap.innerHTML = '';
    const a = e.atik[s];
    if (a.length) {
      kap.appendChild(tasEl(a[a.length - 1], okey));
      if (a.length > 1) { const c = document.createElement('span'); c.className = 'atik-say'; c.textContent = a.length; kap.appendChild(c); }
    }
    kap.classList.toggle('dolu', a.length > 0);
    if (s === 3) { kap.classList.toggle('alinabilir', !!(alinabilir && a.length)); kap.classList.toggle('ipucu', !!(ipucu && a.length)); }
  }
}
/** Gösterge ve okey taşı (açık). */
export function gostergeCiz(kap, gosterge, okey, etiketler) {
  kap.innerHTML = '';
  const blok = (el, et) => { const b = document.createElement('div'); b.className = 'gm'; b.appendChild(el); const s = document.createElement('span'); s.textContent = et; b.appendChild(s); kap.appendChild(b); };
  blok(tasEl(gosterge, null), etiketler.gosterge);
  blok(perTasEl({ id: -1, renk: okey.renk, sayi: okey.sayi, joker: true }), etiketler.okey);
}

/* ---------------- Uçan taş ---------------- */
/** Element ya da önceden alınmış DOMRect benzeri konum ({left,top,width,height}). */
const konumAl = (k) => (k && typeof k.getBoundingClientRect === 'function' ? k.getBoundingClientRect() : k);
export async function ucur(id, kaynak, hedef, ms, okey, ctw, secenek = null) {
  if (!kaynak || !hedef) return;
  const a = konumAl(kaynak), b = konumAl(hedef);
  if (!a || !b) return;
  const tw = ctw || parseFloat(getComputedStyle(document.getElementById('orta')).getPropertyValue('--tw')) || 36;
  const g = id === null ? arkaTas('ucan') : tasEl(id, okey, 'ucan');
  g.style.setProperty('--tw', tw + 'px');
  g.style.left = a.left + a.width / 2 - tw / 2 + 'px'; g.style.top = a.top + a.height / 2 - tw * 0.69 + 'px';
  document.body.appendChild(g);
  const dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2);
  const aci = secenek && secenek.aci;
  const kareler = aci ? [{ transform: 'translate(0,0) rotate(0deg)' }, { transform: `translate(${dx}px,${dy}px) rotate(${aci})` }]
    : [{ transform: 'translate(0,0)' }, { transform: `translate(${dx}px,${dy}px)` }];
  const yumusama = aci ? 'cubic-bezier(0.34, 1.56, 0.64, 1)' : 'cubic-bezier(.2,.8,.3,1)';
  try { await g.animate(kareler, { duration: ms, easing: yumusama, fill: 'forwards' }).finished; } catch (err) { /* yoksay */ }
  g.remove();
}
/** Kısa dağıtım: ortadan dört kenara kapalı taşlar uçar (toplam ~0,7 sn). */
export async function dagitimUc(okey, ctw, saniye = 0.7) {
  const orta = document.getElementById('orta'); if (!orta) return;
  const kaynak = document.getElementById('deste') || orta;
  const hedefler = [document.getElementById('istaka'), document.getElementById('el1'), document.getElementById('el2'), document.getElementById('el3')];
  const ms = Math.round(saniye * 1000 / 4);
  await Promise.all(hedefler.map((h, i) => (async () => { await bekle(i * 40); for (let k = 0; k < 3; k++) { ucur(null, kaynak, h, ms, okey, ctw); await bekle(ms / 3); } })()));
  await bekle(ms);
}

/* ---------------- Gösterge belirleme animasyonu (iki zar) ---------------- */
const ADIM = 250;   // sayaç adımları arası süre (ms)
const SOZ = {
  tr: { atla: 'Atlamak için dokun', zar1: '1. zar: yığın', zar2: '2. zar: taş', sahte: 'Sahte okey! Zarlar yeniden atılıyor', dagitici: 'Dağıtıcı atıyor', gosterge: 'Gösterge', okey: 'Okey' },
  en: { atla: 'Tap to skip', zar1: 'Die 1: stack', zar2: 'Die 2: tile', sahte: 'Fake okey! Rolling again', dagitici: 'Dealer rolls', gosterge: 'Indicator', okey: 'Okey' },
};
/**
 * Gösterge animasyonu. z: mantıktan gelen e.zar ({yiginlar, artan, denemeler, yigin, sira}). Toplam ~3-4 sn; dokunarak atlanır.
 * o: { kok (.orta), z, rng, dil, daticiAd, okey, sesCal, atlaBayrak: ()=>bool }  -> Promise (animasyon biter)
 */
export async function gostergeAnimasyonu(o) {
  const kok = o.kok, z = o.z, dl = o.dil === 'tr' ? 'tr' : 'en', S = SOZ[dl];
  let atla = false;
  const kaplama = document.createElement('div'); kaplama.className = 'gdz'; kaplama.setAttribute('role', 'button'); kaplama.setAttribute('aria-label', S.atla);
  const izgara = document.createElement('div'); izgara.className = 'gdz-izgara';
  const bilgi = document.createElement('div'); bilgi.className = 'gdz-bilgi';
  const ipucu = document.createElement('div'); ipucu.className = 'gdz-atla'; ipucu.textContent = S.atla;
  const zarAlan = document.createElement('div'); zarAlan.className = 'gdz-zar';   // zar yığın ızgarasının altında ayrı alanda atılır (ızgarayı örtmez)
  const zarBoyut = Math.max(40, Math.min(64, Math.round(kok.clientHeight * 0.1)));
  zarAlan.style.height = zarBoyut + 10 + 'px';
  const ic = document.createElement('div'); ic.className = 'gdz-ic';   // alçak/dar ekranda sığması için ölçeklenen iç sarmal
  ic.append(bilgi, izgara, zarAlan, ipucu); kaplama.append(ic);
  kok.appendChild(kaplama);
  const sigdir = () => {   // içerik .orta alanından büyükse (360x360) yığın ızgarası + zar + yazılar birlikte küçülür; ızgara üst çubuğa binmez
    ic.style.zoom = ''; if (getComputedStyle(kaplama).position !== 'fixed') return;   // yalnız alçak ekran düzeninde (CSS: örtü sabit) ölçekle
    const bw = kaplama.clientWidth - 8, bh = kaplama.clientHeight - 8, w = ic.offsetWidth, h = ic.offsetHeight;
    const k = Math.min(1, bw / (w || 1), bh / (h || 1)); if (k < 1) ic.style.zoom = String(Math.max(0.5, Math.floor(k * 100) / 100));
  };
  const atlaDugme = () => { atla = true; };
  kaplama.addEventListener('pointerdown', atlaDugme);
  const bek = (ms) => (atla ? Promise.resolve() : new Promise((r) => { const t0 = setTimeout(r, ms); const iv = setInterval(() => { if (atla) { clearTimeout(t0); clearInterval(iv); r(); } }, 40); setTimeout(() => clearInterval(iv), ms + 60); }));
  const bitir = () => { kaplama.remove(); };
  try {
    // 21 kapalı yığın (her yığın 5 kapalı taş) + artan 1 taş
    const yig = z.yiginlar.map((y, i) => {
      const k = document.createElement('div'); k.className = 'gdz-yigin'; k.dataset.i = i;
      y.forEach((_, j) => { const t = arkaTas('gdz-tas'); t.style.top = -j * 2 + 'px'; k.appendChild(t); });
      const n = document.createElement('span'); n.className = 'gdz-no'; n.textContent = i + 1; k.appendChild(n);
      izgara.appendChild(k); return k;
    });
    const artan = arkaTas('gdz-artan'); artan.title = ''; izgara.appendChild(artan); sigdir();
    bilgi.textContent = S.dagitici; await bek(450);
    const zarlar = zarKur({ kok: zarAlan, adet: 1, kalici: false, kalSure: 250, rng: o.rng || Math.random, ses: o.sesCal || undefined, boyut: zarBoyut });
    const sonDeneme = z.denemeler.length - 1;
    for (let d = 0; d <= sonDeneme && !atla; d++) {
      const dn = z.denemeler[d];
      yig.forEach((k) => k.classList.remove('secili', 'gdz-ust'));
      bilgi.textContent = S.zar1;
      await Promise.race([zarlar.at({ sabit: [dn.z1] }), bek(2000)]); if (atla) break;
      // vurgu yığınlar arasında soldan birer birer ilerler, z1. yığında durur
      for (let i = 0; i <= dn.yigin && !atla; i++) {
        yig.forEach((k, j) => k.classList.toggle('secili', j === i));
        bilgi.textContent = S.zar1 + ': ' + (i + 1);
        await bek(ADIM); if (atla) break;
      }
      if (atla) break;
      const y = yig[dn.yigin]; y.classList.add('secili');
      await bek(300);
      // artan taş seçilen yığının üstüne gider (yığın 6 olur)
      const t = arkaTas('gdz-tas'); t.style.top = -5 * 2 + 'px'; y.insertBefore(t, y.querySelector('.gdz-no')); artan.style.visibility = 'hidden';
      y.classList.add('gdz-ust');
      await bek(300); if (atla) break;
      bilgi.textContent = S.zar2;
      await Promise.race([zarlar.at({ sabit: [dn.z2] }), bek(2000)]); if (atla) break;
      // vurgu seçilen yığının içinde alttan birer birer ilerler, z2. taşta durur
      const tas6 = Array.from(y.querySelectorAll('.tas'));
      for (let i = 0; i <= dn.sira && !atla; i++) {
        tas6.forEach((t, j) => t.classList.toggle('gdz-adim', j === i));
        bilgi.textContent = S.zar2 + ': ' + (i + 1);
        await bek(ADIM); if (atla) break;
      }
      if (atla) break;
      tas6.forEach((t) => t.classList.remove('gdz-adim'));
      // alttan z2. taş açılır
      const hedefTas = tas6[dn.sira];
      if (hedefTas) { hedefTas.classList.add('gdz-ac'); }
      const acik = tasEl(dn.tas, null, 'gdz-gosterge'); acik.style.setProperty('--tw', 'var(--gdz-gw)');
      const buyuk = document.createElement('div'); buyuk.className = 'gdz-buyuk'; buyuk.appendChild(acik); kaplama.appendChild(buyuk);
      bilgi.textContent = dn.sahte ? S.sahte : S.gosterge;
      await bek(dn.sahte ? 900 : 700); buyuk.remove();
      if (dn.sahte) { t.remove(); y.classList.remove('gdz-ust'); artan.style.visibility = ''; if (hedefTas) hedefTas.classList.remove('gdz-ac'); }
    }
    zarlar.gizle();
  } finally { bitir(); }
  return !atla;
}

/* ---------------- Kutlama ---------------- */
/** Bitişte kısa kutlama: yağan konfeti parçaları (~2 sn). */
export function kutlamaYap(kok, adet = 36) {
  const k = document.createElement('div'); k.className = 'kutlama';
  const renk = ['#ffd54f', '#ff7043', '#66bb6a', '#4aa3df', '#ffffff', '#e07aa6'];
  for (let i = 0; i < adet; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + '%'; p.style.background = renk[i % renk.length];
    p.style.animationDuration = 1.3 + Math.random() * 1.1 + 's'; p.style.animationDelay = Math.random() * .5 + 's';
    k.appendChild(p);
  }
  kok.appendChild(k); setTimeout(() => k.remove(), 2600);
}
/** Kısa duyuru ("Çifte döndün!" gibi). */
export function duyuru(kok, metin, alt = '') {
  kok.querySelectorAll('.duyuru').forEach((x) => x.remove());
  const d = document.createElement('div'); d.className = 'duyuru'; d.setAttribute('role', 'status');
  d.innerHTML = metin + (alt ? '<small>' + alt + '</small>' : '');
  kok.appendChild(d); setTimeout(() => d.remove(), 2100);
}

/** Çok küçük ekranda üç rakip plakası üst şeride toplanır (yalnız el yelpazeleri kenarda kalır); normalde kendi koltuklarındadır. */
export function plakalariYerlestir(minik) {
  const serit = document.getElementById('plakaSerit'); if (!serit) return;
  if (minik) { [3, 2, 1].forEach((s) => { const k = document.getElementById('kutu' + s); if (k.parentElement !== serit) serit.appendChild(k); }); }
  else { [1, 2, 3].forEach((s) => { const k = document.getElementById('kutu' + s), koltuk = document.querySelector('.koltuk.k' + s); if (k.parentElement !== koltuk) koltuk.insertBefore(k, koltuk.firstChild); }); }
  serit.hidden = !minik;
}
