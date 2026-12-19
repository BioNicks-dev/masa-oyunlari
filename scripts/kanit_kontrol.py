"""Kanit kontrolu (17 Ara): biten kod isinin ekran goruntulerini Gemini'ye kullanicinin notuyla karsilastirtir.
Kullanim: python3 scripts/kanit_kontrol.py is/bitti/<is>.md [...]
Is dosyasinda 'kanit: <glob>' satiri yoksa atlanir. Resim yoksa KALDI sayilir (kanit sart).
Sonuc is dosyasina '## Kontrol' olarak yazilir. KALDI ise dosya is/kuyruk'a doner (durum: bekliyor, deneme +1);
2. denemeden sonra 'durum: takildi' olur (bir daha otomatik calismaz, dakika yemez).
Cikis kodu her zaman 0 (akisi durdurmaz). Anahtar: GEMINI_API_KEY."""
import glob, json, pathlib, re, subprocess, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from gemini_kopru import MODELS, ask  # noqa: E402

AZAMI_DENEME = 2
AZAMI_RESIM = 8


def bolum(metin, ad):
    m = re.search(rf"^## {ad}\n(.*?)(?=^## |\Z)", metin, re.S | re.M)
    return m.group(1).strip() if m else ""


def kontrol(yol):
    p = pathlib.Path(yol)
    metin = p.read_text()
    kanitlar = [l.split(":", 1)[1].strip() for l in metin.splitlines() if l.startswith("kanit:")]
    if not kanitlar:
        return
    resimler = sorted({f for g in kanitlar for f in glob.glob(g, recursive=True)})[:AZAMI_RESIM]
    if not resimler:
        karar, yorum, model = "KALDI", "Kanit resmi yok (kanit: satirindaki yolda dosya bulunamadi).", "-"
    else:
        istek = ("Bir tarayici kart oyununun ekran goruntulerini, kullanicinin istedigi degisikliklerle karsilastir. "
                 "Yalniz resimde gorulebilene bak; gorulemeyen madde icin 'gorulmuyor' de.\n\n"
                 f"KULLANICININ ISTEDIGI:\n{bolum(metin, 'Hedef')}\n\n"
                 f"RESIMLER (sirayla): {', '.join(pathlib.Path(r).name for r in resimler)}\n\n"
                 'Yalniz su JSON ile cevap ver: {"karar": "GECTI" ya da "KALDI", '
                 '"maddeler": [{"madde": "...", "durum": "tamam|eksik|gorulmuyor", "not": "kisa"}]}. '
                 "Bir madde 'eksik' ise karar KALDI. 'gorulmuyor' tek basina KALDI yapmaz.")
        cevap, model = None, "-"
        for m in MODELS:
            try:
                cevap, model = ask(m, istek, resimler)
                break
            except Exception as e:  # kota/hata: siradaki model
                print(f"{m}: {str(e)[:120]}")
        if cevap is None:
            print(f"{p.name}: Gemini cevap vermedi, kontrol sonraki tura kaldi")
            return
        js = re.search(r"\{.*\}", cevap, re.S)
        try:
            d = json.loads(js.group(0))
            karar = "GECTI" if d.get("karar", "").upper().startswith("GE") else "KALDI"
            yorum = "\n".join(f"- {x.get('madde')}: {x.get('durum')} — {x.get('not', '')}" for x in d.get("maddeler", []))
        except Exception:
            karar, yorum = "KALDI", "Cevap okunamadi:\n" + cevap[:800]
    metin += f"\n\n## Kontrol ({model}): {karar}\n{yorum}\n"
    if karar == "GECTI":
        p.write_text(metin)
        print(f"{p.name}: GECTI")
        return
    dm = re.search(r"^deneme: (\d+)", metin, re.M)
    n = int(dm.group(1)) + 1 if dm else 1
    metin = re.sub(r"^deneme: \d+\n", "", metin, flags=re.M)
    durum = "bekliyor" if n < AZAMI_DENEME else "takildi"
    metin = re.sub(r"^durum: .*$", f"durum: {durum}\ndeneme: {n}", metin, count=1, flags=re.M)
    hedef = pathlib.Path("is/kuyruk") / p.name
    p.write_text(metin)
    subprocess.run(["git", "mv", str(p), str(hedef)], check=False)
    if p.exists():
        p.rename(hedef)
    print(f"{p.name}: KALDI -> {durum} (deneme {n})")


if __name__ == "__main__":
    for a in sys.argv[1:]:
        try:
            kontrol(a)
        except Exception as e:
            print(f"{a}: kontrol hatasi {e}")
