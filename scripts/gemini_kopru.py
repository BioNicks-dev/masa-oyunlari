"""Gemini koprusu: ajan/istek/<ad>.md -> ajan/cevap/<ad>.md (yalniz cevabi olmayanlar).
Istek dosyasinin ilk satiri 'model: <ad>' olabilir; yoksa varsayilan model.
Anahtar GEMINI_API_KEY ortam degiskeninden; hicbir dosyaya yazilmaz.
Gorsel: istekte 'gorsel: evet' satiri -> resim modeli denenir, resimler ajan/cevap/<ad>_<n>.png.
'ref: <depo yolu>' satirlari referans resim olarak eklenir. 'modeller: liste' -> resim yapabilen model listesi.
Cloudflare: 'boyut: yatay|dikey|kare|ikon|kapak|itch|oyun|<GxY>' (virgulle birden fazla), 'adet: 1-4'."""
import base64, json, os, pathlib, sys, time, urllib.request, urllib.error

KEY = os.environ.get("GEMINI_API_KEY", "")
MODELS = ["gemini-4-hydrogen", "gemini-flash-latest", "gemini-2.5-flash"]
IMG_MODELS = ["gemini-3.1-flash-lite-image", "gemini-3.1-flash-image", "gemini-nano-banana-2.1", "gemini-nano-banana-3",
              "gemini-3.1-flash-image-preview", "gemini-3-pro-image", "gemini-2.5-flash-image"]
IN, OUT = pathlib.Path("ajan/istek"), pathlib.Path("ajan/cevap")
BASE = "https://generativelanguage.googleapis.com/v1beta/models"
MIME = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp"}


def ask(model, prompt, refs=(), image=False, stem=None):
    parts = [{"text": prompt}]
    for r in refs:
        rp = pathlib.Path(r)
        parts.append({"inline_data": {"mime_type": MIME.get(rp.suffix.lower(), "image/png"),
                                      "data": base64.b64encode(rp.read_bytes()).decode()}})
    payload = {"contents": [{"parts": parts}]}
    if image:
        payload["generationConfig"] = {"responseModalities": ["TEXT", "IMAGE"]}
    req = urllib.request.Request(f"{BASE}/{model}:generateContent", json.dumps(payload).encode(),
                                 {"Content-Type": "application/json", "x-goog-api-key": KEY})
    with urllib.request.urlopen(req, timeout=300) as r:
        data = json.load(r)
    out, saved = [], []
    for p in data["candidates"][0]["content"]["parts"]:
        if "text" in p:
            out.append(p["text"])
        blob = p.get("inline_data") or p.get("inlineData")
        if blob and stem:
            f = OUT / f"{stem}_{len(saved) + 1}.png"
            f.write_bytes(base64.b64decode(blob["data"]))
            saved.append(f.name)
    if image and not saved:
        raise RuntimeError("resim donmedi: " + "".join(out)[:200])
    text = "".join(out) + "".join(f"\n![{n}]({n})" for n in saved)
    return text, data.get("modelVersion", "?")


# Oyun gorsel boyutlari (oyunlar/kapak/ ile ayni). Istekte 'boyut: yatay' ya da 'boyut: 1920x1080'
# ya da 'boyut: oyun' (hepsi). Her yon icin model bir kez uretir; ayni yondeki digerleri kirpma+olcekleme.
BOYUT = {"yatay": (1920, 1080), "dikey": (1080, 1920), "kare": (800, 800), "ikon": (512, 512),
         "kapak": (800, 470), "itch": (630, 500)}
KAYNAK = {"yatay": "yatay", "kapak": "yatay", "dikey": "dikey", "kare": "kare", "ikon": "kare", "itch": "kare"}
URET = {"yatay": (1920, 1080), "dikey": (1080, 1920), "kare": (1024, 1024)}


def _boyut_coz(deger):
    """'yatay', '1920x1080', 'oyun' / 'hepsi', virgulle liste -> [(ad, (w,h), uretim_yonu)]."""
    out = []
    for parca in [x.strip().lower() for x in deger.replace(";", ",").split(",") if x.strip()]:
        if parca in ("oyun", "hepsi"):
            out += [(k, v, KAYNAK[k]) for k, v in BOYUT.items()]
        elif parca in BOYUT:
            out.append((parca, BOYUT[parca], KAYNAK[parca]))
        else:
            w, h = [int(x) for x in parca.replace("×", "x").split("x")]
            r = w / h
            yon = "yatay" if r > 1.15 else ("dikey" if r < 0.87 else "kare")
            out.append((f"{w}x{h}", (w, h), yon))
    return out


def _cf_cagir(model, prompt, refs, w, h):
    acc, tok = os.environ.get("CF_ACCOUNT_ID", ""), os.environ.get("CF_API_TOKEN", "")
    if not (acc and tok):
        raise RuntimeError("CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN yok")
    fields = [("prompt", None, prompt.encode()), ("width", None, str(w).encode()), ("height", None, str(h).encode())]
    for i, r in enumerate(refs[:4]):
        from PIL import Image
        import io
        im = Image.open(r).convert("RGB")
        im.thumbnail((508, 508))
        buf = io.BytesIO(); im.save(buf, "PNG")
        fields.append((f"input_image_{i}", f"ref{i}.png", buf.getvalue()))
    bnd = "----kopru" + str(int(time.time() * 1000))
    body = b""
    for name, fname, data in fields:
        body += f"--{bnd}\r\n".encode()
        disp = f'Content-Disposition: form-data; name="{name}"' + (f'; filename="{fname}"' if fname else "")
        body += disp.encode() + b"\r\n"
        if fname:
            body += b"Content-Type: image/png\r\n"
        body += b"\r\n" + data + b"\r\n"
    body += f"--{bnd}--\r\n".encode()
    url = f"https://api.cloudflare.com/client/v4/accounts/{acc}/ai/run/{model}"
    req = urllib.request.Request(url, body, {"Authorization": f"Bearer {tok}",
                                             "Content-Type": f"multipart/form-data; boundary={bnd}"})
    with urllib.request.urlopen(req, timeout=300) as r:
        raw, ctype = r.read(), r.headers.get("Content-Type", "")
    if "json" in ctype:
        d = json.loads(raw)
        img = (d.get("result") or {}).get("image") or d.get("image")
        if not img:
            raise RuntimeError("resim donmedi: " + raw[:300].decode(errors="replace"))
        raw = base64.b64decode(img)
    return raw


def _uret_yon(model, prompt, refs, yon, notlar):
    """Once tam boyut (ornegin 1920x1080); model reddederse uzun kenar 1024'e (16'nin kati) dusurulur."""
    w, h = URET[yon]
    try:
        return _cf_cagir(model, prompt, refs, w, h)
    except urllib.error.HTTPError as e:
        if e.code >= 500 or (w, h) == (1024, 1024):
            raise
        k = 1024 / max(w, h)
        w2, h2 = int(w * k) // 16 * 16, int(h * k) // 16 * 16
        notlar.append(f"{yon}: {w}x{h} reddedildi (HTTP {e.code}), {w2}x{h2} uretilip buyutuldu")
        return _cf_cagir(model, prompt, refs, w2, h2)


def _sigdir(raw, w, h):
    """Ortadan kirpip tam w x h yapar (en-boy orani korunur, kenar bozulmaz)."""
    from PIL import Image
    import io
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    r, r0 = w / h, im.width / im.height
    if r0 > r:
        nw = int(im.height * r); x = (im.width - nw) // 2; im = im.crop((x, 0, x + nw, im.height))
    elif r0 < r:
        nh = int(im.width / r); y = (im.height - nh) // 2; im = im.crop((0, y, im.width, y + nh))
    im = im.resize((w, h), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, "PNG")
    return buf.getvalue()


def ask_cf(model, prompt, refs, stem, boyut="", adet=1):
    """Cloudflare Workers AI (ucretsiz gunluk kota). boyut bos -> eskisi gibi 1024x1024 tek resim.
    adet = her yon icin varyasyon sayisi (en cok 4)."""
    hedefler = _boyut_coz(boyut) if boyut else [("kare1024", (1024, 1024), "kare")]
    adet = max(1, min(4, int(adet or 1)))
    yonler = sorted({y for _, _, y in hedefler})
    notlar, satirlar = [], []
    for v in range(1, adet + 1):
        uretilen = {}
        for yon in yonler:
            uretilen[yon] = _uret_yon(model, prompt, refs, yon, notlar)
        for ad, (w, h), yon in hedefler:
            ek = f"_v{v}" if adet > 1 else ""
            ad_dosya = f"{stem}_{ad}{ek}.png" if boyut else f"{stem}_{v}.png"
            f = OUT / ad_dosya
            f.write_bytes(_sigdir(uretilen[yon], w, h) if boyut else uretilen[yon])
            satirlar.append(f"![{f.name}]({f.name}) {w}x{h}")
    if notlar:
        satirlar.append("<!-- " + " · ".join(notlar) + " -->")
    return "\n".join(satirlar), "cloudflare"


def list_image_models():
    req = urllib.request.Request(f"{BASE}?pageSize=1000", headers={"x-goog-api-key": KEY})
    with urllib.request.urlopen(req, timeout=60) as r:
        data = json.load(r)
    rows = [m["name"].split("/")[-1] for m in data.get("models", [])
            if "generateContent" in m.get("supportedGenerationMethods", [])]
    img = [m for m in rows if "image" in m or "banana" in m]
    return "Resim modelleri:\n" + "\n".join(img) + "\n\nTum generateContent modelleri:\n" + "\n".join(rows)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    todo = [p for p in sorted(IN.glob("*.md")) if not (OUT / p.name).exists()]
    print(f"anahtar var: {bool(KEY)} | bekleyen istek: {len(todo)}")
    for p in todo:
        text = p.read_text(encoding="utf-8")
        head, body_lines, refs, image, chosen, listing = True, [], [], False, None, False
        boyut, adet = "", 1
        for line in text.splitlines():
            low = line.lower().strip()
            if head and low.startswith("model:"):
                chosen = line.split(":", 1)[1].strip(); continue
            if head and low.startswith("gorsel:"):
                image = low.split(":", 1)[1].strip() in ("evet", "yes", "1"); continue
            if head and low.startswith("ref:"):
                refs.append(line.split(":", 1)[1].strip()); continue
            if head and low.startswith("boyut:"):
                boyut = line.split(":", 1)[1].strip(); continue
            if head and low.startswith("adet:"):
                adet = int("".join(c for c in line.split(":", 1)[1] if c.isdigit()) or 1); continue
            if head and low.startswith("modeller:"):
                listing = True; continue
            head = False
            body_lines.append(line)
        text = "\n".join(body_lines).strip()
        base = IMG_MODELS if image else MODELS
        models = ([chosen] if chosen else []) + [m for m in base if m != chosen]
        result, used, err = None, None, []
        if listing and KEY:
            try:
                result, used = list_image_models(), "ListModels"
            except Exception as e:  # noqa
                err.append(f"ListModels: {e}")
            models = []
        cf = bool(chosen and chosen.startswith("@cf/"))
        if not KEY and not cf:
            err.append("GEMINI_API_KEY yok (GitHub Secrets)")
        for m in (models[:1] if cf else models) if (KEY or cf) else []:
            try:
                if m.startswith("@cf/"):
                    result, ver = ask_cf(m, text, refs, p.stem, boyut, adet)
                else:
                    result, ver = ask(m, text, refs, image, p.stem)
                used = f"{m} -> {ver}"
                break
            except urllib.error.HTTPError as e:
                err.append(f"{m}: HTTP {e.code} {e.read()[:900].decode(errors='replace')}")
            except Exception as e:  # noqa
                err.append(f"{m}: {e}")
            time.sleep(2)
        stamp = time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime())
        if result is None:
            body = f"<!-- HATA {stamp} -->\n" + "\n".join(err) + "\n"
        else:
            body = f"<!-- model: {used} · {stamp} -->\n{result}\n"
        _cft = os.environ.get("CF_API_TOKEN", "")
        if (KEY and KEY in body) or (_cft and _cft in body):
            body = "<!-- anahtar ciktida gecti, silindi -->\n"
        (OUT / p.name).write_text(body, encoding="utf-8")
        print(p.name, "->", "HATA" if result is None else used)


if __name__ == "__main__":
    sys.exit(main())
