#!/usr/bin/env python3
"""Mapa okolí prodejny pro sekci Kontakt.

Z dat OpenStreetMap (výstup Overpass API, `out geom`) vykreslí střídmé SVG:
budovy, ulice, tramvajové koleje, železnici, parky a Vltavu. Navíc spočítá
pěší trasu od nejbližšího vchodu do metra Vltavská k prodejně (Dijkstra po
chodnících a ulicích) a vypíše její délku a souřadnice popisků.

Popisky a značky se kladou zvlášť v HTML (souřadnice v metrech od prodejny),
aby měly webové písmo a čitelnou velikost na mobilu. Výřez mapy nastavuje
js/site.js podle tvaru rámečku.

Použití:
  python3 tools/build_map.py img/mapa.svg osm.json [další.json ...]

Data © přispěvatelé OpenStreetMap, licence ODbL (uvedeno u mapy na webu).
"""
import heapq
import json
import math
import sys

LAT, LON = 50.0991935, 14.432526          # Milady Horákové 689/6
X0, X1, Y0, Y1 = -500, 640, -450, 450     # rám v metrech, sever nahoře
KX = 111320 * math.cos(math.radians(LAT))
KY = 110574

STREET = {
    'primary': 'm', 'primary_link': 'm', 'secondary': 'm', 'secondary_link': 'm',
    'tertiary': 'm', 'tertiary_link': 'm',
    'residential': 'r', 'living_street': 'r', 'unclassified': 'r', 'pedestrian': 'r',
}
# kudy se dá jít pěšky (chodníky jsou v OSM buď zvlášť, nebo součástí ulice)
WALK = set(STREET) | {'footway', 'path', 'steps', 'service', 'cycleway', 'platform', 'corridor', 'track'}
# vchody do metra Vltavská (OSM, railway=subway_entrance)
METRO = {'E1': (427, -6), 'E2': (411, 1), 'E3': (405, 16), 'E4': (426, 31), 'E5': (437, 19), 'E6': (426, -35)}


def xy(p):
    return ((p['lon'] - LON) * KX, -(p['lat'] - LAT) * KY)


def rdp(pts, eps):
    """Ramer–Douglas–Peucker: méně bodů, stejný tvar."""
    if len(pts) < 3:
        return pts
    if pts[0] == pts[-1]:
        # uzavřený obrys: rozdělit v bodě nejdál od začátku, jinak by se slil do bodu
        ax, ay = pts[0]
        k = max(range(len(pts)), key=lambda i: math.hypot(pts[i][0] - ax, pts[i][1] - ay))
        if k in (0, len(pts) - 1):
            return pts
        return rdp(pts[:k + 1], eps)[:-1] + rdp(pts[k:], eps)
    (ax, ay), (bx, by) = pts[0], pts[-1]
    dx, dy = bx - ax, by - ay
    n = math.hypot(dx, dy) or 1e-9
    best, idx = -1, 0
    for i in range(1, len(pts) - 1):
        px, py = pts[i]
        d = abs(dy * px - dx * py + bx * ay - by * ax) / n
        if d > best:
            best, idx = d, i
    if best > eps:
        return rdp(pts[:idx + 1], eps)[:-1] + rdp(pts[idx:], eps)
    return [pts[0], pts[-1]]


def inside(pts, m=40):
    return any(X0 - m <= x <= X1 + m and Y0 - m <= y <= Y1 + m for x, y in pts)


def area(pts):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))) / 2


def clip(poly, m=30):
    """Sutherland–Hodgman: ořízne mnohoúhelník na rám (s okrajem m)."""
    edges = [(lambda p: p[0] >= X0 - m, lambda a, b: X0 - m, 0), (lambda p: p[0] <= X1 + m, lambda a, b: X1 + m, 0),
             (lambda p: p[1] >= Y0 - m, lambda a, b: Y0 - m, 1), (lambda p: p[1] <= Y1 + m, lambda a, b: Y1 + m, 1)]
    out = poly
    for ins, val, ax in edges:
        if not out:
            break
        src, out = out, []
        for i, cur in enumerate(src):
            prev = src[i - 1]
            if ins(cur):
                if not ins(prev):
                    out.append(cut(prev, cur, val(prev, cur), ax))
                out.append(cur)
            elif ins(prev):
                out.append(cut(prev, cur, val(prev, cur), ax))
    return out


def cut(a, b, v, ax):
    t = (v - a[ax]) / ((b[ax] - a[ax]) or 1e-9)
    p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    p[ax] = v
    return tuple(p)


def rings(members):
    """Spojí úseky obrysu multipolygonu do uzavřených kruhů."""
    segs = [list(s) for s in members if len(s) > 1]
    out = []
    while segs:
        ring = segs.pop()
        changed = True
        while ring[0] != ring[-1] and changed:
            changed = False
            for i, s in enumerate(segs):
                if s[0] == ring[-1]:
                    ring += s[1:]
                elif s[-1] == ring[-1]:
                    ring += s[::-1][1:]
                elif s[-1] == ring[0]:
                    ring = s[:-1] + ring
                elif s[0] == ring[0]:
                    ring = s[::-1][:-1] + ring
                else:
                    continue
                segs.pop(i)
                changed = True
                break
        if ring[0] == ring[-1] and len(ring) > 3:
            out.append(ring)
    return out


def path(pts, close=False):
    out, last = [], None
    for i, (x, y) in enumerate(pts):
        p = (round(x), round(y))
        if p == last:
            continue
        out.append(('M' if not out else 'L') + f'{p[0]} {p[1]}')
        last = p
    if len(out) < 2:
        return ''
    s = ''.join(out)
    # kratší zápis: L mezi čísly není potřeba opakovat
    s = s.replace('L', ' ').replace(' -', '-')
    return s + ('z' if close else '')


def main(dst, *srcs):
    els, seen = [], set()
    for src in srcs:
        for e in json.load(open(src))['elements']:
            k = (e['type'], e['id'])
            if k not in seen:
                seen.add(k)
                els.append(e)

    groups = {'w': [], 'p': [], 'b': [], 'rl': [], 'r': [], 'm': [], 't': []}
    graph, coord, names = {}, {}, {}
    for e in els:
        t = e.get('tags', {})
        if e['type'] == 'way':
            geo = e.get('geometry') or []
            pts = [xy(p) for p in geo]
            if len(pts) < 2:
                continue
            hw = t.get('highway')
            # graf pro pěší trasu
            if hw in WALK and t.get('foot') != 'no' and t.get('access') not in ('no', 'private') and 'nodes' in e:
                ids = e['nodes']
                for nid, p in zip(ids, pts):
                    coord[nid] = p
                for a, b in zip(ids, ids[1:]):
                    d = math.dist(coord[a], coord[b])
                    graph.setdefault(a, []).append((b, d))
                    graph.setdefault(b, []).append((a, d))
            if not inside(pts):
                continue
            if 'building' in t:
                if area(pts) < 14:
                    continue
                d = path(rdp(pts, .7), True)
                if d:
                    groups['b'].append(d)
            elif t.get('leisure') == 'park':
                d = path(rdp(pts, 1.2), True)
                if d:
                    groups['p'].append(d)
            elif t.get('natural') == 'water' and pts[0] == pts[-1]:
                c = clip(rdp(pts, 1.2))
                if len(c) > 2:
                    groups['w'].append(path(c, True))
            elif t.get('railway') == 'tram':
                d = path(rdp(pts, .8))
                if d:
                    groups['t'].append(d)
            elif t.get('railway') == 'rail' and t.get('service') not in ('siding', 'yard', 'spur'):
                d = path(rdp(pts, 1))
                if d:
                    groups['rl'].append(d)
            elif hw in STREET:
                closed = pts[0] == pts[-1] and t.get('area') == 'yes'
                d = path(rdp(pts, .8), closed)
                if d:
                    groups[STREET[hw]].append(d)
                    if t.get('name'):
                        names.setdefault(t['name'], []).append(pts)
        elif e['type'] == 'relation' and (t.get('leisure') == 'park' or t.get('natural') == 'water'):
            outer = [[xy(p) for p in m['geometry']] for m in e.get('members', []) if m.get('role') == 'outer' and m.get('geometry')]
            inner = [[xy(p) for p in m['geometry']] for m in e.get('members', []) if m.get('role') == 'inner' and m.get('geometry')]
            key = 'p' if t.get('leisure') == 'park' else 'w'
            for ring in rings(outer) + rings(inner):
                c = clip(rdp(ring, 1.5))
                if len(c) > 2 and inside(c, 0):
                    groups[key].append(path(c, True))

    # pěší trasa: z nejbližšího vchodu do metra k prodejně
    def near(p):
        return min(coord, key=lambda n: math.dist(coord[n], p) if n in graph else 1e9)

    goal = near((0, 0))
    dist, prev = {goal: 0}, {}
    q = [(0, goal)]
    while q:
        d, n = heapq.heappop(q)
        if d > dist.get(n, 1e18):
            continue
        for m, w in graph.get(n, []):
            nd = d + w
            if nd < dist.get(m, 1e18):
                dist[m], prev[m] = nd, n
                heapq.heappush(q, (nd, m))
    best = None
    for ref, p in METRO.items():
        s = near(p)
        if s in dist:
            total = dist[s] + math.dist(coord[s], p) + math.dist(coord[goal], (0, 0))
            if not best or total < best[0]:
                best = (total, ref, s, p)
    total, ref, s, p = best
    route = [p, coord[s]]
    while s != goal:
        s = prev[s]
        route.append(coord[s])
    route.append((0, 0))
    print(f'trasa z vchodu {ref}: {total:.0f} m, asi {total / 80:.1f} min pěšky (80 m/min)')

    w, h = X1 - X0, Y1 - Y0
    svg = [f'<svg class="map__svg" viewBox="{X0} {Y0} {w} {h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">']
    order = [('w', 'map__water'), ('p', 'map__park'), ('b', 'map__bld'), ('rl', 'map__rail'), ('r', 'map__st'),
             ('m', 'map__st map__st--main'), ('t', 'map__tram')]
    for k, cls in order:
        if groups[k]:
            fill = ' fill-rule="evenodd"' if k == 'w' else ''
            svg.append(f'<path class="{cls}"{fill} d="{"".join(groups[k])}"/>')
    svg.append(f'<path class="map__route" d="{path(rdp(route, .5))}"/>')
    svg.append('</svg>')
    out = ''.join(svg)
    open(dst, 'w').write(out)
    print(dst, len(out), 'B', {k: len(v) for k, v in groups.items()})

    # podklady pro popisky ulic: nejdelší úsek v okně kolem prodejny
    for nm in ('Milady Horákové', 'Dukelských hrdinů', 'Strossmayerovo náměstí', 'Antonínská', 'Bubenská',
               'Podplukovníka Sochora', 'Janovského', 'Veverkova', 'Kostelní', 'Letohradská', 'Heřmanova'):
        best = None
        for pts in names.get(nm, []):
            for a, b in zip(pts, pts[1:]):
                L = math.dist(a, b)
                if L > 18 and (not best or L > best[0]):
                    best = (L, a, b)
        if best:
            L, a, b = best
            ang = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
            ang = (ang + 90) % 180 - 90  # text nikdy vzhůru nohama
            print(f'{nm:24s} střed ({(a[0] + b[0]) / 2:5.0f},{(a[1] + b[1]) / 2:5.0f})  úhel {ang:6.1f}  úsek {L:4.0f} m')


if __name__ == '__main__':
    main(*sys.argv[1:])
