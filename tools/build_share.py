#!/usr/bin/env python3
"""Stránky pro sdílené odkazy z plánovače a jejich náhledy do chatu.

Plánovač neposílá odkazy rovnou na hlavní stránku, ale přes malé stránky
burger/, pozvanka/<jídlo>/, recept/<jídlo>/, recept/burger/ a seznam/. Každá má vlastní náhled (og:title,
og:image), takže v WhatsAppu nebo Messengeru je vidět výzva, konkrétní jídlo
nebo účtenka. Návštěvníka hned přesměruje na plánovač; data burgeru nebo
seznamu jsou za #, server je nevidí a předají se beze změny:

  burger/#bs.ph-sc-us.Jméno      → ../#burger=bs.ph-sc-us.Jméno
  burger/#!bs.ph-sc-us           → ../#odveta=bs.ph-sc-us   (odpověď na výzvu)
  pozvanka/svickova/#4~v sobotu  → ../../#seznam=m.svickova.4~v sobotu
  seznam/#b.4.bs.ph-sc           → ../#seznam=b.4.bs.ph-sc
  recept/gulas/#2                → ../../#recept=m.gulas.2
  recept/burger/#4.bs.ph-sc.Jméno → ../../#recept=b.4.bs.ph-sc.Jméno

Použití:
  python3 tools/build_share.py          # jen stránky
  python3 tools/build_share.py --og     # i obrázky img/og/*.jpg (Chrome bez okna, šablona tools/og.html)

Při změně domény přepište SITE (a stejnou adresu v index.html, CNAME
a sitemap.xml) a skript spusťte znovu.
"""
import html
import os
import subprocess
import sys
import tempfile

SITE = 'https://reznictvivevyklenku.cz/'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

# id, název, 4. pád s malým písmenem (stejné jako ACC v js/skladba.js)
MEALS = [
    ('svickova', 'Svíčková na smetaně', 'svíčkovou na smetaně'),
    ('gulas', 'Hovězí guláš', 'hovězí guláš'),
    ('rizek', 'Smažený řízek', 'smažený řízek'),
    ('steak', 'Steak z roštěné', 'steak z roštěné'),
    ('gril', 'Grilovačka', 'grilovačku'),
    ('tatarak', 'Tatarský biftek', 'tatarský biftek'),
    ('kure', 'Pečená kuřecí stehna', 'pečená kuřecí stehna'),
    ('licka', 'Hovězí líčka na víně', 'hovězí líčka na víně'),
]

PAGE = '''<!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<!-- Generuje tools/build_share.py, ručně neupravujte. Náhled odkazu do chatu + přesměrování do plánovače. -->
<title>{title}</title>
<meta name="robots" content="noindex">
<meta name="description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:locale" content="cs_CZ">
<meta property="og:site_name" content="Řeznictví Ve Výklenku">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0e0c0b">
<link rel="icon" href="{up}img/ikony/byk.svg" type="image/svg+xml">
<script>(function () {{ var h = location.hash.slice(1); location.replace('{up}' + {target}); }})();</script>
<style>
html{{background:#0e0c0b;color:#f3eee6;font:500 16px/1.5 system-ui,sans-serif}}
body{{display:grid;place-items:center;min-height:100vh;margin:0;text-align:center}}
a{{color:#f6d63a}}
</style>
</head>
<body>
<main>
<img src="{up}img/ikony/byk.svg" alt="" width="56" height="56">
<p>Otevírám plánovač Řeznictví Ve Výklenku…</p>
<p><a href="{up}#skladba">Pokračovat na web</a></p>
</main>
</body>
</html>
'''


def page(path, up, title, desc, img, alt, target):
    out = os.path.join(ROOT, path, 'index.html')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    e = lambda s: html.escape(s, quote=True)
    with open(out, 'w', encoding='utf-8') as f:
        f.write(PAGE.format(title=e(title), desc=e(desc), url=SITE + path + '/', img=SITE + 'img/og/' + img,
                            alt=e(alt), up=up, target=target))
    print(out.replace(ROOT + '/', ''))


def pages():
    page('burger', '../', 'Trumfneš můj burger?',
         'Otevři ho v plánovači Řeznictví Ve Výklenku, přidej vrstvu a pošli odvetu.',
         'burger.jpg', 'Burger se dvěma plátky masa a nápis Trumfneš můj burger?',
         "(h ? '#' + (h.charAt(0) === '!' ? 'odveta=' + h.slice(1) : 'burger=' + h) : '#skladba')")
    page('seznam', '../', 'Nákupní seznam z Řeznictví Ve Výklenku',
         'Co koupit u nás na Milady Horákové a co jinde. Odškrtávejte rovnou v telefonu.',
         'seznam.jpg', 'Účtenka s nákupním seznamem na svíčkovou',
         "(h ? '#seznam=' + h : '#skladba')")
    for mid, nm, acc in MEALS:
        page('pozvanka/' + mid, '../../', f'Zvu vás na {acc}',
             'V odkazu je nákupní seznam: co koupit v Řeznictví Ve Výklenku a co jinde.',
             f'pozvanka-{mid}.jpg', f'{nm} a pozvánka na jídlo',
             f"'#seznam=m.{mid}.' + (h || '4')")
        page('recept/' + mid, '../../', f'Recept: {nm}',
             'Krok za krokem, s minutkami a surovinami na tolik porcí, kolik potřebujete. Z Řeznictví Ve Výklenku.',
             f'recept-{mid}.jpg', f'{nm}: recept z Řeznictví Ve Výklenku',
             f"'#recept=m.{mid}.' + (h || '4')")
    page('recept/burger', '../../', 'Recept na můj burger',
         'Postup přesně podle vrstev, které jsem naskládal v plánovači Řeznictví Ve Výklenku.',
         'recept-burger.jpg', 'Burger a recept krok za krokem',
         "(h ? '#recept=b.' + h : '#skladba')")


def shoot(mode, name, folder=os.path.join('img', 'og')):
    """Vykreslí tools/og.html#mode do img/og/name.jpg (nebo do jiné složky)."""
    tmp = tempfile.mkdtemp(prefix='og-')
    png = os.path.join(tmp, 'og.png')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
                    '--no-default-browser-check', f'--user-data-dir={tmp}/prof', '--force-device-scale-factor=1',
                    '--window-size=1200,630', '--virtual-time-budget=9000', f'--screenshot={png}',
                    'file://' + os.path.join(ROOT, 'tools', 'og.html') + '#' + mode],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    os.makedirs(os.path.join(ROOT, folder), exist_ok=True)
    jpg = os.path.join(ROOT, folder, name + '.jpg')
    subprocess.run(['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '84', png, '--out', jpg],
                   check=True, stdout=subprocess.DEVNULL)
    print(jpg.replace(ROOT + '/', ''), os.path.getsize(jpg) // 1024, 'kB')


if __name__ == '__main__':
    pages()
    if '--og' in sys.argv:
        shoot('web', 'share', '.')
        shoot('burger', 'burger')
        shoot('seznam', 'seznam')
        for mid, _, _ in MEALS:
            shoot('pozvanka-' + mid, 'pozvanka-' + mid)
            shoot('recept-' + mid, 'recept-' + mid)
        shoot('recept-burger', 'recept-burger')
