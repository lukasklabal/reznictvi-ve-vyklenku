#!/usr/bin/env python3
"""Skutečné fotky prodejny pro web (prosinec 2026, fotil Lukáš Klabal).

Z originálů v zdroj/foto-raw/ (složka není v gitu, čísla souborů jsou čísla
fotek, jak je poslal Lukáš) vyřízne výřezy podle tabulky FOTKY, převede barvy
z Display P3 do sRGB a uloží každou šířku jako AVIF i WebP do img/w/f/.
Zároveň spočítá rozmazaný náhled (24 px, base64), který se ukáže, než fotka
dojede, a přepíše ho v index.html u prvku s data-lq="jméno".

  python3 tools/build_photos.py              # fotky + náhledy v index.html
  python3 tools/build_photos.py --lqip       # jen rozmazané náhledy v index.html
  python3 tools/build_photos.py --preview D  # jen kontrolní arch výřezů do složky D
  python3 tools/build_photos.py --jen a,b    # jen vybrané fotky (podle názvu v tabulce FOTKY)

Fotka 16 (malá venkovní) se nepoužívá, je příliš malá a nekvalitní.
"""
import base64, os, re, subprocess, sys, tempfile, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'zdroj', 'foto-raw')
OUT = os.path.join(ROOT, 'img', 'w', 'f')
SRGB = '/System/Library/ColorSync/Profiles/sRGB Profile.icc'

# jméno: (soubor, výřez (x, y, šířka, výška) jako podíl originálu nebo None, šířky v px)
FOTKY = {
    # úvod: pult zepředu s býkem na zdi; na telefonu svislý výřez s býkem a tabulí
    'pult':       ('4.jpeg',  None,                          [960, 1440, 1920, 2560]),
    'pult-tel':   ('4.jpeg',  (0.38, 0.0, 0.3164, 1.0),   [720, 1080]),
    # drobné fotky ve výroku
    # uzeniny: cenovky s původem salámů a prasátko na šunce
    'uzeniny':    ('9.jpeg',  (0.07, 0.17, 0.3736, 0.83),        [600, 900, 1200]),
    'prase':      ('14.jpeg', (0.17, 0.111, 0.5, 0.889),    [360, 560]),
    # kontakt: výloha z ulice
    'vyloha':     ('17.png',  (0.0, 0.357, 0.4957, 0.533),   [640, 960, 1400]),
    # prodejna: podloubí
    'a-pult':     ('1.jpeg',  None,                          [800, 1200, 1800, 2400]),
    'a-maso':     ('7.jpeg',  None,                          [800, 1200, 1800, 2400]),
    'a-vaha':     ('8.jpeg',  None,                          [800, 1200, 1800, 2400]),
    'a-sunka':    ('13.jpeg', None,                          [800, 1200, 1800, 2400]),
    'a-uzene':    ('11.jpeg', None,                          [800, 1200, 1800, 2400]),
    'a-chleba':   ('10.jpeg', (0.0, 0.08, 1.0, 0.84),        [600, 900, 1200, 1600]),
    'a-dekujeme': ('12.jpeg', None,                          [800, 1200, 1800, 2400]),
}

AVIF_Q, WEBP_Q = 50, 74


def run(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def size(path):
    w, h = subprocess.run(['magick', 'identify', '-format', '%w %h', path + '[0]'],
                          check=True, capture_output=True, text=True).stdout.split()
    return int(w), int(h)


def master(name, tmp):
    """Výřez v plném rozlišení, v sRGB a bez metadat."""
    fn, crop, _ = FOTKY[name]
    src = os.path.join(SRC, fn)
    w, h = size(src)
    args = ['magick', src, '-auto-orient']
    has_icc = subprocess.run(['magick', 'identify', '-format', '%[profile:icc]', src + '[0]'],
                             capture_output=True, text=True).stdout.strip()
    if has_icc:
        args += ['-profile', SRGB]
    if crop:
        x, y, cw, ch = crop
        args += ['-crop', f'{round(cw * w)}x{round(ch * h)}+{round(x * w)}+{round(y * h)}', '+repage']
    out = os.path.join(tmp, name + '.png')
    run(*args, '-strip', out)
    return out


def encode(png, name, width):
    base = os.path.join(OUT, f'{name}-{width}')
    small = base + '.tmp.png'
    run('magick', png, '-filter', 'Lanczos', '-resize', f'{width}x', '-unsharp', '0x0.6+0.5+0.02', small)
    run('magick', small, '-quality', str(AVIF_Q), base + '.avif')
    run('cwebp', '-quiet', '-q', str(WEBP_Q), '-m', '6', '-sharp_yuv', small, '-o', base + '.webp')
    os.remove(small)
    return os.path.getsize(base + '.avif'), os.path.getsize(base + '.webp')


def lqip(png):
    """Rozmazaný náhled: 24px WebP v SVG s Gaussovým rozostřením (okraje zůstanou plné).
    Je zakódovaný tak, aby šel do CSS url() bez uvozovek a závorek."""
    tmp = png + '.lq.webp'
    run('magick', png, '-resize', '24x', '-quality', '50', tmp)
    w, h = size(tmp)
    data = base64.b64encode(open(tmp, 'rb').read()).decode()
    os.remove(tmp)
    svg = (f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {w} {h}' preserveAspectRatio='none'>"
           f"<filter id='b' x='0' y='0' width='1' height='1' color-interpolation-filters='sRGB'>"
           f"<feGaussianBlur stdDeviation='1.1'/><feComponentTransfer><feFuncA type='discrete' tableValues='1 1'/></feComponentTransfer></filter>"
           f"<image width='{w}' height='{h}' preserveAspectRatio='none' filter='url(%23b)' href='data:image/webp;base64,{data}'/></svg>")
    return 'data:image/svg+xml,' + urllib.parse.quote(svg, safe="/:=,;+%")


def main():
    tmp = tempfile.mkdtemp(prefix='foto-')
    if '--preview' in sys.argv:
        dest = sys.argv[sys.argv.index('--preview') + 1]
        os.makedirs(dest, exist_ok=True)
        for name in FOTKY:
            png = master(name, tmp)
            run('magick', png, '-resize', '900x900>', os.path.join(dest, name + '.jpg'))
            print(name, size(png))
        return
    only_lq = '--lqip' in sys.argv
    # --jen pult,vyloha: zpracuje jen vybrané fotky
    only = set(sys.argv[sys.argv.index('--jen') + 1].split(',')) if '--jen' in sys.argv else None
    os.makedirs(OUT, exist_ok=True)
    html_path = os.path.join(ROOT, 'index.html')
    html = open(html_path, encoding='utf-8').read()
    total = 0
    for name, (_, _, widths) in FOTKY.items():
        if only and name not in only:
            continue
        png = master(name, tmp)
        mw, _ = size(png)
        line = []
        for width in ([] if only_lq else widths):
            if width > mw:
                print(f'  ! {name}: šířka {width} je větší než výřez ({mw} px)')
            a, w = encode(png, name, width)
            total += a
            line.append(f'{width}: {a // 1024}/{w // 1024} kB')
        lq = lqip(png)
        html, n = re.subn(r'(data-lq="' + re.escape(name) + r'"[^>]*?--lq:url\()[^)]*(\))', lambda m: m.group(1) + lq + m.group(2), html)
        print(f'{name:12} {"  ".join(line)}  (AVIF/WebP){"" if n else "  · v index.html bez data-lq"}')
    open(html_path, 'w', encoding='utf-8').write(html)
    print(f'AVIF celkem {total // 1024} kB')


if __name__ == '__main__':
    main()
