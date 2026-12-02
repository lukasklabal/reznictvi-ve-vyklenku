/* Řeznictví Ve Výklenku – vrstvy burgeru kreslené kódem.
   Pohled zepředu a mírně shora: bod (x, z k divákovi, h nahoru) se promítá na
   [CX + x, z·k − h]. Každá vrstva má střed své podstavy v bodě (CX, 0).
   Výsledek: { H výška kresby, t o kolik vrstva burger zvedne, b kolik kresby je
   pod středem podstavy, g přesah pevného tvaru pod střed, hit obrys pro klikání }.
   Kresba se jednou vykreslí do bitmapy, filtry (světlo, zrno) se pak už nepočítají. */
(() => {
  'use strict';
  const W = 340, CX = 170, k = 28 / 138, R = 134, PI = Math.PI;
  const f = n => Math.round(n * 10) / 10;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const rnd = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const mix = (a, b, t) => {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), tt = clamp(t);
    const ch = s => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * tt);
    return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
  };
  const shade = (c, L) => L < .5 ? mix(c, '#140804', (.5 - L) * 1.1) : mix(c, '#ffffff', (L - .5) * .5);
  const P = (x, z, h = 0) => [CX + x, z * k - h];
  const d2 = pts => pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L');
  const poly = pts => 'M' + d2(pts) + 'Z';
  const pline = pts => 'M' + d2(pts);

  /* ---------- přechody a filtry ---------- */
  const stops = s => s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join('');
  const lgU = (id, x1, y1, x2, y2, s) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`;
  const lgB = (id, s, vert) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}">${stops(s)}</linearGradient>`;
  const rgU = (id, cx, cy, r, sq, s) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}" gradientTransform="translate(0 ${cy}) scale(1 ${sq}) translate(0 ${-cy})">${stops(s)}</radialGradient>`;
  const rgB = (id, s, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(s)}</radialGradient>`;
  const cyl = (x1, x2, a = 1, id = 'cy') => lgU(id, x1, 0, x2, 0, [[0, '#000', .6 * a], [.14, '#000', .22 * a], [.32, '#fff', .16 * a], [.5, '#fff', 0], [.82, '#000', .25 * a], [1, '#000', .62 * a]]);

  const fSh = (dy, sd, op) => `<filter id="sh" %FR%><feGaussianBlur in="SourceAlpha" stdDeviation="${sd}"/><feOffset dy="${dy}"/><feComponentTransfer><feFuncA type="linear" slope="${op}"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  /* hrbolatý povrch: šum jako výšková mapa, nasvícení zleva shora, volitelně lesk */
  const fTex = (id, bf, oct, seed, scale, m = .6, spec = 0, exp = 24) => {
    const el = 58, L = Math.sin(el * PI / 180);
    return `<filter id="${id}" %FR% color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${bf}" numOctaves="${oct}" seed="${seed}" result="n"/>` +
      `<feDiffuseLighting in="n" surfaceScale="${scale}" diffuseConstant="1" lighting-color="#fff" result="d"><feDistantLight azimuth="225" elevation="${el}"/></feDiffuseLighting>` +
      `<feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="${(m / L).toFixed(3)}" k2="${(1 - m).toFixed(3)}" k3="0" k4="0" result="m"/>` +
      (spec ? `<feSpecularLighting in="n" surfaceScale="${scale}" specularConstant="${spec}" specularExponent="${exp}" lighting-color="#fff" result="s"><feDistantLight azimuth="225" elevation="${el}"/></feSpecularLighting><feComposite in="s" in2="m" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="m"/>` : '') +
      `<feComposite in="m" in2="SourceGraphic" operator="in"/></filter>`;
  };
  const fRough = (id, bf, scale, seed = 2) => `<filter id="${id}" %FR%><feTurbulence type="fractalNoise" baseFrequency="${bf}" numOctaves="2" seed="${seed}" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
  const fBlur = (id, sd) => `<filter id="${id}" %FR%><feGaussianBlur stdDeviation="${sd}"/></filter>`;
  /* skvrny: šum převedený na průhlednost jedné barvy, oříznutý tvarem */
  const fMottle = (id, bf, seed, col, gain, bias) => {
    const n = parseInt(col.slice(1), 16), c = s => (((n >> s) & 255) / 255).toFixed(3);
    return `<filter id="${id}" %FR% color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${bf}" numOctaves="3" seed="${seed}"/><feColorMatrix values="0 0 0 0 ${c(16)} 0 0 0 0 ${c(8)} 0 0 0 0 ${c(0)} 0 0 0 ${gain} ${bias}"/><feComposite in2="SourceAlpha" operator="in"/></filter>`;
  };
  const BL = fBlur('b1', 1.2) + fBlur('b2', 2.4) + fBlur('b7', 7);

  const wrap = ({ top, bot, t, g = 0, defs = '', body, hit, sh = [3.5, 2.6, .5] }) => {
    top = Math.ceil(top); bot = Math.ceil(bot); const H = top + bot;
    const fr = `filterUnits="userSpaceOnUse" x="0" y="${-top}" width="${W}" height="${H}"`;
    return {
      H, t, b: bot, g, hit, top,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 ${-top} ${W} ${H}"><defs>${(fSh(...sh) + BL + defs).replace(/%FR%/g, fr)}</defs><g filter="url(#sh)">${body}</g></svg>`
    };
  };
  const cylHit = (r, t, ext = 0) => `M${CX - r} ${-t}A${r} ${f(r * k)} 0 0 1 ${CX + r} ${-t}V${ext}A${r} ${f(r * k)} 0 0 1 ${CX - r} ${ext}Z`;

  /* ---------- stavební kameny ---------- */
  /* plátek, který přes okraj podkladu přepadne dolů (sýr, omáčka, vejce) */
  const sheet = (rf, n = 220, g = 1.12, q = .012) => {
    const pts = []; let maxY = 0, minY = 0;
    for (let i = 0; i < n; i++) {
      const a = i / n * 2 * PI, r = rf(a), z0 = r * Math.sin(a), full = Math.max(0, r - R), e = full * clamp((z0 + 25) / 45);
      const rr = e > 0 ? R + (full - e) + 3 * (1 - Math.exp(-e / 8)) : r;
      const p = P(rr * Math.cos(a), rr * Math.sin(a), -(e * g + q * e * e));
      maxY = Math.max(maxY, p[1]); minY = Math.min(minY, p[1]); pts.push(p);
    }
    return { d: poly(pts), maxY, minY };
  };
  const flapMask = (top, H) => `<mask id="fm" maskUnits="userSpaceOnUse" x="0" y="${-top}" width="${W}" height="${H}"><rect x="0" y="${-top}" width="${W}" height="${H}" fill="#fff"/><ellipse cx="${CX}" cy="0" rx="${R + 1}" ry="${f((R + 1) * k)}" fill="#000"/></mask>`;
  const FOLD = `M${CX - R} 0A${R} ${f(R * k)} 0 0 0 ${CX + R} 0`;

  /* kolečko: bok + horní plocha nakreslená „naplocho“ a zploštělá perspektivou */
  const disc = (x, z, h, r, th, side, topMarkup, hl) => {
    const [cx, cy] = P(x, z, h + th), ry = r * k;
    return `<ellipse cx="${f(cx)}" cy="${f(cy + th + 2)}" rx="${r}" ry="${f(ry)}" fill="#000" opacity=".3" filter="url(#b2)"/>` +
      `<path d="M${f(cx - r)} ${f(cy)}v${th}a${r} ${f(ry)} 0 0 0 ${2 * r} 0v${-th}a${r} ${f(ry)} 0 0 0 ${-2 * r} 0Z" fill="${side}"/>` +
      `<g transform="translate(${f(cx)} ${f(cy)}) scale(1 ${k.toFixed(4)})">${topMarkup}</g>` +
      (hl ? `<path d="M${f(cx - r + 2)} ${f(cy + .8)}a${r - 2} ${f(ry - .4)} 0 0 0 ${2 * r - 4} 0" fill="none" stroke="${hl}" stroke-width="1.1" opacity=".6"/>` : '');
  };
  const discHit = (x, z, h, r, th) => { const [cx, cy] = P(x, z, h + th), ry = f(r * k); return `M${f(cx - r)} ${f(cy)}a${r} ${ry} 0 0 1 ${2 * r} 0v${th}a${r} ${ry} 0 0 1 ${-2 * r} 0Z`; };
  const polar = (deg, rad) => [rad * Math.cos(deg * PI / 180), rad * Math.sin(deg * PI / 180)];

  /* zvlněný list nebo plátek (salát, šunka, prosciutto) */
  const ruffle = o => {
    const r = rnd(o.seed), p1 = r() * 6, p2 = r() * 6, p3 = r() * 6, M = o.M || 230, E = [], I = [];
    let hmin = 1e9, hmax = -1e9;
    for (let i = 0; i <= M; i++) {
      const a = i / M * 2 * PI, rr = o.R1 + o.ar * Math.sin(o.n1 * a + p1) + (o.ar2 || 0) * Math.sin(o.n2 * a + p2);
      let h = o.h0 + o.wh * Math.cos(o.n1 * a + p1) + (o.wh2 || 0) * Math.sin(o.n3 * a + p3);
      h -= Math.max(0, rr - R) * (o.droop == null ? .5 : o.droop);
      hmin = Math.min(hmin, h); hmax = Math.max(hmax, h);
      E.push([rr * Math.cos(a), rr * Math.sin(a), h, a]); I.push([o.Rin * Math.cos(a), o.Rin * Math.sin(a), o.h0]);
    }
    const q = []; let maxY = 0, minY = 0; const edge = [];
    for (let i = 0; i < M; i++) {
      const A = E[i], B = E[i + 1], zc = (A[1] + B[1]) / 2; if (zc < -50) continue;
      const ds = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, sl = (B[2] - A[2]) / ds * (B[0] - A[0] >= 0 ? 1 : -1);
      const L = (.5 + .5 * Math.tanh(sl * (o.gain || 1.7))) * .78 + .22 * ((A[2] - hmin) / (hmax - hmin || 1));
      const fat = o.stripe && o.stripe(A[3]);
      const col = fat ? shade(o.fat, .3 + L * .45) : (L < .5 ? mix(o.dark, o.mid, L * 2) : mix(o.mid, o.light, (L - .5) * 2));
      const pa = P(...A), pb = P(...B);
      maxY = Math.max(maxY, pa[1]); minY = Math.min(minY, pa[1]);
      q.push([zc, `<path d="${poly([P(...I[i]), P(...I[i + 1]), pb, pa])}" fill="${col}" stroke="${col}" stroke-width=".8"/>` +
        (o.vein && i % o.vein === 0 ? `<path d="${pline([P(...I[i]), pa])}" stroke="${o.veinCol}" stroke-width=".7" opacity=".4" fill="none"/>` : '') +
        `<path d="${pline([pa, pb])}" stroke="${o.rim}" stroke-width="${o.rimW || 1.1}" opacity="${o.rimO || .7}" fill="none" stroke-linecap="round"/>`]);
      edge.push(pa);
    }
    q.sort((a, b) => a[0] - b[0]);
    const [bx, by] = P(0, 0, o.h0);
    return { body: `<ellipse cx="${bx}" cy="${f(by)}" rx="${o.Rin + 3}" ry="${f((o.Rin + 3) * k)}" fill="${o.mid}"/>` + q.map(x => x[1]).join(''), maxY, minY };
  };

  /* ---------- housky ---------- */
  const BUN = {
    bs: { hi: '#f8cb78', c: '#d8923a', dk: '#96551b', crumb: '#f6e3b6', toast: '#d7a45e', seed: 'sesame', gloss: .34 },
    bb: { hi: '#fbd27a', c: '#dc8d28', dk: '#93480f', crumb: '#f9e6ab', toast: '#e0aa58', seed: null, gloss: .55 },
    bc: { hi: '#c7905a', c: '#98602f', dk: '#583213', crumb: '#dec39a', toast: '#b98a55', seed: 'grain', gloss: .12 }
  };
  const SIL_T = 'M32 -8C32 -58 92 -84 170 -84C248 -84 308 -58 308 -8C308 0 300 5 290 9A128 26 0 0 1 50 9C40 5 32 0 32 -8Z';
  function bunTop(id) {
    const c = BUN[id]; let seeds = '';
    if (c.seed) {
      const r = rnd(c.seed === 'sesame' ? 11 : 23), placed = [], N = c.seed === 'sesame' ? 62 : 90, md = c.seed === 'sesame' ? 10.5 : 8;
      const R0 = 132, Hd = 76, el = Math.asin(k);
      for (let i = 0; i < 1400 && placed.length < N; i++) {
        const u = r() * 2 - 1, v = r() * 2 - 1, q = u * u + v * v; if (q > .84) continue;
        const hd = Hd * Math.pow(1 - q, .55), gs = -Hd * 1.1 * Math.pow(1 - q, -.45) / R0, sx = gs * u, sz = gs * v;
        const facing = (Math.sin(el) - sz * Math.cos(el)) / Math.hypot(sx, 1, sz); if (facing < .17) continue;
        const x = CX + u * R0, y = -8 - hd + v * R0 * k;
        if (placed.some(p => Math.hypot(p[0] - x, (p[1] - y) * 1.5) < md)) continue;
        placed.push([x, y]);
        const fs = clamp(facing * 1.7, .42, 1).toFixed(2), rot = (r() * 180).toFixed(0), tr = `translate(${f(x)} ${f(y)}) scale(1 ${fs}) rotate(${rot})`;
        const kind = c.seed === 'sesame' ? 0 : r();
        if (c.seed === 'sesame') seeds += `<g transform="${tr}"><path d="M-4.6 0C-3 -2.6 2.4 -2.4 4.8 0C2.4 2.4 -3 2.6 -4.6 0Z" fill="${c.dk}" opacity=".55" transform="translate(.8 1.4)"/><path d="M-4.6 0C-3 -2.6 2.4 -2.4 4.8 0C2.4 2.4 -3 2.6 -4.6 0Z" fill="#f6eac6"/><ellipse cx="-.8" cy="-.8" rx="2.1" ry=".7" fill="#fff" opacity=".75"/></g>`;
        else if (kind < .45) seeds += `<g transform="${tr}"><ellipse rx="4.4" ry="3" fill="#2a1508" opacity=".5" transform="translate(.7 1.2)"/><ellipse rx="4.4" ry="3" fill="#e6d3a6"/><path d="M-3.4 0H3.4" stroke="#b89d6c" stroke-width=".7"/></g>`;
        else if (kind < .75) seeds += `<g transform="${tr}"><ellipse rx="3.4" ry="1.7" fill="#4a2810"/><ellipse cx="-.6" cy="-.5" rx="1.5" ry=".4" fill="#c79a6a" opacity=".8"/></g>`;
        else seeds += `<g transform="${tr}"><path d="M-4 0C-2 -2.6 2 -2.2 4.4 0C2 2.2 -2 2.6 -4 0Z" fill="#2a1508" opacity=".5" transform="translate(.7 1.2)"/><path d="M-4 0C-2 -2.6 2 -2.2 4.4 0C2 2.2 -2 2.6 -4 0Z" fill="#cdc4a4"/></g>`;
      }
    }
    const defs = rgU('bt', 132, -66, 205, .62, [[0, c.hi], [.38, c.c], [.8, mix(c.c, c.dk, .75)], [1, c.dk]]) +
      rgU('bsd', 162, -34, 152, .58, [[.55, '#000', 0], [.82, c.dk, .3], [1, '#241003', .75]]) +
      fTex('tx', '.016 .03', 3, 4, 1.7, .45) + fMottle('mo', '.05 .08', 9, mix(c.dk, '#3a1a05', .3), .9, -.4) +
      `<clipPath id="bc"><path d="${SIL_T}"/></clipPath>`;
    const body = `<g filter="url(#tx)"><path d="${SIL_T}" fill="url(#bt)"/><path d="${SIL_T}" fill="#fff" filter="url(#mo)"/><path d="${SIL_T}" fill="url(#bsd)"/></g>` +
      `<g clip-path="url(#bc)"><ellipse cx="118" cy="-58" rx="56" ry="13" transform="rotate(-17 118 -58)" fill="#fff" opacity="${c.gloss}" filter="url(#b7)"/>` +
      `<ellipse cx="103" cy="-63" rx="24" ry="4.6" transform="rotate(-22 103 -63)" fill="#fff" opacity="${(c.gloss * .85).toFixed(2)}" filter="url(#b2)"/>` +
      `<path d="M58 12A122 24 0 0 0 282 12" fill="none" stroke="${c.hi}" stroke-width="2.5" opacity=".28" filter="url(#b2)"/>${seeds}</g>`;
    return wrap({ top: 88, bot: 26 + 12, t: 0, defs, body, hit: SIL_T, sh: [4.5, 3.6, .55] });
  }
  function bunBottom(id) {
    const c = BUN[id], t = 30, ry = 27.6;
    const sil = `M34 ${-t}V-10C34 12 86 30 170 30C254 30 306 12 306 -10V${-t}A136 ${ry} 0 0 0 34 ${-t}Z`;
    const defs = lgU('cy', 34, 0, 306, 0, [[0, c.dk, .9], [.13, c.dk, .35], [.3, c.hi, .5], [.5, c.hi, 0], [.8, c.dk, .35], [1, '#3a1a05', .9]]) + lgU('vd', 0, -t, 0, 30, [[0, c.hi, .25], [.35, '#000', 0], [1, '#241003', .62]]) +
      rgU('cf', CX, -t, 136, k, [[0, c.crumb], [.66, c.crumb], [.92, c.toast], [1, c.c]]) +
      fTex('tx', '.02 .04', 3, 5, 1.6, .4) + fTex('cr', '.24', 2, 7, 2.4, .55) + fMottle('mo', '.06 .04', 4, c.dk, .9, -.4) +
      `<clipPath id="bc"><path d="${sil}"/></clipPath>`;
    const body = `<g filter="url(#tx)"><path d="${sil}" fill="${c.c}"/><path d="${sil}" fill="#fff" filter="url(#mo)"/><path d="${sil}" fill="url(#cy)"/><path d="${sil}" fill="url(#vd)"/></g>` +
      `<g clip-path="url(#bc)"><path d="M36 ${-t + 5}A134 27 0 0 0 304 ${-t + 5}" fill="none" stroke="${c.crumb}" stroke-width="4" opacity=".3" filter="url(#b2)"/></g>` +
      `<g filter="url(#cr)"><ellipse cx="${CX}" cy="${-t}" rx="136" ry="${ry}" fill="url(#cf)"/></g>` +
      `<ellipse cx="${CX}" cy="${-t}" rx="135" ry="${ry - .6}" fill="none" stroke="${c.c}" stroke-width="2" opacity=".85"/>`;
    return wrap({ top: t + ry + 3, bot: 30 + 12, t, g: 30, defs, body, hit: sil, sh: [4, 4, .5] });
  }

  /* ---------- maso ---------- */
  function patty() {
    const t = 28, sil = `M35 ${-t}C30 ${-t + 8} 31 -6 37 0A133 27 0 0 0 303 0C309 -6 310 ${-t + 8} 305 ${-t}A135 27.4 0 0 0 35 ${-t}Z`;
    let marks = ''; for (let i = -4; i <= 4; i++) marks += `<rect x="-170" y="${i * 46 - 7}" width="340" height="14" rx="7"/>`;
    const r = rnd(5); let fat = '';
    for (let i = 0; i < 54; i++) { const a = .15 + r() * (PI - .3), [x, y] = P(132 * Math.cos(a), 132 * Math.sin(a), 3 + r() * (t - 7)); fat += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.6 + r() * 1.1)}" fill="#f3d4a6" opacity="${f(.2 + r() * .45)}"/>`; }
    const defs = lgU('sd', 0, -t, 0, 27, [[0, '#8f5330'], [.4, '#6c3c21'], [.75, '#4c2816'], [1, '#2a150b']]) +
      lgU('cy', 31, 0, 309, 0, [[0, '#000', .62], [.15, '#000', .2], [.3, '#d8956a', .26], [.5, '#000', 0], [.84, '#000', .3], [1, '#000', .66]]) +
      rgU('tp', 150, -t, 132, k, [[0, '#74442a'], [.75, '#55301c'], [1, '#34190e']]) +
      fTex('tx', '.075 .11', 3, 8, 3.1, .8, .2, 14) + fRough('ro', .05, 5.5, 3) +
      `<clipPath id="tc"><ellipse cx="${CX}" cy="${-t}" rx="130" ry="25.2"/></clipPath>`;
    const body = `<g filter="url(#ro)"><g filter="url(#tx)"><path d="${sil}" fill="url(#sd)"/><path d="${sil}" fill="url(#cy)"/>` +
      `<ellipse cx="${CX}" cy="${-t}" rx="131" ry="25.6" fill="url(#tp)"/>` +
      `<g clip-path="url(#tc)"><g transform="translate(${CX} ${-t}) scale(1 ${k.toFixed(4)}) rotate(-32)" fill="#140804" opacity=".8">${marks}</g></g></g>${fat}</g>` +
      `<path d="M42 ${-t + 6}A130 26 0 0 0 298 ${-t + 6}" fill="none" stroke="#c08860" stroke-width="2.6" opacity=".42" filter="url(#b1)"/>`;
    return wrap({ top: t + 32, bot: 27 + 12, t, defs, body, hit: sil });
  }
  function pork() {
    const t = 15, rf = a => 126 + 7 * Math.sin(2 * a + .6) + 3.5 * Math.sin(5 * a + 1) + 2 * Math.sin(9 * a);
    const ring = (h, d, a0 = 0, a1 = 2 * PI, n = 140) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n, rr = rf(a) + d; return P(rr * Math.cos(a), rr * Math.sin(a), h); });
    const topP = ring(t, 0), sideP = [...ring(t, 0, 0, PI, 80), ...ring(0, -2, PI, 0, 80)], fatP = [...ring(t, 0, 2.2, PI, 30), ...ring(0, -2, PI, 2.2, 30)];
    const sil = poly(sideP) + poly(topP), topD = poly(topP);
    let marks = ''; for (let i = -4; i <= 4; i++) marks += `<rect x="-170" y="${i * 40 - 4.5}" width="340" height="9" rx="4.5"/>`;
    const defs = lgU('sd', 0, -t, 0, 26, [[0, '#edc592'], [.45, '#d6a36e'], [1, '#9c6a3c']]) + cyl(40, 300, .8) +
      rgU('tp', 150, -t, 134, k, [[0, '#d0924f'], [.7, '#b5743a'], [1, '#864f24']]) + lgU('ft', 40, 0, 110, 0, [[0, '#f8ecd6'], [.7, '#f3e0c4'], [1, '#f3e0c4', 0]]) +
      fTex('tx', '.05 .09', 3, 3, 2.2, .62, .4) + `<clipPath id="tc"><path d="${topD}"/></clipPath>`;
    const body = `<g filter="url(#tx)"><path d="${poly(ring(0, -2))}" fill="#93643f"/><path d="${poly(sideP)}" fill="url(#sd)"/><path d="${poly(fatP)}" fill="url(#ft)"/><path d="${poly(sideP)}" fill="url(#cy)"/>` +
      `<path d="${topD}" fill="url(#tp)"/><g clip-path="url(#tc)"><g transform="translate(${CX} ${-t}) scale(1 ${k.toFixed(4)}) rotate(28)" fill="#2e1508" opacity=".72">${marks}</g></g></g>` +
      `<path d="${pline(ring(t - 1.5, 0, .12, PI - .12, 70))}" fill="none" stroke="#7a4420" stroke-width="2.2" opacity=".6"/>` +
      `<path d="${pline(ring(t - 4.5, 0, .5, PI - .6, 60))}" fill="none" stroke="#fff" stroke-width="1.6" opacity=".22" filter="url(#b1)"/>`;
    return wrap({ top: t + 34, bot: 30 + 12, t, defs, body, hit: sil });
  }

  /* ---------- sýry ---------- */
  const CH = {
    sc: { c: '#f3a41a', hi: '#ffd166', dk: '#bf7206', rot: .14 },
    se: { c: '#f4d064', hi: '#fdeeb0', dk: '#c59a30', rot: -.2 },
    sn: { c: '#eee8d4', hi: '#fffdf3', dk: '#b3ab8c', rot: .3, mold: '#3f7a70' },
    su: { c: '#e3b666', hi: '#f5d99b', dk: '#a36f25', rot: -.1, rind: '#8c5a1c' }
  };
  function cheese(id) {
    const c = CH[id], t = 4, A = 127, n = 6;
    const rf = a => { const b = a - PI / 4 - c.rot; return A / Math.pow(Math.pow(Math.abs(Math.cos(b)), n) + Math.pow(Math.abs(Math.sin(b)), n), 1 / n); };
    const s = sheet(rf), top = 40, bot = Math.ceil(s.maxY + 14), H = top + bot;
    const defs = lgU('fl', 0, 6, 0, s.maxY, [[0, c.c], [.3, mix(c.c, c.dk, .22)], [1, mix(c.c, c.dk, .75)]]) +
      lgU('ls', 30, 0, 310, 0, [[0, '#fff', .16], [.4, '#fff', 0], [.7, '#000', 0], [1, '#000', .22]]) +
      fTex('tx', '.012 .03', 2, 5, 2.2, .3, .55, 30) + flapMask(top, H) + `<clipPath id="sc"><path d="${s.d}"/></clipPath>` +
      (c.mold ? `<filter id="ml" %FR% color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".07 .11" numOctaves="2" seed="12"/><feColorMatrix values="0 0 0 0 .25 0 0 0 0 .48 0 0 0 0 .44 0 0 0 9 -4.9"/><feComposite in2="SourceAlpha" operator="in"/></filter>` : '');
    const body = `<g filter="url(#tx)"><path d="${s.d}" transform="translate(0 2.8)" fill="${c.dk}"/><path d="${s.d}" fill="${c.c}"/>` +
      `<g mask="url(#fm)"><path d="${s.d}" fill="url(#fl)"/></g><path d="${s.d}" fill="url(#ls)"/>` +
      (c.mold ? `<path d="${s.d}" fill="#fff" filter="url(#ml)" opacity=".85"/>` : '') +
      (c.rind ? `<g clip-path="url(#sc)"><path d="${s.d}" fill="none" stroke="${c.rind}" stroke-width="5" opacity=".8"/></g>` : '') +
      `<g clip-path="url(#sc)"><path d="${FOLD}" fill="none" stroke="${c.hi}" stroke-width="3.4" opacity=".9" filter="url(#b1)"/></g></g>`;
    return wrap({ top, bot, t, defs, body, hit: s.d, sh: [3, 2.2, .45] });
  }

  /* ---------- omáčky ---------- */
  const SA = {
    ok: { c: '#c51f1c', hi: '#ff7a68', dk: '#7c0d0d', seed: 3 },
    oh: { c: '#e2b407', hi: '#fde98a', dk: '#a67a00', seed: 8 },
    om: { c: '#f6f0e0', hi: '#ffffff', dk: '#cdc2a6', seed: 5 },
    ob: { c: '#4c2111', hi: '#b97850', dk: '#1f0d06', seed: 14 },
    oc: { c: '#e2511a', hi: '#ffab7a', dk: '#9a2c08', seed: 21, flakes: 1 }
  };
  function sauce(id) {
    const c = SA[id], r = rnd(c.seed), p1 = r() * 6, p2 = r() * 6, nd = 3 + (r() > .45 ? 1 : 0), dr = [];
    for (let i = 0; i < nd; i++) dr.push([.42 + (i + .2 + r() * .6) * (2.3 / nd), 21 + r() * 18, .038 + r() * .018]);
    const rf = a => { let v = 129 + 6 * Math.sin(3 * a + p1) + 3 * Math.sin(7 * a + p2); dr.forEach(([a0, A, s]) => { v += A * Math.exp(-Math.pow(Math.abs(a - a0) / s, 2.8)); }); return v; };
    const s = sheet(rf, 320, 1, 0), top = 34, bot = Math.ceil(s.maxY + 12), H = top + bot;
    let hl = '', fl = '';
    dr.forEach(([a0, A]) => { const e = 129 + A - R, [x, y] = P(R * Math.cos(a0), R * Math.sin(a0), -e * .5); hl += `<ellipse cx="${f(x - 2.6)}" cy="${f(y)}" rx="1.3" ry="${f(e * .24)}" fill="#fff" opacity=".5" filter="url(#b0)"/><circle cx="${f(x - 1.5)}" cy="${f(y + e * .38)}" r="1.5" fill="#fff" opacity=".55" filter="url(#b0)"/>`; });
    if (c.flakes) for (let i = 0; i < 38; i++) { const a = .25 + r() * (PI - .5), [x, y] = P((116 + r() * 15) * Math.cos(a), (116 + r() * 15) * Math.sin(a)); fl += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(.8 + r())}" ry="${f(.5 + r() * .5)}" fill="${r() > .4 ? '#7a1205' : '#ffe0a8'}"/>`; }
    const defs = lgU('fl', 0, 2, 0, s.maxY, [[0, c.c], [.6, mix(c.c, c.dk, .2)], [1, mix(c.c, c.dk, .5)]]) + fBlur('b0', .6) +
      fTex('tx', '.012 .022', 2, c.seed, 2, .14, .4, 40) + flapMask(top, H) + `<clipPath id="sc"><path d="${s.d}"/></clipPath>`;
    const body = `<g filter="url(#tx)"><path d="${s.d}" transform="translate(0 1.8)" fill="${c.dk}"/><path d="${s.d}" fill="${c.c}"/>` +
      `<g mask="url(#fm)"><path d="${s.d}" fill="url(#fl)"/></g>${fl}` +
      `<g clip-path="url(#sc)"><path d="${s.d}" fill="none" stroke="${c.dk}" stroke-width="1.6" opacity=".55"/><path d="${FOLD}" fill="none" stroke="${c.hi}" stroke-width="2.4" opacity=".8" filter="url(#b1)"/></g></g>${hl}`;
    return wrap({ top, bot, t: 2, defs, body, hit: s.d, sh: [1.6, 1.2, .4] });
  }

  /* ---------- zelenina ---------- */
  function lettuce() {
    const o = { seed: 7, R1: 141, ar: 6, ar2: 3.5, n1: 13, n2: 29, n3: 5, wh: 5.5, wh2: 2.5, h0: 5, Rin: 98, droop: .7, gain: 1.9,
      dark: '#3f7d1e', mid: '#7cb93a', light: '#c6e56e', rim: '#e4f5a4', vein: 6, veinCol: '#e9f6bd' };
    const a = ruffle(o), b = ruffle({ ...o, seed: 19, R1: 136, h0: 9, n1: 11, n2: 23, wh: 4.5, Rin: 104, dark: '#4a8a22', mid: '#8fc644', light: '#d3ec82' });
    const defs = fTex('tx', '.3 .2', 2, 3, 1.1, .32, .22);
    return wrap({ top: 46, bot: Math.max(a.maxY, b.maxY) + 14, t: 9, defs, body: `<g filter="url(#tx)">${a.body}${b.body}</g>`, hit: cylHit(148, 12, 8), sh: [3, 2.4, .45] });
  }
  function tomato() {
    const r = rnd(4), sl = [[-52, 46, 0, 78], [56, 54, 3, 76]], th = 8;
    const face = R0 => {
      const n = 6, off = r() * 6; let s = `<circle r="${R0}" fill="#a81c14"/><circle r="${R0 - 2.6}" fill="url(#tf)"/>`;
      for (let j = 0; j < n; j++) {
        const a = off + j * 2 * PI / n, cx = .55 * R0 * Math.cos(a), cy = .55 * R0 * Math.sin(a), deg = a * 180 / PI;
        s += `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(deg)})"><ellipse rx="${f(.27 * R0)}" ry="${f(.2 * R0)}" fill="#b92e16"/><ellipse rx="${f(.21 * R0)}" ry="${f(.14 * R0)}" fill="#dd5a2a"/>`;
        for (let q = 0; q < 5; q++) s += `<ellipse cx="${f((r() - .5) * .3 * R0)}" cy="${f((r() - .5) * .16 * R0)}" rx="3.4" ry="2" fill="#f5dc8c" transform="rotate(${f(r() * 180)})"/>`;
        s += `</g><path d="M0 0L${f(.9 * R0 * Math.cos(a + PI / n))} ${f(.9 * R0 * Math.sin(a + PI / n))}" stroke="#f7a184" stroke-width="${f(.07 * R0)}" opacity=".7" stroke-linecap="round"/>`;
      }
      return s + `<circle r="${f(.15 * R0)}" fill="#f7a184"/><ellipse cx="${-R0 * .3}" cy="${R0 * .55}" rx="${R0 * .4}" ry="${R0 * .16}" fill="#fff" opacity=".22"/>`;
    };
    const defs = lgB('ts', [[0, '#7d100a'], [.22, '#c2261a'], [.38, '#f0604a'], [.55, '#cf2e1e'], [1, '#7a0f0a']]) + rgB('tf', [[0, '#f37254'], [.7, '#e44a33'], [1, '#cf3220']]) + fTex('tx', '.03 .06', 2, 9, 1.6, .2, .7, 30);
    const body = `<g filter="url(#tx)">${sl.map(([x, z, h, R0]) => disc(x, z, h, R0, th, 'url(#ts)', face(R0), '#ffc0aa')).join('')}</g>`;
    return wrap({ top: 44, bot: 27 + 12, t: 10, defs, body, hit: sl.map(([x, z, h, R0]) => discHit(x, z, h, R0, th)).join('') });
  }
  /* kroužek s průhledem (cibule) */
  const ringSlice = (x, z, h, ro, ri, th) => {
    const [cx, cy] = P(x, z, h + th), ryo = f(ro * k), ryi = ri * k, xi = ri * Math.sqrt(Math.max(0, 1 - Math.pow(th / (2 * ryi), 2))), ym = f(cy + th / 2), ryiF = f(ryi);
    const out = `M${f(cx - ro)} ${f(cy)}v${th}a${ro} ${ryo} 0 0 0 ${2 * ro} 0v${-th}a${ro} ${ryo} 0 0 0 ${-2 * ro} 0Z`;
    const lens = `M${f(cx - xi)} ${ym}A${ri} ${ryiF} 0 0 1 ${f(cx + xi)} ${ym}A${ri} ${ryiF} 0 0 1 ${f(cx - xi)} ${ym}Z`;
    const band = `M${f(cx - ro)} ${f(cy)}v${th}a${ro} ${ryo} 0 0 0 ${2 * ro} 0v${-th}a${ro} ${ryo} 0 0 1 ${-2 * ro} 0Z`;
    const ann = `M${f(cx - ro)} ${f(cy)}a${ro} ${ryo} 0 1 0 ${2 * ro} 0a${ro} ${ryo} 0 1 0 ${-2 * ro} 0ZM${f(cx - ri)} ${f(cy)}a${ri} ${ryiF} 0 1 0 ${2 * ri} 0a${ri} ${ryiF} 0 1 0 ${-2 * ri} 0Z`;
    const rm = (ro + ri) / 2;
    return {
      svg: `<path d="${out}${lens}" fill-rule="evenodd" fill="#000" opacity=".28" transform="translate(0 2.5)" filter="url(#b1)"/>` +
        `<path d="${out}${lens}" fill-rule="evenodd" fill="url(#ow)"/><path d="${band}" fill="url(#os)"/><path d="${ann}" fill-rule="evenodd" fill="url(#of)"/>` +
        `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${rm}" ry="${f(rm * k)}" fill="none" stroke="#b9589a" stroke-width=".8" opacity=".55"/>` +
        `<path d="M${f(cx - ro + 2)} ${f(cy + .8)}a${ro - 2} ${f(ro * k - .4)} 0 0 0 ${2 * ro - 4} 0" fill="none" stroke="#f3c6e2" stroke-width="1" opacity=".7"/>`,
      hit: `${out}${lens}`
    };
  };
  function onion() {
    const rs = [[150, 84, 0, 50, 39], [32, 86, 1, 48, 37], [100, 34, 2, 31, 22], [88, 82, 3, 52, 41]].map(([deg, rad, h, ro, ri]) => { const [x, z] = polar(deg, rad); return ringSlice(x, z, h, ro, ri, 5); });
    const defs = lgB('os', [[0, '#5c1746'], [.25, '#93307a'], [.4, '#c05fa6'], [.6, '#8e2c74'], [1, '#541440']]) + lgB('ow', [[0, '#e9c6dc'], [1, '#c79bbb']], 1) +
      rgB('of', [[.68, '#ecd0e2'], [.8, '#fbf1f7'], [.93, '#e2b0d0'], [1, '#93307a']]) + fTex('tx', '.04 .07', 2, 6, 1.4, .2, .5);
    return wrap({ top: 36, bot: 28 + 12, t: 7, defs, body: `<g filter="url(#tx)">${rs.map(x => x.svg).join('')}</g>`, hit: rs.map(x => x.hit).join(''), sh: [2.5, 2, .4] });
  }
  function caramel() {
    const r = rnd(31), cols = ['#7a3d10', '#96521a', '#b0661f', '#8a4614', '#c07a28'], items = [];
    for (let i = 0; i < 96; i++) {
      const a = PI * (.5 + (r() - .5) * 1.6), rad = 84 + Math.sqrt(r()) * 50, x0 = rad * Math.cos(a), z0 = rad * Math.sin(a);
      const th = a + PI / 2 + (r() - .5) * 1.9, len = 26 + r() * 36, bend = (r() - .5) * 40, h = 1.5 + r() * 8, col = cols[Math.floor(r() * cols.length)], w = f(4.2 + r() * 2.6);
      const pt = s => { const x = x0 + Math.cos(th) * len * (s - .5) + Math.cos(th + PI / 2) * bend * Math.sin(s * PI), z = z0 + Math.sin(th) * len * (s - .5) + Math.sin(th + PI / 2) * bend * Math.sin(s * PI); const rr = Math.hypot(x, z), e = z > -20 ? Math.max(0, rr - R) : 0, sc = e > 0 ? (R + 2) / rr : 1; return P(x * sc, z * sc, h - e * 1.1); };
      const p = [0, .33, .66, 1].map(pt), d = `M${f(p[0][0])} ${f(p[0][1])}C${f(p[1][0])} ${f(p[1][1])} ${f(p[2][0])} ${f(p[2][1])} ${f(p[3][0])} ${f(p[3][1])}`;
      items.push([z0 + h * 3, `<path d="${d}" transform="translate(0 1.8)" stroke="#1f0d03" stroke-opacity=".55" stroke-width="${w}"/><path d="${d}" stroke="${col}" stroke-width="${w}"/><path d="${d}" transform="translate(-.4 -1.1)" stroke="#f2b866" stroke-opacity=".38" stroke-width="1.1"/>`, Math.max(...p.map(q => q[1]))]);
    }
    items.sort((a, b) => a[0] - b[0]);
    const maxY = Math.max(...items.map(i => i[2]));
    const defs = fTex('tx', '.04 .07', 2, 4, 1.5, .18, .45, 34);
    return wrap({ top: 44, bot: maxY + 14, t: 8, defs, body: `<ellipse cx="${CX}" cy="-3" rx="126" ry="${f(126 * k)}" fill="#6b3610"/><g filter="url(#tx)" fill="none" stroke-linecap="round">${items.map(i => i[1]).join('')}</g>`, hit: cylHit(136, 10, 6), sh: [2.5, 2, .45] });
  }
  function pickle() {
    const r = rnd(12), th = 5, R0 = 40, sl = [[140, 92, 0], [40, 92, 1], [90, 88, 2.5]].map(([deg, rad, h]) => [...polar(deg, rad), h]);
    const face = () => {
      let s = `<circle r="${R0}" fill="#4d6a1c"/><circle r="${R0 - 2.6}" fill="url(#pf)"/>`;
      for (let j = 0; j < 3; j++) s += `<path d="M0 0L${f(.8 * R0 * Math.cos(j * 2.1 + .4))} ${f(.8 * R0 * Math.sin(j * 2.1 + .4))}" stroke="#dfe7a4" stroke-width="3" opacity=".5" stroke-linecap="round"/>`;
      for (let j = 0; j < 12; j++) { const a = j * PI / 6 + r(), rr = R0 * (.34 + r() * .2); s += `<ellipse cx="${f(rr * Math.cos(a))}" cy="${f(rr * Math.sin(a))}" rx="3" ry="1.8" fill="#eef2c6" opacity=".9" transform="rotate(${f(a * 180 / PI)} ${f(rr * Math.cos(a))} ${f(rr * Math.sin(a))})"/>`; }
      return s + `<ellipse cx="${-R0 * .3}" cy="${R0 * .5}" rx="${R0 * .4}" ry="${R0 * .2}" fill="#fff" opacity=".25"/>`;
    };
    const ridges = (x, z, h) => { let s = ''; for (let j = 1; j < 22; j++) { const a = j * PI / 22, [px, py] = P(x + R0 * Math.cos(a), z + R0 * Math.sin(a), h + th); s += `<path d="M${f(px)} ${f(py)}v${th}" stroke="${j % 2 ? '#2d4210' : '#9db64a'}" stroke-width="1.3" opacity=".5"/>`; } return s; };
    const defs = lgB('ps', [[0, '#2b3f0e'], [.25, '#566f1f'], [.4, '#8ba33c'], [.6, '#4f691c'], [1, '#293c0d']]) + rgB('pf', [[0, '#d2dc84'], [.6, '#b4c55a'], [1, '#869f38']]) + fTex('tx', '.05 .08', 2, 2, 1.6, .25, .7, 30);
    const body = `<g filter="url(#tx)">${sl.map(([x, z, h]) => disc(x, z, h, R0, th, 'url(#ps)', face(), '#dbe89a') + ridges(x, z, h)).join('')}</g>`;
    return wrap({ top: 36, bot: 28 + 12, t: 7, defs, body, hit: sl.map(([x, z, h]) => discHit(x, z, h, R0, th)).join(''), sh: [2.5, 2, .4] });
  }
  function jalapeno() {
    const r = rnd(17), th = 5, R0 = 21, sl = [[160, 108, 0], [136, 100, 2], [112, 112, 0], [88, 104, 2.5], [64, 112, 0], [42, 100, 2], [20, 110, 0]].map(([deg, rad, h]) => [...polar(deg, rad), h]);
    const face = () => {
      let s = `<circle r="${R0}" fill="#2a6e1f"/><circle r="${R0 - 2.4}" fill="#9fc95a"/><circle r="${R0 - 5.5}" fill="#c9e08e"/><circle r="${R0 * .5}" fill="#eef3cc"/>`;
      for (let j = 0; j < 3; j++) s += `<path d="M0 0L${f(.72 * R0 * Math.cos(j * 2.1 + 1))} ${f(.72 * R0 * Math.sin(j * 2.1 + 1))}" stroke="#eef3cc" stroke-width="3.2" stroke-linecap="round"/>`;
      for (let j = 0; j < 6; j++) { const a = r() * 6, rr = R0 * (.15 + r() * .3); s += `<ellipse cx="${f(rr * Math.cos(a))}" cy="${f(rr * Math.sin(a))}" rx="2.6" ry="2.6" fill="#f6ecc0" stroke="#cdbb7a" stroke-width=".5"/>`; }
      return s;
    };
    const defs = lgB('js', [[0, '#16400f'], [.25, '#2f7d24'], [.4, '#63b04a'], [.6, '#2a7020'], [1, '#143a0d']]) + fTex('tx', '.05 .08', 2, 5, 1.4, .2, .7, 30);
    const body = `<g filter="url(#tx)">${[...sl].sort((a, b) => a[1] - b[1]).map(([x, z, h]) => disc(x, z, h, R0, th, 'url(#js)', face(), '#b8e39a')).join('')}</g>`;
    return wrap({ top: 30, bot: 28 + 12, t: 7, defs, body, hit: sl.map(([x, z, h]) => discHit(x, z, h, R0, th)).join(''), sh: [2.2, 1.8, .4] });
  }
  function rukola() {
    const r = rnd(8), leaf = 'M0 0C6 -2 10 -5 14 -4C15 -8 20 -10 24 -6C26 -11 33 -12 36 -7C40 -12 50 -10 60 0C50 10 40 12 36 7C33 12 26 11 24 6C20 10 15 8 14 4C10 5 6 2 0 0Z';
    const cols = ['#2c6a1d', '#3a8226', '#4f9d31', '#62b03c', '#2f7421'], items = []; let maxY = 0;
    for (let i = 0; i < 40; i++) {
      const a = PI * (.5 + (r() - .5) * 1.7), rad = 62 + r() * 62, x = rad * Math.cos(a), z = rad * Math.sin(a); if (z < -40) continue;
      const out = Math.atan2(Math.sin(a) * k * 2.2 + (z > 40 ? .35 : 0), Math.cos(a)) * 180 / PI + (r() - .5) * 70, sc = .62 + r() * .5, sq = .42 + r() * .4, h = 2 + r() * 8;
      const [px, py] = P(x, z, h), col = cols[Math.floor(r() * cols.length)], tr = `translate(${f(px)} ${f(py)}) rotate(${f(out)}) scale(${f(sc)} ${f(sc * sq)})`;
      maxY = Math.max(maxY, py + 30 * sc);
      items.push([z + h * 2, `<g transform="${tr}"><path d="${leaf}" fill="#12300a" opacity=".5" transform="translate(1 3)"/><path d="${leaf}" fill="${col}"/><path d="M3 0H55" stroke="${mix(col, '#d8f0a0', .55)}" stroke-width="1.3" opacity=".8"/><path d="M14 0l6 -5M24 0l7 -6M36 0l7 -5M14 0l6 5M24 0l7 6M36 0l7 5" stroke="${mix(col, '#d8f0a0', .4)}" stroke-width=".7" opacity=".6" fill="none"/></g>`]);
    }
    items.sort((a, b) => a[0] - b[0]);
    const defs = fTex('tx', '.07 .1', 2, 8, 1.6, .45, .2);
    return wrap({ top: 50, bot: Math.min(maxY, 46) + 12, t: 8, defs, body: `<g filter="url(#tx)">${items.map(i => i[1]).join('')}</g>`, hit: cylHit(146, 12, 8), sh: [2.5, 2, .45] });
  }
  function avocado() {
    const sl = 'M0 0C8 -10 62 -13 86 -3C89 -1 89 2 86 4C60 9 12 8 0 0Z', items = [];
    [154, 124, 94, 64, 34].forEach((deg, j) => {
      const a = deg * PI / 180, [x, z] = polar(deg, 108), [px, py] = P(x, z, 4 + (j % 2) * 2.5), rot = Math.atan2(Math.cos(a) * k, -Math.sin(a)) * 180 / PI + 180;
      items.push([z + j * .1, `<g transform="translate(${f(px)} ${f(py)}) rotate(${f(rot + (j - 2) * 3)}) scale(1 .92) translate(-43 0)"><path d="${sl}" fill="#000" opacity=".3" transform="translate(0 7)" filter="url(#b1)"/><path d="${sl}" fill="#557c22" transform="translate(0 5)"/><path d="${sl}" fill="url(#av)"/><path d="M0 0C8 -10 62 -13 86 -3" fill="none" stroke="#3b5c18" stroke-width="1.6"/><path d="M14 2C34 5 60 5 80 2" fill="none" stroke="#fff" stroke-width="2" opacity=".3" stroke-linecap="round"/></g>`]);
    });
    items.sort((a, b) => a[0] - b[0]);
    const defs = lgB('av', [[0, '#6f9f2c'], [.3, '#a9c852'], [.65, '#d9e07e'], [1, '#eeeaa0']], 1) + fTex('tx', '.04 .07', 2, 3, 1.3, .2, .45, 30);
    return wrap({ top: 36, bot: 34 + 12, t: 9, defs, body: `<g filter="url(#tx)">${items.map(i => i[1]).join('')}</g>`, hit: cylHit(140, 11, 6), sh: [2.5, 2, .4] });
  }

  /* ---------- uzeniny ---------- */
  function bacon() {
    const bands = [[-.5, -.3, '#f1d2ac'], [-.3, -.02, '#8c2a1c'], [-.02, .1, '#ecc49c'], [.1, .5, '#a33524']];
    const N = 46, q = []; let maxY = 0, minY = 0;
    /* tři plátky položené po obvodu: úhel normály, vzdálenost středu, půl délky, fáze vlny */
    [[148, 119, 80, 1.1], [32, 119, 80, 3.4], [90, 121, 96, 5.2]].forEach(([deg, dist, half, ph], si) => {
      const n = polar(deg, 1), u = [-n[1], n[0]], sx = u[0] >= 0 ? 1 : -1;
      const hw = s => 18 * (1 - .3 * Math.pow(Math.abs(s) / half, 8));
      const hf = s => 6 + 5 * Math.sin(s / 10.5 + ph) + 1.5 * Math.sin(s / 4.1 + ph * 2);
      const pt = (s, v, j) => {
        const vv = v + (Math.abs(v) < .49 ? .035 * Math.sin(s / 23 + j * 1.7) : 0), d = dist + vv * 2 * hw(s), x = n[0] * d + u[0] * s, z = n[1] * d + u[1] * s;
        return P(x, z, hf(s) + 2.2 * vv * vv - Math.max(0, Math.hypot(x, z) - R) * .6);
      };
      bands.forEach(([va, vb, col], j) => {
        for (let i = 0; i < N; i++) {
          const s1 = -half + 2 * half * i / N, s2 = -half + 2 * half * (i + 1) / N, sl = (hf(s2) - hf(s1)) / (s2 - s1) * sx, L = .5 + .5 * Math.tanh(sl * 1.5);
          const c = shade(col, .14 + L * .74), a = pt(s1, va, j), b = pt(s2, va, j), cc = pt(s2, vb, j + 1), d = pt(s1, vb, j + 1);
          maxY = Math.max(maxY, d[1] + 2.4, a[1]); minY = Math.min(minY, a[1], d[1]);
          q.push([si * 10 + j, `<path d="${poly([a, b, cc, d])}" fill="${c}" stroke="${c}" stroke-width=".7"/>` + (j === 3 ? `<path d="${poly([d, cc, [cc[0], cc[1] + 2.4], [d[0], d[1] + 2.4]])}" fill="${shade('#5e2313', .2 + L * .5)}"/>` : '')]);
        }
      });
    });
    q.sort((a, b) => a[0] - b[0]);
    const defs = fTex('tx', '.09 .13', 2, 6, 1.9, .5, .5, 20);
    return wrap({ top: Math.max(34, -minY + 6), bot: maxY + 14, t: 12, defs, body: `<g filter="url(#tx)">${q.map(x => x[1]).join('')}</g>`, hit: cylHit(146, 13, 8), sh: [3, 2.2, .5] });
  }
  function ham() {
    const o = { seed: 5, R1: 139, ar: 7, ar2: 3, n1: 6, n2: 15, n3: 4, wh: 6, wh2: 2, h0: 4, Rin: 96, droop: .75, gain: 2.2, dark: '#cf7186', mid: '#ee9ba7', light: '#fcd3d6', rim: '#fdeae6', rimW: 1.3, rimO: .55 };
    const a = ruffle(o), b = ruffle({ ...o, seed: 13, R1: 133, h0: 8, n1: 5, n2: 13, Rin: 100 });
    const defs = fTex('tx', '.03 .05', 2, 3, 1.4, .2, .4, 30);
    return wrap({ top: 46, bot: Math.max(a.maxY, b.maxY) + 14, t: 8, defs, body: `<g filter="url(#tx)">${a.body}${b.body}</g>`, hit: cylHit(146, 12, 8), sh: [3, 2.2, .45] });
  }
  function prosciutto() {
    const o = { seed: 9, R1: 141, ar: 6, ar2: 3, n1: 9, n2: 21, n3: 5, wh: 6.5, wh2: 2.5, h0: 4, Rin: 96, droop: .8, gain: 2, dark: '#701f2e', mid: '#ae4452', light: '#e08a8e', rim: '#f6e2d8', rimW: 2.6, rimO: .95, fat: '#f4ddd0', stripe: a => Math.sin(a * 23 + 1) > .72 };
    const a = ruffle(o), b = ruffle({ ...o, seed: 27, R1: 135, h0: 8, n1: 7, n2: 17, Rin: 100, stripe: x => Math.sin(x * 19 + 2) > .76 });
    const defs = fTex('tx', '.18 .1', 2, 7, 1.1, .3, .45, 30);
    return wrap({ top: 46, bot: Math.max(a.maxY, b.maxY) + 14, t: 7, defs, body: `<g filter="url(#tx)">${a.body}${b.body}</g>`, hit: cylHit(147, 11, 8), sh: [3, 2.2, .45] });
  }
  function chorizo() {
    const r = rnd(6), th = 4.5, R0 = 37, sl = [[150, 96, 0], [110, 98, 1.5], [70, 98, 3], [30, 96, 4.5]].map(([deg, rad, h]) => [...polar(deg, rad), h]);
    const face = () => {
      let s = `<circle r="${R0}" fill="#6c160e"/><circle r="${R0 - 1.8}" fill="url(#cf)"/>`;
      for (let j = 0; j < 26; j++) { const a = r() * 6.3, rr = Math.sqrt(r()) * (R0 - 5), big = r() > .6; s += `<ellipse cx="${f(rr * Math.cos(a))}" cy="${f(rr * Math.sin(a))}" rx="${f(big ? 3 + r() * 2.5 : 1.4 + r())}" ry="${f(big ? 2.4 + r() * 2 : 1.4 + r())}" fill="${r() > .25 ? '#f6d5bd' : '#7a1c12'}" opacity=".92"/>`; }
      return s + `<ellipse cx="${-R0 * .3}" cy="${R0 * .5}" rx="${R0 * .42}" ry="${R0 * .2}" fill="#fff" opacity=".2"/>`;
    };
    const defs = lgB('cs', [[0, '#4a0d08'], [.25, '#8a2014'], [.4, '#c24a32'], [.6, '#801c12'], [1, '#430b07']]) + rgB('cf', [[0, '#c63c24'], [.7, '#b02e1c'], [1, '#8e2014']]) + fTex('tx', '.09 .12', 2, 6, 1.5, .35, .6, 26);
    const body = `<g filter="url(#tx)">${sl.map(([x, z, h]) => disc(x, z, h, R0, th, 'url(#cs)', face(), '#f09a80')).join('')}</g>`;
    return wrap({ top: 36, bot: 28 + 12, t: 8, defs, body, hit: sl.map(([x, z, h]) => discHit(x, z, h, R0, th)).join(''), sh: [2.5, 2, .4] });
  }

  /* ---------- navrch ---------- */
  function egg() {
    const rf = a => 121 + 9 * Math.sin(2 * a + 1) + 7 * Math.sin(3 * a + 2.2) + 4 * Math.sin(5 * a + .5) + 20 * Math.exp(-Math.pow((a - 2.25) / .3, 2)) + 15 * Math.exp(-Math.pow((a - .8) / .26, 2));
    const s = sheet(rf, 240, .95, .004), top = 40, bot = Math.ceil(s.maxY + 14), H = top + bot;
    const [yx, yy] = P(26, 110, 3), yr = 30, yry = f(yr * k);
    const yolk = `M${f(yx - yr)} ${f(yy)}C${f(yx - yr)} ${f(yy - 25)} ${f(yx + yr)} ${f(yy - 25)} ${f(yx + yr)} ${f(yy)}A${yr} ${yry} 0 0 1 ${f(yx - yr)} ${f(yy)}Z`;
    const r = rnd(3); let bub = '';
    for (let i = 0; i < 9; i++) { const a = .3 + r() * (PI - .6), [x, y] = P((100 + r() * 24) * Math.cos(a), (100 + r() * 24) * Math.sin(a)); bub += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(2 + r() * 3)}" ry="${f(.8 + r())}" fill="#fff" stroke="#d6cdb6" stroke-width=".6" opacity=".9"/>`; }
    const defs = lgU('fl', 0, 4, 0, s.maxY, [[0, '#fbf9f2'], [.5, '#ebe6d8'], [1, '#cfc7b2']]) + rgU('yk', yx - 9, yy - 14, 40, .8, [[0, '#ffe07a'], [.35, '#fdb722'], [.8, '#f08c05'], [1, '#c96a00']]) +
      fTex('tx', '.02 .04', 2, 3, 1.6, .2, .5, 30) + fRough('ro', .09, 4, 5) + flapMask(top, H) + `<clipPath id="sc"><path d="${s.d}"/></clipPath>`;
    const body = `<g filter="url(#tx)"><path d="${s.d}" transform="translate(0 2.6)" fill="#cfc7b2"/><path d="${s.d}" fill="#fbf9f2"/><g mask="url(#fm)"><path d="${s.d}" fill="url(#fl)"/></g>` +
      `<g clip-path="url(#sc)"><path d="${s.d}" fill="none" stroke="#c98b35" stroke-width="5" opacity=".6" filter="url(#ro)"/><path d="${FOLD}" fill="none" stroke="#fff" stroke-width="3" opacity=".9" filter="url(#b1)"/></g>${bub}</g>` +
      `<ellipse cx="${f(yx)}" cy="${f(yy + 2)}" rx="${yr + 5}" ry="${f(yry + 3)}" fill="#8a6a2a" opacity=".3" filter="url(#b2)"/>` +
      `<path d="${yolk}" fill="url(#yk)"/><ellipse cx="${f(yx - 10)}" cy="${f(yy - 12)}" rx="12" ry="5.5" fill="#fff" opacity=".4" filter="url(#b2)"/><ellipse cx="${f(yx - 12)}" cy="${f(yy - 13)}" rx="6" ry="2.4" fill="#fff" opacity=".9" filter="url(#b0)" transform="rotate(-18 ${f(yx - 12)} ${f(yy - 13)})"/>`;
    return wrap({ top, bot, t: 14, defs: defs + fBlur('b0', .7), body, hit: s.d + yolk, sh: [3, 2.2, .45] });
  }
  function rings() {
    const tor = (x, z, h, Rr, a) => {
      const [cx, cy] = P(x, z, h + a), rx = Rr + a, ry = f(Rr * k + a * .95), hx = f(Rr - a * .9), hy = f(Math.max(1.8, Rr * k - a * .5));
      return { z: z + h * 4, hit: `M${f(cx - rx)} ${f(cy)}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`,
        svg: `<ellipse cx="${f(cx)}" cy="${f(cy + 4)}" rx="${rx}" ry="${ry}" fill="#000" opacity=".35" filter="url(#b2)"/><g filter="url(#ro)"><g filter="url(#tx)"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${rx}" ry="${ry}" fill="url(#tg)"/>` +
          `<ellipse cx="${f(cx)}" cy="${f(cy - a * .2)}" rx="${hx}" ry="${hy}" fill="url(#th)"/></g></g>` +
          `<path d="M${f(cx - Rr + 4)} ${f(cy - a * .62)}a${Rr - 4} ${f(Rr * k * .8)} 0 0 1 ${2 * Rr - 8} 0" stroke="#ffe09a" stroke-width="3.5" opacity=".42" fill="none" filter="url(#b2)"/>` };
    };
    const ts = [tor(-82, 34, 0, 46, 10), tor(84, 38, 0, 44, 10), tor(2, 74, 9, 47, 10.5)].sort((a, b) => a.z - b.z);
    const defs = rgB('tg', [[0, '#f0ba55'], [.5, '#d0902e'], [.85, '#a9691a'], [1, '#7a460e']], .38, .3, .75) + lgB('th', [[0, '#4a2606'], [1, '#8a5416']], 1) +
      fTex('tx', '.28 .34', 2, 4, 3.2, .78, .3) + fRough('ro', .13, 3.6, 7);
    return wrap({ top: 54, bot: 36 + 12, t: 21, defs, body: ts.map(x => x.svg).join(''), hit: ts.map(x => x.hit).join(''), sh: [3, 2.4, .45] });
  }

  /* ---------- bitmapy ---------- */
  const arts = new Map(), bmps = new Map();
  const make = { patty, pork, lettuce, tomato, onion, caramel, pickle, jalapeno, rukola, avocado, bacon, ham, chorizo, prosciutto, egg, rings };
  /* key: 'patty', 'cheese:sc', 'sauce:ok', 'top:bs', 'base:bs' */
  const art = key => {
    let a = arts.get(key);
    if (!a) { const [n, id] = key.split(':'); a = n === 'cheese' ? cheese(id) : n === 'sauce' ? sauce(id) : n === 'top' ? bunTop(id) : n === 'base' ? bunBottom(id) : make[n](); a.key = key; arts.set(key, a); }
    return a;
  };
  const url = a => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(a.svg);
  const S = clamp((window.devicePixelRatio || 1) * (window.matchMedia('(max-width:760px)').matches ? .8 : 1.3), 1.5, 3);
  const bitmap = key => {
    let p = bmps.get(key);
    if (!p) {
      const a = art(key);
      p = new Promise((res, rej) => {
        const im = new Image();
        im.onload = () => { const cv = document.createElement('canvas'); cv.width = Math.round(W * S); cv.height = Math.round(a.H * S); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); res(cv); };
        im.onerror = rej; im.src = url(a);
      });
      bmps.set(key, p);
    }
    return p;
  };
  window.VVArt = { W, CX, PAD: 20, S, art, url, bitmap };
})();
