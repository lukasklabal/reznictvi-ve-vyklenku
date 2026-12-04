/* Řeznictví Ve Výklenku – vrstvy burgeru jako fotky.
   Soubor generuje tools/build_layers.py, ručně ho neupravujte.
   Fotky jednotlivých surovin (zdroj/burger-raw, mimo git) skript ořízne, přidá stín
   a uloží do img/w/burger. Scéna je široká 340 jednotek, střed podstavy vrstvy je
   v bodě (170, 0). U každé vrstvy: H výška obrázku, t o kolik burger zvedne,
   b kolik obrázku je pod středem podstavy, g u spodní housky výška středu nad zemí,
   hit obrys pro klikání. */
(() => {
  'use strict';
  const W = 340, CX = 170, DIR = 'img/w/burger/', VER = 1;
  const M = {
/*ROWS*/
  };
  const arts = new Map(), bmps = new Map();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* key: 'patty', 'cheese:sc', 'sauce:ok', 'top:bs', 'base:bs' */
  const art = key => {
    let a = arts.get(key);
    if (!a) { const m = M[key]; a = { key, H: m[1], top: m[1] - m[3], t: m[2], b: m[3], g: m[4], hit: m[5], src: DIR + m[0] + '.webp?v=' + VER }; arts.set(key, a); }
    return a;
  };
  const url = a => a.src;
  const S = clamp((window.devicePixelRatio || 1) * (window.matchMedia('(max-width:760px)').matches ? .8 : 1.3), 1.5, 2.5);
  const bitmap = key => {
    let p = bmps.get(key);
    if (!p) {
      const a = art(key);
      p = new Promise((res, rej) => {
        const im = new Image();
        im.onload = () => {
          const cv = document.createElement('canvas'); cv.width = Math.round(W * S); cv.height = Math.round(a.H * S);
          const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, cv.width, cv.height); res(cv);
        };
        im.onerror = rej; im.src = a.src;
      });
      bmps.set(key, p);
    }
    return p;
  };
  window.VVArt = { W, CX, PAD: 20, S, art, url, bitmap };
})();
