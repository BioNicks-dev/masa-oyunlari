#!/usr/bin/env python3
"""Okey ve 101 Okey logo.svg dosyalarini Lilita One (SIL OFL 1.1) yazi tipinden path'e cevirerek uretir."""
import math, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, '..', 'ortak', 'font', 'LilitaOne-Regular.ttf')
CAP = 70.0
PADTOP = 10.0
TRACK = -0.5
PADX = 16

TT = TTFont(FONT)
GS = TT.getGlyphSet()
CMAP = TT.getBestCmap()
UPM = TT['head'].unitsPerEm
SIZE = CAP / (TT['OS/2'].sCapHeight / UPM)
BASE = PADTOP + CAP


def text_path(txt):
    x = 0.0
    parts = []
    for ch in txt:
        g = CMAP[ord(ch)]
        k = SIZE / UPM
        p = SVGPathPen(GS)
        GS[g].draw(TransformPen(p, (k, 0, 0, -k, x, 0)))
        parts.append(p.getCommands())
        x += GS[g].width * k + TRACK
    return ' '.join(parts), x - TRACK


def yildiz(cx, cy, r):
    q = r * 0.16
    return (f'M{cx:.1f} {cy - r:.1f} Q{cx + q:.1f} {cy - q:.1f} {cx + r:.1f} {cy:.1f} '
            f'Q{cx + q:.1f} {cy + q:.1f} {cx:.1f} {cy + r:.1f} '
            f'Q{cx - q:.1f} {cy + q:.1f} {cx - r:.1f} {cy:.1f} '
            f'Q{cx - q:.1f} {cy - q:.1f} {cx:.1f} {cy - r:.1f}Z')


def logo_yaz(txt, title, aria, gold, outline, yol):
    d, w = text_path(txt)
    W = math.ceil(w + PADX * 2)
    H = 114
    tx, ty = PADX, BASE
    sd = yildiz(22, 101, 7)
    svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="{aria}" data-cap="{CAP:.0f}" data-padtop="{PADTOP:.0f}">
<title>{title}</title>
<defs>
<linearGradient id="{gold}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbc4"/><stop offset="0.42" stop-color="#ffd62e"/><stop offset="1" stop-color="#ff9a08"/></linearGradient>
</defs>
<g opacity="0.38" transform="translate(0,4)"><path d="{d}" transform="translate({tx:.2f},{ty:.2f})" fill="#2b1203"/><path d="{sd}" fill="#2b1203"/></g>
<path d="{d}" transform="translate({tx:.2f},{ty:.2f})" fill="url(#{gold})" stroke="{outline}" stroke-width="5.6" stroke-linejoin="round" paint-order="stroke fill"/>
<path d="{sd}" fill="url(#{gold})" stroke="{outline}" stroke-width="3.2" stroke-linejoin="round"/>
</svg>
'''
    open(yol, 'w', encoding='utf-8').write(svg)
    print(yol, W, H)


if __name__ == '__main__':
    logo_yaz('Okey', 'Okey', 'Okey', 'okeyLogoGold', '#4a2208', os.path.join(HERE, '..', 'duz-okey', 'logo.svg'))
    logo_yaz('101 Okey', '101 Okey', '101 Okey', 'okey101LogoGold', '#3d0714', os.path.join(HERE, '..', 'okey101', 'logo.svg'))
