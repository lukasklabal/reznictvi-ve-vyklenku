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
  /* rozbalovací otevírací doba v liště */
  const hrs = $('#hrs');
  function paintHours() {
    if (!hrs) return;
    const { d, m } = now(), h = H(d), s = status(), dur = x => (x >= 60 ? Math.floor(x / 60) + ' h ' : '') + (x % 60) + ' min';
    $('#hrsState').textContent = s.open ? 'Otevřeno' : 'Zavřeno';
    $('#hrsNote').textContent = s.open ? 'zavíráme za ' + dur(h[1] - m) : s.t.split(' · ')[1];
    hrs.classList.toggle('closed', !s.open); hrs.classList.toggle('noday', !h);
    if (h) { $('#hrsFrom').textContent = f(h[0]); $('#hrsTo').textContent = f(h[1]); $('#hrsDot').style.left = clamp((m - h[0]) / (h[1] - h[0])) * 100 + '%'; }
    $('#hrsList').innerHTML = [1, 2, 3, 4, 5, 6, 0].map((x, k) => { const t = H(x); return `<li class="${x === d ? 'today' : ''}${t ? '' : ' off'}" style="--k:${k}"><span>${['Neděle', 'Pondělí', 'Úterý', 'Středa', 'Čtvrtek', 'Pátek', 'Sobota'][x]}</span><b>${t ? f(t[0]) + '–' + f(t[1]) : 'zavřeno'}</b></li>`; }).join('');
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

  /* ---------- objednávky podle ročního období (pražské datum) ----------
     ?datum=2027-03-20 v adrese ukáže, jak karta vypadá jindy v roce. */
  (function season() {
    const card = $('#nowCard'); if (!card) return;
    const S = {
      zima: ['Zima', 'Na vývar, guláš a&nbsp;svíčkovou', 'Hovězí na dlouhé vaření a&nbsp;pečení. Řekněte, co chystáte, a&nbsp;řezník poradí s&nbsp;výběrem.', 'm-teleci', 'Plátek masa s kostí na prkně'],
      velikonoce: ['Velikonoce', 'Jehněčí a&nbsp;skopové na Velikonoce', 'Každé jaro bereme objednávky velikonočního jehněčího a&nbsp;skopového masa, po telefonu i&nbsp;osobně v&nbsp;prodejně.', 'jehneci', 'Jehněčí maso na řeznickém prkně se sekáčkem a nožem'],
      gril: ['Sezona grilu', 'Steaky na gril', 'Maso vám nakrájíme na steaky. Na větší grilování si o&nbsp;něj řekněte předem.', 'm-hovezi', 'Hovězí steaky na prkně se sekáčkem'],
      podzim: ['Podzim', 'Na pečeni a&nbsp;nedělní oběd', 'Vepřové, hovězí i&nbsp;drůbež. Větší kus si řekněte předem a&nbsp;budete ho mít u&nbsp;pultu nachystaný.', 'm-drubezi', 'Celé kuře na břidlicové desce'],
      vanoce: ['Vánoce', 'Maso na sváteční stůl', 'Vepřové a&nbsp;telecí na řízky, hovězí na svíčkovou. Řekněte si o&nbsp;maso na svátky předem a&nbsp;u&nbsp;pultu ho budete mít nachystané.', 'm-veprove', 'Vepřové kotlety na dřevěném prkně'],
      silvestr: ['Silvestr', 'Uzeniny na chlebíčky a&nbsp;mísy', 'Šunky a&nbsp;salámy nakrájíme tolik, kolik potřebujete. Na větší množství se domluvte předem.', 'm-uzeniny', 'Nakrájený salám na tmavém prkně s chilli a rozmarýnem']
    };
    const q = new URLSearchParams(location.search).get('datum');
    let y, mo, da;
    if (/^\d{4}-\d{2}-\d{2}$/.test(q || '')) [y, mo, da] = q.split('-').map(Number);
    else { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Prague', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date()), g = t => +p.find(x => x.type === t).value; y = g('year'); mo = g('month'); da = g('day'); }
    const on = (m, d) => Date.UTC(y, m - 1, d) / 864e5, day = on(mo, da);
    /* Velikonoční neděle (gregoriánský výpočet) */
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30,
      l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), E = on(Math.floor((h + l - 7 * m + 114) / 31), (h + l - 7 * m + 114) % 31 + 1);
    const key = day >= on(12, 25) ? 'silvestr' : day >= on(11, 15) ? 'vanoce' : day >= on(10, 1) ? 'podzim' : day > E + 1 ? 'gril' : day >= E - 35 ? 'velikonoce' : 'zima';
    const [tag, hd, tx, img, alt] = S[key], im = $('img', card);
    im.removeAttribute('srcset'); im.src = `img/w/${img}.webp`; im.alt = alt; im.style.objectPosition = key === 'velikonoce' ? '50% 60%' : '';
    $('.card__no', card).textContent = tag; $('h3', card).innerHTML = hd; $('p', card).innerHTML = tx;
    $('#nowWhen').textContent = 'Právě teď · ' + ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'][mo - 1];
    $$('#year li').forEach(li => li.classList.toggle('on', li.dataset.s === key));
  })();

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
    /* světlý režim: nad fotkou má lišta i údaje v rozích světlé písmo */
    nav.classList.toggle('photo', e > .6 && y <= total * .82); hero.classList.toggle('over', e > .86);
    callbar.classList.toggle('on', y > vh * 1.2);
    requestAnimationFrame(frameLoop);
  }
  requestAnimationFrame(frameLoop);
})();
