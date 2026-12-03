/* Řeznictví Ve Výklenku · skladba jídla: hotová jídla, konfigurátor burgeru, účtenka */
(() => {
  const { $, $$, reduce, toast } = window.VV;
  const SHOP = 'shop', ASK = 'ask', ELSE = 'else';
  const narrow = () => innerWidth <= 980;

  /* ---------- čeština a množství ---------- */
  const P = {
    ks: ['ks', 'ks', 'ks'], plat: ['plátek', 'plátky', 'plátků'], kol: ['kolečko', 'kolečka', 'koleček'],
    str: ['stroužek', 'stroužky', 'stroužků'], kra: ['krajíc', 'krajíce', 'krajíců'], list: ['list', 'listy', 'listů'],
    os: ['osobu', 'osoby', 'osob'], bur: ['burger', 'burgery', 'burgerů']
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
      ['Hovězí zadní nebo falešná svíčková', 180, 'g', SHOP],
      ['Slanina na prošpikování', 20, 'g', SHOP],
      ['Nové koření, bobkový list, celý pepř', 0, '', SHOP, 'dle chuti'],
      ['Kořenová zelenina (mrkev, celer, petržel)', 150, 'g', ELSE],
      ['Cibule', .5, 'ks', ELSE],
      ['Smetana ke šlehání', 80, 'ml', ELSE],
      ['Houskový knedlík', .25, 'ks', ELSE],
      ['Hořčice, citron, brusinky', 0, '', ELSE, 'na dochucení']] },
    { id: 'gulas', nm: 'Hovězí guláš', meat: 'hovězí', sub: 'Kližka, hodně cibule, paprika', items: [
      ['Hovězí kližka', 200, 'g', SHOP],
      ['Sádlo', 15, 'g', SHOP],
      ['Mletá paprika, kmín, majoránka', 0, '', SHOP, 'dle chuti'],
      ['Chléb', 0, '', ASK, '1 bochník'],
      ['Cibule', 150, 'g', ELSE],
      ['Česnek', 1, 'str', ELSE],
      ['Rajčatový protlak', 0, '', ELSE, '1 lžíce']] },
    { id: 'rizek', nm: 'Smažený řízek', meat: 'vepřové', sub: 'Kotleta, trojobal, brambory', items: [
      ['Vepřová kotleta bez kosti nebo kýta', 180, 'g', SHOP],
      ['Sádlo na smažení', 50, 'g', SHOP],
      ['Vejce', .5, 'ks', ELSE],
      ['Hladká mouka', 20, 'g', ELSE],
      ['Strouhanka', 40, 'g', ELSE],
      ['Brambory', 250, 'g', ELSE],
      ['Citron', 0, '', ELSE, '1 ks']] },
    { id: 'steak', nm: 'Steak z roštěné', meat: 'hovězí', sub: 'Roštěná, hrubá sůl, máslo', items: [
      ['Hovězí roštěná', 250, 'g', SHOP],
      ['Hrubá sůl a pepř', 0, '', SHOP, 'dle chuti'],
      ['Máslo', 15, 'g', ELSE],
      ['Česnek', 1, 'str', ELSE],
      ['Rozmarýn nebo tymián', 0, '', ELSE, '1 svazek']] },
    { id: 'gril', nm: 'Grilovačka', meat: 'vepřové', sub: 'Naložená krkovička, klobásy, chléb', items: [
      ['Naložená krkovička (chilli, chilli s česnekem, nebo bylinky)', 220, 'g', SHOP],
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
      ['Hovězí líčka', 220, 'g', SHOP],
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

    ph: { nm: 'Hovězí burger 150 g', ch: 'Hovězí 150 g', ln: 'Hovězí burgery po 150 g', cat: 'maso', w: SHOP, c: '#4f2c1c', q: 1, u: 'ks', k: 'patty', meat: 1 },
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
  const st = { tab: 0, meal: null, osob: 4, bun: 'bs', layers: [], burgeru: 4, receipt: null, burgerReady: false };

  /* ==========================================================================
     Seznamy
     ========================================================================== */
  function mealList(id, n) {
    const m = MEALS.find(x => x.id === id);
    const shop = [], other = [];
    m.items.forEach(([nm, q, u, w, note]) => (w === ELSE ? other : shop).push({ n: nm, q: q ? fmtQ(q * n, u) : note, ask: w === ASK }));
    return { code: `m.${id}.${n}`, title: m.nm, sub: `pro ${n} ${pl(n, P.os)}`, shop, other };
  }
  function burgerList() {
    const n = st.burgeru, shop = [], other = [], cnt = {};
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
    return { code: `b.${n}.${st.bun}.${st.layers.map(l => l.id).join('-')}`, title: burgerName(), sub: `${n} ${pl(n, P.bur)} podle vás`, shop, other };
  }

  /* ==========================================================================
     Účtenka
     ========================================================================== */
  const feed = $('#feed'), tillAct = $('#tillAct'), tillEmpty = $('#tillEmpty');
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const checkedOf = code => { try { return JSON.parse(localStorage.getItem('vv:' + code)) || []; } catch (e) { return []; } };
  function rows(list, off, checked) {
    return list.map((it, i) => `<li><label><input type="checkbox" data-k="${off + i}"${checked.includes(off + i) ? ' checked' : ''}><span class="bx" aria-hidden="true"></span><span class="nm">${esc(it.n)}${it.ask ? '<sup>*</sup>' : ''}</span><span class="qt">${esc(it.q)}</span></label></li>`).join('');
  }
  function showReceipt(r, print) {
    st.receipt = r;
    const ch = checkedOf(r.code), anyAsk = r.shop.some(i => i.ask);
    const html = `<div class="receipt${print && !reduce ? ' print' : ''}">
      <img class="receipt__logo" src="img/logo.png" alt="Řeznictví Ve Výklenku" width="113" height="26">
      <p class="receipt__k">Nákupní seznam</p>
      <p class="receipt__t">${esc(r.title)}</p>
      <p class="receipt__for">${esc(r.sub)}</p>
      <hr>
      <h4><i></i>U nás v řeznictví</h4>
      <ul class="rl">${rows(r.shop, 0, ch)}</ul>
      ${anyAsk ? '<p class="receipt__note"><sup>*</sup> Podle denní nabídky, zeptejte se u pultu.</p>' : ''}
      ${r.other.length ? `<hr><h4 class="else"><i></i>Jinde</h4><ul class="rl">${rows(r.other, 100, ch)}</ul>` : ''}
      <hr>
      <p class="receipt__foot"><b>Milady Horákové 689/6, Praha 7</b>Po–pá 7:00–18:30 · So 8:00–12:00<br>603 311 849 · 734 770 165</p>
      <div class="receipt__bar" aria-hidden="true"></div>
      <p class="receipt__thx">Ať vám chutná!</p>
    </div>`;
    tillEmpty.hidden = true;
    const old = $('.receipt', feed); if (old) old.remove();
    feed.insertAdjacentHTML('beforeend', html);
    tillAct.hidden = false;
    history.replaceState(null, '', '#seznam=' + r.code);
  }
  function clearReceipt() {
    const old = $('.receipt', feed); if (old) old.remove();
    st.receipt = null; tillEmpty.hidden = false; tillAct.hidden = true;
    history.replaceState(null, '', location.pathname + location.search);
  }
  feed.addEventListener('change', e => {
    if (!e.target.matches('input[type=checkbox]') || !st.receipt) return;
    const ks = $$('input:checked', feed).map(i => +i.dataset.k);
    try { localStorage.setItem('vv:' + st.receipt.code, JSON.stringify(ks)); } catch (err) { /* soukromý režim */ }
  });

  const shareUrl = () => location.origin + location.pathname + '#seznam=' + st.receipt.code;
  function receiptText() {
    const r = st.receipt, L = [`Nákupní seznam: ${r.title} (${r.sub})`, '', 'U NÁS V ŘEZNICTVÍ VE VÝKLENKU'];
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
    groups.forEach(([, list]) => { hh += 90; list.forEach(it => { x.font = F.qty; const qw = x.measureText(it.q).width; x.font = F.body; hh += wrap(x, it.n + (it.ask ? ' *' : ''), W - pad * 2 - 70 - qw - 30).length * 44 + 30; }); hh += 40; });
    const Hh = 470 + hh + 360;
    c.width = W; c.height = Hh;
    /* papír se zubatým okrajem */
    x.fillStyle = '#0e0c0b'; x.fillRect(0, 0, W, Hh);
    x.fillStyle = '#f7f2e8'; x.beginPath(); x.moveTo(30, 30); x.lineTo(W - 30, 30); x.lineTo(W - 30, Hh - 60);
    for (let i = W - 30; i > 30; i -= 34) { x.lineTo(i - 17, Hh - 34); x.lineTo(i - 34, Hh - 60); }
    x.closePath(); x.fill();
    let y = 110;
    if (logo.naturalWidth) { const lw = 380, lh = lw * logo.naturalHeight / logo.naturalWidth; x.drawImage(logo, (W - lw) / 2, y, lw, lh); y += lh + 62; }
    x.textAlign = 'center'; x.fillStyle = muted; x.font = F.lab; try { x.letterSpacing = '7px'; } catch (e) { /* starší prohlížeč */ }
    x.fillText('NÁKUPNÍ SEZNAM', W / 2, y); y += 100; try { x.letterSpacing = '0px'; } catch (e) { /* nic */ }
    x.fillStyle = red; x.font = '700 104px Caveat, cursive'; x.fillText(r.title, W / 2, y, W - pad * 2); y += 58;
    x.fillStyle = muted; x.font = F.small; x.fillText(r.sub, W / 2, y); y += 56;
    const dash = () => { x.strokeStyle = 'rgba(29,26,23,.3)'; x.lineWidth = 3; x.setLineDash([12, 10]); x.beginPath(); x.moveTo(pad, y); x.lineTo(W - pad, y); x.stroke(); x.setLineDash([]); };
    groups.forEach(([label, list, col]) => {
      dash(); y += 62;
      x.textAlign = 'left'; x.fillStyle = col; x.beginPath(); x.arc(pad + 9, y - 9, 9, 0, 7); x.fill();
      x.fillStyle = ink; x.font = F.lab; try { x.letterSpacing = '5px'; } catch (e) { /* nic */ } x.fillText(label, pad + 32, y); try { x.letterSpacing = '0px'; } catch (e) { /* nic */ }
      y += 28;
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
  dishesEl.innerHTML = MEALS.map((m, i) => `<button class="dish" type="button" data-id="${m.id}" aria-pressed="false"><span class="dish__top"><span class="dish__no">${String(i + 1).padStart(2, '0')}</span><span class="dish__meat">${m.meat}</span></span><span><span class="dish__nm">${m.nm}</span><span class="dish__sub">${m.sub}</span></span></button>`).join('');
  function pickMeal(id, print) {
    st.meal = id;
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
      box.innerHTML = ms.length ? ms.map(m => `<button class="idea" type="button" data-meal="${m.id}" aria-label="${m.nm}: spočítat nákup">${SHORT[m.id] || m.nm}<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.6"/></svg></button>`).join('') : '<span class="ideas__none">S přípravou poradí řezník u pultu.</span>';
      if (!reduce) $$('.idea', box).forEach((b, k) => b.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: k * 40, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' }));
      box.onclick = e => {
        const b = e.target.closest('[data-meal]'); if (!b) return;
        setTab(0); pickMeal(b.dataset.meal, true);
        $('#skladba').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      };
    });
  }
  paintIdeas(0);
  document.addEventListener('vv:cut', e => paintIdeas(e.detail));

  dishesEl.addEventListener('click', e => {
    const b = e.target.closest('.dish'); if (!b) return;
    pickMeal(b.dataset.id, true);
    if (narrow()) setTimeout(() => $('.people').scrollIntoView({ behavior: 'smooth', block: 'center' }), 250);
  });

  /* ---------- počítadla ---------- */
  $$('[data-stepper]').forEach(el => {
    const key = el.dataset.stepper, [minus, plus] = $$('button', el), out = $('output span', el);
    const paint = () => { out.textContent = st[key]; out.classList.remove('bump'); void out.offsetWidth; out.classList.add('bump'); };
    const set = v => {
      v = Math.min(20, Math.max(1, v)); if (v === st[key]) return; st[key] = v; paint();
      if (key === 'osob' && st.meal && st.tab === 0) showReceipt(mealList(st.meal, v), false);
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
  pal.innerHTML = '<p class="step"><b>1</b> Přidávejte vrstvy</p>' +
    `<div class="pgrid"><div class="ptabs" id="ptabs" role="tablist" aria-label="Druh vrstvy"><span class="ptabs__ink" aria-hidden="true"></span>${CATS.map(([cat, label], i) => `<button class="ptab" type="button" role="tab" id="ptab-${cat}" aria-controls="tiles-${cat}" aria-selected="${i === 1}" tabindex="${i === 1 ? 0 : -1}" data-cat="${cat}">${label}<i aria-hidden="true"></i></button>`).join('')}</div>` +
    `<div class="ings">${CATS.map(([cat, label], i) => `<div class="ings__grp" id="tiles-${cat}" role="${cat === 'bun' ? 'radiogroup' : 'group'}" aria-label="${label}" data-cat="${cat}"${i === 1 ? '' : ' hidden'}>${Object.keys(ING).filter(id => ING[id].cat === cat).map(id => {
      const d = ING[id], w = WHERE[d.w];
      return `<button class="ing" type="button" ${cat === 'bun' ? `role="radio" aria-checked="${id === st.bun}" data-bun="${id}"` : `data-add="${id}" aria-label="Přidat: ${d.nm}"`}><span class="ing__pic"><canvas width="384" height="180" data-thumb="${keyOf(id)}"></canvas></span><span class="ing__nm">${d.ch || d.nm}</span><span class="ing__w ing__w--${w[0]}">${w[1]}</span><em>${cat === 'bun' ? '✓' : ''}</em></button>`;
    }).join('')}</div>`).join('')}</div></div>` +
    '<div class="mine"><h3>Ve vašem burgeru, odspodu <span id="mineN"></span></h3><ol class="mine__list" id="mine"></ol></div>';
  const ptabs = $('#ptabs'), ink = $('.ptabs__ink', ptabs), mine = $('#mine'), mineN = $('#mineN');

  /* náhled ingredience: stejná bitmapa jako v burgeru, oříznutá na obsah */
  const boxes = new Map();
  function thumb(cv) {
    const key = cv.dataset.thumb, a = A.art(key);
    A.bitmap(key).then(src => {
      let bb = boxes.get(key);
      if (!bb) {
        bb = [0, 0, src.width, src.height];
        try {
          const w = 170, h = Math.round(a.H / 2), t = document.createElement('canvas'); t.width = w; t.height = h;
          const x = t.getContext('2d'); x.drawImage(src, 0, 0, w, h);
          const px = x.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
          for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (px[(j * w + i) * 4 + 3] > 150) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
          if (x1 > x0) { const fx = src.width / w, fy = src.height / h; bb = [x0 * fx, y0 * fy, (x1 - x0 + 1) * fx, (y1 - y0 + 1) * fy]; }
        } catch (e) { /* bitmapu nejde přečíst: vykreslí se celá */ }
        boxes.set(key, bb);
      }
      const c = cv.getContext('2d'), k = Math.min(cv.width * .92 / bb[2], cv.height * .86 / bb[3]);
      c.clearRect(0, 0, cv.width, cv.height);
      c.drawImage(src, bb[0], bb[1], bb[2], bb[3], (cv.width - bb[2] * k) / 2, (cv.height - bb[3] * k) / 2, bb[2] * k, bb[3] * k);
    }).catch(() => {});
  }
  let cat = 'maso';
  const moveInk = () => { const t = $(`.ptab[data-cat="${cat}"]`, ptabs); ink.style.width = t.offsetWidth + 'px'; ink.style.height = t.offsetHeight + 'px'; ink.style.transform = `translate(${t.offsetLeft}px,${t.offsetTop}px)`; };
  function showCat(c, focus) {
    cat = c;
    $$('.ptab', ptabs).forEach(t => { const on = t.dataset.cat === c; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    moveInk();
    const t = $(`.ptab[data-cat="${c}"]`, ptabs);
    if (ptabs.scrollWidth > ptabs.clientWidth) ptabs.scrollTo({ left: t.offsetLeft - (ptabs.clientWidth - t.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    $$('.ings__grp', pal).forEach(g => {
      const on = g.dataset.cat === c; g.hidden = !on; if (!on) return;
      g.scrollLeft = 0;
      $$('canvas[data-thumb]', g).forEach(cv => { if (!cv._d) { cv._d = 1; thumb(cv); } });
      if (!reduce) $$('.ing', g).forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateY(16px) scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 440, delay: i * 38, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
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
  function setBun(id, animate) {
    st.bun = id;
    const nb = mk('fixed', 'base:' + id), nt = mk('fixed', 'top:' + id);
    if (baseEl) baseEl.replaceWith(nb); else burgerEl.append(nb);
    if (topEl) topEl.replaceWith(nt); else burgerEl.append(nt);
    baseEl = nb; topEl = nt;
    $$('[data-bun]', pal).forEach(b => b.setAttribute('aria-checked', b.dataset.bun === id));
    layout();
    if (animate && !reduce) [nb, nt].forEach(el => el.animate([{ transform: 'scale(.86)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' }));
  }

  function burgerName() {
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
  const burgerCode = () => `b.${st.burgeru}.${st.bun}.${st.layers.map(l => l.id).join('-')}`;
  let lastName = '';
  function layout() {
    if (!baseEl) return;
    let y = baseEl._art.g;
    baseEl.style.bottom = (y - baseEl._art.b) + 'px'; baseEl.style.zIndex = 1; y += baseEl._art.t;
    st.layers.forEach((l, i) => { const a = l.el._art; l.el.style.bottom = (y - a.b) + 'px'; l.el.style.zIndex = 2 + i; y += a.t; });
    topEl.style.bottom = (y - topEl._art.b) + 'px'; topEl.style.zIndex = 40;
    const total = y + topEl._art.top - 4;
    burgerEl.style.height = total + 'px';
    const s = Math.min(1.3, (view.clientHeight - 30) / total, (view.clientWidth - 10) / 318);
    burgerEl.style.setProperty('--bs', s.toFixed(4));
    hEl.textContent = (total * 11 / 300).toLocaleString('cs-CZ', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' cm';
    const cnt = {}; st.layers.forEach(l => cnt[l.id] = (cnt[l.id] || 0) + 1);
    $$('[data-add]', pal).forEach(b => { const c = cnt[b.dataset.add] || 0; b.classList.toggle('has', c > 0); if (c) $('em', b).textContent = c + '×'; });
    $$('.ptab', ptabs).forEach(t => t.classList.toggle('has', st.layers.some(l => ING[l.id].cat === t.dataset.cat)));
    mineN.textContent = `${st.layers.length}/${MAX}`;
    mine.textContent = '';
    if (!st.layers.length) mine.innerHTML = '<li class="mine__empty">Zatím jen houska. Začněte masem.</li>';
    st.layers.forEach(l => {
      const d = ING[l.id], li = document.createElement('li'); li.className = 'mine__it';
      li.innerHTML = `<i style="--c:${d.c}"></i>${d.ch || d.nm}<button type="button" aria-label="Vyndat: ${d.nm}">×</button>`;
      $('button', li).addEventListener('click', () => removeLayer(l)); mine.append(li);
    });
    const nm = burgerName();
    if (nm !== lastName) { lastName = nm; nameEl.textContent = nm; if (!reduce) nameEl.animate([{ transform: 'rotate(-3deg) scale(.7)', opacity: 0 }, { transform: 'rotate(-3deg) scale(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' }); }
    burgerEl.classList.remove('done');
    if (st.receipt && st.receipt.code[0] === 'b' && st.receipt.code !== burgerCode()) clearReceipt();
  }
  const hint = t => { hintEl.textContent = t; };

  function crumbs() {
    if (reduce) return;
    const r = topEl.getBoundingClientRect(), v = view.getBoundingClientRect();
    for (let i = 0; i < 8; i++) {
      const c = document.createElement('i'); c.className = 'crumb';
      c.style.left = (r.left - v.left + r.width * (.2 + Math.random() * .6)) + 'px'; c.style.top = (r.bottom - v.top - 8) + 'px';
      view.append(c);
      const dx = (Math.random() - .5) * 190, up = 30 + Math.random() * 70;
      c.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx * .6}px,${-up}px) scale(1)`, opacity: 1, offset: .4 }, { transform: `translate(${dx}px,${40 + Math.random() * 60}px) scale(.4)`, opacity: 0 }], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => c.remove();
    }
  }
  function addLayer(id, quiet, delay = 0) {
    if (st.layers.length >= MAX) { const b = $(`[data-add="${id}"]`, pal); if (b) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); } hint('Víc už se do pusy nevejde. Něco vyndejte.'); return false; }
    const d = ING[id], el = mk('', d.k);
    el.setAttribute('role', 'listitem'); el.setAttribute('aria-label', d.nm); el.tabIndex = 0;
    el.addEventListener('pointerenter', () => hint(`Kliknutím vyndáte: ${d.nm}`));
    el.addEventListener('pointerleave', () => hint('Klikněte na vrstvu a z burgeru ji vyndáte.'));
    const obj = { id, el };
    burgerEl.insertBefore(el, topEl);
    st.layers.push(obj);
    el.addEventListener('click', () => removeLayer(obj));
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'Delete' || e.key === 'Backspace' || e.key === ' ') { e.preventDefault(); removeLayer(obj); } });
    layout();
    if (!reduce) {
      const s = parseFloat(burgerEl.style.getPropertyValue('--bs')) || 1;
      el.animate([{ transform: `translateY(${-(view.clientHeight / s + 60)}px) rotate(${(Math.random() - .5) * 26}deg)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'translateY(0) rotate(0)', opacity: 1 }], { duration: 560, delay, fill: 'backwards', easing: 'cubic-bezier(.3,1.3,.55,1)' });
      setTimeout(() => { burgerEl.classList.remove('squash'); void burgerEl.offsetWidth; burgerEl.classList.add('squash'); crumbs(); }, 300 + delay);
    }
    if (!quiet) hint(st.layers.length >= 9 ? 'Tohle už je pořádná věž.' : 'Klikněte na vrstvu a z burgeru ji vyndáte.');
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
  /* náhled z palety doletí k burgeru */
  function fly(btn) {
    const src = $('canvas', btn); if (!src || reduce) return;
    const a = src.getBoundingClientRect(), v = view.getBoundingClientRect(), c = document.createElement('canvas');
    c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); c.className = 'fly';
    c.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(c);
    const dx = v.left + v.width / 2 - (a.left + a.width / 2), dy = v.top + 10 - (a.top + a.height / 2);
    c.animate([{ transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 }, { transform: `translate(${dx * .55}px,${dy * .55 - 50}px) scale(1.3) rotate(-8deg)`, opacity: 1, offset: .55 }, { transform: `translate(${dx}px,${dy}px) scale(1.7) rotate(4deg)`, opacity: 0 }], { duration: 430, easing: 'cubic-bezier(.3,.1,.3,1)' }).onfinish = () => c.remove();
  }
  function buildSeq(ids, step = 130) { ids.forEach((id, i) => setTimeout(() => addLayer(id, true), reduce ? 0 : i * step)); }
  function clearAll() { [...st.layers].reverse().forEach(l => removeLayer(l, true)); }

  pal.addEventListener('click', e => {
    const a = e.target.closest('[data-add]'), b = e.target.closest('[data-bun]');
    if (a && addLayer(a.dataset.add, false, reduce ? 0 : 170)) fly(a);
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
  $('#bDone').addEventListener('click', () => {
    if (!st.layers.length) { hint('Přidejte aspoň jednu vrstvu.'); const b = $('#bDone'); b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 260 }); return; }
    if (!pick.isConnected) burgerEl.append(pick);
    burgerEl.classList.remove('done', 'squash'); void burgerEl.offsetWidth; burgerEl.classList.add('done');
    hint('Hotovo. Seznam vyjíždí.');
    setTimeout(() => {
      showReceipt(burgerList(), true);
      if (narrow()) $('#till').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, reduce ? 0 : 950);
  });
  new ResizeObserver(layout).observe(view);

  /* ---------- přepínač ---------- */
  const seg = $('#seg'), tabs = $$('[role=tab]', seg), panels = [$('#panel-jidla'), $('#panel-burger')];
  function setTab(i, fromHash) {
    st.tab = i; seg.dataset.i = i;
    tabs.forEach((t, k) => t.setAttribute('aria-selected', k === i));
    panels.forEach((p, k) => p.hidden = k !== i);
    if (i === 1 && !st.burgerReady) {
      st.burgerReady = true;
      setBun(st.bun);
      showCat(cat); setTimeout(prewarm, 700);
      if (!fromHash) setTimeout(() => buildSeq(['ok', 'ph', 'sc', 'us', 'zs', 'zr']), 250);
    }
    if (i === 1) requestAnimationFrame(layout);
    /* účtenka patří k otevřené záložce */
    if (!fromHash) {
      if (i === 0 && st.meal) showReceipt(mealList(st.meal, st.osob), false);
      else if (st.receipt && (i === 1) !== (st.receipt.code[0] === 'b')) clearReceipt();
    }
  }
  tabs.forEach((t, i) => t.addEventListener('click', () => setTab(i)));
  seg.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = e.key === 'ArrowRight' ? 1 : 0; setTab(n); tabs[n].focus(); } });

  /* ---------- seznam z odkazu (#seznam=…) ---------- */
  (function restore() {
    const m = decodeURIComponent(location.hash).match(/^#seznam=([mb])\.(.+)$/); if (!m) return;
    const parts = m[2].split('.');
    try {
      if (m[1] === 'm') {
        const [id, n] = parts; if (!MEALS.some(x => x.id === id)) return;
        st.osob = Math.min(20, Math.max(1, +n || 4)); $('[data-stepper="osob"]')._paint();
        pickMeal(id, false);
      } else {
        const [n, bun, ls] = parts; if (!ING[bun] || ING[bun].cat !== 'bun') return;
        st.burgeru = Math.min(20, Math.max(1, +n || 4)); $('[data-stepper="burgeru"]')._paint();
        st.bun = bun; setTab(1, true);
        (ls || '').split('-').filter(id => ING[id] && ING[id].cat !== 'bun').slice(0, MAX).forEach(id => addLayer(id, true));
        showReceipt(burgerList(), false);
      }
      addEventListener('load', () => setTimeout(() => $('#till').scrollIntoView({ block: 'center' }), 300));
    } catch (e) { /* poškozený odkaz: nic se nestane */ }
  })();
})();
