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
  /* otevřené modální okno leží nad celou stránkou, proto se zpráva přestěhuje do něj */
  const toast = msg => { const d = document.querySelector('dialog[open]') || document.body; if (toastEl.parentNode !== d) d.append(toastEl); toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); };
  window.VV = { $, $$, reduce, toast, isPhone };

  /* odkazy mimo web (mapy, Google, …) vždy do nové záložky, ať návštěvník neztratí stránku */
  $$('a[href^="http"]').forEach(a => { if (a.host !== location.host && !a.target) { a.target = '_blank'; a.rel = 'noopener'; } });

  /* ---------- otevřeno / zavřeno podle pražského času ---------- */
  const now = () => {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Prague', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const g = t => p.find(x => x.type === t).value;
    return { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')), m: (+g('hour') % 24) * 60 + +g('minute'), iso: g('year') + '-' + g('month') + '-' + g('day') };
  };
  /* Výjimky z běžné otevírací doby: 'RRRR-MM-DD': [od, do] v minutách (null = zavřeno). Staré řádky můžete klidně nechat. */
  const EXC = { '2026-12-19': [480, 720], '2026-12-20': [480, 720] };
  const addDays = (iso, n) => { const t = new Date(iso + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
  const H = (d, iso) => iso && iso in EXC ? EXC[iso] : d === 0 ? null : d === 6 ? [480, 720] : [420, 1110];
  const f = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
  const dayNames = ['v neděli', 'v pondělí', 'v úterý', 've středu', 've čtvrtek', 'v pátek', 'v sobotu'];
  function status() {
    const { d, m, iso } = now(); const h = H(d, iso);
    if (h && m >= h[0] && m < h[1]) return { open: true, t: 'Otevřeno · do ' + f(h[1]) };
    if (h && m < h[0]) return { open: false, t: 'Zavřeno · otevíráme v ' + f(h[0]) };
    for (let i = 1; i < 8; i++) { const nd = (d + i) % 7, nh = H(nd, addDays(iso, i)); if (nh) return { open: false, t: 'Zavřeno · otevíráme ' + (i === 1 ? 'zítra' : dayNames[nd]) + ' v ' + f(nh[0]) }; }
  }
  function paintStatus() {
    const s = status();
    $$('[data-status]').forEach(el => { el.classList.toggle('closed', !s.open);
      /* krátká část („Zavřeno“) a doplněk („· otevíráme v pondělí v 7:00“), který horní lišta na užších oknech skryje */
      const sp = $('span', el), i = s.t.indexOf(' · ');
      sp.textContent = i < 0 ? s.t : s.t.slice(0, i);
      if (i >= 0) { const more = document.createElement('span'); more.className = 'status__more'; more.textContent = s.t.slice(i); sp.appendChild(more); }
    });
    const d = now().d, key = now().iso in EXC ? '' : d === 0 ? '0' : d === 6 ? '6' : '1-5';
    $$('[data-until]').forEach(el => { el.hidden = now().iso > el.dataset.until; });
    $$('#hours [data-d]').forEach(el => el.classList.toggle('today', el.dataset.d === key));
  }
  /* rozbalovací otevírací doba v liště */
  const hrs = $('#hrs');
  function paintHours() {
    if (!hrs) return;
    const { d, m, iso } = now(), h = H(d, iso), s = status(), dur = x => (x >= 60 ? Math.floor(x / 60) + ' h ' : '') + (x % 60) + ' min';
    $('#hrsState').textContent = s.open ? 'Otevřeno' : 'Zavřeno';
    $('#hrsNote').textContent = s.open ? 'zavíráme za ' + dur(h[1] - m) : s.t.split(' · ')[1];
    hrs.classList.toggle('closed', !s.open); hrs.classList.toggle('noday', !h);
    if (h) { $('#hrsFrom').textContent = f(h[0]); $('#hrsTo').textContent = f(h[1]); $('#hrsDot').style.left = clamp((m - h[0]) / (h[1] - h[0])) * 100 + '%'; }
    $('#hrsList').innerHTML = [1, 2, 3, 4, 5, 6, 0].map((x, k) => { const t = H(x, addDays(iso, (x + 6) % 7 - (d + 6) % 7)); return `<li class="${x === d ? 'today' : ''}${t ? '' : ' off'}" style="--k:${k}"><span>${['Neděle', 'Pondělí', 'Úterý', 'Středa', 'Čtvrtek', 'Pátek', 'Sobota'][x]}</span><b>${t ? f(t[0]) + '–' + f(t[1]) : 'zavřeno'}</b></li>`; }).join('');
  }
  if (hrs) {
    const btn = $('.status', hrs), setHrs = o => { hrs.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); };
    btn.addEventListener('click', () => setHrs(!hrs.classList.contains('open')));
    document.addEventListener('click', e => { if (!hrs.contains(e.target)) setHrs(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && hrs.classList.contains('open')) { setHrs(false); btn.focus(); } });
    $('.hrs__go', hrs).addEventListener('click', () => setHrs(false));
    let sy = scrollY; addEventListener('scroll', () => { if (Math.abs(scrollY - sy) > 120) { sy = scrollY; setHrs(false); } }, { passive: true });
  }
  const tick = () => { paintStatus(); paintHours(); };
  tick(); setInterval(tick, 60000);

  /* ---------- světlý / tmavý režim ---------- */
  const rootEl = document.documentElement, modeBtns = $$('[data-mode]');
  const paintMode = () => {
    const light = rootEl.dataset.theme === 'light';
    modeBtns.forEach(b => { b.setAttribute('aria-label', light ? 'Přepnout na tmavý režim' : 'Přepnout na světlý režim'); const t = $('span', b); if (t) t.textContent = light ? 'Tmavý režim' : 'Světlý režim'; });
    $('meta[name="theme-color"]').content = light ? '#f3ede0' : '#0e0c0b';
  };
  const setMode = light => { if (light) rootEl.dataset.theme = 'light'; else delete rootEl.dataset.theme; try { localStorage.setItem('vv:theme', light ? 'light' : 'dark'); } catch (e) { /* soukromý režim */ } paintMode(); };
  modeBtns.forEach(b => b.addEventListener('click', () => {
    const light = rootEl.dataset.theme !== 'light';
    if (reduce || !document.startViewTransition) return setMode(light);
    /* nový režim se rozlije kruhem od tlačítka */
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => setMode(light)).ready.then(() => rootEl.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] }, { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  }));
  paintMode();

  /* ---------- menu ---------- */
  const menuBtn = $('.nav__menu');
  const setMenu = o => { document.body.classList.toggle('menu-open', o); menuBtn.setAttribute('aria-expanded', o); };
  menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('#sheet a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- odhalování při scrollu ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.rv, .split, .tags, .wipe').forEach(el => io.observe(el));

  /* ---------- skutečné fotky: po načtení se rozmazaný náhled doostří ---------- */
  $$('img.lq').forEach(im => {
    const ok = () => im.classList.add('ok');
    if (im.complete && im.naturalWidth) ok();
    else { im.addEventListener('load', ok, { once: true }); im.addEventListener('error', ok, { once: true }); }
  });
  const parEls = $$('[data-par], [data-par-box]');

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
      cutI = i; document.dispatchEvent(new CustomEvent('vv:cut', { detail: i })); return;
    }
    if (same) return;
    cutI = i; document.dispatchEvent(new CustomEvent('vv:cut', { detail: i }));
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
  let arcI = 0, arcHold = false; /* po zavření fotek nechá otevřenou poslední, dokud se myš nepohne */
  const paintArcCount = i => arcCount.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(arcs.length).padStart(2, '0');
  function setArc(i) {
    arcI = (i + arcs.length) % arcs.length;
    arcs.forEach((a, k) => { a.classList.toggle('on', k === arcI); a.setAttribute('aria-pressed', k === arcI); });
    paintArcCount(arcI);
  }
  arcs.forEach((a, i) => {
    /* klik na otevřený oblouk (na mobilu na kterýkoli) ukáže fotku přes celou obrazovku */
    a.addEventListener('click', () => { if (!isPhone() && !a.classList.contains('on')) setArc(i); else lbOpen(i); });
    a.insertAdjacentHTML('beforeend', '<span class="arc__zoom" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="M12 3h5v5M8 17H3v-5M17 3l-6 6M3 17l6-6" stroke="currentColor" stroke-width="1.6"/></svg></span>');
    if (canHover) a.addEventListener('mouseenter', () => { if (!isPhone() && !arcHold) setArc(i); });
    a.addEventListener('focus', () => { if (!isPhone()) setArc(i); });
  });
  if (canHover) arcade.addEventListener('mousemove', e => { if (arcHold && (e.movementX || e.movementY)) { arcHold = false; const a = e.target.closest('.arc'); if (a && !isPhone()) setArc(arcs.indexOf(a)); } });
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

  /* ---------- prodejna: fotky přes celou obrazovku ---------- */
  const lb = $('#lb'), lbStage = $('#lbStage'), lbCount = $('#lbCount'), lbCap = $('#lbCap'), lbDots = $('#lbDots');
  let lbI = 0, lbWheel = 0;
  const pad2 = n => String(n).padStart(2, '0');
  const lbSet = (a, ext) => a.dataset.w.split(',').map(w => `${a.dataset.big}-${w}.${ext} ${w}w`).join(', ');
  const lbPic = a => {
    const src = $('img', a), pic = document.createElement('picture'), im = new Image();
    pic.innerHTML = `<source type="image/avif" sizes="(max-width: 760px) 100vw, 92vw" srcset="${lbSet(a, 'avif')}">`;
    im.className = 'lq lb__img'; im.style.cssText = src.style.cssText; im.alt = src.alt; im.decoding = 'async';
    im.width = +src.getAttribute('width'); im.height = +src.getAttribute('height');
    im.sizes = "(max-width: 760px) 100vw, 92vw"; im.srcset = lbSet(a, 'webp'); im.src = `${a.dataset.big}-${a.dataset.w.split(',')[0]}.webp`;
    pic.append(im);
    return pic;
  };
  lbDots.innerHTML = arcs.map((_, k) => `<button type="button" aria-label="Fotka ${k + 1}"></button>`).join('');
  const lbDot = $$('button', lbDots);
  lbDot.forEach((d, k) => d.addEventListener('click', () => lbShow(k, k > lbI ? 1 : -1)));
  function lbShow(i, dir = 0, first = false) {
    lbI = (i + arcs.length) % arcs.length;
    const a = arcs[lbI], pic = lbPic(a), im = $('img', pic);
    im.style.setProperty('--dx', dir * 56 + 'px');
    if (first) im.classList.add('open');
    const ok = () => im.classList.add('ok');
    im.addEventListener('load', ok, { once: true }); im.addEventListener('error', ok, { once: true });
    $$('.lb__img:not(.out)', lbStage).forEach(old => {
      old.style.setProperty('--dx', dir * 56 + 'px'); old.classList.add('out');
      const gone = () => old.closest('picture').remove();
      if (reduce) gone(); else { old.addEventListener('animationend', gone, { once: true }); setTimeout(gone, 700); }
    });
    lbStage.append(pic);
    if (im.complete && im.naturalWidth) ok();
    lbCount.textContent = pad2(lbI + 1) + ' / ' + pad2(arcs.length);
    lbCap.innerHTML = ''; const t = document.createElement('span'); t.textContent = $('.arc__cap', a).textContent; lbCap.append(t);
    lbDot.forEach((d, k) => d.setAttribute('aria-current', k === lbI));
    [lbI + 1, lbI - 1].forEach(k => lbPic(arcs[(k + arcs.length) % arcs.length])); /* sousední fotky se načtou dopředu */
  }
  function lbOpen(i) {
    lbStage.innerHTML = ''; lb.classList.remove('bye');
    lb.showModal(); lbShow(i, 0, true); $('#lbNext').focus({ preventScroll: true });
  }
  function lbClose() {
    if (!lb.open || lb.classList.contains('bye')) return;
    if (reduce) { lb.close(); return; }
    lb.classList.add('bye'); setTimeout(() => lb.close(), 320);
  }
  lb.addEventListener('close', () => {
    lb.classList.remove('bye'); lbStage.innerHTML = '';
    if (isPhone()) arcs[lbI].scrollIntoView({ inline: 'center', block: 'nearest' }); else { arcHold = true; setArc(lbI); arcs[lbI].focus({ preventScroll: true }); }
  });
  lb.addEventListener('cancel', e => { e.preventDefault(); lbClose(); });
  $('#lbX').addEventListener('click', lbClose);
  $('#lbPrev').addEventListener('click', () => lbShow(lbI - 1, -1));
  $('#lbNext').addEventListener('click', () => lbShow(lbI + 1, 1));
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); lbShow(lbI + 1, 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); lbShow(lbI - 1, -1); }
  });
  /* stránka pod oknem se nehýbe; vodorovné gesto na touchpadu listuje */
  lb.addEventListener('wheel', e => {
    e.preventDefault();
    if (Math.abs(e.deltaX) > 24 && Math.abs(e.deltaX) > Math.abs(e.deltaY) && performance.now() - lbWheel > 650) {
      lbWheel = performance.now(); const d = e.deltaX > 0 ? 1 : -1; lbShow(lbI + d, d);
    }
  }, { passive: false });
  /* tah prstem listuje, klepnutí mimo fotku zavře */
  let px = 0, py = 0, pOn = false;
  lbStage.addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; pOn = true; });
  lbStage.addEventListener('pointerup', e => {
    if (!pOn) return; pOn = false;
    const dx = e.clientX - px, dy = e.clientY - py;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { const d = dx < 0 ? 1 : -1; lbShow(lbI + d, d); }
    else if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && !e.target.closest('.lb__img')) lbClose();
  });
  lbStage.addEventListener('pointercancel', () => { pOn = false; });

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

  /* ---------- kontakt: mapa okolí ----------
     Kresba z OpenStreetMap (tools/build_map.py) se načte, až se k ní dojede.
     Výřez se dopočítá podle tvaru rámečku, značky stojí na souřadnicích v metrech od prodejny. */
  const mapEl = $('#map');
  if (mapEl) {
    const mapBox = mapEl.parentElement, geo = $('#mapGeo'), marks = $$('[data-x]', mapEl);
    const DATA = [-500, -450, 640, 450];
    let mapSvg = null;
    const fitMap = () => {
      const w = mapEl.clientWidth, h = mapEl.clientHeight;
      if (!mapSvg || !w || !h) return;
      const A = w / h;
      /* na šířku musí být vidět i metro Vltavská, na výšku stačí okolí prodejny */
      const R = A > 1.3 ? [-300, -170, 470, 130] : [-150, -215, 235, 225];
      let rw = R[2] - R[0], rh = R[3] - R[1];
      if (A > rw / rh) rw = rh * A; else rh = rw / A;
      const cx = clamp((R[0] + R[2]) / 2, DATA[0] + rw / 2, DATA[2] - rw / 2), cy = clamp((R[1] + R[3]) / 2, DATA[1] + rh / 2, DATA[3] - rh / 2);
      const vx = cx - rw / 2;
      let vy = cy - rh / 2;
      /* karta „Jak k nám“ leží přes mapu: kdyby zakryla prodejnu, výřez se posune, aby značka stála nad ní */
      const way = $('.way', mapBox);
      if (way && getComputedStyle(way).position === 'absolute') {
        const mr = mapEl.getBoundingClientRect(), wr = way.getBoundingClientRect();
        const sx = -vx / rw * w, sy = -vy / rh * h, free = wr.top - mr.top - 58;
        if (sx - 48 < wr.right - mr.left && sy > free) vy = Math.min(vy + (sy - free) / h * rh, DATA[3] - rh);
      }
      mapSvg.setAttribute('viewBox', `${vx.toFixed(1)} ${vy.toFixed(1)} ${rw.toFixed(1)} ${rh.toFixed(1)}`);
      /* na úzké mapě je metro jen šipka u okraje a zastávce stačí ikona (název je hned pod mapou) */
      mapEl.classList.toggle('narrow', A <= 1.3);
      marks.forEach(m => {
        let x = (+m.dataset.x - vx) / rw, y = (+m.dataset.y - vy) / rh;
        const out = x < .05 || x > .95 || y < .08 || y > .92;
        if (m.hasAttribute('data-edge')) { m.classList.toggle('edge', out); x = clamp(x, .05, .92); y = clamp(y, .12, .88); } else m.hidden = out;
        /* název ulice se nesmí uříznout o okraj: posune se po ulici dovnitř */
        if (!out && m.classList.contains('map__lbl')) {
          const a = (parseFloat(m.style.getPropertyValue('--r')) || 0) * Math.PI / 180;
          const hw = (m.offsetWidth / 2 * Math.abs(Math.cos(a)) + m.offsetHeight / 2 * Math.abs(Math.sin(a)) + 8) / w;
          const nx = clamp(x, hw, 1 - hw); if (Math.abs(Math.cos(a)) > .3) y += (nx - x) * w * Math.tan(a) / h; x = nx;
        }
        m.style.left = (x * 100).toFixed(2) + '%'; m.style.top = (y * 100).toFixed(2) + '%';
        if (m.classList.contains('map__shop')) { mapEl.style.setProperty('--sx', m.style.left); mapEl.style.setProperty('--sy', m.style.top); }
      });
    };
    const loadMap = () => fetch('img/mapa.svg').then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(t => {
      geo.innerHTML = t; mapSvg = $('svg', geo); fitMap(); mapEl.classList.add('ready');
    }).catch(() => mapBox.classList.add('nomap'));
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); loadMap(); } }, { rootMargin: '900px 0px' }).observe(mapEl);
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); mapEl.classList.add('in'); } }, { threshold: .35 }).observe(mapEl);
    const mapRO = new ResizeObserver(fitMap); mapRO.observe(mapEl);
    if ($('.way', mapBox)) mapRO.observe($('.way', mapBox));
    /* najetí na řádek „Jak k nám“ zvýrazní zastávku a trasu */
    $$('.way__list li').forEach((li, i) => {
      li.addEventListener('mouseenter', () => { mapEl.dataset.hl = i ? 'metro' : 'tram'; });
      li.addEventListener('mouseleave', () => { delete mapEl.dataset.hl; });
    });
  }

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
  const cine = $('#cine'), cineImg = $('#cineImg'), cineSpans = $$('[data-cine]');
  const band = $('#band'), nav = $('#nav'), callbar = $('#callbar'), progress = $('#progress');
  const t0 = performance.now();
  requestAnimationFrame(() => hero.classList.add('in'));


  let bx = 0, lastY = scrollY, vel = 0, litN = -1, vw = innerWidth, vh = innerHeight, docH = 1;
  function onResize() { vw = innerWidth; vh = innerHeight; docH = document.documentElement.scrollHeight - vh; }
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

    /* fotky: jemná paralaxa uvnitř rámečku, prasátko u uzenin plave nad obloukem */
    if (!reduce) for (const el of parEls) {
      const box = el.dataset.parBox ? el.parentElement : (el.closest('.ph') || el.parentElement);
      const r = box.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) continue;
      const c = clamp((r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2), -1, 1);
      el.style.translate = el.dataset.parBox ? `0 ${(c * +el.dataset.parBox * r.height).toFixed(1)}px` : `0 ${(-c * +el.dataset.par * 100).toFixed(2)}%`;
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
    /* světlý režim: nad fotkou má lišta i údaje v rozích světlé písmo */
    nav.classList.toggle('photo', e > .6 && y <= total * .82); hero.classList.toggle('over', e > .86);
    callbar.classList.toggle('on', y > vh * 1.2);
    requestAnimationFrame(frameLoop);
  }
  requestAnimationFrame(frameLoop);
})();
