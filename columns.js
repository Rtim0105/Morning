// 《昱報》的專欄清單。要加新專欄，在這裡加一列，首頁和每個專欄的切換標籤就會自動出現。
// dir 資料夾；name 刊名；when 更新節奏；tint 封面底色；ink 封面字色；art 沒有主圖時用的圖
// 首頁不放日期，這是使用者指定的。封面的標題和主圖從哪裡來：
//   什麼都不寫：讀該專欄 index.html 裡的 #lead
//   feed：讀這個 JSON 清單的第一筆（date、title、art）；有 pick 就由它挑
//   today：由程式依今天的日期算出來
{
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const iso = `${parts.year}-${parts.month}-${parts.day}`, dow = d => new Date(d + 'T00:00:00Z').getUTCDay();
  const label = d => `${+d.slice(5, 7)}月${+d.slice(8)}日 星期${'日一二三四五六'[dow(d)]}`;
  // 一題：星期幾出哪一種（0 是星期日）
  const WEEK = [
    { kind: 'crime', title: ['少了一樣東西，', '四個人都在場'], art: 'magnifier' },
    { kind: 'lock3', title: ['三位數的鎖，', '只有一組能開'], art: 'lock' },
    { kind: 'liar', title: ['點心被吃掉了，', '有人沒說實話'], art: 'mask' },
    { kind: 'lights', title: ['夜深了，', '把整棟樓關燈'], art: 'lamp' },
    { kind: 'crime', title: ['現場留下痕跡，', '凶手是哪一位'], art: 'magnifier' },
    { kind: 'jugs', title: ['沒有量杯，', '怎麼分得剛好'], art: 'cups' },
    { kind: 'lock4', title: ['週末加一碼，', '四位數的鎖'], art: 'lock' }
  ];
  // 唱盤、開飯、異獸、開機、懸案、遠方：從 2026-12-25 起一天一個，照 JSON 清單的順序；放完就從頭再輪。老物、說字從 2027-01-02 起
  const pick = (list, from = '2026-12-25') => { const d = Math.max(0, Math.round((Date.parse(iso) - Date.parse(from)) / 864e5)); return { i: d % list.length, d } };
  window.TODAY = { iso, label, dow, WEEK, pick };
  const PAPER = '#ece8dd', GREEN = '#2b483b';
  window.COLUMNS = [
    { dir: 'daily', name: '號外', when: '每天早上換新', tint: PAPER, ink: GREEN },
    { dir: 'music', name: '唱盤', when: '每天一張專輯', tint: PAPER, ink: GREEN, feed: 'music/albums.json', pick: l => { const x = l[TODAY.pick(l).i]; return { date: x.slug, title: x.title, art: `daily/art/${x.art}.webp` } } },
    { dir: 'books', name: '週讀', when: '每週五換新', tint: PAPER, ink: GREEN, art: 'books/art/lamp.webp' },
    { dir: 'beast', name: '異獸', when: '每天一種怪生物', tint: PAPER, ink: GREEN, feed: 'beast/beasts.json', pick: l => { const x = l[TODAY.pick(l).i]; return { date: x.slug, title: x.title, art: `beast/art/${x.art}.svg` } } },
    { dir: 'play', name: '開機', when: '每天一款遊戲', tint: PAPER, ink: GREEN, feed: 'play/games.json', pick: l => { const x = l[TODAY.pick(l).i]; return { date: x.slug, title: x.title, art: `daily/art/${x.art}.webp` } } },
    { dir: 'case', name: '懸案', when: '每天一個謎團', tint: PAPER, ink: GREEN, feed: 'case/cases.json', pick: l => { const x = l[TODAY.pick(l).i]; return { date: x.slug, title: x.title, art: `daily/art/${x.art}.webp` } } },
    { dir: 'far', name: '遠方', when: '每天一個怪地方', tint: PAPER, ink: GREEN, feed: 'far/places.json', pick: l => { const x = l[TODAY.pick(l).i]; return { date: x.slug, title: x.title, art: `daily/art/${x.art}.webp` } } },
    { dir: 'old', name: '老物', when: '每天一件老東西', tint: PAPER, ink: GREEN, feed: 'old/things.json', pick: l => { const x = l[TODAY.pick(l, '2027-01-02').i]; return { date: x.slug, title: x.title, art: `daily/art/${x.art}.webp` } } },
    { dir: 'word', name: '說字', when: '每天一個字的來歷', tint: PAPER, ink: GREEN, feed: 'word/words.json', pick: l => { const x = l[TODAY.pick(l, '2027-01-02').i]; return { date: x.slug, title: x.title, art: `daily/art/${x.art}.webp` } } },
    { dir: 'food', name: '開飯', when: '每天一道料理', tint: PAPER, ink: GREEN, feed: 'food/recipes.json', pick: l => { const x = l[TODAY.pick(l).i]; return { date: x.slug, title: x.title, art: `food/art/${x.art}.svg` } } },
    { dir: 'puzzle', name: '一題', when: '每天一道解謎', tint: PAPER, ink: GREEN, today: () => { const w = WEEK[dow(iso)]; return { date: iso, title: w.title, art: `daily/art/${w.art}.webp` } } }
  ];
  // 切換列：封面上只放「昱報」和這個專欄的名字。要看全部專欄就按「昱報」回首頁
  window.Tabs = dir => `<nav class="tabs" aria-label="專欄"><a href="../">昱報</a><b aria-current="page">${(COLUMNS.find(c => c.dir === dir) || {}).name || ''}</b></nav>`;
}

// 轉場：點首頁的封面，封面從原地放大成整頁；按「昱報」，封面縮回原位。全程不換網頁：
// 首頁用一個 iframe 在底下打開專欄，上面蓋一張和封面一樣的紙（sheet），專欄畫好就把紙淡掉，網址用 pushState 換。手指一碰到封面就先開始載入。
// 專欄直接打開（別人傳的連結）時照樣是獨立的網頁，按「昱報」才需要換頁：先鋪紙、存進 sessionStorage，首頁 <head> 裡 id="glide-in" 的那一小段一開頭就鋪上同一張。
// 新專欄照抄 <head> 那一段就好。手機設定「減少動態效果」時不做動畫，直接換頁
{
  const UP = document.currentScript.src.replace(/[^/]*$/, '');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, EASE = 'cubic-bezier(.4,.3,.05,1)', doc = document, esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const box = () => { const W = innerWidth, H = innerHeight, one = W < 900 || W < H, w = one ? W : W / 2; return { W, H, one, w, q: Math.min(w / 100, H / (one ? 165 : 138)) } };
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k)); sessionStorage.setItem(k, JSON.stringify(v)) } catch { return null } };
  const on = () => doc.getElementById('glide'), off = () => doc.querySelectorAll('#glide').forEach(e => e.remove());
  // 一張和專欄封面同樣排法的紙，封面樣式在 look.css，那邊改了這裡也要跟著改。o：name 刊名、tint 底色、ink 字色、title 標題、art 主圖的完整網址
  const SPINE = 'linear-gradient(90deg,#3a301c00,#3a301c14 30%,#3a301c2e 42%,#fff8 50%,#fff3 60%,#3a301c0d 75%,#3a301c1f)'; // 跟 look.css 的書背一樣
  const html = o => { const { H, one, q } = box(), n = x => x.toFixed(1) + 'px', F = "'Noto Serif TC','Noto Serif CJK TC',serif", P = 'position:absolute;writing-mode:vertical-rl;white-space:';
    return `<div style="position:absolute;inset:0;background:${o.tint} url(${UP}paper.webp) 0 0/240px"></div>${one ? `<div style="position:absolute;right:0;top:0;bottom:0;width:26px;background:${SPINE}"></div>` : ''}<div style="position:absolute;left:0;top:0;width:${one ? '100%' : '50%'};height:100%;overflow:hidden;color:${o.ink}"><div style="${P}nowrap;right:${n(7 * q)};top:${n(.054 * H)};font:500 ${n(13 * q)}/1 ${F};letter-spacing:.2em">${esc(o.name)}</div>${o.art ? `<img src="${esc(o.art)}" alt="" style="position:absolute;left:${n(7 * q)};bottom:${n(.065 * H)};width:${n(34 * q)};height:${n(34 * q)};object-fit:contain;object-position:0 100%;filter:grayscale(1) contrast(.86) brightness(1.06);mix-blend-mode:multiply">` : ''}${o.title ? `<div style="${P}pre-line;right:${n(28 * q)};top:${n(.058 * H)};color:#211f1a;font:500 ${n(4.9 * q)}/1.9 ${F};letter-spacing:.12em">${esc(o.title.join('\n'))}</div>` : ''}</div>` };
  const CSS = 'position:fixed;inset:0;z-index:2147483000;overflow:hidden;transform-origin:0 0;will-change:transform,clip-path,opacity;pointer-events:none';
  const lay = o => { off(); const e = doc.createElement('div'); e.id = 'glide'; e.style.cssText = CSS; e.innerHTML = html(o); doc.documentElement.append(e); return e };
  const pass = e => store('glide', { t: Date.now(), h: e.innerHTML, css: CSS });
  // 縮到首頁那個封面的位置和大小
  const at = r => { const { W, H, w } = box(), s = Math.max(r.width / w, r.height / H); return { transform: `translate(${r.left}px,${r.top}px) scale(${s})`, clipPath: `inset(0 ${W - r.width / s}px ${H - r.height / s}px 0)` } }, full = { transform: 'translate(0px,0px) scale(1)', clipPath: 'inset(0 0 0 0)' };
  // 一路讀到底：手機把下一個專欄的封面當成最後一頁，翻過去就接上；在封面往回翻，會回到上一個專欄的最後一頁。電腦在最後再按一次就換過去
  // 翻頁程式（book.js、號外、週讀）只要呼叫：page(one) 拿最後那一頁、seat(at, last, one) 每次停下來時、go()、back()。順序照 COLUMNS，最後一個專欄後面沒有
  {
    const here = (location.pathname.match(/([a-z]+)\/(?:index\.html)?$/) || [])[1], i = COLUMNS.findIndex(c => c.dir === here), nx = i >= 0 ? COLUMNS[i + 1] : null, pv = i > 0 ? COLUMNS[i - 1] : null;
    let gone = false, end = window.name === 'end'; if (end) window.name = '';
    const face = c => { const o = HOST && HOST.sheet && HOST.sheet(c.dir); if (o) return Promise.resolve(o); return c.feed ? fetch('../' + c.feed).then(r => r.json()).then(c.pick).then(t => ({ ...c, title: t.title, art: new URL('../' + t.art, location.href).href })).catch(() => ({ ...c, art: '' })) : Promise.resolve(c.today ? { ...c, title: c.today().title, art: new URL('../' + c.today().art, location.href).href } : { ...c, art: c.art ? new URL('../' + c.art, location.href).href : '' }) };
    const leave = (c, last) => { if (gone || !c) return; gone = true; if (HOST) return HOST.chain(window, c.dir, last, true); window.name = last ? 'end' : ''; face(c).then(o => { pass(lay({ name: c.name, tint: c.tint, ink: c.ink, title: o.title, art: o.art })); location.href = '../' + c.dir + '/' }) };
    addEventListener('pageshow', e => { if (e.persisted) gone = false });
    window.Chain = { next: nx, prev: pv,
      page() { const e = doc.createElement('div'); e.className = 'nx'; e.style.cssText = 'position:absolute;inset:0;overflow:hidden'; e.innerHTML = html({ ...nx, art: '' }); face(nx).then(o => { e.innerHTML = html(o) }); return e },
      // 從後面翻回來時，第一次排好版就停在最後一頁內文
      from(last, one) { if (!end) return 0; end = false; return Math.max(0, last - (one && nx ? 1 : 0)) },
      seat(at, last, one) { if (nx && at >= last - 1 && HOST && !gone) HOST.chain(window, nx.dir, false); if (one && nx && at === last && at) leave(nx) },
      go() { leave(nx) }, back() { leave(pv, true) } };
  }
  const go = u => { location.href = u }, plain = e => e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
  let busy = false, HOST = null; try { if (parent !== window && parent.GlideHost) HOST = parent.GlideHost } catch { }
  window.HOST = HOST; // 專欄被首頁打開時，這是首頁；單獨打開時是 null
  window.Glide = {
    calm,
    // 首頁：從專欄回來，縮回原位
    back(card, dir) {
      const e = on(); if (!e) return; const r = card.getBoundingClientRect(); if (!r.width) return off();
      doc.getElementById('rack').animate([{ transform: 'scale(.95)' }, { transform: 'none' }], { duration: 560, easing: EASE });
      e.animate([full, at(r)], { duration: 560, easing: EASE, fill: 'forwards' }); const f = e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: 420, fill: 'forwards' }); f.onfinish = off; setTimeout(off, 900);
    },
    off
  };
  // 首頁的舞台。放大縮小只動 transform，外框負責裁切、內層反向縮放，手機才不會卡
  Glide.stage = rack => {
    const main = rack.closest('main'), HOME = location.href.split(/[?#]/)[0], cardOf = d => rack.querySelector(`[data-dir="${d}"]`), name = doc.title;
    let S = null, N = null, len = 0, skip = false;
    const bez = x => { let lo = 0, hi = 1, u = x; const f = (u, a, b) => 3 * u * (1 - u) ** 2 * a + 3 * u * u * (1 - u) * b + u ** 3; for (let i = 0; i < 18; i++) { u = (lo + hi) / 2; f(u, .4, .05) < x ? lo = u : hi = u } return f(u, .3, 1) };
    const move = (s, open, ms) => { const { W, H, w } = box(), r = cardOf(s.dir).querySelector('.cv').getBoundingClientRect(), k = Math.max(r.width / w, r.height / H), A = [], B = [];
      for (let i = 0; i <= 36; i++) { const e = bez(i / 36), v = open ? 1 - e : e, m = (a, b) => a + (b - a) * v, sx = m(1, r.width / W), sy = m(1, r.height / H), z = m(1, k); A.push({ transform: `translate(${m(0, r.left)}px,${m(0, r.top)}px) scale(${sx},${sy})` }); B.push({ transform: `scale(${z / sx},${z / sy})` }) }
      const o = { duration: ms, fill: 'both' }; s.inner.animate(B, o); return s.box.animate(A, o) };
    const kill = s => { if (s) { s.dead = true; clearTimeout(s.t); s.box.remove(); if (S === s) S = null; if (N === s) N = null } };
    // 先在看不到的地方載入，一次只準備一個
    const warm = d => { if (S) { if (S.dir === d || S.open) return S; kill(S) } return S = make(d) };
    const make = (d, last) => {
      const el = cardOf(d), c = COLUMNS.find(x => x.dir === d), o = el.sheet || { dir: d, name: c.name, tint: c.tint, ink: c.ink }, b = doc.createElement('div'); b.style.cssText = 'position:fixed;inset:0;z-index:2147483000;overflow:hidden;transform-origin:0 0;visibility:hidden;will-change:transform;background:' + o.tint + ' url(' + UP + 'paper.webp) 0 0/240px';
      b.innerHTML = `<div style="position:absolute;inset:0;transform-origin:0 0;will-change:transform"><iframe title="${esc(c.name)}" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe><div style="position:absolute;inset:0;will-change:opacity"></div></div>`;
      const inner = b.firstChild, [frame, sheet] = inner.children; sheet.innerHTML = html(o); if (last) frame.name = 'end'; frame.src = el.href; doc.body.append(b);
      return { dir: d, last: !!last, box: b, inner, frame, sheet, url: el.href, name: c.name } };
    // 專欄讀完接下一個：新的先在底下載好，再直接蓋上來。網址、標題和「新刊」標籤一起換，之後按「昱報」就縮回新的那一格
    const pass2 = () => { const n = N, old = S; if (!n || !n.ready || !n.want || !old || old.closing) return; N = null; clearTimeout(n.t); clearTimeout(old.t); S = n; n.open = n.early = n.still = n.bared = true; n.sheet.style.pointerEvents = 'none'; n.sheet.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: 'forwards' });
      /* 不能把 n.box 再搬一次位置，iframe 會重新載入 */ n.box.style.visibility = ''; const f = n.box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: n.last ? 260 : 180, easing: 'ease-out' }), done = () => { if (!old.dead) kill(old) }; f.onfinish = done; setTimeout(done, 500);
      history.replaceState({ dir: n.dir }, '', n.url); doc.title = '昱報《' + n.name + '》'; n.frame.contentWindow.focus(); const el = cardOf(n.dir); el.querySelector('.pin')?.remove(); el.read?.() };
    const bare = s => { if (s.dead || s.closing || !s.ready || !s.open || s.bared) return; s.bared = true; s.sheet.style.pointerEvents = 'none'; s.sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' }) };
    const veil = (s, ms) => { s.bared = false; s.sheet.style.pointerEvents = ''; return s.sheet.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease-out', fill: 'forwards' }) };
    const open = (d, o = {}) => { if (S && S.open) return; const s = warm(d); s.open = true; s.box.style.visibility = ''; main.inert = true;
      if (!o.keep) { len = history.length + 1; history.pushState({ dir: d }, '', s.url) } doc.title = '昱報《' + s.name + '》';
      const end = () => { if (s.dead || s.closing) return; s.still = true; s.box.getAnimations().concat(s.inner.getAnimations()).forEach(a => a.cancel()); if (s.ready) s.frame.contentWindow.focus(); cardOf(d).querySelector('.pin')?.remove() };
      if (o.still) end(); else { s.box.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 170 }); move(s, true, 580).onfinish = end; rack.animate([{ transform: 'scale(1)' }, { transform: 'scale(.95)' }], { duration: 580, easing: EASE }) }
      setTimeout(() => { s.early = true; bare(s) }, o.still ? 0 : 230); s.t = setTimeout(() => { if (!s.ready) location.href = s.url }, 9000) };
    const shut = (o = {}) => { const s = S; if (!s || !s.open || s.closing) return; s.closing = true; kill(N); clearTimeout(s.t); main.inert = false; doc.title = name;
      if (!o.popped) { if (history.length === len) { skip = true; history.back() } else history.replaceState(null, '', HOME) }
      const end = () => { kill(s); rack.focus({ preventScroll: true }); if (Glide.stale && Glide.stale()) location.reload() }; if (o.still) return end();
      veil(s, s.bared ? 170 : 1); rack.animate([{ transform: 'scale(.95)' }, { transform: 'scale(1)' }], { duration: 560, easing: EASE }); move(s, false, 560); setTimeout(() => s.box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' }), 430); setTimeout(end, 590) };
    addEventListener('popstate', e => { if (skip) { skip = false; return } const d = e.state && e.state.dir; if (d) { if (S && S.open) { if (S.dir === d) return; shut({ popped: 1, still: 1 }) } open(d, { keep: 1, still: 1 }) } else shut({ popped: 1, still: e.hasUAVisualTransition }) });
    const card = e => e.target.closest('.mag');
    rack.addEventListener('click', e => { const el = card(e); if (!el || plain(e)) return; e.preventDefault(); open(el.dataset.dir) });
    rack.addEventListener('pointerdown', e => { const el = card(e); if (el && !e.button) warm(el.dataset.dir) });
    rack.addEventListener('pointerover', e => { const el = card(e); if (el && e.pointerType === 'mouse') warm(el.dataset.dir) });
    // 先把每個專欄的網頁放進瀏覽器的暫存，點的時候更快
    setTimeout(() => { const up = HOME.replace(/[^/]*$/, ''); for (const u of ['page.css', 'book.js?' + V, 'pack.js?' + V, ...COLUMNS.map(c => c.dir + '/')]) fetch(up + u, { priority: 'low' }).catch(() => { }); if (!S) warm('daily') }, 1800);
    window.GlideHost = {
      get open() { return !!(S && S.open) }, close: () => shut(),
      sheet: d => cardOf(d)?.sheet,
      // want 是真的要換過去，沒有的話只是先載好
      chain(w, d, last, want) { if (!S || !S.open || S.closing || S.frame.contentWindow !== w) return; if (!N || N.dir !== d || N.last !== !!last) { kill(N); N = make(d, last) } if (want) { N.want = true; const n = N; n.t = setTimeout(() => { if (!n.dead && N === n) location.href = n.url }, 9000); pass2() } },
      ready(w) { if (N && N.frame.contentWindow === w) { N.ready = true; return pass2() } if (S && S.frame.contentWindow === w) { S.ready = true; if (S.still) w.focus(); if (S.early) bare(S) } },
      // 專欄要自己重新載入時：正在看就先蓋上紙
      swap(w, then) { const s = S; if (!s || s.frame.contentWindow !== w) return; s.ready = false; if (!s.bared) return then(); veil(s, 200); setTimeout(then, 210) },
      hash(h) { if (S && S.open) history.replaceState(history.state, '', S.url + h) }
    };
  };
  const dir = (location.pathname.match(/([a-z]+)\/(?:index\.html)?$/) || [])[1], mine = COLUMNS.find(c => c.dir === dir);
  if (mine && window === top) addEventListener('popstate', () => { if (!location.pathname.includes('/' + dir + '/')) location.reload() });
  if (mine && !calm) {
    // 專欄頁：內容、封面用到的字體和主圖都好了，才把紙收掉
    if (on() || HOST) { const t0 = performance.now(); let fonts = false; const look = () => {
      const e = on(); if (!e && !HOST) return; const pg = doc.querySelector('#book .pg'), im = pg && pg.querySelector('img'), late = performance.now() - t0 > 2500;
      if (pg && !fonts) { fonts = true; const q = s => (doc.querySelector('#book .pg') || doc).querySelector(s), load = (f, t) => t ? doc.fonts.load(f, t) : 0; Promise.race([doc.fonts.ready, Promise.all([load('500 40px "Noto Serif TC"', mine.name + (q('.hl, .say, .line')?.textContent || ''))])]).catch(() => { }).then(() => { fonts = 2 }) }
      if (late || (fonts === 2 && (!im || im.complete))) { if (HOST) { off(); return HOST.ready(window) } return requestAnimationFrame(() => { const a = e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'forwards' }); a.onfinish = off; setTimeout(off, 500) }) }
      setTimeout(look, 40) }; look() }
    const cloak = then => { busy = true; const e = lay(store('sheet-' + dir) || { dir, name: mine.name, tint: mine.tint, ink: mine.ink }), x = e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out', fill: 'forwards' }); let gone = false; const done = () => { if (!gone) { gone = true; pass(e); then() } }; x.onfinish = done; setTimeout(done, 350) };
    Glide.swap = then => HOST ? HOST.swap(window, then) : busy || cloak(then);
    // 按「昱報」：封面先淡入蓋住這一頁，回到首頁再縮回去
    addEventListener('click', ev => {
      const a = ev.target.closest && ev.target.closest('a[href="../"]'); if (!a || plain(ev) || a.target || busy) return; ev.preventDefault(); if (HOST) return HOST.close(); store('glide-from', dir); cloak(() => go(a.href));
    });
    // 同一頁換到別期：舊的畫面淡出，新的在底下接上
    addEventListener('hashchange', () => { if (HOST) HOST.hash(location.hash); const s = doc.getElementById('stage'); if (!s) return; const c = s.cloneNode(true); c.style.zIndex = 8; c.style.pointerEvents = 'none'; c.inert = true; s.after(c); const a = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' }); a.onfinish = () => c.remove(); setTimeout(() => c.remove(), 600) });
  }
  // 按上一頁回來時，手機會把整頁原封不動拿出來，把放大到一半的紙收掉
  addEventListener('pageshow', e => { if (e.persisted) { busy = false; off(); doc.getElementById('rack')?.getAnimations().forEach(a => a.cancel()) } });
}

// 手機裡存著一份（sw.js），打開先用存好的。打開頁面或切回來時和網站上的比對，網頁、樣式、程式有一個不同就整組換上
{
  const UP = document.querySelector('script[src*="columns.js"]').src.replace(/[^/]*$/, ''), path = location.pathname, SW = navigator.serviceWorker, key = 'fresh' + path;
  const set = [path, ...(SW && SW.controller ? ['look.css', 'page.css', 'columns.js', 'book.js', 'pack.js'].map(f => UP + f) : [])], get = cache => Promise.all(set.map(u => fetch(u, { cache }).then(r => r.ok ? r.text() : '')));
  const mine = (window === top || window.HOST) && /^http/.test(location.protocol) ? get('force-cache').catch(() => null) : null; let at = 0;
  const fresh = async () => {
    if (!mine || Date.now() - at < 6e4 || (window.GlideHost && GlideHost.open)) return; at = Date.now();
    try {
      const a = await mine, b = await get('no-cache');
      if (!a || a.every((t, i) => !t || !b[i] || t === b[i]) || Date.now() - (sessionStorage.getItem(key) || 0) < 6e4 || (window.GlideHost && GlideHost.open)) return;
      sessionStorage.setItem(key, Date.now()); if (Glide.swap) Glide.swap(() => location.reload()); else location.reload();
    } catch { }
  };
  fresh(); addEventListener('pageshow', e => e.persisted && fresh()); document.addEventListener('visibilitychange', () => { if (!document.hidden) fresh() });
  if (SW && window === top) addEventListener('load', () => SW.register(UP + 'sw.js', { updateViaCache: 'none' }).catch(() => { }));
}
