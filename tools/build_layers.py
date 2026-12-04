"""Fotky vrstev burgeru -> oříznuté WebP + metriky pro js/burger-art.js.
Použití: python3 build_layers.py RAW_DIR PROJECT_ROOT [--test OUT.jpg]
Jednotky: scéna je široká 340 jednotek, 1 jednotka = PX pixelů ve výstupu."""
import sys, os, json, subprocess
from PIL import Image, ImageFilter, ImageChops

RAW, ROOT = sys.argv[1], sys.argv[2]
TEST = sys.argv[sys.argv.index('--test') + 1] if '--test' in sys.argv else None
PX, W, PAD = 2.5, 340, 9          # PAD = místo pod vrstvou na stín
SH = (3.2, 2.4, .42)              # stín: posun dolů, rozostření, krytí (v jednotkách)

# m: top = vršek housky, base = spodek, r = pevný válec, f = plochá vrstva, d = přepadá přes okraj
# w = šířka obsahu, e = poloviční hloubka elipsy podstavy, t = o kolik burger zvedne,
# d = vzdálenost středu podstavy od horního okraje obsahu
CFG = {
    'top:bs':     dict(f='top_bs', m='top', w=272, e=25),
    'top:bb':     dict(f='top_bb', m='top', w=272, e=25, vs=.86),
    'top:bc':     dict(f='top_bc', m='top', w=272, e=25, vs=.88),
    'base:bs':    dict(f='base_bs', m='base', w=266, e=19, vs=.85),
    'base:bb':    dict(f='base_bb', m='base', w=266, e=19, vs=.85),
    'base:bc':    dict(f='base_bc', m='base', w=266, e=19, vs=.85),
    'patty':      dict(f='patty', m='r', w=258, e=19),
    'pork':       dict(f='pork', m='r', w=266, e=20),
    'cheese:sc':  dict(f='cheese_sc', m='d', w=286, t=5, d=20, vs=.7),
    'cheese:se':  dict(f='cheese_se', m='d', w=276, t=6, d=20, vs=.7),
    'cheese:sn':  dict(f='cheese_sn', m='d', w=276, t=6, d=20, vs=.72),
    'cheese:su':  dict(f='cheese_su', m='d', w=282, t=6, d=20, vs=.74),
    'bacon':      dict(f='bacon', m='f', w=300, t=9),
    'ham':        dict(f='ham', m='f', w=288, t=10),
    'chorizo':    dict(f='chorizo', m='f', w=272, t=5),
    'prosciutto': dict(f='prosciutto', m='f', w=290, t=8),
    'lettuce':    dict(f='lettuce', m='f', w=304, t=11),
    'tomato':     dict(f='tomato', m='f', w=270, t=9),
    'onion':      dict(f='onion', m='f', w=268, t=5),
    'caramel':    dict(f='caramel', m='f', w=256, t=10),
    'pickle':     dict(f='pickle', m='f', w=264, t=5),
    'jalapeno':   dict(f='jalapeno', m='f', w=254, t=6),
    'rukola':     dict(f='rukola', m='f', w=300, t=9),
    'avocado':    dict(f='avocado', m='f', w=262, t=8),
    'sauce:ok':   dict(f='sauce_ok', m='d', w=250, t=3, d=18, vs=.72),
    'sauce:oh':   dict(f='sauce_oh', m='d', w=250, t=3, d=18, vs=.72),
    'sauce:om':   dict(f='sauce_om', m='d', w=250, t=3, d=18, vs=.72),
    'sauce:ob':   dict(f='sauce_ob', m='d', w=250, t=3, d=18, vs=.72),
    'sauce:oc':   dict(f='sauce_oc', m='d', w=250, t=3, d=18, vs=.72),
    'egg':        dict(f='egg', m='d', w=276, t=8, d=25, vs=.92),
    'rings':      dict(f='rings', m='f', w=274, t=20),
}

def build(key, c):
    im = Image.open(os.path.join(RAW, c['f'] + '.png')).convert('RGBA')
    a = im.getchannel('A')
    bb = a.point(lambda v: 255 if v > 10 else 0).getbbox()
    im = im.crop(bb)
    cw = round(c['w'] * PX); ch = round(im.height * cw / im.width * c.get('vs', 1))
    im = im.resize((cw, ch), Image.LANCZOS)
    hc = ch / PX                                   # výška obsahu v jednotkách
    m = c['m']
    if m in ('top', 'base', 'r'):
        e = c['e']; t = 0 if m == 'top' else round(hc - 2 * e)
    elif m == 'f':
        t = c['t']; e = (hc - t) / 2
    else:
        t = c['t']; e = hc - c['d']
    t = c.get('t', t)
    Hpx = int(-(-(ch + PAD * PX) // 5) * 5)        # na násobek 5 px, ať je výška v jednotkách po půlce
    H = Hpx / PX
    b = round(e + (Hpx - ch) / PX, 1)
    cv = Image.new('RGBA', (int(W * PX), Hpx), (0, 0, 0, 0))
    x0 = (cv.width - cw) // 2
    cv.paste(im, (x0, 0))
    al = cv.getchannel('A')
    sh = ImageChops.offset(al, 0, round(SH[0] * PX))
    sh.paste(0, (0, 0, cv.width, round(SH[0] * PX)))
    sh = sh.filter(ImageFilter.GaussianBlur(SH[1] * PX)).point(lambda v: int(v * SH[2]))
    out = Image.new('RGBA', cv.size, (20, 8, 4, 0)); out.putalpha(sh)
    out = Image.alpha_composite(out, cv)
    # obrys pro klikání: horní a dolní okraj po sloupcích
    solid = al.point(lambda v: 255 if v > 70 else 0)
    top = H - b; up, dn = [], []
    step = 10
    for x in range(x0, x0 + cw + 1, step):
        col = solid.crop((x, 0, min(x + step, cv.width), Hpx)).getbbox()
        if not col: continue
        xu = round((x + step / 2) / PX)
        up.append((xu, round(col[1] / PX - top))); dn.append((xu, round(col[3] / PX - top)))
    hit = 'M' + 'L'.join(f'{x} {y}' for x, y in up + dn[::-1]) + 'Z'
    name = key.replace(':', '-')
    return dict(key=key, name=name, H=H, t=t, b=b, g=(c['e'] if m == 'base' else 0), hit=hit, img=out, hc=round(hc, 1), e=round(e, 1))

arts = {k: build(k, c) for k, c in CFG.items()}

def stack(keys, scale=1.0):
    """Stejné skládání jako layout() ve skladba.js."""
    base, top, mid = arts[keys[0]], arts[keys[-1]], [arts[k] for k in keys[1:-1]]
    y = base['g']; place = [(base, y - base['b'])]; y += base['t']
    for a in mid: place.append((a, y - a['b'])); y += a['t']
    place.append((top, y - top['b']))
    total = y + (top['H'] - top['b'])
    lo = min(p[1] for p in place)
    Hc = int((total - lo + 6) * PX)
    cv = Image.new('RGBA', (int(W * PX), Hc), (0, 0, 0, 0))
    for a, bot in place:
        ytop = Hc - int((bot - lo) * PX) - a['img'].height
        cv.alpha_composite(a['img'], (0, ytop))
    return cv, total

if TEST:
    sets = [
        ['base:bs', 'patty', 'cheese:sc', 'top:bs'],
        ['base:bs', 'lettuce', 'tomato', 'patty', 'cheese:sc', 'bacon', 'onion', 'sauce:ok', 'top:bs'],
        ['base:bb', 'sauce:om', 'rukola', 'patty', 'cheese:sn', 'caramel', 'prosciutto', 'top:bb'],
        ['base:bc', 'avocado', 'pork', 'cheese:su', 'ham', 'pickle', 'sauce:oh', 'egg', 'top:bc'],
        ['base:bs', 'patty', 'cheese:se', 'patty', 'cheese:sc', 'chorizo', 'jalapeno', 'sauce:oc', 'rings', 'sauce:ob', 'top:bs'],
        ['base:bb', 'sauce:ob', 'patty', 'egg', 'bacon', 'lettuce', 'top:bb'],
    ]
    ims = [stack(s)[0] for s in sets]
    hh = max(i.height for i in ims); gap = 30
    sheet = Image.new('RGB', (sum(i.width for i in ims[:3]) + gap * 4, hh * 2 + gap * 3), (236, 229, 214))
    for n, i in enumerate(ims):
        col, row = n % 3, n // 3
        x = gap + col * (ims[0].width + gap); y = gap + row * (hh + gap) + (hh - i.height)
        sheet.paste(i, (x, y), i)
    sheet.save(TEST, quality=88)
    for k, a in arts.items(): print(f"{k:12} H {a['H']:6} hc {a['hc']:6} t {a['t']:3} b {a['b']:5} e {a['e']:5}")
else:
    od = os.path.join(ROOT, 'img', 'w', 'burger'); os.makedirs(od, exist_ok=True)
    meta = {}
    for k, a in arts.items():
        tmp = os.path.join(RAW, '_' + a['name'] + '.png'); a['img'].save(tmp)
        subprocess.run(['cwebp', '-quiet', '-q', '84', '-alpha_q', '92', '-m', '6', tmp, '-o', os.path.join(od, a['name'] + '.webp')], check=True)
        os.remove(tmp)
        meta[k] = [a['name'], a['H'], a['t'], a['b'], a['g'], a['hit']]
    json.dump(meta, open(os.path.join(RAW, 'meta.json'), 'w'), ensure_ascii=False)
    print('ok', len(meta), sum(os.path.getsize(os.path.join(od, f)) for f in os.listdir(od)) // 1024, 'kB')

# --- js/burger-art.js: tabulka rozměrů + načítání fotek ---
if not TEST:
    rows = ',\n'.join(f"    '{k}': ['{v[0]}', {v[1]:g}, {v[2]:g}, {v[3]:g}, {v[4]:g}, '{v[5]}']" for k, v in meta.items())
    tpl = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'burger-art.tpl.js')).read()
    open(os.path.join(ROOT, 'js', 'burger-art.js'), 'w').write(tpl.replace('/*ROWS*/', rows))
    print('js ok')
