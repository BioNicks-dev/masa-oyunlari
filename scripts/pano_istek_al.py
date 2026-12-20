"""Panodan ONAYLI işleri kuyruğa alır (kullanıcı 20 Ara: kendiliğinden zincir yok, her iş onaylı girer).

ortak-beyin/gelen/istekler.md satırları:
  - [ ] ...      onay bekliyor  -> DOKUNULMAZ
  - [onay] ...   Claude ya da kullanıcı (pano) onayladı -> is/kuyruk/<dosya>.md yazılır, satır [x] olur
  - [x] / [sil]  kapanmış
Yalnız "· oyunlar · → opencode ·" satırları. Bağlam için sohbet/oyunlar.jsonl'deki ilgili konuşma iş dosyasına eklenir
(OpenCode ortak-beyin'i göremez). Anahtar: ORTAK_TOKEN (ortak-beyin içerik yazma).
"""
import base64, json, os, re, sys, urllib.error, urllib.request
from datetime import datetime, timezone

DEPO = "BioNicks-dev/ortak-beyin"
TOKEN = os.environ.get("ORTAK_TOKEN", "")
RE = re.compile(r"^- \[onay\] (\d{4}-\d\d-\d\d \d\d:\d\d) · oyunlar · → opencode · (.*)$")
OYUN = [("101", "okey101"), ("pis yedili", "pis-yedili"), ("pis-yedili", "pis-yedili"), ("pişti", "pisti"), ("pisti", "pisti"),
        ("batak", "batak"), ("okey", "duz-okey")]


def api(yol, veri=None, yontem="GET"):
    r = urllib.request.Request(f"https://api.github.com/repos/{DEPO}/{yol}", method=yontem,
                               data=json.dumps(veri).encode() if veri else None,
                               headers={"Authorization": f"Bearer {TOKEN}", "Accept": "application/vnd.github+json",
                                        "User-Agent": "masa-oyunlari"})
    with urllib.request.urlopen(r, timeout=30) as y:
        return json.load(y)


def oku(yol):
    d = api(f"contents/{yol}")
    return base64.b64decode(d["content"]).decode(), d["sha"]


def oyunlar_of(metin):
    k = metin.lower()
    bul = []
    for anahtar, klasor in OYUN:
        if anahtar in k and klasor not in bul and not (klasor == "duz-okey" and "101 okey" in k and k.count("okey") == 1):
            bul.append(klasor)
    return bul


def baglam(sohbet, is_metni):
    ms = [json.loads(s) for s in sohbet.splitlines() if s.strip().startswith("{")]
    ipucu = is_metni[:40]
    for i in range(len(ms) - 1, -1, -1):
        if ipucu in str(ms[i].get("metin", "")) and ms[i].get("kim") != "pano":
            parca = ms[max(0, i - 5): i + 1]
            return "\n\n".join(f"**{m.get('kim')}:** {m.get('metin', '')}" for m in parca)
    return ""


def main():
    if not TOKEN:
        print("ORTAK_TOKEN yok, panodan istek alınmadı"); return
    try:
        istek, sha = oku("gelen/istekler.md")
    except urllib.error.HTTPError as e:
        if e.code == 404:
            print("istek kutusu yok (henüz istek gelmemiş)"); return
        raise
    try:
        sohbet, _ = oku("sohbet/oyunlar.jsonl")
    except Exception:
        sohbet = ""
    satirlar = istek.split("\n")
    yeni = []
    for k, s in enumerate(satirlar):
        m = RE.match(s)
        if not m:
            continue
        zaman, govde = m.groups()
        is_metni = re.split(r" · onay: ", govde)[0].strip()
        onaylayan = (re.search(r" · onay: (.*)$", govde) or [None, "belirtilmemiş"])[1]
        # Oyun(lar) işin başındaki "<oyun>: " kısmından okunur ("Pişti logosu kadar" gibi karşılaştırmalar klasör eklemesin)
        oy = oyunlar_of(is_metni.split(":", 1)[0]) if ":" in is_metni[:80] else oyunlar_of(is_metni)
        kisa = re.sub(r"[^a-z0-9]+", "-", (oy[0] if oy else "genel")).strip("-")
        ad = f"is/kuyruk/{zaman[:10]}_pano-{zaman[11:].replace(':', '')}-{kisa}.md"
        kanit = f"oyunlar/ekran-goruntuleri/{oy[0] if oy else 'genel'}/pano-{zaman[:10]}-{zaman[11:].replace(':', '')}/*.png"
        icerik = f"""durum: bekliyor
oncelik: normal
uygun: kod
kaynak: pano ({zaman} UTC)
onaylayan: {onaylayan}
claude-denetimi: bekliyor
kanit: {kanit}
---
## Hedef
{is_metni}

Yalnız şu oyun klasörlerine dokun: {", ".join("oyunlar/" + o for o in oy) if oy else "işte adı geçen oyun"} (ortak dosyalar değişirse tüm testler geçmeli).

## Bağlam (panodaki sohbetten; kullanıcının notları ve Gemini'nin sorgula adımı)
{baglam(sohbet, is_metni) or "(sohbette bulunamadı; yalnız Hedef satırına göre yap)"}

## Bitti sayılır, eğer
- Tüm testler geçiyor (`cd oyunlar && node --test ...`).
- Hedef'teki kabul şartı karşılanıyor; ekran görüntüleri `{kanit.rsplit('/', 1)[0]}/` altında (390x844 ve 1280x720).
- Sonuç bölümünde: ne değişti (dosya + önce → sonra), hangi ekran görüntüsünde görülüyor.

## Sonuç
"""
        os.makedirs("is/kuyruk", exist_ok=True)
        with open(ad, "w") as f:
            f.write(icerik)
        satirlar[k] = s.replace("- [onay] ", "- [x] ", 1) + f" · kuyrukta: masa-oyunlari/{ad}"
        yeni.append(ad)
        print("kuyruğa alındı:", ad)
    if not yeni:
        print("onaylı yeni istek yok"); return
    api("contents/gelen/istekler.md", {"message": f"istekler: {len(yeni)} onaylı iş kuyruğa alındı (masa-oyunlari)",
                                        "content": base64.b64encode("\n".join(satirlar).encode()).decode(), "sha": sha}, "PUT")
    # Panodaki sohbete haber
    try:
        s2, sha2 = oku("sohbet/oyunlar.jsonl")
    except Exception:
        s2, sha2 = "", None
    z = datetime.now(timezone.utc).isoformat()
    s2 += "".join(json.dumps({"z": z, "kim": "pano", "metin": f"Kuyruğa girdi: {os.path.basename(a)}. OpenCode bu turda yapıyor; sonucu buraya yazılacak."}, ensure_ascii=False) + "\n" for a in yeni)
    v = {"message": "sohbet: oyunlar (kuyruğa girdi)", "content": base64.b64encode(s2.encode()).decode()}
    if sha2: v["sha"] = sha2
    api("contents/sohbet/oyunlar.jsonl", v, "PUT")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # kuyruk turunu düşürmesin
        print("pano istek alma hatası:", e); sys.exit(0)
