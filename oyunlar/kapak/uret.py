#!/usr/bin/env python3
"""Masa Games kapak/ikon uretici.  Kullanim: python3 uret.py [oyun ...]  -> svg/ + PNG'ler + onizleme.png
Aile sablonu (ortak): ahsap cerceve, Rubik 800 baslik (altin), alt sag kosede "Masa Games" imzasi, isin demeti.
Her oyunun rengi oyun masasiyla ayni; ana sahne oyuna ozel (scene_*).
Yazi: Rubik 800 (ortak/font, OFL) -> SVG path'e cevrilir. Gerekli: fonttools + brotli (woff2), rsvg-convert, Pillow."""
import math, os, random, re, subprocess, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

HERE = os.path.dirname(os.path.abspath(__file__))
FD = os.path.join(HERE, '..', 'ortak', 'font')
FONTS = [TTFont(os.path.join(FD, f'rubik-{n}-800-normal.woff2')) for n in ('latin', 'latin-ext')]
FS = [(f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm) for f in FONTS]
CAP = 0.70   # Rubik cap yuksekligi / em

# R19: Pişti basligi oyunun kendi logosundan gelir (tek kaynak: pisti/logo.svg).
# Okey basligi da kendi logosundan gelir (tek kaynak: duz-okey/logo.svg).
PISTI_LOGO_PATH = os.path.join(HERE, '..', 'pisti', 'logo.svg')
OKEY_LOGO_PATH = os.path.join(HERE, '..', 'duz-okey', 'logo.svg')

def logo_oku(yol):
    s = open(yol, encoding='utf-8').read()
    m = re.search(r'<svg\b([^>]*)>(.*)</svg>', s, re.S)
    attrs, inner = m.group(1), m.group(2)
    def attr(name, default):
        mm = re.search(name + r'="([^"]+)"', attrs)
        return float(mm.group(1)) if mm else default
    return dict(inner=inner, w=attr('width', 256), cap=attr('data-cap', 70), padtop=attr('data-padtop', 10))

def logo_svg(L, tsz, cx, base):
    """Logoyu baslik yuksekligine olcekle, cap cizgisi base'e otursun."""
    k = CAP*tsz/L['cap']
    tx = cx - L['w']/2*k; ty = base - (L['padtop'] + L['cap'])*k
    return f'<g transform="translate({tx:.2f},{ty:.2f}) scale({k:.5f})">{L["inner"]}</g>'

def pisti_logo():
    return logo_oku(PISTI_LOGO_PATH)

def pisti_logo_svg(tsz, cx, base):
    return logo_svg(pisti_logo(), tsz, cx, base)

def okey_logo():
    return logo_oku(OKEY_LOGO_PATH)

def okey_logo_svg(tsz, cx, base):
    return logo_svg(okey_logo(), tsz, cx, base)

def text_path(txt, size, track=0.0):
    """-> (d, width). baseline y=0, x=0 sol, y asagi."""
    x = 0; parts = []
    for ch in txt:
        for gs, cm, upm in FS:
            if ord(ch) in cm:
                g = cm[ord(ch)]; k = size/upm
                p = SVGPathPen(gs); gs[g].draw(TransformPen(p, (k, 0, 0, -k, x, 0)))
                parts.append(p.getCommands())
                x += gs[g].width*k + track*size
                break
        else:
            raise KeyError(ch)
    return ' '.join(parts), x - track*size

def label(txt, x, y, size, fill, anchor='middle', extra=''):
    d, w = text_path(txt, size)
    if anchor == 'middle': x -= w/2
    elif anchor == 'end': x -= w
    return f'<path d="{d}" fill="{fill}" transform="translate({x:.2f},{y:.2f})" {extra}/>'

def ctext(txt, cx, cy, size, fill, extra=''):
    """yatay + cap-yuksekligine gore dikey ortali"""
    return label(txt, cx, cy + CAP*size/2, size, fill, 'middle', extra)

# ---------------- oyun tanimlari ----------------
GAMES = {
 'pisti':     dict(title='Pişti',      bg=('#74e47c', '#2bb152', '#0b6935'), ray='#f4ffd2', spark='#fff7b0'),
 'okey':      dict(title='Okey',       bg=('#2f8c5e', '#0f5b3b', '#042a1b'), ray='#c8ffe0', spark='#e8ffd8'),
 'okey101':   dict(title='101 Okey',   bg=('#c4384f', '#7e1229', '#2f040f'), ray='#ffd0b8', spark='#ffe2b0'),
 'batak':     dict(title='Batak',      bg=('#4776d8', '#183c9c', '#061336'), ray='#d6e8ff', spark='#e4f1ff'),
 'pisyedili': dict(title='Pis Yedili', bg=('#bb6ef5', '#6b2cba', '#25085a'), ray='#ffd0f0', spark='#ffc0ee'),
}
FORMATS = [  # ad, W, H, mod
 ('ikon_512', 512, 512, 'icon'), ('kapak_800x470', 800, 470, 'cover'), ('itch_630x500', 630, 500, 'itch'),
 ('kare_512', 512, 512, 'square'), ('kare_800', 800, 800, 'square'), ('dikey_1080x1920', 1080, 1920, 'tall'), ('yatay_1920x1080', 1920, 1080, 'wide'),
]
RED, BLK = '#d9232b', '#17171f'
TITLE_CAPFRAC = dict(cover=.155, itch=.14, square=.14, tall=.07, wide=.155)
TITLE_MAXW = dict(cover=.74, itch=.84, square=.84, tall=.90, wide=.72)

SUIT = {
 'h': 'M50 90 C22 66 5 48 5 30 C5 16 16 7 28 7 C38 7 46 13 50 22 C54 13 62 7 72 7 C84 7 95 16 95 30 C95 48 78 66 50 90 Z',
 'd': 'M50 3 C60 24 76 38 92 50 C76 62 60 76 50 97 C40 76 24 62 8 50 C24 38 40 24 50 3 Z',
 's': 'M50 4 C58 24 94 42 94 63 C94 77 84 85 73 85 C64 85 56 81 52 73 C53 85 57 92 66 97 L34 97 C43 92 47 85 48 73 C44 81 36 85 27 85 C16 85 6 77 6 63 C6 42 42 24 50 4 Z',
 'c': 'M50 4 C63 4 72 13 72 25 C72 31 70 36 66 41 C69 40 72 39 75 39 C88 39 96 48 96 59 C96 70 88 79 75 79 C65 79 57 74 53 67 C54 81 57 90 66 97 L34 97 C43 90 46 81 47 67 C43 74 35 79 25 79 C12 79 4 70 4 59 C4 48 12 39 25 39 C28 39 31 40 34 41 C30 36 28 31 28 25 C28 13 37 4 50 4 Z',
}
def sc(s): return RED if s in 'hd' else BLK
def suit(s, cx, cy, size, fill=None, extra=''):
    k = size/100
    return f'<path d="{SUIT[s]}" fill="{fill or sc(s)}" transform="translate({cx-50*k:.2f},{cy-50*k:.2f}) scale({k:.4f})" {extra}/>'

def G(x, y, rot=0, s=1, inner='', extra=''):
    return f'<g transform="translate({x:.2f},{y:.2f}) rotate({rot}) scale({s:.4f})" {extra}>{inner}</g>'

def star4(cx, cy, r, op=1, col='#fff'):
    q = r*0.14
    return (f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r*1.1:.1f}" fill="url(#glow)" opacity="{op*.5:.2f}"/>'
            f'<path d="M{cx:.1f} {cy-r:.1f} Q{cx+q:.1f} {cy-q:.1f} {cx+r:.1f} {cy:.1f} Q{cx+q:.1f} {cy+q:.1f} {cx:.1f} {cy+r:.1f} Q{cx-q:.1f} {cy+q:.1f} {cx-r:.1f} {cy:.1f} Q{cx-q:.1f} {cy-q:.1f} {cx:.1f} {cy-r:.1f}Z" fill="{col}" opacity="{op:.2f}"/>')

def starN(cx, cy, r, n, inner, fill, stroke=None, sw=0, rot=-90):
    pts = []
    for i in range(n*2):
        a = math.radians(rot) + math.pi*i/n; rr = r if i % 2 == 0 else r*inner
        pts.append(f'{cx+rr*math.cos(a):.1f},{cy+rr*math.sin(a):.1f}')
    st = f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"' if stroke else ''
    return f'<polygon points="{" ".join(pts)}" fill="{fill}"{st}/>'

DEFS = '''
<linearGradient id="cardg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#efe8d4"/></linearGradient>
<linearGradient id="tileg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf3"/><stop offset="1" stop-color="#eadfbd"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbc4"/><stop offset=".42" stop-color="#ffd62e"/><stop offset="1" stop-color="#ff9a08"/></linearGradient>
<linearGradient id="woodL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d9a0"/><stop offset=".45" stop-color="#e0a85c"/><stop offset="1" stop-color="#b87c36"/></linearGradient>
<linearGradient id="woodD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5634"/><stop offset=".45" stop-color="#55301a"/><stop offset="1" stop-color="#2c160a"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="redface" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#ff6a52"/><stop offset="1" stop-color="#b3101c"/></radialGradient>
<radialGradient id="navyface" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#3f6fe0"/><stop offset="1" stop-color="#0c1f5c"/></radialGradient>
<radialGradient id="purpface" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#e7b0ff"/><stop offset="1" stop-color="#6a1fb4"/></radialGradient>
<filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur in="SourceAlpha" stdDeviation="7"/><feOffset dy="10" result="b"/><feFlood flood-color="#000" flood-opacity=".38"/><feComposite in2="b" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="tsh" x="-20%" y="-20%" width="140%" height="170%"><feGaussianBlur in="SourceAlpha" stdDeviation="4"/><feOffset dy="7" result="b"/><feFlood flood-color="#000" flood-opacity=".45"/><feComposite in2="b" operator="in"/></filter>
<filter id="blur8"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="blur16"><feGaussianBlur stdDeviation="16"/></filter>
'''

# ---------------- kartlar (merkez orijinli 200x280) ----------------
def jack_figure(s):
    """cift uclu vale figuresi (kendi cizimimiz): ust yari + 180 derece donmus alt yari"""
    c = sc(s)
    top = (
        '<path d="M-46 0 L-40 -30 L-14 -40 L14 -40 L40 -30 L46 0 Z" fill="#2f66d0" stroke="#1b2a55" stroke-width="2.5"/>'
        '<path d="M0 -40 L14 -40 L40 -30 L46 0 L0 0 Z" fill="#d9232b"/>'
        '<path d="M-46 -12 L46 -12 L46 -5 L-46 -5 Z" fill="#f2b01e"/>'
        '<rect x="-7" y="-48" width="14" height="12" rx="3" fill="#e9b88a"/>'
        '<ellipse cx="0" cy="-60" rx="23" ry="24" fill="#5a2f12"/>'
        '<circle cx="0" cy="-58" r="17" fill="#f7cfa4" stroke="#7a4a2b" stroke-width="2"/>'
        '<circle cx="-6.5" cy="-61" r="2.4" fill="#222"/><circle cx="6.5" cy="-61" r="2.4" fill="#222"/>'
        '<path d="M-8 -52 Q0 -48 8 -52 Q0 -55 -8 -52Z" fill="#5a2f12"/>'
        '<path d="M-5 -47 Q0 -44 5 -47" stroke="#9a3a2a" stroke-width="2" fill="none" stroke-linecap="round"/>'
        f'<ellipse cx="0" cy="-77" rx="27" ry="10" fill="{c if s in "hd" else "#2f66d0"}" stroke="#1b2a55" stroke-width="2.5"/>'
        f'<path d="M12 -80 Q34 -94 44 -108" stroke="#f2b01e" stroke-width="5" fill="none" stroke-linecap="round"/>')
    return f'<g>{top}</g><g transform="rotate(180)">{top}</g>'

def card_front(rank, s):
    c = sc(s); o = []
    o.append('<rect x="-100" y="-140" width="200" height="280" rx="20" fill="url(#cardg)" stroke="#cfc6b0" stroke-width="3"/>')
    for sx in (-70, 70):
        o.append(f'<g transform="translate({sx},-98)">{ctext(rank, 0, 0, 58 if len(rank) == 1 else 46, c)}{suit(s, 0, 40, 34)}</g>')
    if rank == '7':
        for (x, y) in [(-31,-72),(31,-72),(-31,0),(31,0),(-31,72),(31,72),(0,-36)]:
            o.append(suit(s, x, y, 46))
    elif rank == 'J':
        o.append(f'<rect x="-56" y="-100" width="112" height="200" rx="10" fill="#fff4d6" stroke="{c}" stroke-width="3"/>')
        o.append('<clipPath id="jc"><rect x="-56" y="-100" width="112" height="200" rx="10"/></clipPath>')
        o.append(f'<g clip-path="url(#jc)">{jack_figure(s)}</g>')
        o.append(f'<line x1="-56" y1="0" x2="56" y2="0" stroke="{c}" stroke-width="2"/>')
    elif rank in 'QK':
        o.append(f'<rect x="-52" y="-92" width="104" height="184" rx="10" fill="#fff4d6" stroke="{c}" stroke-width="3"/>')
        o.append(ctext(rank, 0, 22, 100, c)); o.append(suit(s, 0, 64, 32)); o.append(suit(s, 0, -66, 28))
    elif rank == 'A':
        o.append(suit(s, 0, 4, 130))
    else:
        o.append(suit(s, 0, 4, 100))
    return ''.join(o)

def card_back():
    o = ['<rect x="-100" y="-140" width="200" height="280" rx="20" fill="#fffdf6" stroke="#cfc6b0" stroke-width="3"/>',
         '<rect x="-86" y="-126" width="172" height="252" rx="12" fill="#d3222d"/>',
         '<clipPath id="bk"><rect x="-86" y="-126" width="172" height="252" rx="12"/></clipPath><g clip-path="url(#bk)" stroke="#ff8f8f" stroke-width="3" opacity=".55">']
    for i in range(-10, 11):
        o.append(f'<line x1="{i*26-300}" y1="-300" x2="{i*26+300}" y2="300"/><line x1="{i*26+300}" y1="-300" x2="{i*26-300}" y2="300"/>')
    o.append('</g><rect x="-86" y="-126" width="172" height="252" rx="12" fill="none" stroke="#fffdf6" stroke-width="5"/>')
    o.append('<ellipse cx="0" cy="0" rx="40" ry="56" fill="#b3141f" stroke="#fffdf6" stroke-width="5"/>')
    o.append(suit('d', 0, 0, 44, '#fffdf6'))
    return ''.join(o)

def big7_card(s='h'):
    """Pis Yedili ana karti: dev rakam 7"""
    c = sc(s); o = ['<rect x="-100" y="-140" width="200" height="280" rx="20" fill="url(#cardg)" stroke="#cfc6b0" stroke-width="3"/>',
                    f'<rect x="-84" y="-124" width="168" height="248" rx="12" fill="none" stroke="{c}" stroke-width="3" opacity=".55"/>']
    for sx, rot in ((-68, 0), (68, 180)):
        o.append(f'<g transform="translate({sx},-92) rotate({rot})">{ctext("7", 0, 0, 46, c)}{suit(s, 0, 34, 26)}</g>')
    d, w = text_path('7', 250)
    o.append(f'<path d="{d}" transform="translate({-w/2:.1f},{CAP*250/2+2:.1f})" fill="{c}" stroke="#7a0b14" stroke-width="5" stroke-linejoin="round"/>')
    o.append(f'<path d="{d}" transform="translate({-w/2:.1f},{CAP*250/2+2:.1f})" fill="none" stroke="#fff" stroke-width="2" opacity=".35"/>')
    return ''.join(o)

# ---------------- taslar / istaka ----------------
def tile(num, col, kind=None):
    o = ['<rect x="-85" y="-120" width="170" height="250" rx="22" fill="#b79a62"/>',
         '<rect x="-85" y="-120" width="170" height="238" rx="22" fill="url(#tileg)" stroke="#a88c58" stroke-width="3"/>',
         '<rect x="-72" y="-108" width="144" height="214" rx="14" fill="none" stroke="#e5d6ae" stroke-width="3"/>']
    o.append(ctext(str(num), 0, -8, 150 if num < 10 else 120, col, 'stroke="#fff" stroke-width="0"'))
    o.append(f'<circle cx="0" cy="70" r="17" fill="none" stroke="{col}" stroke-width="9"/>')
    return ''.join(o)

def wood_grain(x, y, w, h, n, col='#4a2208', op=.28, sw=2):
    o = []
    rnd = random.Random(int(w*7+h))
    for i in range(n):
        yy = y + h*(0.15 + 0.7*i/max(1, n-1)) + rnd.uniform(-2, 2)
        a = rnd.uniform(-h*.05, h*.05)
        o.append(f'<path d="M{x+h*.3:.1f} {yy:.1f} Q{x+w*.5:.1f} {yy+a:.1f} {x+w-h*.3:.1f} {yy-a*.5:.1f}" stroke="{col}" stroke-width="{sw}" fill="none" opacity="{op}"/>')
    return ''.join(o)

def rack(tiles, k, dark=False, pitch=None):
    """istaka (yerel orijin: ilk satir tas merkezi y=0). -> (svg, genislik). Tas 170x250*k, plank on yuzde."""
    n = len(tiles); pitch = pitch or 174*k; endw = 36*k
    rw = n*pitch + 2*endw
    wood = 'woodD' if dark else 'woodL'; ed = '#1d0d04' if dark else '#5a2c0b'
    top = 90*k; ph = 90*k
    o = [f'<rect x="{-rw/2:.1f}" y="{top+ph*.35:.1f}" width="{rw:.1f}" height="{ph:.1f}" rx="{26*k:.1f}" fill="#000" opacity=".42" filter="url(#blur8)"/>']
    o.append(f'<rect x="{-rw/2+endw:.1f}" y="{top-26*k:.1f}" width="{rw-2*endw:.1f}" height="{40*k:.1f}" fill="{"#3b1f10" if dark else "#c9954f"}"/>')
    for i, t in enumerate(tiles):
        if t is None: continue
        x = (i-(n-1)/2)*pitch
        o.append(f'<g transform="translate({x:.1f},0) scale({k:.4f})"><g filter="url(#sh)">{tile(*t)}</g></g>')
    o.append(f'<rect x="{-rw/2:.1f}" y="{top:.1f}" width="{rw:.1f}" height="{ph:.1f}" rx="{24*k:.1f}" fill="url(#{wood})" stroke="{ed}" stroke-width="{max(3,5*k):.1f}"/>')
    o.append(f'<rect x="{-rw/2+12*k:.1f}" y="{top+8*k:.1f}" width="{rw-24*k:.1f}" height="{14*k:.1f}" rx="{7*k:.1f}" fill="#fff" opacity="{.16 if dark else .32}"/>')
    o.append(wood_grain(-rw/2, top+20*k, rw, ph-24*k, 4, '#000' if dark else '#6b3410', .3 if dark else .22, max(1.5, 2.4*k)))
    for sx in (-1, 1):   # yan bloklar
        x0 = sx*(rw/2-endw/2)-endw/2
        o.append(f'<rect x="{x0:.1f}" y="{top-34*k:.1f}" width="{endw:.1f}" height="{ph+34*k:.1f}" rx="{14*k:.1f}" fill="url(#{wood})" stroke="{ed}" stroke-width="{max(3,5*k):.1f}"/>')
        o.append(f'<rect x="{x0+5*k:.1f}" y="{top-28*k:.1f}" width="{endw-10*k:.1f}" height="{10*k:.1f}" rx="{5*k:.1f}" fill="#fff" opacity="{.16 if dark else .3}"/>')
    if dark:   # altin pul / perde
        o.append(f'<rect x="{-rw/2+8*k:.1f}" y="{top+ph-24*k:.1f}" width="{rw-16*k:.1f}" height="{5*k:.1f}" rx="{2.5*k:.1f}" fill="#f2b01e"/>')
        for sx in (-1, 1):
            o.append(f'<circle cx="{sx*(rw/2-endw/2):.1f}" cy="{top+ph*.52:.1f}" r="{7*k:.1f}" fill="url(#gold)" stroke="#5a3a08" stroke-width="{max(1.5,2*k):.1f}"/>')
    return ''.join(o), rw

# ---------------- rozetler ----------------
OUT = '#3a1b06'
def medal(cx, cy, D, face, inner=None, n=18):
    """tirtikli altin rozet + yuz (gradient id) ; icerik cagirandan"""
    R = D/2; pts = []
    for i in range(n*2):
        a = math.pi*i/n - math.pi/2; r = R if i % 2 == 0 else R*0.9
        pts.append(f'{cx+r*math.cos(a):.1f},{cy+r*math.sin(a):.1f}')
    sw = D*0.035
    P = " ".join(pts)
    o = f'<polygon points="{P}" fill="#2b1203" stroke="#2b1203" stroke-width="{sw:.1f}" stroke-linejoin="round" transform="translate(0,{D*.02:.1f})" opacity=".9"/>'
    o += f'<polygon points="{P}" fill="#ffc21a" stroke="#4a2208" stroke-width="{sw:.1f}" stroke-linejoin="round"/>'
    o += f'<polygon points="{P}" fill="url(#gold)"/>'
    o += f'<circle cx="{cx}" cy="{cy}" r="{R*0.76:.1f}" fill="url(#{face})" stroke="#7a4a08" stroke-width="{D*.012:.1f}"/>'
    o += f'<path d="M{cx-R*.6:.1f} {cy-R*.28:.1f} A{R*.68:.1f} {R*.68:.1f} 0 0 1 {cx+R*.4:.1f} {cy-R*.55:.1f}" stroke="#fff" stroke-width="{D*.02:.1f}" fill="none" opacity=".35" stroke-linecap="round"/>'
    return o

def outlined_text(txt, cx, cy, size, fill='url(#gold)', bw=None):
    d, w = text_path(txt, size); bw = bw or size*0.2
    t = f'transform="translate({cx-w/2:.2f},{cy+CAP*size/2:.2f})"'
    t9 = f'transform="translate({cx-w/2:.2f},{cy+CAP*size/2+size*.06:.2f})"'
    return (f'<path d="{d}" {t9} fill="#2b1203" stroke="#2b1203" stroke-width="{bw:.1f}" stroke-linejoin="round"/>'
            f'<path d="{d}" {t} fill="#4a2208" stroke="#4a2208" stroke-width="{bw:.1f}" stroke-linejoin="round"/>'
            f'<path d="{d}" {t} fill="{fill}"/>')

def badge101(cx, cy, D):
    _, w0 = text_path('101', 100)
    fs = 0.64*D/w0*100
    return medal(cx, cy, D, 'redface') + outlined_text('101', cx, cy, fs, bw=fs*0.16)

# ---------------- SAHNELER: (svg, genislik, yukseklik); orijin = merkez ----------------
def scene_okey(wide):
    k = 1.08 if wide else 1.12
    tiles = [(5,'#e0302a'),(6,'#e0302a'),(7,'#e0302a'),(8,'#e0302a')]
    rsv, rw = rack(tiles, k)
    gk = k*1.02; gw = 170*gk; gap = 70*k
    if wide:
        tot = rw+gap+gw; rx = -tot/2+rw/2; gx = tot/2-gw/2; ry = -25*k; gy = ry
        W, H = tot+60, 330*k+40
    else:
        rx = 0; ry = 200; gx = 0; gy = -170
        W, H = rw+80, 900
    o = []
    # gosterge: kendi mini istakasi + parilti
    gs_, gww = rack([(4,'#1f6fe0')], gk)
    o.append(f'<circle cx="{gx:.0f}" cy="{gy:.0f}" r="{190*gk:.0f}" fill="url(#glow)" opacity=".7"/>')
    o.append(starN(gx, gy, 215*gk, 14, .62, '#fff7a8', None, 0).replace('<polygon', '<polygon opacity=".30"'))
    o.append(G(gx, gy, 6, 1, gs_))
    o.append(G(rx, ry, 0, 1, rsv))
    return ''.join(o), W, H

def scene_101(wide):
    # koyu ceviz istaka (2 satir) + altin 101 rozeti
    rows = [[(4,'#1f6fe0'),(5,'#1f6fe0'),(6,'#1f6fe0'),(7,'#1f6fe0')],
            [(9,'#e0302a'),(9,'#f2a900'),(9,'#1b1b22'),(9,'#1f6fe0')]]
    k = 0.92 if wide else 0.86
    r1, rw = rack(rows[0], k, True); r2, _ = rack(rows[1], k, True)
    rowh = 296*k
    if wide:
        D = 520; gap = 40; tot = D+gap+rw
        bx = -tot/2+D/2; rx = tot/2-rw/2
        o = [f'<circle cx="{bx:.0f}" cy="0" r="{D*.8:.0f}" fill="url(#glow)" opacity=".55"/>', badge101(bx, 0, D),
             G(rx, -rowh/2+20*k-10, 0, 1, r1), G(rx, rowh/2+20*k+10, 0, 1, r2)]
        return ''.join(o), tot+60, 640
    D = 380
    o = [f'<circle cx="0" cy="-330" r="{D*.8:.0f}" fill="url(#glow)" opacity=".55"/>', badge101(0, -330, D),
         G(0, 90, 0, 1, r1), G(0, 90+rowh+6, 0, 1, r2)]
    return ''.join(o), rw+120, 900

def scene_batak(wide):
    k = 1.22 if wide else 1.34
    cards = [('10','d'),('Q','s'),('A','s'),('K','s'),('J','h')]
    ang = [-34, -17, 0, 17, 34]; d = 0.8*280*k
    py = 250 if wide else 330
    o = []
    for idx in [0, 4, 1, 3, 2]:
        cd = cards[idx]
        o.append(f'<g transform="translate(0,{py}) rotate({ang[idx]}) translate(0,{-d:.1f}) scale({k:.4f})"><g filter="url(#sh)">{card_front(*cd)}</g></g>')
    # tutma perçini
    o.append(f'<circle cx="0" cy="{py-d*0.34:.0f}" r="{22*k:.0f}" fill="url(#gold)" stroke="#5a3a08" stroke-width="4"/>')
    # koz rozeti (kupa degil: mac) + ihale rozeti
    bx, by, D = (-500, -70, 340) if wide else (-270, -300, 380)
    kz = medal(bx, by, D, 'navyface') + suit('s', bx, by+D*.02, D*.46, '#ffffff', 'stroke="#0c1f5c" stroke-width="6" stroke-linejoin="round"')
    ix, iy, DI = (500, 20, 240) if wide else (270, -260, 270)
    ih = medal(ix, iy, DI, 'redface') + outlined_text('7', ix, iy, DI*.55, 'url(#gold)', DI*.55*0.13)
    o.append(f'<circle cx="{bx}" cy="{by}" r="{D*.7:.0f}" fill="url(#glow)" opacity=".5"/>')
    o.append(kz); o.append(ih)
    return ''.join(o), (1400 if wide else 900), (620 if wide else 900)

def arrow_ring(R, th, col='url(#gold)'):
    """iki yonlu donen ok halkasi (saat yonu)"""
    o = ''
    for base in (-100, 80):
        a0 = math.radians(base+8); a1 = math.radians(base+140)
        x0, y0 = R*math.cos(a0), R*math.sin(a0); x1, y1 = R*math.cos(a1), R*math.sin(a1)
        arc = f'M{x0:.1f} {y0:.1f} A{R} {R} 0 0 1 {x1:.1f} {y1:.1f}'
        # ok ucu (teget yonunde)
        tx, ty = -math.sin(a1), math.cos(a1); nx, ny = math.cos(a1), math.sin(a1)
        hw = th*1.35; hl = th*1.7
        tip = (x1+tx*hl, y1+ty*hl); b1 = (x1+nx*hw, y1+ny*hw); b2 = (x1-nx*hw, y1-ny*hw)
        head = f'M{b1[0]:.1f} {b1[1]:.1f} L{tip[0]:.1f} {tip[1]:.1f} L{b2[0]:.1f} {b2[1]:.1f} Z'
        o += (f'<path d="{arc}" stroke="#2b1203" stroke-width="{th+22}" fill="none" stroke-linecap="round" transform="translate(0,9)" opacity=".9"/>'
              f'<path d="{head}" fill="#2b1203" stroke="#2b1203" stroke-width="20" stroke-linejoin="round" transform="translate(0,9)" opacity=".9"/>'
              f'<path d="{arc}" stroke="#4a2208" stroke-width="{th+16}" fill="none" stroke-linecap="round"/>'
              f'<path d="{head}" fill="#4a2208" stroke="#4a2208" stroke-width="16" stroke-linejoin="round"/>'
              f'<path d="{arc}" stroke="#ffd62e" stroke-width="{th}" fill="none" stroke-linecap="round"/>'
              f'<path d="{head}" fill="#ffd62e"/>'
              f'<path d="{arc}" stroke="#fff6a8" stroke-width="{th*.28:.1f}" fill="none" stroke-linecap="round" opacity=".6" transform="translate(0,{-th*.2:.1f})"/>')
    return o

def scene_pisyedili(wide):
    R = 255 if wide else 330; th = 34
    k = 1.42 if wide else 1.7
    o = [f'<circle cx="0" cy="0" r="{R*1.15:.0f}" fill="#ff7ccc" opacity=".25" filter="url(#blur16)"/>']
    sk = 1.05 if wide else 1.18
    sx, sy = (330, 50) if wide else (250, 240)
    for sgn, s_, rot in ((-1, 's', -26), (1, 'd', 24)):
        o.append(f'<g transform="translate({sgn*sx},{sy}) rotate({rot}) scale({sk:.3f})"><g filter="url(#sh)">{card_front("7", s_)}</g></g>')
    o.append(f'<g>{arrow_ring(R, th)}</g>')
    o.append(f'<g transform="rotate(-6) scale({k:.3f})"><g filter="url(#sh)">{big7_card("h")}</g></g>')
    # hareket cizgileri + konfeti
    rnd = random.Random(7); cols = ['#ffd23a', '#5ce6ff', '#ff9bd8', '#ffffff', '#7dffa8']
    Wn, Hn = (1400, 640) if wide else (900, 900)
    for i in range(26):
        x = rnd.uniform(-Wn/2+30, Wn/2-30); y = rnd.uniform(-Hn/2+30, Hn/2-30)
        if abs(x) < (k*110 if True else 0) and abs(y) < k*150: continue
        c = rnd.choice(cols); r = rnd.uniform(9, 18); a = rnd.uniform(0, 180)
        if i % 3 == 0:   o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r*.7:.0f}" fill="{c}"/>')
        elif i % 3 == 1: o.append(f'<rect x="{x-r:.0f}" y="{y-r*.4:.0f}" width="{r*2:.0f}" height="{r*.8:.0f}" rx="3" fill="{c}" transform="rotate({a:.0f} {x:.0f} {y:.0f})"/>')
        else:            o.append(f'<path d="M{x:.0f} {y-r:.0f} L{x+r:.0f} {y+r*.8:.0f} L{x-r:.0f} {y+r*.8:.0f}Z" fill="{c}" transform="rotate({a:.0f} {x:.0f} {y:.0f})"/>')
    return ''.join(o), Wn, Hn

def burst(cx, cy, D, txt, rot=-10, ts=0.27):
    inner = starN(0, 0, D/2, 14, .74, '#ffd62e', '#4a2208', D*.025) + starN(0, 0, D*.40, 14, .76, '#e0302a', '#7a0b14', D*.015)
    t = outlined_text(txt, 0, 0, D*ts, '#ffffff', D*ts*.16) if txt else ''
    return f'<g transform="translate({cx:.1f},{cy:.1f}) rotate({rot})"><g filter="url(#sh)">{inner}</g>{t}</g>'

def scene_pisti(wide, icon=False):
    k = 1.32 if wide else 1.45
    o = []
    # yerdeki tek kart (J kupa) + ustune inen vale (J maca)
    fx, fy = (-40, 90) if wide else (-60, 175)
    vx, vy = (110, -110) if wide else (90, -130)
    o.append(f'<ellipse cx="{fx+10}" cy="{fy+k*150:.0f}" rx="{k*150:.0f}" ry="{k*30:.0f}" fill="#000" opacity=".25" filter="url(#blur16)"/>')
    o.append(f'<g transform="translate({fx},{fy}) rotate(-8) scale({k:.3f})"><g filter="url(#sh)">{card_front("J","h")}</g></g>')
    # inis izleri
    for i, off in enumerate((-60, -20, 20, 60)):
        x0 = vx+150+off*1.0; y0 = vy-170-abs(off)*.2
        o.append(f'<path d="M{x0+90:.0f} {y0-210:.0f} L{x0+30:.0f} {y0-30:.0f}" stroke="#fff" stroke-width="{7 if i%2 else 11}" stroke-linecap="round" opacity=".55"/>')
    o.append(f'<g transform="translate({vx},{vy}) rotate(17) scale({k:.3f})"><g filter="url(#sh)">{card_front("J","s")}</g></g>')
    bx, by, D = (-430, -120, 340) if wide else (-250, -255, 340)
    o.append(burst(bx, by, D, '!' if icon else 'PİŞTİ!', -10, 0.5 if icon else 0.27))
    if wide:   # sag tarafta kapali deste
        for i in range(3):
            o.append(f'<g transform="translate({470+i*-14},{110+i*-12}) rotate({10+i*4}) scale(1.0)"><g filter="url(#sh)">{card_back()}</g></g>')
    o.append(starN(fx+k*80, fy-k*40, 26, 4, .3, '#fff7b0', None, 0))
    return ''.join(o), (1400 if wide else 900), (640 if wide else 900)

SCENES = dict(pisti=scene_pisti, okey=scene_okey, okey101=scene_101, batak=scene_batak, pisyedili=scene_pisyedili)

# ---------------- cerceve + imza + baslik ----------------
def frame_svg(W, H, f):
    o = []
    sides = {
      'top':    (f'0,0 {W},0 {W-f},{f} {f},{f}', '#efbd78', '#cf9450'),
      'bottom': (f'0,{H} {W},{H} {W-f},{H-f} {f},{H-f}', '#a8652a', '#7e4a1e'),
      'left':   (f'0,0 {f},{f} {f},{H-f} 0,{H}', '#dca25c', '#b97a38'),
      'right':  (f'{W},0 {W-f},{f} {W-f},{H-f} {W},{H}', '#bc7c3a', '#94591f'),
    }
    rnd = random.Random(3)
    for name, (pts, c0, c1) in sides.items():
        o.append(f'<linearGradient id="fr_{name}" x1="0" y1="0" x2="{1 if name in ("top","bottom") else 0}" y2="{0 if name in ("top","bottom") else 1}"><stop offset="0" stop-color="{c0}"/><stop offset="1" stop-color="{c1}"/></linearGradient>')
        o.append(f'<clipPath id="fc_{name}"><polygon points="{pts}"/></clipPath>')
        o.append(f'<polygon points="{pts}" fill="url(#fr_{name})"/>')
        g = []
        if name in ('top', 'bottom'):
            y0 = 0 if name == 'top' else H-f
            for i in range(7):
                y = y0 + f*(0.12 + 0.76*i/6) + rnd.uniform(-1, 1)
                g.append(f'<path d="M0 {y:.1f} Q{W/2:.0f} {y+rnd.uniform(-f*.12,f*.12):.1f} {W} {y+rnd.uniform(-f*.05,f*.05):.1f}" />')
        else:
            x0 = 0 if name == 'left' else W-f
            for i in range(7):
                x = x0 + f*(0.12 + 0.76*i/6) + rnd.uniform(-1, 1)
                g.append(f'<path d="M{x:.1f} 0 Q{x+rnd.uniform(-f*.12,f*.12):.1f} {H/2:.0f} {x+rnd.uniform(-f*.05,f*.05):.1f} {H}" />')
        o.append(f'<g clip-path="url(#fc_{name})" stroke="#5a2c0b" stroke-width="{max(1,f*.035):.1f}" fill="none" opacity=".28">{"".join(g)}</g>')
    # gonye (mitre) cizgileri
    o.append(f'<g stroke="#4a2208" stroke-width="{max(1.5,f*.05):.1f}" opacity=".55"><line x1="0" y1="0" x2="{f}" y2="{f}"/><line x1="{W}" y1="0" x2="{W-f}" y2="{f}"/><line x1="0" y1="{H}" x2="{f}" y2="{H-f}"/><line x1="{W}" y1="{H}" x2="{W-f}" y2="{H-f}"/></g>')
    # dis kenar parlak, ic kenar koyu
    o.append(f'<rect x="{f*.07:.1f}" y="{f*.07:.1f}" width="{W-f*.14:.1f}" height="{H-f*.14:.1f}" fill="none" stroke="#fff0c8" stroke-width="{max(1.5,f*.06):.1f}" opacity=".5"/>')
    o.append(f'<rect x="{f:.1f}" y="{f:.1f}" width="{W-2*f:.1f}" height="{H-2*f:.1f}" fill="none" stroke="#3a1b06" stroke-width="{max(2,f*.1):.1f}"/>')
    o.append(f'<rect x="{f+f*.05:.1f}" y="{f+f*.05:.1f}" width="{W-2*f-f*.1:.1f}" height="{H-2*f-f*.1:.1f}" fill="none" stroke="#ffd9a0" stroke-width="{max(1,f*.03):.1f}" opacity=".35"/>')
    o.append(f'<rect x="0" y="0" width="{W}" height="{H}" fill="none" stroke="#2b1203" stroke-width="{max(2,f*.08):.1f}"/>')
    if f >= 20:
        for (x, y) in ((f/2, f/2), (W-f/2, f/2), (f/2, H-f/2), (W-f/2, H-f/2)):
            o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{f*.17:.1f}" fill="#e8c37a" stroke="#4a2208" stroke-width="{max(1,f*.04):.1f}"/><circle cx="{x-f*.04:.1f}" cy="{y-f*.04:.1f}" r="{f*.06:.1f}" fill="#fff" opacity=".6"/>')
    return ''.join(o)

def title_svg(txt, size, cx, base):
    d, w = text_path(txt, size); bw = size*0.24
    tx = cx - w/2
    t = lambda dy: f'transform="translate({tx:.2f},{base+dy:.2f})"'
    return (f'<path d="{d}" {t(size*.085)} fill="#000" stroke="#000" stroke-width="{bw:.1f}" stroke-linejoin="round" filter="url(#tsh)"/>'
            f'<path d="{d}" {t(size*.085)} fill="#2b1203" stroke="#2b1203" stroke-width="{bw:.1f}" stroke-linejoin="round"/>'
            f'<path d="{d}" {t(0)} fill="#4a2208" stroke="#4a2208" stroke-width="{bw:.1f}" stroke-linejoin="round"/>'
            f'<path d="{d}" {t(0)} fill="url(#gold)"/>'
            f'<path d="{d}" transform="translate({tx+size*.012:.2f},{base+size*.012:.2f})" fill="none" stroke="#fff7bd" stroke-width="{size*.022:.2f}" opacity=".5"/>')

def sig_svg(x_right, base, size):
    d, w = text_path('Masa Games', size)
    tx = x_right - w
    return (f'<path d="{d}" transform="translate({tx:.1f},{base+size*.07:.1f})" fill="#000" stroke="#000" stroke-width="{size*.3:.1f}" stroke-linejoin="round" opacity=".45"/>'
            f'<path d="{d}" transform="translate({tx:.1f},{base:.1f})" fill="#3a1b06" stroke="#3a1b06" stroke-width="{size*.3:.1f}" stroke-linejoin="round"/>'
            f'<path d="{d}" transform="translate({tx:.1f},{base:.1f})" fill="#fff4d6"/>')

def title_size(mode, W, H):
    f = 0.045*min(W, H); iw = W-2*f
    s = TITLE_CAPFRAC[mode]*H/CAP
    wmax = max(text_path(g['title'], 100)[1] for g in GAMES.values())
    return min(s, TITLE_MAXW[mode]*iw/wmax*100)

# ---------------- ana yerlesim ----------------
def build(game, W, H, mode):
    g = GAMES[game]; c0, c1, c2 = g['bg']
    f = 0.045*min(W, H)
    icon = mode == 'icon'
    x0, y0, x1, y1 = f, f, W-f, H-f
    sigsz = 0 if icon else 0.036*min(W, H)*(1.0 if mode != 'tall' else 0.9)
    if icon:
        ttop = y1; tsz = 0
        rb = y1 - 0.02*H
    else:
        tsz = title_size(mode, W, H)
        bottom_reserve = 0.075*H if mode == 'tall' else 0
        band = sigsz*1.5
        base = y1 - band - bottom_reserve - 0.012*H - 0.10*tsz
        ttop = base - CAP*tsz
        rb = ttop - 0.012*H + (0.02*H if mode in ('cover', 'wide', 'itch') else 0)
    rt = y0 + 0.02*H
    if not icon and mode in ('square','tall'): rb -= 0.03*H
    bw_, bh_ = (x1-x0)*0.985, rb-rt
    wide = (bw_/bh_) >= 1.45
    scn = SCENES[game]
    sv, nw, nh = (scn(wide, icon) if game == 'pisti' else scn(wide))
    s = min(bw_/nw, bh_/nh)*0.93
    cx, cy = (x0+x1)/2, (rt+rb)/2
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">', '<defs>', DEFS,
         f'<radialGradient id="bg" gradientUnits="userSpaceOnUse" cx="{cx:.0f}" cy="{cy:.0f}" r="{math.hypot(W,H)*0.62:.0f}"><stop offset="0" stop-color="{c0}"/><stop offset=".5" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></radialGradient>',
         f'<radialGradient id="rayfade" gradientUnits="userSpaceOnUse" cx="{cx:.0f}" cy="{cy:.0f}" r="{math.hypot(W,H)*0.7:.0f}"><stop offset="0" stop-color="{g["ray"]}" stop-opacity=".34"/><stop offset="1" stop-color="{g["ray"]}" stop-opacity="0"/></radialGradient>',
         f'<radialGradient id="vig" gradientUnits="userSpaceOnUse" cx="{W/2}" cy="{H*0.47}" r="{math.hypot(W,H)*0.6:.0f}"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></radialGradient>',
         f'<clipPath id="inner"><rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}"/></clipPath>',
         '</defs>', f'<rect width="{W}" height="{H}" fill="url(#bg)"/>', '<g clip-path="url(#inner)">']
    R = math.hypot(W, H)*1.3; nr = 16; rays = ''
    for i in range(nr):
        a0 = math.radians(i*360/nr - 90); a1 = a0 + math.radians(360/nr/2)
        rays += f'<polygon points="{cx:.1f},{cy:.1f} {cx+R*math.cos(a0):.1f},{cy+R*math.sin(a0):.1f} {cx+R*math.cos(a1):.1f},{cy+R*math.sin(a1):.1f}"/>'
    o.append(f'<g fill="url(#rayfade)">{rays}</g>')
    o.append(f'<circle cx="{cx:.0f}" cy="{cy:.0f}" r="{min(bw_, bh_)*0.62:.0f}" fill="url(#glow)" opacity=".32"/>')
    o.append(f'<g transform="translate({cx:.2f},{cy:.2f}) scale({s:.4f})">{sv}</g>')
    # parlamalar
    big = min(W, H); iw, ih = x1-x0, y1-y0
    sp = [(0.10,0.12,0.045,1),(0.90,0.20,0.055,1),(0.82,0.07,0.025,.9),(0.15,0.44,0.025,.8),(0.94,0.50,0.03,.8),(0.07,0.62,0.03,.8)]
    if wide: sp = [(0.06,0.18,0.06,1),(0.95,0.25,0.07,1),(0.72,0.08,0.03,.9),(0.05,0.62,0.04,.8),(0.95,0.64,0.04,.8),(0.30,0.1,0.03,.8)]
    if icon: sp = sp[:3]
    for (fx, fy, fr, op) in sp:
        o.append(star4(x0+iw*fx, y0+ih*fy, big*fr, op, g['spark']))
    o.append('</g>')
    o.append(f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" fill="url(#vig)"/>')
    if not icon:
        o.append(pisti_logo_svg(tsz, W/2, base) if game == 'pisti' else okey_logo_svg(tsz, W/2, base) if game == 'okey' else title_svg(g['title'], tsz, W/2, base))
        o.append(sig_svg(x1 - 0.022*W - f*.2, y1 - sigsz*0.45, sigsz))
    o.append(frame_svg(W, H, f))
    o.append('</svg>')
    return '\n'.join(o)

def main():
    only = sys.argv[1:]
    os.makedirs(f'{HERE}/svg', exist_ok=True)
    for game in GAMES:
        if only and game not in only: continue
        for (name, W, H, mode) in FORMATS:
            svg = build(game, W, H, mode)
            sp = f'{HERE}/svg/{game}_{name}.svg'; pp = f'{HERE}/{game}_{name}.png'
            open(sp, 'w').write(svg)
            subprocess.run(['rsvg-convert', '-w', str(W), '-h', str(H), sp, '-o', pp], check=True)
    from PIL import Image
    ims = [Image.open(f'{HERE}/{g}_kapak_800x470.png').convert('RGB') for g in GAMES]
    gap = 14; w, h = ims[0].size
    sheet = Image.new('RGB', (len(ims)*(w+gap)+gap, h+2*gap), (24, 24, 28))
    for i, im in enumerate(ims): sheet.paste(im, (gap+i*(w+gap), gap))
    sheet.save(f'{HERE}/onizleme.png')   # optimize yok
main()
