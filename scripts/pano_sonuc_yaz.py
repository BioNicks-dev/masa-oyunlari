"""Turun sonunda her işin durumunu panodaki Oyunlar sohbetine yazar (kullanıcı 20 Ara: "notlarım ne oldu, kim okudu bilmiyorum").
Girdi: /tmp/isler.txt (bu turda sahiplenilen işler). Anahtar: ORTAK_TOKEN. Hata turu düşürmez.
Not: "bitti" = OpenCode bitirdi + Gemini kanıt kontrolü; Claude denetimi ve main'e alma ayrı adım (kullanıcı onayı)."""
import base64, json, os, pathlib, re, sys, urllib.request
from datetime import datetime, timezone

DEPO = "BioNicks-dev/ortak-beyin"
TOKEN = os.environ.get("ORTAK_TOKEN", "")


def api(yol, veri=None, yontem="GET"):
    r = urllib.request.Request(f"https://api.github.com/repos/{DEPO}/{yol}", method=yontem,
                               data=json.dumps(veri).encode() if veri else None,
                               headers={"Authorization": f"Bearer {TOKEN}", "Accept": "application/vnd.github+json",
                                        "User-Agent": "masa-oyunlari"})
    with urllib.request.urlopen(r, timeout=30) as y:
        return json.load(y)


def ozet(ad):
    for d in ("is/bitti", "is/kuyruk"):
        p = pathlib.Path(d) / ad
        if p.exists():
            t = p.read_text()
            durum = (re.search(r"^durum: (.*)$", t, re.M) or [None, "?"])[1].strip()
            kontrol = re.findall(r"^## Kontrol \(([^)]*)\): (\w+)", t, re.M)
            sonuc = t.split("## Sonuç", 1)[1].split("## Kontrol", 1)[0].strip() if "## Sonuç" in t else ""
            ad_k = re.sub(r"^\d{4}-\d\d-\d\d_", "", ad[:-3])
            bas = {"bitti": "✅ Bitti", "takildi": "⚠️ Takıldı (2 denemede olmadı)", "bekliyor": "↻ Olmadı, tekrar sırada"}.get(durum, durum)
            s = f"{bas} · {ad_k}"
            if kontrol:
                s += f"\nGemini kanıt kontrolü: {kontrol[-1][1]}"
            if sonuc:
                s += "\n" + (sonuc[:700] + ("…" if len(sonuc) > 700 else ""))
            if durum == "bitti":
                s += "\nDeneme sürümünde (oyun düğmelerinden açılır). Claude denetimi bekliyor; Playgama'ya gidecek sürüme senin onayınla girer."
            mdl = (re.search(r"^model: *(.*)$", t, re.M) or [None, os.environ.get("MODEL", "")])[1].strip()
            return s, mdl
    return None


def main():
    if not TOKEN or not os.path.exists("/tmp/isler.txt"):
        return
    adlar = [os.path.basename(x.strip()) for x in open("/tmp/isler.txt") if x.strip()]
    mesaj = [m for m in (ozet(a) for a in adlar) if m]  # (metin, model)
    if not mesaj:
        return
    try:
        d = api("contents/sohbet/oyunlar.jsonl")
        eski, sha = base64.b64decode(d["content"]).decode(), d["sha"]
    except Exception:
        eski, sha = "", None
    z = datetime.now(timezone.utc).isoformat()
    eski += "".join(json.dumps({"z": z, "kim": "opencode", "model": m[1], "metin": m[0]}, ensure_ascii=False) + "\n" for m in mesaj)
    v = {"message": "sohbet: oyunlar (tur sonucu)", "content": base64.b64encode(eski.encode()).decode()}
    if sha:
        v["sha"] = sha
    api("contents/sohbet/oyunlar.jsonl", v, "PUT")
    print(f"panoya {len(mesaj)} sonuç yazıldı")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print("pano sonuç yazma hatası:", e); sys.exit(0)
