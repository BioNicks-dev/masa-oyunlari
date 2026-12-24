// Playgama Bridge SDK adaptörü. TEK KAYNAK: bu dosya; oyun klasörlerine js/platform.js olarak KOPYALANIR
// (pisti/senkronla.sh, okey-motoru/sync.mjs, ortak/senkronla.sh). Oyun kodu yalnız bu arayüzü kullanır.
//
// Bridge betiği index.html <head>'inde İLK script olarak yüklenir (playgama-bridge.js, yerel kopya) ve
// global `bridge` nesnesini tanımlar. Playgama dışında (yerel geliştirme) Bridge kendi MOCK platformuna düşer;
// `bridge` hiç yoksa (node testi vb.) bellek içi yedek kullanılır. Kayıt YALNIZ bridge.storage ile yapılır
// (tarayıcının kendi depoları ve çerezler kullanılmaz).
//
// Bridge çağrıları:
//   init            -> await bridge.initialize()      (ilk iş; bundan önce hiçbir şey çizilmez/yüklenmez)
//   yuklemeIlerleme -> bridge.setGameLoadingProgress(0..100)
//   oyunHazir       -> bridge.platform.sendMessage('game_ready')   (yalnız ilk oynanabilir ekran görününce)
//   language/dil()  -> bridge.platform.language (initialize'dan sonra BİR kez okunur)//   isAudioEnabled  -> bridge.platform.isAudioEnabled + AUDIO_STATE_CHANGED olayı
//   duraklatildi    -> PAUSE_STATE_CHANGED olayı (+ reklam açıkken)
//   araReklam       -> bridge.advertisement.showInterstitial(yerlesim)  + INTERSTITIAL_STATE_CHANGED
//   odulluReklam    -> bridge.advertisement.showRewarded(yerlesim)      + REWARDED_STATE_CHANGED  (ödül yalnız 'rewarded')
//   yukle/kaydet    -> bridge.storage.get([...]) / bridge.storage.set(keys, values)
const B = typeof globalThis !== 'undefined' ? globalThis.bridge : undefined;
let PARAM = new URLSearchParams('');
try { PARAM = new URLSearchParams(location.search); } catch (e) { /* tarayıcı dışı */ }

const REKLAM_ISTEK_ZAMAN = 15000;   // reklam hiç yanıt vermezse oyun devam etsin (yalnız emniyet)
const REKLAM_ACIK_ZAMAN = 180000;   // 'opened' sonrası 'closed' hiç gelmezse emniyet
const REKLAM_BEKLEME = 60000;       // ödüllü reklam gelmediyse (reklam yok) yeni istek bekleme süresi

const durum = { hazir: false, dil: 'en', ses: true, platformDuraklat: false, reklamAcik: false };
let oyuncuSirasinda = false;
let aktif = null;                   // sürmekte olan reklam isteği
let odulluSon = null;               // son ödüllü istek: 'tamam' | 'erken' (oyuncu kapattı) | 'yok' (reklam gelmedi)
let odulluYasak = 0;                // reklam yok sonrası bu zamana dek yeni ödüllü istek gönderilmez
let reklamDinleyici = () => {};     // reklam açılınca true, bitince false (ses/müzik durdurma)
const duraklatDinleyicileri = [];   // (duraklatildi:boolean) => void
const sesDinleyicileri = [];        // (sesAcik:boolean) => void
const bellek = {};                  // bridge yoksa bellek içi yedek (sayfa yenilenince sıfırlanır)
const bekleyenYazma = new Map();    // aynı turdaki yazmalar tek storage.set çağrısında birleşir
let yazmaZaman = null;

// 2 harfli dil kodu ('ru', 'es', 'pt', ...); boşsa 'en'. Bot adları 5 dili destekler; arayüz bilinmeyen dilde EN'ye düşer.
const dilKodu = (k) => { const s = String(k || '').toLowerCase().slice(0, 2); return s || 'en'; };
const gelistirme = () => !B || B.platform.id === 'mock';   // test parametreleri yalnız Bridge mock/yerel geliştirmede geçerli
const duraklatildiMi = () => durum.platformDuraklat || durum.reklamAcik;

function duraklatBildir() {
  const d = duraklatildiMi();
  try { const ui = document.getElementById('uygulama'); if (ui) ui.style.pointerEvents = d ? 'none' : ''; } catch (e) { /* yoksay */ }
  duraklatDinleyicileri.forEach((f) => { try { f(d); } catch (e) { /* yoksay */ } });
  if (d) bosalt();
}
function reklamAcikYap(v) {
  if (durum.reklamAcik === v) return;
  durum.reklamAcik = v;
  try { reklamDinleyici(v); } catch (e) { /* yoksay */ }
  duraklatBildir();
}
function reklamBitir(sonuc) {
  const a = aktif; if (!a) return;
  aktif = null; clearTimeout(a.zaman); clearTimeout(a.acikZaman); clearTimeout(a.sonZaman);
  reklamAcikYap(false);
  if (a.tur === 'rewarded') {
    odulluSon = sonuc ? 'tamam' : (a.acildi ? 'erken' : 'yok');
    if (!sonuc && !a.acildi) odulluYasak = Date.now() + REKLAM_BEKLEME;
  }
  a.res(sonuc);
}
function reklamDurumu(tur) {
  return (s) => {
    const a = aktif;
    if (!a || a.tur !== tur) { if (s === 'opened') reklamAcikYap(true); else if (s === 'closed' || s === 'failed') reklamAcikYap(false); return; } // oyunun istemediği (Bridge'in kendi) reklamı da oyunu durdurur
    if (s === 'opened') {
      a.acildi = true;
      reklamAcikYap(true);
      clearTimeout(a.zaman); a.acikZaman = setTimeout(() => reklamBitir(a.odul), REKLAM_ACIK_ZAMAN);
    } else if (s === 'rewarded') {
      a.odul = true;
      clearTimeout(a.sonZaman); a.sonZaman = setTimeout(() => reklamBitir(true), 1500); // 'closed' gelmezse bile ödül verilir
    } else if (s === 'closed') reklamBitir(tur === 'rewarded' ? a.odul : true);
    else if (s === 'failed') reklamBitir(tur === 'rewarded' ? a.odul : false);
  };
}
function reklamIste(tur, yerlesim) {
  if (!B || aktif || oyuncuSirasinda) return Promise.resolve(false);
  if (tur === 'rewarded' && Date.now() < odulluYasak) return Promise.resolve(false);
  return new Promise((res) => {
    const a = { tur, res, odul: false, acildi: false, zaman: null, acikZaman: null, sonZaman: null };
    if (tur === 'rewarded') odulluSon = null;
    aktif = a;
    a.zaman = setTimeout(() => reklamBitir(false), REKLAM_ISTEK_ZAMAN);
    try {
      if (tur === 'rewarded') B.advertisement.showRewarded(yerlesim); else B.advertisement.showInterstitial(yerlesim);
    } catch (e) { reklamBitir(false); }
  });
}

function yaz() {
  yazmaZaman = null;
  const anahtarlar = [...bekleyenYazma.keys()];
  const degerler = anahtarlar.map((k) => JSON.stringify(bekleyenYazma.get(k)));
  bekleyenYazma.clear();
  if (!anahtarlar.length || !B) return;
  try { Promise.resolve(B.storage.set(anahtarlar, degerler)).catch(() => {}); } catch (e) { /* depolama yok: bellek yedeği yeter */ }
}
function bosalt() { // sekme gizlenince / duraklatılınca bekleyen yazmayı ve Bridge'in toplu yazmasını hemen bitir
  if (yazmaZaman) { clearTimeout(yazmaZaman); yaz(); }
  try { if (B && B.storage && B.storage.flush) Promise.resolve(B.storage.flush()).catch(() => {}); } catch (e) { /* yoksay */ }
}
const coz = (s) => { if (s == null) return null; if (typeof s !== 'string') return s; try { return JSON.parse(s); } catch (e) { return null; } };

export const platform = {
  /** Portalın dil kodu ('tr', 'en', ...). initialize'dan sonra bir kez okunur. Tarayıcı/OS dili kullanılmaz. */
  get language() { return durum.dil; },
  /** 2 harfli dil kodu ('tr', 'en', 'ru', 'es', 'pt', ...); boş = 'en'. Bot adları 5 dili destekler, arayüz bilinmeyen dilde EN'ye düşer. */
  dil() { return dilKodu(durum.dil); },
  /** Platform sesi kapattıysa false (oyun sessiz kalır). Açılışta okunur, AUDIO_STATE_CHANGED ile güncellenir. */
  isAudioEnabled() { return durum.ses; },
  /** Platform duraklattıysa ya da reklam açıksa true. */
  duraklatildi() { return duraklatildiMi(); },
  /** Cihaz türü: 'mobile' | 'tablet' | 'desktop' | 'tv' (bridge.device.type; Bridge yoksa dokunmatik ipucundan tahmin). */
  cihazTuru() {
    try { const t = B && B.device && B.device.type; if (t) return String(t).toLowerCase(); } catch (e) { /* yoksay */ }
    try { if (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) return 'mobile'; } catch (e) { /* yoksay */ }
    return 'desktop';
  },
  /** Dokunmatik cihaz mı (mobil/tablet)? Masaüstünde "dokun", mobilde klavye ipucu gösterilmez. */
  dokunmatik() { const t = platform.cihazTuru(); return t === 'mobile' || t === 'tablet'; },
  /** Duraklatma bitene kadar bekler (oyun akışındaki bekleme noktaları için). */
  async devamBekle() { while (duraklatildiMi()) await new Promise((r) => setTimeout(r, 100)); },

  /** Reklam gösterilirken çağrılacak fonksiyonu bağlar: fn(true) reklam açıldı, fn(false) bitti. */
  reklamDinle(fn) { reklamDinleyici = fn; },
  /** Platform duraklatma durumu değişince fn(duraklatildi) çağrılır (reklam açıkken de). */
  duraklatDinle(fn) { duraklatDinleyicileri.push(fn); },
  /** Platform sesi açıp kapatınca fn(sesAcik) çağrılır. */
  sesDinle(fn) { sesDinleyicileri.push(fn); },
  /** Oyun, oyuncunun hamlesini bekliyorsa true; bu sırada reklam çağrılmaz. */
  oyuncuSirasi(v) { oyuncuSirasinda = !!v; },

  /** Bridge'i başlatır. Bundan ÖNCE hiçbir şey çizilmez/yüklenmez. Dil ve ses durumunu bir kez okur. */
  async init() {
    if (durum.hazir) return true;
    if (B) {
      try { await B.initialize(); } catch (e) { /* başlatma başarısız: oyun varsayılanlarla açılır */ }
      try {
        const ev = B.EVENT_NAME;
        durum.dil = (gelistirme() && (PARAM.get('lang') || PARAM.get('dil'))) || B.platform.language || 'en';
        durum.ses = B.platform.isAudioEnabled !== false;
        durum.platformDuraklat = !!B.platform.isPaused;
        B.platform.on(ev.PAUSE_STATE_CHANGED, (p) => { durum.platformDuraklat = !!p; duraklatBildir(); });
        B.platform.on(ev.AUDIO_STATE_CHANGED, (a) => { durum.ses = a !== false; sesDinleyicileri.forEach((f) => { try { f(durum.ses); } catch (e) { /* yoksay */ } }); });
        B.advertisement.on(ev.INTERSTITIAL_STATE_CHANGED, reklamDurumu('interstitial'));
        B.advertisement.on(ev.REWARDED_STATE_CHANGED, reklamDurumu('rewarded'));
        if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) bosalt(); });
        if (typeof addEventListener === 'function') addEventListener('pagehide', bosalt);
      } catch (e) { /* yoksay */ }
    } else {
      durum.dil = PARAM.get('lang') || PARAM.get('dil') || 'en';
    }
    durum.hazir = true;
    if (durum.platformDuraklat) duraklatBildir();
    return true;
  },
  /** Yükleme ilerlemesi 0..100 (Bridge'in yükleme ekranı için). */
  yuklemeIlerleme(yuzde) {
    try { if (B) B.setGameLoadingProgress(Math.max(0, Math.min(100, Math.round(yuzde)))); } catch (e) { /* yoksay */ }
  },
  /** İlk oynanabilir ekran göründüğünde BİR kez çağrılır (yükleme ekranı hâlâ görünürken asla). */
  oyunHazir() {
    if (durum.bildirildi) return; durum.bildirildi = true;
    try { if (B) Promise.resolve(B.platform.sendMessage('game_ready')).catch(() => {}); } catch (e) { /* yoksay */ }
  },

  /** Doğal duraklarda (el sonu / oyun sonu / ana menüye dönüş) geçiş reklamı. Sıklığı Bridge belirler. */
  async araReklam(yerlesim = 'hand_end') {
    return reklamIste('interstitial', yerlesim);
  },
  /** Platform ödüllü reklamı destekliyorsa true (düğme yalnız o zaman gösterilir). */
  get odulluDestek() { try { return !!B && !!B.advertisement.isRewardedSupported; } catch (e) { return false; } },
  /** Kullanıcı isteğiyle (düğme). true = ödül verilsin: YALNIZ 'rewarded' durumunda. */
  async odulluReklam(yerlesim = 'hint_pack') {
    if (!platform.odulluDestek) return false;
    return reklamIste('rewarded', yerlesim);
  },
  /** Son ödüllü isteğin sonucu: 'tamam' | 'erken' (oyuncu kapattı) | 'yok' (reklam gelmedi) | null. */
  odulluSonuc() { return odulluSon; },
  /** Reklam yok sonrası kalan bekleme (ms); 0 = ödüllü istek yeniden çağrılabilir. */
  odulluBeklemeKaldi() { return Math.max(0, odulluYasak - Date.now()); },

  /** Tüm anahtarları tek bridge.storage.get çağrısıyla okur: { anahtar: değer | null }. */
  async yukleHepsi(anahtarlar) {
    const sonuc = {};
    let liste = anahtarlar.map(() => null);
    if (B) {
      try {
        const r = await B.storage.get(anahtarlar);
        liste = Array.isArray(r) ? r : anahtarlar.map((k) => (r && typeof r === 'object' ? r[k] : null));
      } catch (e) { /* depolama yok: varsayılanlar */ }
    } else liste = anahtarlar.map((k) => (k in bellek ? bellek[k] : null));
    anahtarlar.forEach((k, i) => { sonuc[k] = coz(liste[i]); });
    return sonuc;
  },
  async yukle(anahtar) { return (await platform.yukleHepsi([anahtar]))[anahtar]; },
  /** Anlamlı değişimde çağrılır (el/oyun sonu, ayar değişimi); aynı turdaki çağrılar tek storage.set olur. */
  async kaydet(anahtar, deger) {
    if (!B) { bellek[anahtar] = JSON.stringify(deger); return; }
    bekleyenYazma.set(anahtar, deger);
    if (!yazmaZaman) yazmaZaman = setTimeout(yaz, 0);
  },
};
