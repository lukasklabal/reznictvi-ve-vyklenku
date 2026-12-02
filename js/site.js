/* Řeznictví Ve Výklenku · pohyb a interakce stránky */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const isPhone = () => innerWidth <= 760;

  /* ---------- toast (sdílí ho i skladba jídla) ---------- */
  const toastEl = $('#toast'); let toastT;
  const toast = msg => { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); };
  window.VV = { $, $$, reduce, toast, isPhone };

  /* ---------- otevřeno / zavřeno podle pražského času ---------- */
  const now = () => {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Prague', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const g = t => p.find(x => x.type === t).value;
    return { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')), m: (+g('hour') % 24) * 60 + +g('minute') };
  };
  const H = d => d === 0 ? null : d === 6 ? [480, 720] : [420, 1110];
  const f = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
  const dayNames = ['v neděli', 'v pondělí', 'v úterý', 've středu', 've čtvrtek', 'v pátek', 'v sobotu'];
  function status() {
    const { d, m } = now(); const h = H(d);
    if (h && m >= h[0] && m < h[1]) return { open: true, t: 'Otevřeno · do ' + f(h[1]) };
    if (h && m < h[0]) return { open: false, t: 'Zavřeno · otevíráme v ' + f(h[0]) };
    for (let i = 1; i < 8; i++) { const nd = (d + i) % 7, nh = H(nd); if (nh) return { open: false, t: 'Zavřeno · otevíráme ' + (i === 1 ? 'zítra' : dayNames[nd]) + ' v ' + f(nh[0]) }; }
  }
  function paintStatus() {
    const s = status();
    $$('[data-status]').forEach(el => { el.classList.toggle('closed', !s.open); $('span', el).textContent = s.t; });
    const d = now().d, key = d === 0 ? '0' : d === 6 ? '6' : '1-5';
    $$('#hours [data-d]').forEach(el => el.classList.toggle('today', el.dataset.d === key));
  }
  paintStatus(); setInterval(paintStatus, 60000);

  /* ---------- menu ---------- */
  const menuBtn = $('.nav__menu');
  const setMenu = o => { document.body.classList.toggle('menu-open', o); menuBtn.setAttribute('aria-expanded', o); };
  menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('#sheet a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- odhalování při scrollu ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.rv, .split, .tags, .wipe').forEach(el => io.observe(el));

  /* ---------- aktivní položka v navigaci ---------- */
  const navLinks = $$('.nav__links a');
  const secIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle('cur-sec', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => secIO.observe(s));

  /* ---------- ve skladbě jídla na mobilu nepřekáží spodní lišta ---------- */
  new IntersectionObserver(es => es.forEach(e => $('#callbar').classList.toggle('hold', e.isIntersecting)), { rootMargin: '-30% 0px -30% 0px' }).observe($('#skladba'));

  /* ---------- výrok: rozdělit na slova ---------- */
  const say = $('#say');
  (function split(node, red) {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const s = document.createElement('span'); s.className = 'w' + (red ? ' r' : ''); s.textContent = t; frag.append(s);
        });
        n.replaceWith(frag);
      } else split(n, red || n.hasAttribute('data-r'));
    });
  })(say, false);
  const words = $$('.w', say);
  if (reduce) words.forEach(w => w.classList.add('on'));

  /* ---------- maso: seznam + výklenek ---------- */
  const cuts = $$('#cuts .cut'), nicheImgs = $$('#niche .niche__arch img'), nicheTag = $('#nicheTag'), nicheNo = $('#nicheNo');
  let cutI = 0;
  function setCut(i, fromClick) {
    const same = i === cutI;
    if (isPhone()) {
      const li = cuts[i].parentElement;
      if (same && fromClick) { li.classList.toggle('open'); return; }
      cuts.forEach((b, k) => { b.classList.toggle('on', k === i); b.parentElement.classList.toggle('open', k === i); });
      cutI = i; return;
    }
    if (same) return;
    cutI = i;
    cuts.forEach((b, k) => b.classList.toggle('on', k === i));
    nicheImgs.forEach((im, k) => im.classList.toggle('on', k === i));
    nicheTag.textContent = $('.cut__nm', cuts[i]).textContent.replace(' a skopové', '');
    nicheTag.classList.remove('flip'); void nicheTag.offsetWidth; nicheTag.classList.add('flip');
    nicheNo.textContent = String(i + 1).padStart(2, '0');
  }
  cuts.forEach((b, i) => {
    b.addEventListener('click', () => setCut(i, true));
    b.addEventListener('focus', () => { if (!isPhone()) setCut(i); });
    if (canHover) b.addEventListener('mouseenter', () => setCut(i));
  });
  if (canHover) nicheImgs.forEach(im => im.loading = 'eager');

  /* ---------- prodejna: podloubí ---------- */
  const arcade = $('#arcade'), arcs = $$('.arc', arcade), arcCount = $('#arcCount');
  let arcI = 0;
  const paintArcCount = i => arcCount.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(arcs.length).padStart(2, '0');
  function setArc(i) {
    arcI = (i + arcs.length) % arcs.length;
    arcs.forEach((a, k) => { a.classList.toggle('on', k === arcI); a.setAttribute('aria-pressed', k === arcI); });
    paintArcCount(arcI);
  }
  arcs.forEach((a, i) => {
    a.addEventListener('click', () => { if (isPhone()) a.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); else setArc(i); });
    if (canHover) a.addEventListener('mouseenter', () => { if (!isPhone()) setArc(i); });
    a.addEventListener('focus', () => { if (!isPhone()) setArc(i); });
  });
  $('#arcPrev').addEventListener('click', () => setArc(arcI - 1));
  $('#arcNext').addEventListener('click', () => setArc(arcI + 1));
  arcade.addEventListener('scroll', () => {
    if (!isPhone()) return;
    const mid = arcade.scrollLeft + arcade.clientWidth / 2;
    let best = 0, bd = 1e9;
    arcs.forEach((a, k) => { const d = Math.abs(a.offsetLeft + a.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = k; } });
    paintArcCount(best);
  }, { passive: true });
  arcade.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault(); setArc(arcI + (e.key === 'ArrowRight' ? 1 : -1)); arcs[arcI].focus();
  });

  /* ---------- lidé: razítka ---------- */
  const stamps = $$('#stamps .stamp'), whoNm = $('#whoNm'), whoRole = $('#whoRole');
  let stampI = 0, stampAuto = !reduce, stampT;
  function setStamp(i, user) {
    if (user) stampAuto = false;
    if (i === stampI && user !== 'init') return;
    stampI = i;
    stamps.forEach((s, k) => { s.classList.toggle('on', k === i); s.setAttribute('aria-pressed', k === i); });
    const s = stamps[i];
    whoNm.innerHTML = ''; const sp = document.createElement('span'); sp.textContent = s.dataset.nm; whoNm.append(sp);
    whoRole.textContent = s.dataset.role;
  }
  stamps.forEach((s, i) => {
    s.addEventListener('click', () => setStamp(i, true));
    if (canHover) s.addEventListener('mouseenter', () => setStamp(i, true));
    s.addEventListener('focus', () => setStamp(i, true));
  });
  const teamIO = new IntersectionObserver(es => es.forEach(e => {
    clearInterval(stampT);
    if (e.isIntersecting && stampAuto) stampT = setInterval(() => { if (stampAuto) setStamp((stampI + 1) % stamps.length); else clearInterval(stampT); }, 2800);
  }), { threshold: .4 });
  teamIO.observe($('#tym'));

  /* ---------- patička: písmena, která se dají postrčit ---------- */
  const fw = $('#footWord');
  fw.innerHTML = [...fw.textContent].map(ch => ch === ' ' ? ' ' : `<span>${ch}</span>`).join('');

  /* ---------- kroužek za kurzorem a magnetická tlačítka ---------- */
  const cur = $('#cur'); let cx = -100, cy = -100, tx = -100, ty = -100, curOn = false;
  if (canHover && !reduce) {
    addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; if (!curOn) { curOn = true; cx = tx; cy = ty; cur.classList.add('on'); } }, { passive: true });
    document.addEventListener('mouseleave', () => { curOn = false; cur.classList.remove('on'); });
    document.addEventListener('mouseover', e => {
      const lab = e.target.closest('[data-cur]');
      const link = e.target.closest('a, button, label');
      cur.classList.toggle('label', !!lab);
      cur.classList.toggle('link', !lab && !!link);
      if (lab) cur.firstElementChild.textContent = lab.dataset.cur;
    });
    $$('[data-magnet]').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        el.style.translate = `${((e.clientX - r.left) / r.width - .5) * 14}px ${((e.clientY - r.top) / r.height - .5) * 12}px`;
      });
      el.addEventListener('mouseleave', () => { el.style.transition = 'translate .6s cubic-bezier(.34,1.56,.64,1), transform .5s, color .4s'; el.style.translate = '0 0'; setTimeout(() => el.style.transition = '', 600); });
    });
  }

  /* ---------- prvky řízené scrollem ---------- */
  const hero = $('#top'), media = $('#heroMedia'), mimg = $('img', media), nameS = $('#hero-h'), nameO = $('#heroOut'), nameOi = $('.hero__name', $('#heroOut')), frame = $('#heroFrame'),
    hEnd = $('#heroEnd'), hScroll = $('#heroScroll'), hSeal = $('.hero__seal');
  const orders = $('#objednavky'), track = $('#track'), bar = $('#bar');
  const cine = $('#cine'), cineImg = $('#cineImg'), cineSpans = $$('[data-cine]');
  const band = $('#band'), nav = $('#nav'), callbar = $('#callbar'), progress = $('#progress');
  const t0 = performance.now();
  requestAnimationFrame(() => hero.classList.add('in'));

  const deskOrders = () => innerWidth > 760 && !reduce;
  function sizeOrders() { orders.style.height = deskOrders() ? (track.scrollWidth - innerWidth + innerHeight) + 'px' : ''; }

  let bx = 0, lastY = scrollY, vel = 0, litN = -1, vw = innerWidth, vh = innerHeight, docH = 1;
  function onResize() { vw = innerWidth; vh = innerHeight; sizeOrders(); docH = document.documentElement.scrollHeight - vh; }
  addEventListener('resize', onResize); addEventListener('load', onResize);
  if (document.fonts) document.fonts.ready.then(onResize);
  new ResizeObserver(() => { docH = document.documentElement.scrollHeight - vh; }).observe(document.body);
  onResize();

  function frameLoop(t) {
    const y = scrollY;
    vel += ((y - lastY) - vel) * .12; lastY = y;
    progress.style.transform = `scaleX(${clamp(y / Math.max(docH, 1)).toFixed(4)})`;

    /* hero: název prochází výklenkem, výklenek se otevře do celé prodejny */
    const intro = reduce ? 1 : clamp((t - t0 - 350) / 1600);
    const ie = 1 - Math.pow(1 - intro, 4);
    const total = hero.offsetHeight - vh;
    const p = reduce ? 0 : clamp(y / Math.max(total, 1));
    const e = ease(clamp(p * 1.12));
    const desk = vw > 760;
    const aw = desk ? Math.min(vw * .3, vh * .47) : vw * .7;
    const ah = (desk ? vh * .7 : vh * .66) * ie;
    const gap = (desk ? vh * .075 : vh * .09) * (1 - e);
    const w = aw + (vw - aw) * e, h = ah + (vh - ah) * e;
    const l = (vw - w) / 2, top = vh - gap - h, rt = (aw / 2) * (1 - e), rb = 16 * (1 - e);
    const clip = `inset(${top.toFixed(1)}px ${l.toFixed(1)}px ${gap.toFixed(1)}px ${l.toFixed(1)}px round ${rt.toFixed(1)}px ${rt.toFixed(1)}px ${rb.toFixed(1)}px ${rb.toFixed(1)}px)`;
    media.style.clipPath = clip;
    nameO.style.clipPath = clip;
    mimg.style.transform = `translate3d(${(desk ? 10 * (1 - e) : 0).toFixed(2)}%,0,0) scale(${(1.24 - .24 * e).toFixed(4)})`;
    media.style.setProperty('--shade', clamp((e - .4) * 2).toFixed(3));
    media.style.setProperty('--dim', (1 - clamp(e * 1.6)).toFixed(3));
    frame.style.cssText = `left:${(l - 12).toFixed(1)}px;top:${(top - 12).toFixed(1)}px;width:${(w + 24).toFixed(1)}px;height:${(h + 24).toFixed(1)}px;opacity:${(ie * (1 - clamp(e * 5))).toFixed(3)}`;
    nameS.style.opacity = (1 - clamp(e * 2.6)).toFixed(3);
    nameOi.style.opacity = (1 - clamp((e - .5) / .28)).toFixed(3);
    nameS.style.scale = nameOi.style.scale = (1 + e * .1).toFixed(4);
    hScroll.style.opacity = (1 - clamp(e * 6)).toFixed(3);
    hSeal.style.visibility = e > .5 ? 'hidden' : '';
    hEnd.classList.toggle('on', e > .8);

    /* výrok */
    if (!reduce) {
      const r = say.getBoundingClientRect();
      const sp = clamp((vh * .85 - r.top) / (r.height + vh * .3));
      const n = Math.round(sp * words.length * 1.1);
      if (n !== litN) { litN = n; words.forEach((w2, i) => w2.classList.toggle('on', i < n)); }
    }

    /* objednávky: vodorovný průjezd */
    if (deskOrders()) {
      const r = orders.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        const op = clamp(-r.top / Math.max(orders.offsetHeight - vh, 1));
        track.style.transform = `translate3d(${(-op * (track.scrollWidth - vw)).toFixed(1)}px,0,0)`;
        bar.style.setProperty('--p', op.toFixed(4));
      }
    }

    /* pás s fotkou */
    if (!reduce) {
      const r = cine.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        const cp = clamp((vh - r.top) / (r.height + vh));
        cineImg.style.transform = `scale(${(1.22 - cp * .18).toFixed(4)}) translate3d(0,${((cp - .5) * -6).toFixed(2)}%,0)`;
        const k = clamp((cp - .18) / .42);
        const ke = 1 - Math.pow(1 - k, 3);
        cineSpans.forEach(s => { s.style.transform = `translate3d(${(+s.dataset.cine * (1 - ke) * 22).toFixed(2)}vw,0,0)`; s.style.opacity = ke.toFixed(3); });
      }
    }

    /* běžící pás */
    if (!reduce) {
      bx -= .6 + Math.min(Math.abs(vel), 60) * .25;
      const half = band.scrollWidth / 2;
      if (-bx > half) bx += half;
      band.style.transform = `translate3d(${bx.toFixed(1)}px,0,0)`;
    }

    /* kroužek za kurzorem */
    if (curOn) { cx += (tx - cx) * .18; cy += (ty - cy) * .18; cur.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`; }

    nav.classList.toggle('solid', y > total * .82);
    callbar.classList.toggle('on', y > vh * 1.2);
    requestAnimationFrame(frameLoop);
  }
  requestAnimationFrame(frameLoop);
})();
