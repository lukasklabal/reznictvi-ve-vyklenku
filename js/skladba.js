/* Řeznictví Ve Výklenku · skladba jídla: hotová jídla, konfigurátor burgeru, účtenka */
(() => {
  const { $, $$, reduce, toast } = window.VV;
  const SHOP = 'shop', ASK = 'ask', ELSE = 'else';
  const narrow = () => innerWidth <= 980;

  /* ---------- čeština a množství ---------- */
  const P = {
    ks: ['ks', 'ks', 'ks'], plat: ['plátek', 'plátky', 'plátků'], kol: ['kolečko', 'kolečka', 'koleček'],
    str: ['stroužek', 'stroužky', 'stroužků'], kra: ['krajíc', 'krajíce', 'krajíců'], list: ['list', 'listy', 'listů'],
    os: ['osobu', 'osoby', 'osob'], bur: ['burger', 'burgery', 'burgerů'],
    vr: ['vrstva', 'vrstvy', 'vrstev'], pol: ['položka', 'položky', 'položek']
  };
  const pl = (n, f) => f[n === 1 ? 0 : (n >= 2 && n <= 4 ? 1 : 2)];
  function fmtQ(total, u) {
    if (u === 'g' || u === 'ml') {
      const step = total >= 300 ? 50 : 10;
      const v = Math.max(step, Math.round(total / step) * step);
      if (v >= 1000) return (v / 1000).toLocaleString('cs-CZ', { maximumFractionDigits: 2 }) + ' ' + (u === 'g' ? 'kg' : 'l');
      return v + ' ' + u;
    }
    const n = Math.max(1, Math.ceil(total - 1e-9));
    return n + ' ' + pl(n, P[u]);
  }

  /* ==========================================================================
     A · Hotová jídla. Množství jsou na jednu dospělou porci.
     [název, množství na osobu, jednotka, kde koupit, pevná poznámka]
     ========================================================================== */
  const MEALS = [
    { id: 'svickova', nm: 'Svíčková na smetaně', meat: 'hovězí', sub: 'Hovězí zadní, smetanová omáčka, knedlík', items: [
      ['Hovězí zadní nebo falešná svíčková', 300, 'g', SHOP],
      ['Slanina na prošpikování', 20, 'g', SHOP],
      ['Nové koření, bobkový list, celý pepř', 0, '', SHOP, 'dle chuti'],
      ['Kořenová zelenina (mrkev, celer, petržel)', 150, 'g', ELSE],
      ['Cibule', .5, 'ks', ELSE],
      ['Smetana ke šlehání', 80, 'ml', ELSE],
      ['Houskový knedlík', .25, 'ks', ELSE],
      ['Hořčice, citron, brusinky', 0, '', ELSE, 'na dochucení']] },
    { id: 'gulas', nm: 'Hovězí guláš', meat: 'hovězí', sub: 'Kližka, hodně cibule, paprika', items: [
      ['Hovězí kližka', 300, 'g', SHOP],
      ['Sádlo', 15, 'g', SHOP],
      ['Mletá paprika, kmín, majoránka', 0, '', SHOP, 'dle chuti'],
      ['Chléb', 0, '', ASK, '1 bochník'],
      ['Cibule', 150, 'g', ELSE],
      ['Česnek', 1, 'str', ELSE],
      ['Rajčatový protlak', 0, '', ELSE, '1 lžíce']] },
    { id: 'rizek', nm: 'Smažený řízek', meat: 'vepřové', sub: 'Kotleta, trojobal, brambory', items: [
      ['Vepřová kotleta bez kosti nebo kýta', 300, 'g', SHOP],
      ['Sádlo na smažení', 50, 'g', SHOP],
      ['Vejce', .5, 'ks', ELSE],
      ['Hladká mouka', 20, 'g', ELSE],
      ['Strouhanka', 40, 'g', ELSE],
      ['Brambory', 250, 'g', ELSE],
      ['Citron', 0, '', ELSE, '1 ks']] },
    { id: 'steak', nm: 'Steak z roštěné', meat: 'hovězí', sub: 'Roštěná, hrubá sůl, máslo', items: [
      ['Hovězí roštěná', 300, 'g', SHOP],
      ['Hrubá sůl a pepř', 0, '', SHOP, 'dle chuti'],
      ['Máslo', 15, 'g', ELSE],
      ['Česnek', 1, 'str', ELSE],
      ['Rozmarýn nebo tymián', 0, '', ELSE, '1 svazek']] },
    { id: 'gril', nm: 'Grilovačka', meat: 'vepřové', sub: 'Naložená krkovička, klobásy, chléb', items: [
      ['Naložená krkovička (chilli, chilli s česnekem, nebo bylinky)', 300, 'g', SHOP],
      ['Klobásy na gril', 1, 'ks', SHOP],
      ['Chléb', 0, '', ASK, '1 bochník'],
      ['Hořčice a omáčky', 0, '', ASK, 'dle chuti'],
      ['Zelenina na gril (paprika, cuketa)', 150, 'g', ELSE]] },
    { id: 'tatarak', nm: 'Tatarský biftek', meat: 'hovězí', sub: 'Hovězí zadní, topinky, česnek', items: [
      ['Hovězí zadní na tatarák', 120, 'g', SHOP],
      ['Mletá paprika, pepř, sůl', 0, '', SHOP, 'dle chuti'],
      ['Chléb na topinky', 2, 'kra', ASK],
      ['Vejce (žloutek)', 1, 'ks', ELSE],
      ['Cibule', .25, 'ks', ELSE],
      ['Česnek', 1, 'str', ELSE],
      ['Hořčice, kečup, worcester', 0, '', ELSE, 'na dochucení'],
      ['Olej na topinky', 0, '', ELSE, 'trochu']] },
    { id: 'kure', nm: 'Pečená kuřecí stehna', meat: 'drůbeží', sub: 'Stehna, kmín, brambory', items: [
      ['Kuřecí stehna', 300, 'g', SHOP],
      ['Koření na kuře, kmín', 0, '', SHOP, 'dle chuti'],
      ['Brambory', 250, 'g', ELSE],
      ['Máslo', 15, 'g', ELSE],
      ['Česnek', 1, 'str', ELSE]] },
    { id: 'licka', nm: 'Hovězí líčka na víně', meat: 'hovězí', sub: 'Líčka, červené víno, bramborová kaše', items: [
      ['Hovězí líčka', 300, 'g', SHOP],
      ['Slanina', 20, 'g', SHOP],
      ['Bobkový list, nové koření, tymián', 0, '', SHOP, 'dle chuti'],
      ['Kořenová zelenina', 100, 'g', ELSE],
      ['Cibule', .5, 'ks', ELSE],
      ['Červené víno', 100, 'ml', ELSE],
      ['Brambory na kaši', 250, 'g', ELSE],
      ['Máslo', 20, 'g', ELSE],
      ['Mléko', 50, 'ml', ELSE]] }
  ];

  /* ==========================================================================
     B · Burger. Vrstvy kreslí js/burger-art.js (pohled zepředu, mírně shora).
     k = klíč kresby.
     ========================================================================== */
  const A = window.VVArt;

  /* w = kde koupit, q/u = množství na jeden burger, ln = název na seznamu,
     pack = z kolika koleček je jeden kus, one = pevné množství bez násobení */
  const ING = {
    bs: { nm: 'Se sezamem', ln: 'Housky se sezamem', cat: 'bun', w: ASK, c: '#d9903d' },
    bb: { nm: 'Brioška', ln: 'Briošky', cat: 'bun', w: ELSE, c: '#e9ad4f' },
    bc: { nm: 'Celozrnná', ln: 'Celozrnné housky', cat: 'bun', w: ELSE, c: '#9c6230' },

    ph: { nm: 'Hovězí burger 250 g', ch: 'Hovězí 250 g', ln: 'Hovězí burgery po 250 g', cat: 'maso', w: SHOP, c: '#4f2c1c', q: 1, u: 'ks', k: 'patty', meat: 1 },
    pk: { nm: 'Plátek krkovičky', ch: 'Krkovička', ln: 'Krkovička na plátky', cat: 'maso', w: SHOP, c: '#c2855a', q: 1, u: 'plat', k: 'pork', meat: 1 },

    sc: { nm: 'Čedar', cat: 'syr', w: SHOP, c: '#f5a623', q: 1, u: 'plat', k: 'cheese:sc' },
    se: { nm: 'Eidam', cat: 'syr', w: SHOP, c: '#f6d365', q: 1, u: 'plat', k: 'cheese:se' },
    sn: { nm: 'Niva', cat: 'syr', w: SHOP, c: '#e9e3cf', q: 1, u: 'plat', k: 'cheese:sn' },
    su: { nm: 'Uzený sýr', cat: 'syr', w: SHOP, c: '#dfb163', q: 1, u: 'plat', k: 'cheese:su' },

    us: { nm: 'Slanina', ln: 'Slanina na plátky', cat: 'uz', w: SHOP, c: '#9a2a24', q: 2, u: 'plat', k: 'bacon' },
    uh: { nm: 'Šunka', cat: 'uz', w: SHOP, c: '#f09aa6', q: 1, u: 'plat', k: 'ham' },
    uc: { nm: 'Chorizo', cat: 'uz', w: SHOP, c: '#b5301d', q: 4, u: 'kol', k: 'chorizo' },
    up: { nm: 'Prosciutto', cat: 'uz', w: SHOP, c: '#b8434e', q: 1, u: 'plat', k: 'prosciutto' },

    zs: { nm: 'Salát', ln: 'Hlávkový salát', cat: 'zel', w: ELSE, c: '#7dbb42', q: 1, u: 'list', k: 'lettuce' },
    zr: { nm: 'Rajče', ln: 'Rajčata', cat: 'zel', w: ELSE, c: '#d93a26', q: 2, u: 'kol', pack: 6, k: 'tomato' },
    zc: { nm: 'Červená cibule', cat: 'zel', w: ELSE, c: '#a24c8a', q: 3, u: 'kol', pack: 12, k: 'onion' },
    zk: { nm: 'Karamelizovaná cibule', ch: 'Karamel. cibule', ln: 'Cibule na karamelizování', cat: 'zel', w: ELSE, c: '#a8651f', q: .5, u: 'ks', k: 'caramel' },
    zo: { nm: 'Kyselá okurka', ln: 'Kyselé okurky', cat: 'zel', w: ELSE, c: '#7f9a35', q: 3, u: 'kol', pack: 8, k: 'pickle' },
    zj: { nm: 'Jalapeños', cat: 'zel', w: ELSE, c: '#3c8a2b', one: '1 sklenice', k: 'jalapeno', hot: 1 },
    zu: { nm: 'Rukola', cat: 'zel', w: ELSE, c: '#3d7f2b', one: '1 balení', k: 'rukola' },
    za: { nm: 'Avokádo', cat: 'zel', w: ELSE, c: '#c8d86b', q: .25, u: 'ks', k: 'avocado' },

    ok: { nm: 'Kečup', cat: 'om', w: ASK, c: '#c62828', one: '1 lahev', k: 'sauce:ok' },
    oh: { nm: 'Hořčice', cat: 'om', w: ASK, c: '#dfb400', one: '1 kelímek', k: 'sauce:oh' },
    om: { nm: 'Majonéza', cat: 'om', w: ELSE, c: '#f3ecd9', one: '1 sklenice', k: 'sauce:om' },
    ob: { nm: 'BBQ omáčka', cat: 'om', w: ASK, c: '#5a2d1a', one: '1 lahev', k: 'sauce:ob' },
    oc: { nm: 'Chilli omáčka', cat: 'om', w: ASK, c: '#e2571e', one: '1 lahev', k: 'sauce:oc', hot: 1 },

    tv: { nm: 'Volské oko', ln: 'Vejce', cat: 'top', w: ELSE, c: '#f6ae1b', q: 1, u: 'ks', k: 'egg', egg: 1 },
    tk: { nm: 'Cibulové kroužky', cat: 'top', w: ELSE, c: '#d6952a', one: '1 balení', k: 'rings' }
  };
  const CATS = [['bun', 'Houska'], ['maso', 'Maso'], ['syr', 'Sýry'], ['uz', 'Uzeniny'], ['zel', 'Zelenina'], ['om', 'Omáčky'], ['top', 'Navrch']];
  const MAX = 12;

  /* ---------- stav ---------- */
  const st = { tab: -1, meal: null, osob: 4, when: '', bun: 'bs', layers: [], burgeru: 4, per: 1, name: '', rival: null, receipt: null, burgerReady: false };
  /* odkazy ke sdílení vedou přes stránky burger/, pozvanka/ a seznam/: mají vlastní náhled do chatu */
  const SITE = location.origin + location.pathname.replace(/[^/]*$/, '');
  const cleanWhen = s => String(s || '').replace(/[#<>~]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);

  /* ==========================================================================
     Seznamy
     ========================================================================== */
  function mealList(id, n) {
    const m = MEALS.find(x => x.id === id);
    const shop = [], other = [];
    m.items.forEach(([nm, q, u, w, note]) => (w === ELSE ? other : shop).push({ n: nm, q: q ? fmtQ(q * n, u) : note, ask: w === ASK }));
    return { code: `m.${id}.${n}` + (st.when ? '~' + encodeURIComponent(st.when) : ''), title: m.nm, sub: `pro ${n} ${pl(n, P.os)}`, when: st.when, shop, other };
  }
  function burgerList() {
    const lidi = st.burgeru, n = lidi * st.per, shop = [], other = [], cnt = {};
    st.layers.forEach(l => cnt[l.id] = (cnt[l.id] || 0) + 1);
    const push = (def, q) => (def.w === ELSE ? other : shop).push({ n: def.ln || def.nm, q, ask: def.w === ASK });
    Object.keys(ING).forEach(id => {
      const d = ING[id];
      if (d.cat === 'bun') { if (id === st.bun) push(d, fmtQ(n, 'ks')); return; }
      const c = cnt[id]; if (!c) return;
      if (d.one) return push(d, d.one);
      const total = c * n * d.q;
      push(d, d.pack ? fmtQ(total / d.pack, 'ks') : fmtQ(total, d.u));
    });
    if (st.layers.some(l => ING[l.id].meat)) shop.push({ n: 'Sůl a pepř na maso', q: 'dle chuti', ask: false });
    /* maso vždy nahoře */
    shop.sort((a, b) => (/burger|Krkovi/.test(b.n) ? 1 : 0) - (/burger|Krkovi/.test(a.n) ? 1 : 0));
    return { code: burgerCode(), title: burgerName(), sub: `${n} ${pl(n, P.bur)} pro ${lidi} ${pl(lidi, P.os)}`, shop, other };
  }

  /* ==========================================================================
     Účtenka
     ========================================================================== */
  const feed = $('#feed'), tillAct = $('#tillAct'), tillEmpty = $('#tillEmpty');
  const tool = $('#tool'), grid = $('#buildGrid'), draft = $('#draft'), rBack = $('#rBack'), flow = $$('#flow li');
  /* vpravo je vždy jedna věc: nápověda, rozepsaný burger, nebo hotový seznam */
  function syncTill() {
    const isB = !!st.receipt && st.receipt.code[0] === 'b';
    draft.hidden = !(st.tab === 1 && !isB);
    tillEmpty.hidden = !!st.receipt || !draft.hidden;
    rBack.hidden = !isB;
    const step = st.tab < 0 ? 0 : st.receipt ? 2 : 1;
    flow.forEach((li, k) => { li.classList.toggle('on', k === step); li.classList.toggle('done', k < step); });
    paintStub();
  }
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const checkedOf = code => { try { return JSON.parse(localStorage.getItem('vv:' + code)) || []; } catch (e) { return []; } };
  function rows(list, off, checked) {
    return list.map((it, i) => `<li><label><input type="checkbox" data-k="${off + i}"${checked.includes(off + i) ? ' checked' : ''}><span class="bx" aria-hidden="true"></span><span class="nm">${esc(it.n)}${it.ask ? '<sup>*</sup>' : ''}</span><span class="qt">${esc(it.q)}</span></label></li>`).join('');
  }
  function showReceipt(r, print) {
    st.receipt = r;
    const ch = checkedOf(r.code), anyAsk = r.shop.some(i => i.ask);
    const html = `<div class="receipt${print && !reduce ? ' print' : ''}">
      <img class="receipt__logo" src="img/logo.png" alt="Řeznictví Ve Výklenku" width="200" height="46">
      <p class="receipt__k">Nákupní seznam</p>
      <p class="receipt__t">${esc(r.title)}</p>
      <p class="receipt__for">${esc(r.sub)}</p>
      ${r.when ? `<p class="receipt__inv"><span>Pozvánka</span> ${esc(r.when)}</p>` : ''}
      <hr>
      <h4>U nás v řeznictví<span>${r.shop.length} ${pl(r.shop.length, P.pol)}</span></h4>
      <ul class="rl">${rows(r.shop, 0, ch)}</ul>
      ${anyAsk ? '<p class="receipt__note"><sup>*</sup> Podle denní nabídky, zeptejte se u pultu.</p>' : ''}
      ${r.other.length ? `<hr><h4 class="else">Jinde<span>${r.other.length} ${pl(r.other.length, P.pol)}</span></h4><ul class="rl">${rows(r.other, 100, ch)}</ul>` : ''}
      <hr>
      <p class="receipt__foot"><b>Milady Horákové 689/6, Praha 7</b>Po–pá 7:00–18:30 · So 8:00–12:00<br>603 311 849 · 734 770 165</p>
      <div class="receipt__bar" aria-hidden="true"></div>
      <p class="receipt__thx">Ať vám chutná!</p>
      <p class="receipt__rate"><a href="${GOOGLE}" target="_blank" rel="noopener">Chutnalo? Dejte nám hvězdičky na Googlu <span aria-hidden="true">★★★★★</span></a></p>
    </div>`;
    const old = $('.receipt', feed); if (old) old.remove();
    feed.insertAdjacentHTML('beforeend', html);
    tillAct.hidden = false; syncTill();
    history.replaceState(null, '', '#seznam=' + r.code);
  }
  function clearReceipt() {
    const old = $('.receipt', feed); if (old) old.remove();
    st.receipt = null; tillAct.hidden = true; syncTill();
    history.replaceState(null, '', location.pathname + location.search);
  }
  feed.addEventListener('change', e => {
    if (!e.target.matches('input[type=checkbox]') || !st.receipt) return;
    const ks = $$('input:checked', feed).map(i => +i.dataset.k);
    try { localStorage.setItem('vv:' + st.receipt.code, JSON.stringify(ks)); } catch (err) { /* soukromý režim */ }
  });

  const shareUrl = () => SITE + 'seznam/#' + st.receipt.code;
  function receiptText() {
    const r = st.receipt, L = [`Nákupní seznam: ${r.title} (${r.sub})`];
    if (r.when) L.push(`Kdy: ${r.when}`);
    L.push('', 'U NÁS V ŘEZNICTVÍ VE VÝKLENKU');
    r.shop.forEach(i => L.push(`☐ ${i.n}${i.ask ? ' *' : ''} — ${i.q}`));
    if (r.shop.some(i => i.ask)) L.push('* podle denní nabídky, zeptejte se u pultu');
    if (r.other.length) { L.push('', 'JINDE'); r.other.forEach(i => L.push(`☐ ${i.n} — ${i.q}`)); }
    L.push('', 'Řeznictví Ve Výklenku, Milady Horákové 689/6, Praha 7', 'Po–pá 7:00–18:30, so 8:00–12:00 · tel. 603 311 849');
    return L.join('\n');
  }
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; }
    catch (e) { const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0'; document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (er) { /* nic */ } ta.remove(); return ok; }
  }
  $('#rCopy').addEventListener('click', async () => toast(await copyText(receiptText() + '\n' + shareUrl()) ? 'Seznam je zkopírovaný' : 'Kopírování se nepovedlo'));
  /* tisk: na papír jde jen účtenka, zbytek stránky se schová */
  $('#rPrint').addEventListener('click', () => {
    const r = $('.receipt', feed); if (!r) return;
    const old = $('#printBox'); if (old) old.remove();
    const box = document.createElement('div'), copy = r.cloneNode(true);
    box.id = 'printBox'; copy.classList.remove('print'); box.append(copy); document.body.append(box);
    document.documentElement.classList.add('printing');
    const after = () => { box.remove(); document.documentElement.classList.remove('printing'); removeEventListener('afterprint', after); };
    addEventListener('afterprint', after);
    print();
  });
  $('#rShare').addEventListener('click', async () => {
    const data = { title: 'Nákupní seznam · Řeznictví Ve Výklenku', text: receiptText(), url: shareUrl() };
    if (navigator.share) { try { await navigator.share(data); } catch (e) { /* zrušeno */ } return; }
    toast(await copyText(data.text + '\n' + data.url) ? 'Seznam i odkaz jsou zkopírované' : 'Sdílení se nepovedlo');
  });

  /* účtenka jako obrázek */
  function wrap(ctx, text, maxW) {
    const out = []; let line = '';
    text.split(' ').forEach(w => { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; });
    if (line) out.push(line); return out;
  }
  async function receiptImage() {
    const r = st.receipt, W = 1080, pad = 84, ink = '#1d1a17', muted = '#857c70', red = '#e3101a';
    if (document.fonts) await document.fonts.ready;
    const logo = new Image(); logo.src = 'img/logo.png'; await logo.decode().catch(() => { });
    const c = document.createElement('canvas'), x = c.getContext('2d');
    const F = { body: '500 34px Inter, sans-serif', qty: '700 34px Inter, sans-serif', lab: '700 24px Inter, sans-serif', small: '400 28px Inter, sans-serif' };
    /* nejdřív spočítat výšku */
    x.font = F.body;
    const groups = [['U NÁS V ŘEZNICTVÍ', r.shop, red]]; if (r.other.length) groups.push(['JINDE', r.other, ink]);
    let hh = 0;
    groups.forEach(([, list]) => { hh += 112; list.forEach(it => { x.font = F.qty; const qw = x.measureText(it.q).width; x.font = F.body; hh += wrap(x, it.n + (it.ask ? ' *' : ''), W - pad * 2 - 70 - qw - 30).length * 44 + 30; }); hh += 40; });
    const Hh = 530 + hh + 360 + (r.when ? 64 : 0);
    c.width = W; c.height = Hh;
    /* papír se zubatým okrajem */
    x.fillStyle = '#0e0c0b'; x.fillRect(0, 0, W, Hh);
    x.fillStyle = '#f7f2e8'; x.beginPath(); x.moveTo(30, 30); x.lineTo(W - 30, 30); x.lineTo(W - 30, Hh - 60);
    for (let i = W - 30; i > 30; i -= 34) { x.lineTo(i - 17, Hh - 34); x.lineTo(i - 34, Hh - 60); }
    x.closePath(); x.fill();
    let y = 110;
    if (logo.naturalWidth) { const lw = 560, lh = lw * logo.naturalHeight / logo.naturalWidth; x.drawImage(logo, (W - lw) / 2, y, lw, lh); y += lh + 62; }
    x.textAlign = 'center'; x.fillStyle = muted; x.font = F.lab; try { x.letterSpacing = '7px'; } catch (e) { /* starší prohlížeč */ }
    x.fillText('NÁKUPNÍ SEZNAM', W / 2, y); y += 100; try { x.letterSpacing = '0px'; } catch (e) { /* nic */ }
    x.fillStyle = red; x.font = '700 104px Caveat, cursive'; x.fillText(r.title, W / 2, y, W - pad * 2); y += 58;
    x.fillStyle = muted; x.font = F.small; x.fillText(r.sub, W / 2, y); y += 56;
    if (r.when) {
      /* pozvánka: žlutá cenovka s časem */
      x.font = '700 44px Caveat, cursive'; const tw = Math.min(W - pad * 2, x.measureText('Pozvánka · ' + r.when).width + 56);
      x.save(); x.translate(W / 2, y - 4); x.rotate(-.025); x.fillStyle = '#f6d63a'; x.fillRect(-tw / 2, -40, tw, 58);
      x.fillStyle = ink; x.fillText('Pozvánka · ' + r.when, 0, 4, tw - 40); x.restore(); y += 64;
    }
    const dash = () => { x.strokeStyle = 'rgba(29,26,23,.3)'; x.lineWidth = 3; x.setLineDash([12, 10]); x.beginPath(); x.moveTo(pad, y); x.lineTo(W - pad, y); x.stroke(); x.setLineDash([]); };
    groups.forEach(([label, list, col]) => {
      dash(); y += 62;
      y += 12;
      x.fillStyle = col; x.beginPath(); if (x.roundRect) x.roundRect(pad - 18, y - 46, W - pad * 2 + 36, 68, 12); else x.rect(pad - 18, y - 46, W - pad * 2 + 36, 68); x.fill();
      x.textAlign = 'left'; x.fillStyle = col === red ? '#fff' : '#f7f2e8'; x.font = '800 31px Inter, sans-serif'; try { x.letterSpacing = '5px'; } catch (e) { /* nic */ } x.fillText(label, pad + 6, y); try { x.letterSpacing = '1px'; } catch (e) { /* nic */ }
      x.font = '600 24px Inter, sans-serif'; x.textAlign = 'right'; x.globalAlpha = .85; x.fillText(`${list.length} ${pl(list.length, P.pol)}`, W - pad - 6, y - 2); x.globalAlpha = 1; x.textAlign = 'left'; try { x.letterSpacing = '0px'; } catch (e) { /* nic */ }
      y += 38;
      list.forEach(it => {
        x.font = F.qty; const qw = x.measureText(it.q).width;
        x.font = F.body; const lines = wrap(x, it.n + (it.ask ? ' *' : ''), W - pad * 2 - 70 - qw - 30);
        y += 44;
        x.strokeStyle = ink; x.lineWidth = 3; x.strokeRect(pad, y - 30, 34, 34);
        x.fillStyle = ink; lines.forEach((ln, i) => x.fillText(ln, pad + 62, y + i * 44));
        x.font = F.qty; x.textAlign = 'right'; x.fillText(it.q, W - pad, y); x.textAlign = 'left';
        y += (lines.length - 1) * 44 + 30;
      });
      y += 40;
    });
    dash(); y += 70;
    x.textAlign = 'center'; x.fillStyle = ink; x.font = '700 32px Inter, sans-serif'; x.fillText('Milady Horákové 689/6, Praha 7', W / 2, y); y += 46;
    x.fillStyle = muted; x.font = F.small; x.fillText('Po–pá 7:00–18:30 · So 8:00–12:00 · 603 311 849', W / 2, y); y += 44;
    if (r.shop.some(i => i.ask)) { x.fillText('* podle denní nabídky, zeptejte se u pultu', W / 2, y); y += 44; }
    y += 30; x.fillStyle = ink; x.font = '700 60px Caveat, cursive'; x.fillText('Ať vám chutná!', W / 2, y);
    return new Promise(res => c.toBlob(res, 'image/png'));
  }
  $('#rImg').addEventListener('click', async () => {
    const blob = await receiptImage(); if (!blob) return toast('Obrázek se nepovedlo vytvořit');
    const file = new File([blob], 'nakupni-seznam.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && VV.isPhone()) { try { await navigator.share({ files: [file], title: 'Nákupní seznam' }); } catch (e) { /* zrušeno */ } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'nakupni-seznam.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Obrázek je stažený');
  });

  /* ==========================================================================
     A · výběr jídla
     ========================================================================== */
  const dishesEl = $('#dishes');
  dishesEl.innerHTML = MEALS.map(m => `<button class="dish" type="button" data-id="${m.id}" aria-pressed="false"><span class="dish__pic"><img src="img/w/jidla/${m.id}.webp" alt="" width="800" height="600" loading="lazy"></span><span class="dish__meat">${m.meat}</span><span class="dish__ok" aria-hidden="true">✓</span><span class="dish__txt"><span class="dish__nm">${m.nm}</span><span class="dish__sub">${m.sub}</span></span></button>`).join('');
  function pickMeal(id, print) {
    st.meal = id;
    dishesEl.classList.add('picked'); $('#peopleActs').hidden = false;
    $('#peoplePic').innerHTML = `<img src="img/w/jidla/${id}.webp" alt="">`;
    $('#peopleNm').textContent = MEALS.find(x => x.id === id).nm;
    $$('.dish', dishesEl).forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
    showReceipt(mealList(id, st.osob), print);
  }
  /* maso → skladba: co z vybraného druhu masa uvařit */
  const ideaBoxes = $$('[data-ideas]'), CUTS = ['hovězí', 'vepřové', 'telecí', 'jehněčí', 'drůbeží'];
  const SHORT = { svickova: 'Svíčková', gulas: 'Guláš', rizek: 'Řízek', steak: 'Steak', gril: 'Grilovačka', tatarak: 'Tatarák', kure: 'Pečená stehna', licka: 'Líčka na víně' };
  function paintIdeas(i) {
    const ms = MEALS.filter(m => m.meat === CUTS[i]);
    /* na telefonu patří tipy pod fotku rozbaleného druhu masa */
    const listBox = $('.ideas--list'), host = $$('#cuts > li')[i], inner = host && $('.cut__media > div', host);
    if (listBox && inner) inner.append(listBox);
    ideaBoxes.forEach(box => {
      box.innerHTML = ms.length ? ms.map(m => `<button class="idea" type="button" data-meal="${m.id}" aria-label="${m.nm}: připravit nákupní seznam">${SHORT[m.id] || m.nm}<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.6"/></svg></button>`).join('') : '<span class="ideas__none">S přípravou poradí řezník u pultu.</span>';
      if (!reduce) $$('.idea', box).forEach((b, k) => b.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: k * 40, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' }));
      box.onclick = e => {
        const b = e.target.closest('[data-meal]'); if (!b) return;
        setTab(0); st.when = ''; pickMeal(b.dataset.meal, true);
        $('#skladba').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      };
    });
  }
  paintIdeas(0);
  document.addEventListener('vv:cut', e => paintIdeas(e.detail));

  dishesEl.addEventListener('click', e => {
    const b = e.target.closest('.dish'); if (!b) return;
    st.when = ''; pickMeal(b.dataset.id, true);
    if (narrow()) setTimeout(() => $('.people').scrollIntoView({ behavior: 'smooth', block: 'center' }), 250);
  });

  /* ---------- počítadla ---------- */
  $$('[data-stepper]').forEach(el => {
    const key = el.dataset.stepper, [minus, plus] = $$('button', el), out = $('output span', el);
    const paint = () => { out.textContent = st[key]; out.classList.remove('bump'); void out.offsetWidth; out.classList.add('bump'); };
    const set = v => {
      v = Math.min(20, Math.max(1, v)); if (v === st[key]) return; st[key] = v; paint();
      if (key === 'osob' && st.meal && st.tab === 0) showReceipt(mealList(st.meal, v), false);
      if (key === 'burgeru') paintTot();
      if (key === 'burgeru' && st.receipt && st.receipt.code[0] === 'b') showReceipt(burgerList(), false);
    };
    minus.addEventListener('click', () => set(st[key] - 1));
    plus.addEventListener('click', () => set(st[key] + 1));
    el._paint = () => { out.textContent = st[key]; };
  });

  /* ==========================================================================
     B · burger
     ========================================================================== */
  const pal = $('#pal'), burgerEl = $('#burger'), view = $('#stageView'), hintEl = $('#stageHint'), nameEl = $('#burgerName'), hEl = $('#burgerH');
  const WHERE = { [SHOP]: ['shop', 'u nás'], [ASK]: ['ask', 'u pultu na dotaz'], [ELSE]: ['else', 'jinde'] };
  const keyOf = id => ING[id].cat === 'bun' ? 'top:' + id : ING[id].k;
  const TIPS = {
    bun: 'Základ, který všechno podrží. Vyberte jednu.',
    /* zdroj: původní web řeznictví (mleté na hamburgery jen z hovězího předního, pera a krku) */
    maso: 'Mleté na burgery děláme jen z hovězího předního, z pera a krku. Má akorát libového masa i tuku.',
    syr: 'Plátek sýra se na teplém mase rozteče.',
    uz: 'Slanina, šunka, chorizo nebo prosciutto od našeho pultu.',
    zel: 'Něco čerstvého a křupavého k masu.',
    om: 'Stačí jedna nebo dvě, ať je pořád cítit maso.',
    top: 'Tečka na konec. Pak už jen přiklopit.'
  };
  let cat = 'bun';
  const ptabs = $('#ptabs');
  ptabs.innerHTML = '<span class="ptabs__ink" aria-hidden="true"></span>' + CATS.map(([c, label], i) => `<button class="ptab" type="button" role="tab" id="ptab-${c}" aria-controls="tiles-${c}" aria-selected="${c === cat}" tabindex="${c === cat ? 0 : -1}" data-cat="${c}"><b>${i + 1}</b>${label}</button>`).join('');
  pal.innerHTML = '<div class="pal__head"><p class="pal__k" id="palK"></p><h3 class="pal__t" id="palT"></h3><p class="pal__d" id="palD"></p></div>' +
    `<p class="pal__full" id="palFull" role="status"><b>A dost, víc se tam nevejde!</b> ${MAX} vrstev je strop. S&nbsp;další byste burger nedostali do pusy. Chcete něco vyměnit? Nejdřív jednu vrstvu vyndejte: tlačítkem − u&nbsp;suroviny, nebo kliknutím přímo na ni v&nbsp;burgeru.</p>` +
    `<div class="ings">${CATS.map(([c, label]) => `<div class="ings__grp" id="tiles-${c}" role="${c === 'bun' ? 'radiogroup' : 'group'}" aria-label="${label}" data-cat="${c}"${c === cat ? '' : ' hidden'}>${Object.keys(ING).filter(id => ING[id].cat === c).map(id => {
      const d = ING[id], w = WHERE[d.w];
      return `<div class="ingw"><button class="ing" type="button" ${c === 'bun' ? `role="radio" aria-checked="${id === st.bun}" data-bun="${id}"` : `data-add="${id}" aria-label="Přidat: ${d.nm}"`}><span class="ing__pic"><canvas width="384" height="180" data-thumb="${keyOf(id)}"></canvas></span><span class="ing__nm">${d.ch || d.nm}</span><span class="ing__w ing__w--${w[0]}">${w[1]}</span><em>${c === 'bun' ? '✓' : ''}</em></button>${c === 'bun' ? '' : `<button class="ing__rm" type="button" data-rm="${id}" aria-label="Odebrat: ${d.nm}" tabindex="-1">−</button>`}</div>`;
    }).join('')}</div>`).join('')}</div>` +
    '<div class="pal__nav"><button class="mini" type="button" id="palPrev">← Zpět</button><button class="btn btn--sm btn--ghost" type="button" id="palNext"></button></div>';
  const ink = $('.ptabs__ink', ptabs), mine = $('#mine'), mineN = $('#mineN');
  const palFull = $('#palFull'), capEl = $('#cap'), capT = $('#capT');
  const palK = $('#palK'), palT = $('#palT'), palD = $('#palD'), palPrev = $('#palPrev'), palNext = $('#palNext');


  /* náhled ingredience: stejná bitmapa jako v burgeru, oříznutá na obsah */
  const boxes = new Map();
  function boxOf(key, src) {
    let bb = boxes.get(key);
    if (!bb) {
      bb = [0, 0, src.width, src.height];
      try {
        const w = 170, h = Math.round(A.art(key).H / 2), t = document.createElement('canvas'); t.width = w; t.height = h;
        const x = t.getContext('2d'); x.drawImage(src, 0, 0, w, h);
        const px = x.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (px[(j * w + i) * 4 + 3] > 150) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
        if (x1 > x0) { const fx = src.width / w, fy = src.height / h; bb = [x0 * fx, y0 * fy, (x1 - x0 + 1) * fx, (y1 - y0 + 1) * fy]; }
      } catch (e) { /* bitmapu nejde přečíst: vykreslí se celá */ }
      boxes.set(key, bb);
    }
    return bb;
  }
  const fit = (cv, bb) => Math.min(cv.width * .92 / bb[2], cv.height * .86 / bb[3]);
  function thumb(cv) {
    const key = cv.dataset.thumb;
    A.bitmap(key).then(src => {
      const bb = boxOf(key, src), c = cv.getContext('2d'), k = fit(cv, bb);
      c.clearRect(0, 0, cv.width, cv.height);
      c.drawImage(src, bb[0], bb[1], bb[2], bb[3], (cv.width - bb[2] * k) / 2, (cv.height - bb[3] * k) / 2, bb[2] * k, bb[3] * k);
    }).catch(() => {});
  }
  const moveInk = () => { const t = $(`.ptab[data-cat="${cat}"]`, ptabs); ink.style.width = t.offsetWidth + 'px'; ink.style.height = t.offsetHeight + 'px'; ink.style.transform = `translate(${t.offsetLeft}px,${t.offsetTop}px)`; };
  function showCat(c, focus) {
    cat = c; pal.dataset.cat = c;
    const ci = CATS.findIndex(x => x[0] === c), last = ci === CATS.length - 1;
    palK.textContent = `Krok ${ci + 1} ze ${CATS.length}`; palT.textContent = CATS[ci][1]; palD.textContent = TIPS[c];
    palPrev.disabled = ci === 0;
    palNext.innerHTML = (last ? 'Připravit nákupní seznam' : 'Další: ' + CATS[ci + 1][1]) + ' <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.6"/></svg>';
    palNext.classList.toggle('btn--ghost', !last);
    $$('.ptab', ptabs).forEach(t => { const on = t.dataset.cat === c; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    moveInk();
    const t = $(`.ptab[data-cat="${c}"]`, ptabs);
    if (ptabs.scrollWidth > ptabs.clientWidth) ptabs.scrollTo({ left: t.offsetLeft - (ptabs.clientWidth - t.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    $$('.ings__grp', pal).forEach(g => {
      const on = g.dataset.cat === c; g.hidden = !on; if (!on) return;
      g.scrollLeft = 0;
      $$('canvas[data-thumb]', g).forEach(cv => { if (!cv._d) { cv._d = 1; thumb(cv); } });
      if (!reduce) $$('.ingw', g).forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateY(16px) scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 440, delay: i * 38, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    });
  }
  ptabs.addEventListener('click', e => { const t = e.target.closest('.ptab'); if (t && t.dataset.cat !== cat) showCat(t.dataset.cat); });
  ptabs.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = CATS.findIndex(x => x[0] === cat); showCat(CATS[(i + (e.key === 'ArrowRight' ? 1 : CATS.length - 1)) % CATS.length][0], true); e.preventDefault();
  });
  addEventListener('resize', () => { if (st.burgerReady) moveInk(); });
  /* bitmapy všech vrstev se připraví předem, ať první přidání nečeká */
  const prewarm = () => { const keys = Object.keys(ING).flatMap(id => ING[id].cat === 'bun' ? ['top:' + id, 'base:' + id] : [ING[id].k]); (function next() { const k = keys.shift(); if (k) A.bitmap(k).catch(() => {}).then(() => setTimeout(next, 30)); })(); };

  /* vrstva = bitmapa + neviditelný obrys, podle kterého se kliká */
  const mk = (cls, key) => {
    const a = A.art(key), el = document.createElement('div'); el.className = 'layer ' + cls; el.style.height = a.H + 'px'; el._art = a;
    const cv = document.createElement('canvas'); cv.className = 'layer__img'; cv.width = Math.round(A.W * A.S); cv.height = Math.round(a.H * A.S);
    el.append(cv);
    el.insertAdjacentHTML('beforeend', `<svg class="layer__hit" viewBox="0 ${-a.top} ${A.W} ${a.H}" aria-hidden="true"><path d="${a.hit}"/></svg>`);
    A.bitmap(key).then(src => cv.getContext('2d').drawImage(src, 0, 0)).catch(() => { const im = new Image(); im.className = 'layer__img'; im.alt = ''; im.src = A.url(a); cv.replaceWith(im); });
    return el;
  };
  let baseEl, topEl; const pick = document.createElement('span'); pick.className = 'pick'; pick.setAttribute('aria-hidden', 'true');
  /* vlaječka s logem: špejle se zapíchne do vršku housky, část pod povrchem se ořízne */
  pick.innerHTML = '<span class="pick__cut"><span class="pick__in"><i class="pick__stick"></i><span class="pick__flag"><img src="img/w/logo-vlajka.webp" alt="" width="720" height="80" decoding="async"></span></span></span><i class="pick__hole"></i>';
  function placePick() {
    /* bod vpichu: horní obrys housky kousek vpravo od středu (obrys je v souřadnicích vrstvy, ta je o 20 px vlevo) */
    const a = topEl._art, X = 214, pts = [...a.hit.matchAll(/L?(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map(m => [+m[1], +m[2]]).filter(q => q[1] < 0);
    const near = pts.reduce((b, q) => Math.abs(q[0] - X) < Math.abs(b[0] - X) ? q : b, pts[0] || [X, -80]);
    pick.style.left = (X - 20) + 'px';
    pick.style.bottom = (parseFloat(topEl.style.bottom) + a.b - near[1] - 7) + 'px';
  }
  function setBun(id, animate) {
    st.bun = id;
    const nb = mk('fixed', 'base:' + id), nt = mk('fixed', 'top:' + id);
    if (baseEl) baseEl.replaceWith(nb); else burgerEl.append(nb);
    if (topEl) topEl.replaceWith(nt); else burgerEl.append(nt);
    baseEl = nb; topEl = nt;
    nb.setAttribute('role', 'listitem'); nb.setAttribute('aria-label', 'Spodek housky'); nt.setAttribute('role', 'listitem'); nt.setAttribute('aria-label', 'Houska ' + ING[id].nm.toLowerCase());
    $$('[data-bun]', pal).forEach(b => b.setAttribute('aria-checked', b.dataset.bun === id));
    layout();
    if (animate && !reduce) [nb, nt].forEach(el => el.animate([{ transform: 'scale(.86)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' }));
  }

  const GOOGLE = 'https://search.google.com/local/writereview?placeid=ChIJFcjcNcaUC0cRk3D17IBNOx0';
  const clean = s => String(s || '').replace(/[.#<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 26);
  function burgerName() { return st.name || burgerAuto(); }
  function burgerAuto() {
    const ids = st.layers.map(l => l.id), n = ids.length, meats = ids.filter(i => ING[i].meat).length;
    if (!n) return 'Jen houska';
    if (!meats) return 'Řezník pláče';
    if (n >= 10) return 'Mrakodrap';
    if (meats >= 3) return 'Trojitej';
    if (meats === 2) return 'Dvojitej';
    if (ids.some(i => ING[i].hot)) return 'Pálivec';
    if (ids.some(i => ING[i].egg)) return 'Snídaňák';
    if (ids.includes('sn')) return 'Nivák';
    if (ids.includes('us')) return 'Slaninový';
    if (ids.includes('sc') || ids.includes('se') || ids.includes('su')) return 'Cheeseburger';
    return 'Klasik';
  }
  /* ---------- trumfy: čtyři čísla, ve kterých se burgery přetahují ---------- */
  const STATS = [['v', 'Výška'], ['m', 'Maso'], ['s', 'Sýr'], ['p', 'Pálivost']];
  function statsOf(bun, ids) {
    const b = A.art('base:' + bun), t = A.art('top:' + bun);
    const h = (b.g + b.t + ids.reduce((s, id) => s + A.art(ING[id].k).t, 0) + t.top - 4) * 11 / 272;
    return { v: Math.round(h * 10) / 10, m: ids.filter(i => ING[i].meat).length, s: ids.filter(i => ING[i].cat === 'syr').length, p: ids.filter(i => ING[i].hot).length };
  }
  const myStats = () => statsOf(st.bun, st.layers.map(l => l.id));
  const statTxt = (k, v) => k === 'v' ? v.toLocaleString('cs-CZ', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' cm' : k === 'p' ? `${Math.min(v, 3)}/3` : v + '×';
  /* skóre proti burgeru, který přišel v odkazu */
  function duelScore() {
    const me = myStats(), rv = st.rival.s; let w = 0, l = 0;
    STATS.forEach(([k]) => { if (me[k] > rv[k]) w++; else if (me[k] < rv[k]) l++; });
    return { me, rv, w, l };
  }
  function paintDuel() {
    const el = document.getElementById('duel'); if (!el) return;
    el.hidden = !st.rival; if (!st.rival) return;
    const { me, rv, w, l } = duelScore();
    $('#duelK', el).textContent = st.rival.o ? 'Odveta!' : 'Výzva';
    $('#duelName', el).textContent = `„${st.rival.name}“`;
    $('#duelStats', el).innerHTML = STATS.map(([k, label]) => {
      const a = me[k], b = rv[k], c = a > b ? 'win' : a < b ? 'lose' : 'tie';
      const big = k === 'p' ? `<span class="heat" role="img" aria-label="${Math.min(a, 3)} ze 3">${[0, 1, 2].map(j => `<i${j < a ? ' class="on"' : ''}></i>`).join('')}</span>` : statTxt(k, a);
      return `<li class="${c}"><span class="duel__l">${label}</span><b>${big}</b><small><i aria-hidden="true">${c === 'win' ? '▲' : c === 'lose' ? '▼' : '='}</i> soupeř ${k === 'v' ? statTxt(k, b).replace(' cm', '') : statTxt(k, b)}</small></li>`;
    }).join('');
    $('#duelScore', el).innerHTML = `<b>${w}<i>:</i>${l}</b><span>${w > l ? 'Vedete' : w < l ? 'Prohráváte' : 'Remíza'}</span>`;
  }
  const burgerCode = () => `b.${st.burgeru}${st.per > 1 ? 'x' + st.per : ''}.${st.bun}.${st.layers.map(l => l.id).join('-')}${st.name ? '.' + st.name : ''}`;
  function paintTot() {
    const n = st.burgeru * st.per; $('#draftTot').textContent = `${n} ${pl(n, P.bur)} celkem`;
    $$('#per button').forEach(b => b.setAttribute('aria-checked', +b.dataset.per === st.per));
  }
  $('#per').addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const bs = $$('#per button'), n = bs[Math.min(2, Math.max(0, st.per - 1 + (e.key === 'ArrowRight' ? 1 : -1)))]; e.preventDefault(); n.focus(); n.click();
  });
  $('#per').addEventListener('click', e => {
    const b = e.target.closest('[data-per]'); if (!b) return;
    st.per = +b.dataset.per; paintTot();
    if (st.receipt && st.receipt.code[0] === 'b') showReceipt(burgerList(), false);
  });
  let lastName = '', fitS = 1, fitTotal = 0;
  function layout() {
    if (!baseEl) return;
    let y = baseEl._art.g;
    baseEl.style.bottom = (y - baseEl._art.b) + 'px'; baseEl.style.zIndex = 1; y += baseEl._art.t;
    st.layers.forEach((l, i) => { const a = l.el._art; l.el.style.bottom = (y - a.b) + 'px'; l.el.style.zIndex = 2 + i; y += a.t; });
    topEl.style.bottom = (y - topEl._art.b) + 'px'; topEl.style.zIndex = 40;
    const total = y + topEl._art.top - 4;
    burgerEl.style.height = total + 'px';
    /* nad burgerem zůstává místo, kam se může odklopit houska a kam se zapíchne vlaječka */
    const s = Math.min(1.3, (view.clientHeight - 30) / (total + 80), (view.clientWidth - 10) / 318);
    fitS = s; fitTotal = total;
    burgerEl.style.setProperty('--bs', s.toFixed(4));
    hEl.innerHTML = (total * 11 / 272).toLocaleString('cs-CZ', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + '<small> cm</small>';
    const cnt = {}; st.layers.forEach(l => cnt[l.id] = (cnt[l.id] || 0) + 1);
    $$('[data-add]', pal).forEach(b => { const c = cnt[b.dataset.add] || 0; b.classList.toggle('has', c > 0); b.parentNode.classList.toggle('has', c > 0); b.nextElementSibling.tabIndex = c ? 0 : -1; if (c) $('em', b).textContent = c + '×'; });
    const n = st.layers.length, full = n >= MAX;
    pal.classList.toggle('full', full); capEl.classList.toggle('full', full);
    $$('i', capEl).forEach((d, k) => d.classList.toggle('on', k < n));
    capT.textContent = full ? `Plno · ${MAX} z ${MAX} vrstev` : `${n} z ${MAX} vrstev`;
    mineN.classList.toggle('full', full);
    $$('.ptab', ptabs).forEach((t, i) => { const has = t.dataset.cat === 'bun' || st.layers.some(l => ING[l.id].cat === t.dataset.cat); t.classList.toggle('has', has); $('b', t).textContent = has ? '✓' : i + 1; });
    mineN.textContent = `${st.layers.length}/${MAX}`;
    mine.textContent = '';
    const row = (cls, c, text, l) => {
      const li = document.createElement('li'); li.className = cls;
      li.innerHTML = `<i style="--c:${c}"></i><span>${text}</span>` + (l ? `<button type="button" aria-label="Vyndat: ${ING[l.id].nm}">×</button>` : '<span></span>');
      if (l) {
        l.row = li;
        $('button', li).addEventListener('click', () => removeLayer(l));
        li.addEventListener('mouseenter', () => l.el.classList.add('hl'));
        li.addEventListener('mouseleave', () => l.el.classList.remove('hl'));
      }
      mine.append(li);
    };
    row('bun', ING[st.bun].c, 'Houska · ' + ING[st.bun].nm.toLowerCase());
    if (!st.layers.length) mine.insertAdjacentHTML('beforeend', '<li class="dl__empty">Zatím jen houska. Přidejte maso.</li>');
    [...st.layers].reverse().forEach(l => row('', ING[l.id].c, ING[l.id].ch || ING[l.id].nm, l));
    row('bun', ING[st.bun].c, 'Spodek housky');
    $('#draftSub').textContent = `${st.layers.length} ${pl(st.layers.length, P.vr)} · ${hEl.textContent}`;
    const nm = burgerName();
    $('#draftName').textContent = nm;
    if (nm !== lastName) { lastName = nm; nameEl.textContent = nm; if (!reduce) nameEl.animate([{ transform: 'rotate(-3deg) scale(.7)', opacity: 0 }, { transform: 'rotate(-3deg) scale(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' }); }
    paintDuel(); paintStub();
    burgerEl.classList.remove('done');
    if (st.receipt && st.receipt.code[0] === 'b' && st.receipt.code !== burgerCode()) clearReceipt();
  }
  const hint = t => { hintEl.textContent = t; };

  const stageEl = $('#stage'), bump = () => { burgerEl.classList.remove('squash'); void burgerEl.offsetWidth; burgerEl.classList.add('squash'); };
  /* Houska se odklopí jako víko. Pant je přesně na jejím spodním okraji na straně
     od dlaždice, takže se při otáčení nikam nezaboří, a úhel se řídí místem nad burgerem. */
  let flights = 0;
  const lid = open => { flights = Math.max(0, flights + (open ? 1 : -1)); topEl.classList.toggle('lid', flights > 0); stageEl.classList.toggle('open', flights > 0); };
  function openLid(fromRight) {
    /* největší úhel do 18°, při kterém nejvyšší bod otočené housky zůstane pod horním okrajem scény */
    const a = topEl._art, head = view.clientHeight - 16 - fitTotal * fitS - 6, R = 136, hd = a.top;
    const rise = deg => { const t = deg * Math.PI / 180; let m = 0; for (let i = 0; i <= 24; i++) { const f = Math.PI * i / 24, cx = Math.cos(f), sy = Math.sin(f), x = R * Math.sign(cx) * Math.pow(Math.abs(cx), 2 / 3), y = hd * Math.pow(sy, 2 / 3); m = Math.max(m, (R - x) * Math.sin(t) + y * Math.cos(t)); } return (m - hd) * fitS; };
    let ang = 18; while (ang > 5 && rise(ang) > head) ang--;
    topEl.style.transformOrigin = `${fromRight ? 10 : 90}% ${(a.top / a.H * 100).toFixed(1)}%`;
    topEl.style.setProperty('--lid', (fromRight ? -ang : ang) + 'deg');
    lid(true);
  }
  /* Letí přímo nová vrstva, ne její kopie: je pod houskou a nad vším, co už v burgeru
     leží, takže pod odklopené víko opravdu vklouzne. Nejdřív nabere výšku svého místa,
     pak dojede ze strany. */
  function carry(btn, obj) {
    const el = obj.el, key = el._art.key, tc = $('canvas', btn);
    const a = tc.getBoundingClientRect(), b0 = burgerEl.getBoundingClientRect();
    el.classList.add('coming'); el.style.transition = 'none'; el.style.opacity = '0';
    openLid(a.left + a.width / 2 > b0.left + b0.width / 2);
    const end = ok => {
      el.classList.remove('coming'); el.style.transform = el.style.transformOrigin = el.style.transition = el.style.opacity = el.style.willChange = '';
      lid(false); if (ok) setTimeout(bump, 200);
    };
    A.bitmap(key).then(src => {
      const bb = boxOf(key, src), u = A.W / src.width, cx = (bb[0] + bb[2] / 2) * u, cy = (bb[1] + bb[3] / 2) * u, bw = bb[2] * u;
      const s0 = { x: a.left + a.width / 2, y: a.top + a.height / 2, w: bb[2] * fit(tc, bb) * a.width / tc.width };
      el.style.transformOrigin = `${cx}px ${cy}px`; el.style.willChange = 'transform';
      const T = 640, t0 = performance.now(), eio = q => q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2, eo = q => 1 - Math.pow(1 - q, 3);
      (function step(now) {
        if (!el.isConnected || el.classList.contains('out')) return end(false);
        const q = Math.min(1, Math.max(0, (now - t0) / T)), ex = eio(q), ey = eo(Math.min(1, q / .7));
        /* cíl se čte každý snímek: burger se mezitím rozestupuje a mění měřítko */
        const r = burgerEl.getBoundingClientRect(), sc = r.width / burgerEl.offsetWidth;
        const tx = r.left + (el.offsetLeft + cx) * sc, ty = r.top + (el.offsetTop + cy) * sc;
        el.style.transform = `translate(${((s0.x - tx) * (1 - ex) / sc).toFixed(2)}px,${((s0.y - ty) * (1 - ey) / sc).toFixed(2)}px) scale(${(1 + (s0.w / (bw * sc) - 1) * (1 - ex)).toFixed(4)})`;
        el.style.opacity = '';
        if (q < 1) return requestAnimationFrame(step);
        end(true);
      })(t0);
    }).catch(() => end(false));
  }
  function tellFull(id) {
    const b = $(`[data-add="${id}"]`, pal); if (b) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
    hint('Víc už by se vám do pusy nevešlo. Něco nejdřív vyndejte.');
    if (!reduce) { palFull.animate([{ transform: 'rotate(-1deg) scale(1)' }, { transform: 'rotate(1.5deg) scale(1.04)' }, { transform: 'rotate(-1deg) scale(1)' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' }); capEl.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 380 }); }
    if (narrow()) toast('Víc už by se vám do pusy nevešlo. Něco nejdřív vyndejte.');
  }
  function addLayer(id, quiet, from) {
    if (st.layers.length >= MAX) { tellFull(id); return false; }
    const d = ING[id], el = mk('', d.k);
    el.setAttribute('role', 'listitem'); el.setAttribute('aria-label', d.nm); el.tabIndex = 0;
    el.addEventListener('pointerenter', () => { hint(`Kliknutím vyndáte: ${d.nm}`); if (obj.row) obj.row.classList.add('hl'); });
    el.addEventListener('pointerleave', () => { hint('Klikněte na vrstvu a z burgeru ji vyndáte.'); if (obj.row) obj.row.classList.remove('hl'); });
    const obj = { id, el };
    burgerEl.insertBefore(el, topEl);
    st.layers.push(obj);
    el.addEventListener('click', () => removeLayer(obj));
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'Delete' || e.key === 'Backspace' || e.key === ' ') { e.preventDefault(); removeLayer(obj); } });
    layout();
    if (!reduce) {
      if (from) carry(from, obj);
      else el.animate([{ transform: 'translateY(-26px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    if (!quiet) hint(st.layers.length >= MAX ? 'A dost. Víc už byste do pusy nedostali.' : st.layers.length >= 9 ? 'Tohle už je pořádná věž.' : 'Klikněte na vrstvu a z burgeru ji vyndáte.');
    return true;
  }
  function removeLayer(obj, quiet) {
    const i = st.layers.indexOf(obj); if (i < 0) return;
    st.layers.splice(i, 1);
    obj.el.classList.add('out');
    layout();
    if (reduce) return obj.el.remove();
    obj.el.animate([{ transform: 'translateX(0) rotate(0)', opacity: 1 }, { transform: `translateX(${i % 2 ? -160 : 160}px) rotate(${i % 2 ? -18 : 18}deg)`, opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.5,0,.8,.4)' }).onfinish = () => obj.el.remove();
    if (!quiet) hint('Vyndáno.');
  }
  function buildSeq(ids, step = 130) { ids.forEach((id, i) => setTimeout(() => addLayer(id, true), reduce ? 0 : i * step)); }
  function clearAll() { [...st.layers].reverse().forEach(l => removeLayer(l, true)); }

  pal.addEventListener('click', e => {
    const r = e.target.closest('[data-rm]'), a = e.target.closest('[data-add]'), b = e.target.closest('[data-bun]');
    if (r) { const l = [...st.layers].reverse().find(x => x.id === r.dataset.rm); if (l) removeLayer(l); return; }
    if (a) addLayer(a.dataset.add, false, a);
    if (b && b.dataset.bun !== st.bun) setBun(b.dataset.bun, true);
  });
  $('#bClear').addEventListener('click', () => { clearAll(); hint('Čistý stůl. Začněte masem.'); });
  $('#bRandom').addEventListener('click', () => {
    clearAll();
    const R = a => a[Math.floor(Math.random() * a.length)], by = c => Object.keys(ING).filter(i => ING[i].cat === c);
    setBun(R(by('bun')), true);
    const ids = [R(by('om')), 'ph', R(by('syr'))];
    if (Math.random() > .55) ids.push('ph', R(by('syr')));
    if (Math.random() > .35) ids.push(R(by('uz')));
    const veg = by('zel').sort(() => Math.random() - .5).slice(0, 1 + Math.floor(Math.random() * 3));
    ids.push(...veg);
    if (Math.random() > .6) ids.push(R(by('top')));
    if (Math.random() > .5) ids.push(R(by('om')));
    setTimeout(() => buildSeq(ids), reduce ? 0 : 340);
    hint('Šéfkuchař náhoda.');
  });
  function done(btn) {
    if (!st.layers.length) { hint('Přidejte aspoň jednu vrstvu.'); btn.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 260 }); return; }
    if (!pick.isConnected) burgerEl.append(pick);
    placePick();
    burgerEl.classList.remove('done', 'squash'); void burgerEl.offsetWidth; burgerEl.classList.add('done');
    hint('Hotovo. Seznam vyjíždí.');
    setTimeout(() => {
      showReceipt(burgerList(), true); hint(verdict());
      if (narrow()) $('#till').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, reduce ? 0 : 950);
  }
  ['#bDone', '#bDoneM'].forEach(q => $(q).addEventListener('click', e => done(e.currentTarget)));
  palPrev.addEventListener('click', () => { const i = CATS.findIndex(x => x[0] === cat); if (i > 0) showCat(CATS[i - 1][0]); });
  palNext.addEventListener('click', () => { const i = CATS.findIndex(x => x[0] === cat); if (i < CATS.length - 1) showCat(CATS[i + 1][0]); else done(palNext); });
  rBack.addEventListener('click', () => { clearReceipt(); burgerEl.classList.remove('done'); hint('Upravte si burger a nechte si seznam připravit znovu.'); });
  new ResizeObserver(layout).observe(view);

  /* ---------- přepínač ---------- */
  const seg = $('#seg'), tabs = $$('[role=tab]', seg), panels = [$('#panel-jidla'), $('#panel-burger')];
  function setTab(i, fromHash) {
    const first = st.tab < 0;
    st.tab = i; tool.dataset.tab = i; grid.hidden = false;
    tabs.forEach((t, k) => t.setAttribute('aria-selected', k === i));
    panels.forEach((p, k) => p.hidden = k !== i);
    $('#tillEmptyT').innerHTML = i === 0 ? 'Vyberte jídlo vlevo. Co máme u&nbsp;nás a&nbsp;co koupíte jinde, rozdělíme za vás.' : 'Dokončete burger a&nbsp;seznam vyjede tady.';
    if (i === 1 && !st.burgerReady) {
      st.burgerReady = true;
      setBun(st.bun);
      showCat(cat); setTimeout(prewarm, 700);
      if (!fromHash) { setTimeout(() => buildSeq(['ok', 'ph', 'sc', 'us', 'zs', 'zr']), 250); hint('Začali jsme klasikou. Upravte si ji podle sebe.'); }
    }
    if (i === 1) requestAnimationFrame(() => { layout(); moveInk(); });
    /* účtenka patří k otevřené záložce */
    if (!fromHash) {
      if (i === 0 && st.meal) showReceipt(mealList(st.meal, st.osob), false);
      else if (st.receipt && (i === 1) !== (st.receipt.code[0] === 'b')) clearReceipt();
    }
    syncTill();
    if (first && !fromHash) requestAnimationFrame(() => tool.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }));
  }
  tabs.forEach((t, i) => t.addEventListener('click', () => { if (st.tab !== i) setTab(i); }));
  seg.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = e.key === 'ArrowRight' ? 1 : 0; tabs[n].focus(); e.preventDefault(); } });

  /* ---------- burger na úvodní volbě: rozložený, při najetí se složí ---------- */
  (function doorBurger() {
    const xb = $('#xb'); if (!xb) return;
    const arts = ['base:bs', 'lettuce', 'tomato', 'patty', 'cheese:sc', 'bacon', 'top:bs'].map(A.art), G = 19, M = (arts.length - 1) / 2;
    let y = arts[0].g; const bot = arts.map(a => { const b = y - a.b; y += a.t; return b; });
    const lo = Math.min(...bot), H = y + arts[arts.length - 1].top - lo + 2 * M * G;
    xb.style.aspectRatio = `${A.W} / ${H}`; xb.style.setProperty('--m', M); xb.style.setProperty('--gx', (G / H * 100).toFixed(3));
    xb.innerHTML = arts.map((a, i) => `<img src="${a.src}" alt="" loading="lazy" style="bottom:${((bot[i] - lo + M * G) / H * 100).toFixed(2)}%;--i:${i};z-index:${i + 1}">`).join('');
    if (reduce) { xb.classList.add('built'); return; }
    let timer = 0;
    new IntersectionObserver(([e]) => {
      clearInterval(timer); xb.classList.remove('built');
      /* jen pár cyklů, pak zůstane složený: nic na stránce se nehýbe donekonečna */
      let left = 6;
      if (e.isIntersecting && st.tab < 0) timer = setInterval(() => { if (st.tab < 0 && left-- > 0) xb.classList.toggle('built'); else { clearInterval(timer); xb.classList.add('built'); } }, 2600);
    }, { threshold: .4 }).observe(xb);
  })();

  /* ==========================================================================
     Sdílení: kartička burgeru a pozvánka na jídlo
     ========================================================================== */
  const ACC = { svickova: 'Svíčkovou na smetaně', gulas: 'Hovězí guláš', rizek: 'Smažený řízek', steak: 'Steak z roštěné', gril: 'Grilovačku', tatarak: 'Tatarský biftek', kure: 'Pečená kuřecí stehna', licka: 'Hovězí líčka na víně' };
  const dlg = $('#share'), cv = $('#shareCv'), shIn = $('#shareIn');
  let shKind = 'b', shT = 0;
  const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const cardFonts = () => document.fonts ? Promise.all(['700 120px Caveat', '800 90px "Bricolage Grotesque"', '600 30px Inter'].map(f => document.fonts.load(f))).catch(() => { }) : Promise.resolve();
  const sp = (x, v) => { try { x.letterSpacing = v; } catch (e) { /* starší prohlížeč */ } };
  const host = () => location.host + (location.pathname.replace(/index\.html$/, '').replace(/\/$/, ''));
  /* co na burger říká řezník */
  function verdict() {
    const ids = st.layers.map(l => l.id), n = ids.length, s = myStats();
    if (n >= 11) return 'Do pusy to nedáte. Ale zkuste to.';
    if (s.m >= 3) return 'Trojitá nálož masa. Řezník smeká.';
    if (s.m === 2) return 'Dvojitá porce masa. Řezník kývá.';
    if (!s.m) return 'Bez masa? Řezník dělá, že to nevidí.';
    if (s.p >= 2) return 'Dvakrát pálivé. Hasiči jsou v pohotovosti.';
    if (s.p) return 'Pálí jako čert. Mléko mějte po ruce.';
    if (ids.some(i => ING[i].egg)) return 'Snídaně šampionů.';
    if (s.s >= 2) return 'Dva sýry. Tohle se bude táhnout.';
    if (ids.includes('pk')) return 'Krkovička místo hovězího. Ví, co dělá.';
    if (ids.includes('sn')) return 'Niva na burgeru? Odvážné. Řezník to bere.';
    if (!ids.some(i => ING[i].cat === 'zel')) return 'Zelenina má dnes volno.';
    return 'Poctivá klasika. Tak se to má dělat.';
  }
  const band = (x, W, Hh, a, b) => {
    x.fillStyle = '#e3101a'; x.fillRect(0, Hh - 124, W, 124);
    x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '800 38px "Bricolage Grotesque", sans-serif'; x.fillText(a, W / 2, Hh - 70, W - 80);
    x.globalAlpha = .86; x.font = '500 25px Inter, sans-serif'; x.fillText(b, W / 2, Hh - 30, W - 80); x.globalAlpha = 1;
  };
  async function burgerCard() {
    const W = 1080, Hh = 1350, x = cv.getContext('2d'); await cardFonts();
    const keys = ['base:' + st.bun, ...st.layers.map(l => ING[l.id].k), 'top:' + st.bun], arts = keys.map(A.art);
    const [bms, logo] = await Promise.all([Promise.all(keys.map(A.bitmap)), loadImg('img/logo-white.png').catch(() => null)]);
    x.clearRect(0, 0, W, Hh); x.fillStyle = '#0e0c0b'; x.fillRect(0, 0, W, Hh);
    let g = x.createRadialGradient(W / 2, 230, 0, W / 2, 230, 780); g.addColorStop(0, 'rgba(227,16,26,.36)'); g.addColorStop(1, 'rgba(227,16,26,0)'); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
    g = x.createRadialGradient(W / 2, 860, 0, W / 2, 860, 520); g.addColorStop(0, 'rgba(243,238,230,.11)'); g.addColorStop(1, 'rgba(243,238,230,0)'); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
    if (logo) x.drawImage(logo, (W - 320) / 2, 62, 320, 320 * logo.naturalHeight / logo.naturalWidth);
    x.textAlign = 'center'; x.fillStyle = 'rgba(243,238,230,.62)'; x.font = '600 25px Inter, sans-serif'; sp(x, '7px'); x.fillText(st.rival ? 'MOJE ODVETA Z VÝKLENKU' : 'MŮJ BURGER Z VÝKLENKU', W / 2, 200); sp(x, '0px');
    const name = burgerName(); let fs = 172; do { fs -= 6; x.font = `700 ${fs}px Caveat, cursive`; } while (x.measureText(name).width > 900 && fs > 64);
    x.save(); x.translate(W / 2, 326); x.rotate(-.045); x.fillStyle = '#f6d63a'; x.fillText(name, 0, 0); x.restore();
    /* burger: stejné skládání jako ve scéně */
    let y = arts[0].g; const bot = arts.map(a => { const b = y - a.b; y += a.t; return b; });
    const lo = Math.min(...bot), total = y + arts[arts.length - 1].top - lo, k = Math.min(820 / A.W, 590 / total), baseY = 994;
    x.save(); x.translate(W / 2, baseY - 8 * k); x.scale(1, .15); g = x.createRadialGradient(0, 0, 0, 0, 0, 176 * k); g.addColorStop(0, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(-200 * k, -200 * k, 400 * k, 400 * k); x.restore();
    arts.forEach((a, i) => x.drawImage(bms[i], W / 2 - A.CX * k, baseY - (bot[i] - lo + a.H) * k, A.W * k, a.H * k));
    /* trumfy jako na hrací kartě; co je lepší než u soupeře, svítí žlutě */
    const me = myStats(), rv = st.rival && st.rival.s, bw = 226, gap = 16, x0 = (W - bw * 4 - gap * 3) / 2, y0 = 1030, bh = 108;
    const box = (bx, by, w, h, r) => { x.beginPath(); if (x.roundRect) x.roundRect(bx, by, w, h, r); else x.rect(bx, by, w, h); };
    STATS.forEach(([key, label], i) => {
      const bx = x0 + i * (bw + gap), win = rv && me[key] > rv[key];
      box(bx, y0, bw, bh, 20); x.fillStyle = win ? 'rgba(246,214,58,.1)' : 'rgba(243,238,230,.06)'; x.fill();
      x.lineWidth = 2; x.strokeStyle = win ? 'rgba(246,214,58,.75)' : 'rgba(243,238,230,.16)'; x.stroke();
      x.textAlign = 'left'; x.fillStyle = 'rgba(243,238,230,.62)'; x.font = '600 19px Inter, sans-serif'; sp(x, '4px'); x.fillText(label.toUpperCase(), bx + 22, y0 + 36); sp(x, '0px');
      if (key === 'p') for (let j = 0; j < 3; j++) { box(bx + 22 + j * 46, y0 + 58, 38, 26, 7); x.fillStyle = j < me.p ? '#e3101a' : 'rgba(243,238,230,.14)'; x.fill(); }
      else { x.fillStyle = win ? '#f6d63a' : '#f3eee6'; x.font = '800 46px "Bricolage Grotesque", sans-serif'; x.fillText(statTxt(key, me[key]), bx + 22, y0 + 88, bw - 40); }
    });
    x.textAlign = 'center';
    x.fillStyle = '#f3eee6'; fs = 62; const v = verdict(); do { fs -= 3; x.font = `700 ${fs}px Caveat, cursive`; } while (x.measureText(v).width > 960 && fs > 36); x.fillText(v, W / 2, 1194);
    band(x, W, Hh, 'Trumfneš ho? Poskládej si vlastní', host());
  }
  async function mealCard() {
    const W = 1080, Hh = 1350, x = cv.getContext('2d'), m = MEALS.find(q => q.id === st.meal), when = cleanWhen(shIn.value); await cardFonts();
    const [photo, logo] = await Promise.all([loadImg(`img/w/jidla/${m.id}.webp`), loadImg('img/logo-white.png').catch(() => null)]);
    x.clearRect(0, 0, W, Hh); x.fillStyle = '#0e0c0b'; x.fillRect(0, 0, W, Hh);
    x.drawImage(photo, 0, 0, W, W * photo.naturalHeight / photo.naturalWidth);
    let g = x.createLinearGradient(0, 0, 0, 250); g.addColorStop(0, 'rgba(14,12,11,.8)'); g.addColorStop(1, 'rgba(14,12,11,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 250);
    g = x.createLinearGradient(0, 560, 0, 812); g.addColorStop(0, 'rgba(14,12,11,0)'); g.addColorStop(1, '#0e0c0b'); x.fillStyle = g; x.fillRect(0, 560, W, 254);
    if (logo) x.drawImage(logo, (W - 320) / 2, 58, 320, 320 * logo.naturalHeight / logo.naturalWidth);
    x.textAlign = 'center';
    x.save(); x.translate(W / 2, 880); x.rotate(-.04); x.fillStyle = '#f6d63a'; x.font = '700 112px Caveat, cursive'; x.fillText('Zvu vás na', 0, 0); x.restore();
    /* název jídla nejvýš na dva řádky */
    const words = ACC[m.id].split(' '); let fs = 100, lines;
    do { fs -= 4; x.font = `800 ${fs}px "Bricolage Grotesque", sans-serif`; lines = ['']; words.forEach(w => { const t = (lines[lines.length - 1] + ' ' + w).trim(); if (x.measureText(t).width > 940 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = t; }); } while (lines.length > 2 && fs > 50);
    x.fillStyle = '#f3eee6'; sp(x, '-2px'); let yy = lines.length > 1 ? 990 : 1040; lines.forEach(l => { x.fillText(l, W / 2, yy); yy += fs * 1.02; }); sp(x, '0px');
    x.fillStyle = 'rgba(243,238,230,.76)'; x.font = '500 34px Inter, sans-serif'; x.fillText((when ? when + '  ·  ' : '') + `pro ${st.osob} ${pl(st.osob, P.os)}`, W / 2, lines.length > 1 ? 1172 : 1150, 960);
    band(x, W, Hh, 'Maso z Řeznictví Ve Výklenku', host());
  }
  const paintCard = () => (shKind === 'b' ? burgerCard() : mealCard()).catch(() => { });
  function shareData() {
    if (shKind === 'b') {
      const nm = burgerName(), s = myStats(), url = SITE + 'burger/#' + (st.rival ? '!' : '') + st.bun + '.' + st.layers.map(l => l.id).join('-') + (st.name ? '.' + encodeURIComponent(st.name) : '');
      if (st.rival) { const { w, l } = duelScore(); return { title: `Odveta: burger ${nm}`, text: `Odveta na tvůj burger „${st.rival.name}“! Můj „${nm}“ ${w > l ? 'vede' : w < l ? 'zatím prohrává' : 'drží remízu'} ${w}:${l}. Tvůj tah.`, url, file: 'odveta.png' }; }
      return { title: `Burger ${nm} · Řeznictví Ve Výklenku`, text: `Tohle je můj burger „${nm}“: ${statTxt('v', s.v)} na výšku, ${s.m}× maso. Trumfneš ho?`, url, file: 'muj-burger.png' };
    }
    const m = MEALS.find(q => q.id === st.meal), a = ACC[m.id], when = cleanWhen(shIn.value);
    return { title: `Pozvánka: ${m.nm}`, text: `Zvu vás na ${a.charAt(0).toLowerCase() + a.slice(1)}${when ? ' ' + when : ''}. Nákupní seznam je v odkazu:`, url: SITE + 'pozvanka/' + m.id + '/#' + st.osob + (when ? '~' + encodeURIComponent(when) : ''), file: 'pozvanka.png' };
  }
  function paintLinks() {
    const d = shareData();
    $('#shWa').href = 'https://wa.me/?text=' + encodeURIComponent(d.text + ' ' + d.url);
    $('#shMail').href = 'mailto:?subject=' + encodeURIComponent(d.title) + '&body=' + encodeURIComponent(d.text + '\n' + d.url);
  }
  function openShare(kind, focus) {
    if (kind === 'b' && !st.layers.length) return hint('Nejdřív přidejte aspoň jednu vrstvu.');
    if (kind === 'm' && !st.meal) return;
    shKind = kind; const b = kind === 'b';
    $('#shareK').textContent = b ? (st.rival ? 'Odveta' : 'Výzva') : 'Pozvěte na jídlo';
    $('#shareT').textContent = b ? (st.rival ? 'Pošlete odvetu' : 'Vyzvěte kamaráda') : 'Pošlete pozvánku';
    $('#shareD').textContent = b ? (st.rival ? `Obrázek i odkaz se skóre proti burgeru „${st.rival.name}“. Kamarád ho otevře v plánovači a bude na tahu.` : 'Pošlete mu svůj burger i s čísly. Otevře si ho v plánovači, předělá ho a zkusí vás trumfnout.') : 'Obrázek s jídlem a odkaz na nákupní seznam. Kdo ho otevře, ví, co se bude vařit a co koupit.';
    $('#shareL').textContent = b ? 'Jak se jmenuje?' : 'Kdy? (nepovinné)';
    shIn.maxLength = b ? 26 : 40;
    shIn.value = b ? st.name : st.when; shIn.placeholder = b ? burgerAuto() : 'např. v sobotu v 18:00';
    $('#shGo span').textContent = navigator.share ? 'Sdílet' : 'Kopírovat text a odkaz';
    paintCard(); paintLinks();
    if (!dlg.open) dlg.showModal();
    if (focus) shIn.focus();
  }
  shIn.addEventListener('input', () => {
    if (shKind === 'b') { st.name = clean(shIn.value); layout(); }
    clearTimeout(shT); shT = setTimeout(() => { paintCard(); paintLinks(); }, 220);
  });
  shIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); shIn.blur(); } });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  const cardBlob = () => new Promise(res => cv.toBlob(res, 'image/png'));
  $('#shGo').addEventListener('click', async () => {
    const d = shareData(), blob = await cardBlob(), data = { title: d.title, text: d.text, url: d.url };
    if (blob && navigator.canShare) { const f = new File([blob], d.file, { type: 'image/png' }); if (navigator.canShare({ files: [f] })) data.files = [f]; }
    if (navigator.share) { try { await navigator.share(data); } catch (e) { /* zrušeno */ } return; }
    toast(await copyText(d.text + ' ' + d.url) ? 'Text i odkaz jsou zkopírované' : 'Kopírování se nepovedlo');
  });
  $('#shImg').addEventListener('click', async () => {
    const blob = await cardBlob(); if (!blob) return toast('Obrázek se nepovedlo vytvořit');
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = shareData().file; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Obrázek je stažený');
  });
  $('#shCopy').addEventListener('click', async () => toast(await copyText(shareData().url) ? 'Odkaz je zkopírovaný' : 'Kopírování se nepovedlo'));
  $('#bShare').addEventListener('click', () => openShare('b'));
  $('#bName').addEventListener('click', () => openShare('b', true));
  $('#mShare').addEventListener('click', () => openShare('m'));
  $('#duelGo').addEventListener('click', () => openShare('b'));
  $('#duelX').addEventListener('click', () => { st.rival = null; paintDuel(); hint('Výzva je pryč. Skládejte, jak chcete.'); });

  /* ==========================================================================
     Recepty: okno s postupem, porcemi, minutkami a vařením krok za krokem.
     Texty receptů jsou v js/recepty.js, recept na burger se skládá z vrstev.
     ========================================================================== */
  const REC = window.VVRecipes || {};
  const RU = { ks: ['ks', 'ks', 'ks', 'ks'], str: ['stroužek', 'stroužky', 'stroužků', 'stroužku'], kra: ['krajíc', 'krajíce', 'krajíců', 'krajíce'], lz: ['lžíce', 'lžíce', 'lžic', 'lžíce'], lzc: ['lžička', 'lžičky', 'lžiček', 'lžičky'], kul: ['kulička', 'kuličky', 'kuliček', 'kuličky'], sn: ['snítka', 'snítky', 'snítek', 'snítky'], list: ['list', 'listy', 'listů', 'listu'] };
  /* kuchyňské míry na půlky (½ lžičky), od tří kusů celá čísla; gramy a mililitry jako na seznamu */
  function fmtR(q, u, n) {
    if (typeof q === 'string') return q;
    if (u === 'g' || u === 'ml') return fmtQ(q * n, u);
    const t = q * n, v = t >= 3 ? Math.round(t) : Math.max(.5, Math.round(t * 2) / 2), w = Math.floor(v), half = v - w >= .5;
    return (w || '') + (half ? '½' : '') + ' ' + (half ? RU[u][3] : pl(w, RU[u]));
  }
  const dur = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '');
  const LEVEL = ['', 'Snadné', 'Středně náročné', 'Náročnější'];
  const P_KR = ['krok', 'kroky', 'kroků'];
  const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  const IC = {
    clock: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="11" r="6.3" stroke="currentColor" stroke-width="1.6"/><path d="M10 7.6V11l2.3 1.5M8 2.6h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    temp: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M8 11.4V4.5a2 2 0 1 1 4 0v6.9a3.6 3.6 0 1 1-4 0Z" stroke="currentColor" stroke-width="1.5"/><path d="M10 9v5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    ok: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function mealRecipe(id, n) {
    const m = MEALS.find(x => x.id === id), r = REC[id]; if (!m || !r) return null;
    const shop = [], other = [];
    r.ing.forEach(([nm, q, u, w]) => (w === 'e' ? other : shop).push({ n: nm, q: fmtR(q, u, n), ask: w === 'a' }));
    return { kind: 'm', id, no: MEALS.indexOf(m) + 1, title: m.nm, sub: m.sub, tag: m.meat, lead: r.lead, total: r.total, work: r.work, level: r.level, n, forTxt: `pro ${n} ${pl(n, P.os)}`, shop, other, steps: r.steps, tip: r.tip, photo: `img/w/jidla/${id}-l.webp` };
  }

  /* burger: postup jen z toho, co v něm opravdu je, a skládání přesně podle vrstev */
  function burgerRecipe() {
    const ids = st.layers.map(l => l.id), has = id => ids.includes(id), L = ids.length;
    const list = burgerList(), s = myStats(), lidi = st.burgeru, n = lidi * st.per, cheese = ids.some(i => ING[i].cat === 'syr');
    const steps = [];
    if (has('ph') || has('pk')) steps.push({ h: 'Maso z lednice', p: 'Maso vyndejte z lednice 20 minut předem. Studené se peče nerovnoměrně: zvenku se připálí a uvnitř zůstane studené.', min: 20 });
    const veg = [];
    if (has('zs')) veg.push('salát omyjte a pořádně osušte');
    if (has('zr')) veg.push('rajče nakrájejte na kolečka');
    if (has('zc')) veg.push('červenou cibuli na tenká kolečka');
    if (has('zo')) veg.push('okurky na plátky');
    if (has('za')) veg.push('avokádo na plátky');
    if (has('zu')) veg.push('rukolu propláchněte a osušte');
    if (has('zj')) veg.push('jalapeños nechte okapat');
    if (veg.length) steps.push({ h: 'Nachystejte zeleninu', p: cap1(veg.join(', ')) + '. Všechno mějte připravené u plotny, pak už to půjde ráz na ráz.' });
    if (has('zk')) steps.push({ h: 'Karamelizovaná cibule', p: 'Cibuli nakrájejte na tenké půlměsíčky a na lžíci másla ji pomalu opékejte na mírném ohni za občasného míchání, až zhnědne a zesládne. Na konci ji osolte.', min: 25 });
    if (has('us')) steps.push({ h: 'Slanina do křupava', p: 'Plátky slaniny dejte do studené pánve a na středním ohni je opékejte do křupava. Tuk z pánve nevylévejte, opečete na něm maso.', min: 7 });
    const uz = [];
    if (has('uc')) uz.push('chorizo opečte na suché pánvi, stačí minuta z každé strany');
    if (has('uh')) uz.push('šunku jen krátce ohřejte na pánvi');
    if (has('up')) uz.push('prosciutto nechte syrové, nebo ho za minutu opečte na suché pánvi do křupava');
    if (uz.length) steps.push({ h: 'Uzeniny', p: cap1(uz.join(', ')) + '.' });
    if (has('tk')) steps.push({ h: 'Cibulové kroužky', p: 'Kroužky upečte v troubě podle návodu na balení, ať jsou hotové zároveň s masem.' });
    const melt = ' Minutu před koncem položte na maso sýr, pánev přikryjte pokličkou a nechte ho v páře roztéct.';
    if (has('ph')) steps.push({ h: 'Burgery na pánev', p: 'Pánev nebo gril rozpalte co nejvíc. Burgery osolte a opepřete z obou stran až těsně před pečením. Burgery z 250 g masa jsou silné, pečte je 4 minuty, otočte jen jednou a pečte další 3 až 4 minuty. Nemačkejte je obracečkou, vymáčkli byste z nich šťávu. Propečený burger má uvnitř 70 °C.' + (cheese ? melt : ''), min: 4 });
    if (has('pk')) steps.push({ h: 'Plátky krkovičky', p: 'Krkovičku lehce naklepejte na centimetr, osolte a opepřete. Na rozpálené pánvi ji pečte 3 až 4 minuty z každé strany, propečená je při 63 °C uvnitř.' + (cheese && !has('ph') ? melt : ''), min: 4 });
    if (has('tv')) steps.push({ h: 'Volské oko', p: 'Na másle usmažte vejce na mírném ohni, aby bílek ztuhl a žloutek zůstal tekutý.', min: 3 });
    steps.push({ h: 'Opečte housky', p: (has('ph') || has('pk') ? 'Zatímco maso minutu odpočívá, housky' : 'Housky') + ' rozkrojte a řeznou stranou opečte na pánvi dozlatova. Opečená houska nenasákne šťávou a nerozmočí se.', min: 1 });
    const stack = [{ nm: 'Spodek housky', c: ING[st.bun].c }, ...ids.map(id => ({ nm: ING[id].nm, c: ING[id].c })), { nm: 'Vršek housky', c: ING[st.bun].c }];
    steps.push({ h: 'Složte burger', p: 'Skládejte odspodu nahoru přesně podle plánu. Vršek housky přimáčkněte dlaní a hned podávejte.', stack });
    const work = 15 + (has('zk') ? 5 : 0) + (has('us') ? 5 : 0) + (has('tv') ? 3 : 0) + (has('pk') ? 5 : 0);
    return {
      kind: 'b', id: 'burger', no: MEALS.length + 1, title: burgerName(), sub: 'Recept na váš vlastní burger', tag: 'burger',
      lead: `${L} ${pl(L, P.vr)}, ${s.m}× maso a výška ${statTxt('v', s.v)}. Postup jsme sestavili přesně podle toho, co jste naskládali.`,
      total: (has('ph') || has('pk') ? 20 : 0) + 15 + (has('zk') ? 15 : 0), work, level: L >= 9 ? 2 : 1, n,
      forTxt: `${n} ${pl(n, P.bur)} pro ${lidi} ${pl(lidi, P.os)}`,
      shop: list.shop, other: [...list.other, { n: 'Máslo na housky a pánev', q: 'trochu', ask: false }], steps,
      tip: 'Maso solte až těsně před pečením. Sůl z mletého masa vytahuje šťávu, a když leží osolené dlouho, burger je suchý a hutný.'
    };
  }

  const rdlg = $('#recipe'), rbox = $('#rcpScroll'), cook = $('#cook');
  let rc = null, rcHash = '';
  const recCode = () => rc.kind === 'b' ? burgerCode() : `m.${rc.id}.${st.osob}`;
  const recUrl = () => rc.kind === 'b' ? SITE + 'recept/burger/#' + burgerCode().slice(2) : SITE + 'recept/' + rc.id + '/#' + st.osob;

  function stackHtml(stack) {
    return `<ol class="rstack" aria-label="Skládání odspodu nahoru">${stack.map((x, i) => ({ ...x, i })).reverse().map(x => `<li style="--c:${x.c}"><b>${x.i + 1}</b><span>${esc(x.nm)}</span></li>`).join('')}</ol>`;
  }
  function ingHtml(r) {
    const ch = r.checked || new Set();
    const g = (label, cls, list, off) => list.length ? `<p class="rcp__g${cls}">${label}<span>${list.length} ${pl(list.length, P.pol)}</span></p><ul class="rcp__list">${list.map((it, i) => `<li><label><input type="checkbox" data-k="${off + i}"${ch.has(off + i) ? ' checked' : ''}><span class="bx" aria-hidden="true"></span><span class="nm">${esc(it.n)}${it.ask ? '<sup>*</sup>' : ''}</span><span class="qt">${esc(it.q)}</span></label></li>`).join('')}</ul>` : '';
    return g('U nás v řeznictví', '', r.shop, 0) + (r.shop.some(i => i.ask) ? '<p class="rcp__note"><sup>*</sup> Podle denní nabídky, zeptejte se u pultu.</p>' : '') + g('Doma a jinde', ' else', r.other, 100);
  }
  const timerBtn = (cls, i, s) => `<button class="${cls}" type="button" data-timer="${i}">${IC.clock}<span>${dur(s.min)}</span></button>`;
  function recipeHtml(r) {
    const lv = [1, 2, 3].map(k => `<i${k <= r.level ? ' class="on"' : ''}></i>`).join('');
    const steps = r.steps.map((s, i) => `<li><span class="rcp__no" aria-hidden="true">${String(i + 1).padStart(2, '0')}<em>${IC.ok}</em></span><div><h4>${esc(s.h)}</h4><p>${esc(s.p)}</p>${s.stack ? stackHtml(s.stack) : ''}${s.min || s.t ? `<div class="rcp__chips">${s.min ? timerBtn('rcp__chip rcp__chip--timer', i, s) : ''}${s.t ? `<span class="rcp__chip rcp__chip--temp">${IC.temp}${s.t}</span>` : ''}</div>` : ''}</div></li>`).join('');
    return `<article class="rcp__doc">
      <header class="rcp__hero">
        <div class="rcp__head">
          <img class="rcp__logo" src="img/logo.png" alt="Řeznictví Ve Výklenku" width="260" height="60">
          <p class="rcp__k"><b>Recept č. ${String(r.no).padStart(2, '0')}</b><span>z Výklenku</span></p>
          <h2 class="rcp__t" id="rcpT">${esc(r.title)}</h2>
          <p class="rcp__sub">${esc(r.sub)}</p>
          <p class="rcp__lead">${esc(r.lead)}</p>
        </div>
        <div class="rcp__arch${r.kind === 'b' ? ' rcp__arch--b' : ''}">
          <span class="rcp__ring" aria-hidden="true"></span>
          <div class="rcp__pic">${r.kind === 'm' ? `<img src="${r.photo}" alt="${esc(r.title)}" width="1168" height="880">` : '<canvas id="rcpCv" width="840" height="980" role="img" aria-label="Váš burger"></canvas>'}</div>
          <p class="rcp__tag" aria-hidden="true">${esc(r.tag)}</p>
        </div>
      </header>
      <dl class="rcp__meta">
        <div><dt>Celkem</dt><dd>${dur(r.total)}</dd></div>
        <div><dt>Z toho práce</dt><dd>${dur(r.work)}</dd></div>
        <div><dt>Náročnost</dt><dd class="rcp__lv"><span aria-hidden="true">${lv}</span>${LEVEL[r.level]}</dd></div>
        <div class="rcp__por"><dt>${r.kind === 'b' ? 'Pro kolik lidí' : 'Porce'}</dt><dd><button type="button" data-por="-1" aria-label="Ubrat osobu">−</button><output id="rcpN" aria-live="polite">${r.kind === 'b' ? st.burgeru : st.osob}</output><button type="button" data-por="1" aria-label="Přidat osobu">+</button></dd></div>
      </dl>
      <div class="rcp__body">
        <section class="rcp__ing" aria-labelledby="rcpIngH">
          <h3 class="rcp__h" id="rcpIngH">Suroviny <span class="rcp__for" id="rcpFor">${esc(r.forTxt)}</span></h3>
          <div id="rcpIng">${ingHtml(r)}</div>
        </section>
        <section class="rcp__how" aria-labelledby="rcpHowH">
          <h3 class="rcp__h" id="rcpHowH">Postup <span class="rcp__for">${r.steps.length} ${pl(r.steps.length, P_KR)}</span></h3>
          <p class="rcp__how-k">Hotový krok si odklikněte. U kroků s časem stačí ťuknout na minutku.</p>
          <ol class="rcp__steps">${steps}</ol>
          ${r.tip ? `<aside class="rcp__tip"><p class="rcp__tip-k">Tip</p><p>${esc(r.tip)}</p></aside>` : ''}
        </section>
      </div>
      <footer class="rcp__foot">
        <img src="img/logo.png" alt="" width="260" height="60">
        <p><b>Maso na tenhle recept koupíte u nás.</b> Milady Horákové 689/6, Praha 7 · Po–pá 7:00–18:30 · So 8:00–12:00 · <a href="tel:+420603311849">603 311 849</a></p>
        <a class="rcp__rate" href="${GOOGLE}" target="_blank" rel="noopener">Chutnalo? Dejte nám hvězdičky na Googlu <span aria-hidden="true">★★★★★</span></a>
      </footer>
    </article>`;
  }

  /* burger nakreslený stejně jako ve scéně */
  async function drawStack(cvs) {
    if (!cvs) return;
    const keys = ['base:' + st.bun, ...st.layers.map(l => ING[l.id].k), 'top:' + st.bun], arts = keys.map(A.art);
    let bms; try { bms = await Promise.all(keys.map(A.bitmap)); } catch (e) { return; }
    const W = cvs.width, H = cvs.height, x = cvs.getContext('2d');
    let y = arts[0].g; const bot = arts.map(a => { const b = y - a.b; y += a.t; return b; });
    const lo = Math.min(...bot), total = y + arts[arts.length - 1].top - lo, k = Math.min(W * .84 / A.W, H * .74 / total), baseY = H * .88;
    x.clearRect(0, 0, W, H);
    x.save(); x.translate(W / 2, baseY - 8 * k); x.scale(1, .15); const g = x.createRadialGradient(0, 0, 0, 0, 0, 176 * k); g.addColorStop(0, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(-200 * k, -200 * k, 400 * k, 400 * k); x.restore();
    x.imageSmoothingQuality = 'high';
    arts.forEach((a, i) => x.drawImage(bms[i], W / 2 - A.CX * k, baseY - (bot[i] - lo + a.H) * k, A.W * k, a.H * k));
  }

  function openRecipe(kind) {
    if (kind === 'b' && !st.layers.length) { hint('Nejdřív přidejte aspoň jednu vrstvu.'); return; }
    const r = kind === 'b' ? burgerRecipe() : mealRecipe(st.meal, st.osob); if (!r) return;
    if (!rc || rc.kind !== r.kind || rc.id !== r.id) clearTimers();
    r.checked = new Set(); rc = r;
    rbox.innerHTML = recipeHtml(r); rbox.scrollTop = 0;
    $('#rcpBt').innerHTML = `<b>${esc(r.title)}</b><span id="rcpBtFor">${esc(r.forTxt)}</span>`;
    if (r.kind === 'b') drawStack($('#rcpCv'));
    closeCook(); paintTimers();
    if (!rdlg.open) { rcHash = location.hash; rdlg.showModal(); }
    fitIng();
    history.replaceState(null, '', '#recept=' + recCode());
  }
  /* suroviny drží u horního okraje, jen když se celé vejdou; delší seznam nejdřív dojede ke spodku */
  function fitIng() {
    const ing = rbox.querySelector('.rcp__ing'); if (!ing) return;
    ing.style.top = Math.min(22, rbox.clientHeight - ing.offsetHeight - 22) + 'px';
  }
  addEventListener('resize', () => { if (rdlg.open) fitIng(); });
  rdlg.addEventListener('close', () => { closeCook(); history.replaceState(null, '', rcHash || location.pathname + location.search); paintStub(); });
  rdlg.addEventListener('click', e => { if (e.target === rdlg) rdlg.close(); });
  rdlg.addEventListener('cancel', e => { if (!cook.hidden) { e.preventDefault(); closeCook(); } });

  function changePor(d) {
    const key = rc.kind === 'b' ? 'burgeru' : 'osob', v = Math.min(20, Math.max(1, st[key] + d)); if (v === st[key]) return;
    st[key] = v; const stp = $(`[data-stepper="${key}"]`); if (stp && stp._paint) stp._paint();
    if (key === 'osob' && st.meal && st.tab === 0) showReceipt(mealList(st.meal, v), false);
    if (key === 'burgeru') { paintTot(); if (st.receipt && st.receipt.code[0] === 'b') showReceipt(burgerList(), false); }
    if (!location.hash.startsWith('#recept=')) rcHash = location.hash;
    const r = rc.kind === 'b' ? burgerRecipe() : mealRecipe(rc.id, v); r.checked = rc.checked; rc = r;
    $('#rcpN').textContent = v; $('#rcpFor').textContent = r.forTxt; $('#rcpBtFor').textContent = r.forTxt;
    $('#rcpIng').innerHTML = ingHtml(r); fitIng();
    const o = $('#rcpN'); o.classList.remove('bump'); void o.offsetWidth; o.classList.add('bump');
    history.replaceState(null, '', '#recept=' + recCode());
  }
  rbox.addEventListener('click', e => {
    const p = e.target.closest('[data-por]'); if (p) { changePor(+p.dataset.por); return; }
    const li = e.target.closest('.rcp__steps > li');
    if (li && !e.target.closest('a,button')) li.classList.toggle('done');
  });
  rbox.addEventListener('change', e => {
    const k = e.target.dataset && e.target.dataset.k; if (k == null || !rc) return;
    if (e.target.checked) rc.checked.add(+k); else rc.checked.delete(+k);
  });

  /* ---------- minutky ---------- */
  const timers = new Map(); let tick = 0, actx = null;
  const mmss = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
  function clearTimers() { timers.clear(); clearInterval(tick); tick = 0; }
  function paintTimers() {
    $$('[data-timer]', rdlg).forEach(b => {
      const i = +b.dataset.timer, t = timers.get(i), s = rc && rc.steps[i]; if (!s) return;
      const left = t ? Math.max(0, Math.ceil((t.end - Date.now()) / 1000)) : 0;
      b.classList.toggle('run', !!t && !t.done); b.classList.toggle('ring', !!t && !!t.done);
      $('span', b).textContent = !t ? dur(s.min) : t.done ? 'Čas!' : mmss(left);
      b.setAttribute('aria-label', !t ? `Spustit minutku na ${dur(s.min)}` : t.done ? 'Minutka doběhla. Kliknutím ji zrušíte.' : `Minutka běží, zbývá ${mmss(left)}. Kliknutím ji zastavíte.`);
    });
  }
  function beep() {
    if (!actx) return;
    try {
      const t0 = actx.currentTime;
      [0, .3, .6].forEach(d => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.0001, t0 + d); g.gain.exponentialRampToValueAtTime(.25, t0 + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + d + .24); o.connect(g); g.connect(actx.destination); o.start(t0 + d); o.stop(t0 + d + .26); });
    } catch (e) { /* bez zvuku */ }
  }
  function tickTimers() {
    let live = false;
    timers.forEach((t, i) => {
      if (t.done) return;
      if (Date.now() >= t.end) { t.done = true; toast(`Čas! ${rc.steps[i].h}`); try { if (navigator.vibrate) navigator.vibrate([300, 120, 300, 120, 300]); } catch (e) { /* nic */ } beep(); }
      else live = true;
    });
    paintTimers();
    if (!live) { clearInterval(tick); tick = 0; }
  }
  rdlg.addEventListener('click', e => {
    const b = e.target.closest('[data-timer]'); if (!b || !rc) return;
    const i = +b.dataset.timer;
    if (timers.has(i)) timers.delete(i);
    else {
      timers.set(i, { end: Date.now() + rc.steps[i].min * 60000 });
      if (!tick) tick = setInterval(tickTimers, 1000);
      /* zvuk smí začít jen po kliknutí, proto se připraví tady */
      try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (er) { /* bez zvuku */ }
      toast(`Minutka běží: ${dur(rc.steps[i].min)}`);
    }
    paintTimers();
  });

  /* ---------- vaření krok za krokem: velké písmo, displej nezhasne ---------- */
  let ci = 0, lock = null;
  async function keepAwake() { try { if (navigator.wakeLock && (!lock || lock.released)) lock = await navigator.wakeLock.request('screen'); $('#cookLock').hidden = !lock; } catch (e) { lock = null; } }
  function paintCook(dir) {
    const N = rc.steps.length, stage = $('#cookStage');
    $('#cookBar').innerHTML = Array.from({ length: N + 2 }, (_, k) => `<li class="${k < ci ? 'on' : k === ci ? 'now' : ''}"></li>`).join('');
    let html;
    if (ci === 0) html = `<p class="cook__k">Než začnete · ${esc(rc.forTxt)}</p><h3 class="cook__h">Nachystejte si suroviny</h3><ul class="cook__ing">${[...rc.shop, ...rc.other].map(i => `<li><span>${esc(i.n)}</span><b>${esc(i.q)}</b></li>`).join('')}</ul>`;
    else if (ci <= N) {
      const i = ci - 1, s = rc.steps[i];
      html = `<p class="cook__k">Krok ${ci} z ${N}</p><p class="cook__no" aria-hidden="true">${String(ci).padStart(2, '0')}</p><h3 class="cook__h">${esc(s.h)}</h3><p class="cook__p">${esc(s.p)}</p>${s.stack ? stackHtml(s.stack) : ''}${s.min || s.t ? `<div class="cook__chips">${s.min ? timerBtn('cook__timer', i, s) : ''}${s.t ? `<span class="cook__temp">${IC.temp}${s.t}</span>` : ''}</div>` : ''}`;
    } else html = `<p class="cook__no cook__no--ok" aria-hidden="true">${IC.ok}</p><h3 class="cook__h">Dobrou chuť!</h3><p class="cook__p">Povedlo se? Pošlete recept dál, ať si ho uvaří i ostatní.</p><div class="cook__end"><button class="btn" type="button" data-rshare>Sdílet recept</button><a class="rb rb--dark" href="${GOOGLE}" target="_blank" rel="noopener">Chutnalo? Hvězdičky na Googlu</a></div>`;
    stage.innerHTML = `<div class="cook__in">${html}</div>`; stage.scrollTop = 0;
    if (!reduce && dir) $('.cook__in', stage).animate([{ opacity: 0, transform: `translateX(${dir * 48}px)` }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.22,1,.36,1)' });
    $('#cookPrev').disabled = ci === 0;
    $('#cookNext span').textContent = ci === 0 ? 'Mám všechno, jdeme na to' : ci < N ? 'Další krok' : ci === N ? 'Hotovo' : 'Zpátky na recept';
    paintTimers();
  }
  function openCook() { ci = 0; cook.hidden = false; rdlg.classList.add('cooking'); paintCook(0); $('#cookNext').focus(); keepAwake(); }
  function closeCook() {
    if (cook.hidden) return;
    cook.hidden = true; rdlg.classList.remove('cooking');
    if (lock) { lock.release().catch(() => { }); lock = null; }
    $('#rcpCook').focus();
  }
  const cookGo = d => { const N = rc.steps.length; if (d > 0 && ci > N) { closeCook(); return; } const n = Math.min(N + 1, Math.max(0, ci + d)); if (n !== ci) { ci = n; paintCook(d); } };
  $('#rcpCook').addEventListener('click', openCook);
  $('#cookX').addEventListener('click', closeCook);
  $('#cookNext').addEventListener('click', () => cookGo(1));
  $('#cookPrev').addEventListener('click', () => cookGo(-1));
  rdlg.addEventListener('keydown', e => {
    if (cook.hidden || e.target.closest('input')) return;
    if (e.key === 'ArrowRight') { cookGo(1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { cookGo(-1); e.preventDefault(); }
  });
  /* na telefonu se listuje i tažením prstu */
  let sx = null;
  $('#cookStage').addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  $('#cookStage').addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 70) cookGo(dx < 0 ? 1 : -1); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!cook.hidden && document.visibilityState === 'visible') keepAwake(); });

  /* ---------- sdílení, kopírování a tisk receptu ---------- */
  function recipeText() {
    const r = rc, L = [r.title.toUpperCase(), `Recept z Řeznictví Ve Výklenku · ${r.forTxt}`, `Celkem ${dur(r.total)}, z toho práce ${dur(r.work)} · ${LEVEL[r.level]}`, '', 'SUROVINY'];
    [...r.shop, ...r.other].forEach(i => L.push(`• ${i.n}${i.ask ? ' *' : ''} — ${i.q}`));
    if (r.shop.some(i => i.ask)) L.push('* podle denní nabídky, zeptejte se u pultu');
    L.push('', 'POSTUP');
    r.steps.forEach((s, i) => {
      L.push('', `${i + 1}. ${s.h}${s.t ? ' · ' + s.t : ''}${s.min ? ' · ' + dur(s.min) : ''}`, s.p);
      if (s.stack) L.push('Odspodu: ' + s.stack.map(x => x.nm.toLowerCase()).join(' → '));
    });
    if (r.tip) L.push('', 'TIP: ' + r.tip);
    L.push('', 'Řeznictví Ve Výklenku, Milady Horákové 689/6, Praha 7', 'Po–pá 7:00–18:30, so 8:00–12:00 · tel. 603 311 849');
    return L.join('\n');
  }
  function recShareData() {
    const r = rc, url = recUrl();
    if (r.kind === 'b') return { title: `Recept na burger ${r.title}`, text: `Recept na můj burger „${r.title}“ z Výklenku: ${st.layers.length} ${pl(st.layers.length, P.vr)} a postup krok za krokem. Uděláš ho taky?`, url };
    const a = ACC[r.id];
    return { title: `Recept: ${r.title}`, text: `Recept na ${a.charAt(0).toLowerCase() + a.slice(1)} z Řeznictví Ve Výklenku: ${r.steps.length} ${pl(r.steps.length, P_KR)}, minutky a suroviny ${r.forTxt}.`, url };
  }
  async function recShare() {
    const d = recShareData();
    if (navigator.share) { try { await navigator.share(d); } catch (e) { /* zrušeno */ } return; }
    toast(await copyText(d.text + '\n' + d.url) ? 'Odkaz na recept je zkopírovaný' : 'Kopírování se nepovedlo');
  }
  $('#rcpShare').addEventListener('click', recShare);
  rdlg.addEventListener('click', e => { if (e.target.closest('[data-rshare]')) recShare(); });
  $('#rcpCopy').addEventListener('click', async () => toast(await copyText(recipeText() + '\n\n' + recUrl()) ? 'Celý recept je zkopírovaný' : 'Kopírování se nepovedlo'));
  $('#rcpPrint').addEventListener('click', () => {
    const doc = $('.rcp__doc', rbox); if (!doc) return;
    const old = $('#printBox'); if (old) old.remove();
    const box = document.createElement('div'), copy = doc.cloneNode(true);
    const src = $('canvas', doc), dst = $('canvas', copy); if (src && dst) dst.getContext('2d').drawImage(src, 0, 0);
    box.id = 'printBox'; box.className = 'print-rcp'; box.append(copy); document.body.append(box);
    document.documentElement.classList.add('printing');
    const after = () => { box.remove(); document.documentElement.classList.remove('printing'); removeEventListener('afterprint', after); };
    addEventListener('afterprint', after);
    print();
  });

  /* ---------- kudy se k receptu dostat: u jídla a pod nákupním seznamem ---------- */
  const stub = $('#rRecipe');
  function paintStub() {
    if (!stub) return;
    const isB = st.tab === 1, show = isB ? st.layers.length > 0 : !!(st.meal && st.receipt && st.receipt.code[0] === 'm');
    stub.hidden = !show; if (!show) return;
    const r = isB ? burgerRecipe() : mealRecipe(st.meal, st.osob); if (!r) { stub.hidden = true; return; }
    $('#rStubT').textContent = r.title;
    $('#rStubM').textContent = `${dur(r.total)} · ${r.steps.length} ${pl(r.steps.length, P_KR)} · ${LEVEL[r.level].toLowerCase()}`;
    const pic = $('#rStubPic');
    if (isB) { let c = $('canvas', pic); if (!c) { pic.innerHTML = '<canvas width="168" height="196"></canvas>'; c = $('canvas', pic); } pic.classList.add('b'); drawStack(c); }
    else { pic.classList.remove('b'); pic.innerHTML = `<img src="img/w/jidla/${r.id}.webp" alt="" width="796" height="600">`; }
  }
  stub.addEventListener('click', () => openRecipe(st.tab === 1 ? 'b' : 'm'));
  $('#mRecipe').addEventListener('click', () => openRecipe('m'));

  /* ---------- seznam z odkazu (#seznam=…) ---------- */
  /* Odkaz míří doprostřed stránky: odskočit hned, pak ještě dorovnat, až doběhne zmenšení voleb
     nahoře a načtou se fotky. Náběhová animace panelů posouvá obsah o 24 px, takže ji tu vynecháme.
     Jakmile návštěvník sám scrolluje, už se do toho nemluví. */
  const arrive = (el, block) => {
    tool.classList.add('in');
    [...$$('.panel', tool), $('#duel')].forEach(p => { p.style.animation = 'none'; });
    let own = false; const mine = () => { own = true; };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => addEventListener(t, mine, { once: true, passive: true }));
    const go = () => { if (!own) el.scrollIntoView({ block, behavior: 'instant' }); };
    go(); requestAnimationFrame(go); setTimeout(go, 900);
    if (document.readyState !== 'complete') addEventListener('load', () => setTimeout(go, 200));
  };
  (function restore() {
    let hash = ''; try { hash = decodeURIComponent(location.hash); } catch (e) { return; }
    /* burger od kamaráda (#burger=), nebo odveta na ten váš (#odveta=): otevře se rovnou ve skladbě
       a nahoře se ukáže, v čem ho trumfujete */
    const hb = hash.match(/^#(burger|odveta)=(.+)$/);
    if (hb) {
      const [bun, ls, nm] = hb[2].split('.');
      if (!ING[bun] || ING[bun].cat !== 'bun') return;
      const ids = (ls || '').split('-').filter(id => ING[id] && ING[id].cat !== 'bun').slice(0, MAX);
      st.bun = bun; st.name = clean(nm); setTab(1, true);
      ids.forEach(id => addLayer(id, true));
      const odveta = hb[1] === 'odveta', msg = odveta ? 'Kamarád vám poslal odvetu. Vraťte mu ji.' : 'Tenhle burger vám někdo poslal. Trumfnete ho?';
      if (ids.length) { st.rival = { name: burgerName(), s: statsOf(bun, ids), o: odveta }; st.name = ''; layout(); }
      /* s výzvou se odskočí rovnou na ni, ať je pod ní vidět i burger */
      hint(msg); arrive(st.rival ? $('#duel') : tool, 'start'); setTimeout(() => toast(msg), 900);
      return;
    }
    /* recept z odkazu (#recept=m.jídlo.osob nebo #recept=b.…): otevře se jídlo nebo burger a přes něj okno s receptem */
    const hr = hash.match(/^#recept=([mb])\.(.+)$/);
    if (hr) {
      try {
        if (hr[1] === 'm') {
          const [id, n] = hr[2].split('.'); if (!MEALS.some(x => x.id === id) || !REC[id]) return;
          st.osob = Math.min(20, Math.max(1, +n || 4)); $('[data-stepper="osob"]')._paint();
          setTab(0, true); pickMeal(id, false);
        } else {
          const [n, bun, ls, nm] = hr[2].split('.'); if (!ING[bun] || ING[bun].cat !== 'bun') return;
          const ids = (ls || '').split('-').filter(id => ING[id] && ING[id].cat !== 'bun').slice(0, MAX); if (!ids.length) return;
          const [li, pe] = String(n).split('x');
          st.burgeru = Math.min(20, Math.max(1, +li || 4)); st.per = Math.min(3, Math.max(1, +pe || 1)); $('[data-stepper="burgeru"]')._paint(); paintTot();
          st.name = clean(nm); st.bun = bun; setTab(1, true);
          ids.forEach(id => addLayer(id, true));
          showReceipt(burgerList(), false);
        }
        arrive(tool, 'start');
        openRecipe(hr[1]);
      } catch (e) { /* poškozený odkaz: nic se nestane */ }
      return;
    }
    const m = hash.match(/^#seznam=([mb])\.(.+)$/); if (!m) return;
    try {
      if (m[1] === 'm') {
        /* pozvánka: m.jídlo.osob~kdy */
        const [code, when] = m[2].split('~'), [id, n] = code.split('.'); if (!MEALS.some(x => x.id === id)) return;
        st.osob = Math.min(20, Math.max(1, +n || 4)); $('[data-stepper="osob"]')._paint();
        st.when = cleanWhen(when);
        setTab(0, true); pickMeal(id, false);
        if (st.when) { const a = ACC[id]; setTimeout(() => toast(`Zvou vás na ${a.charAt(0).toLowerCase() + a.slice(1)}, ${st.when}. Seznam je tady.`), 900); }
      } else {
        const parts = m[2].split('.');
        const [n, bun, ls, nm] = parts; if (!ING[bun] || ING[bun].cat !== 'bun') return;
        st.name = clean(nm);
        const [li, pe] = String(n).split('x');
        st.burgeru = Math.min(20, Math.max(1, +li || 4)); st.per = Math.min(3, Math.max(1, +pe || 1)); $('[data-stepper="burgeru"]')._paint(); paintTot();
        st.bun = bun; setTab(1, true);
        (ls || '').split('-').filter(id => ING[id] && ING[id].cat !== 'bun').slice(0, MAX).forEach(id => addLayer(id, true));
        showReceipt(burgerList(), false);
      }
      arrive(tool, 'start');
    } catch (e) { /* poškozený odkaz: nic se nestane */ }
  })();
})();
