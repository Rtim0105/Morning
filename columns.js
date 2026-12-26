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
  // 唱盤、開飯、異獸、開機、懸案：從 2026-12-25 起一天一個，照 JSON 清單的順序；放完就從頭再輪
  const pick = list => { const d = Math.max(0, Math.round((Date.parse(iso) - Date.parse('2026-12-25')) / 864e5)); return { i: d % list.length, d } };
  window.TODAY = { iso, label, dow, WEEK, pick };
  window.COLUMNS = [
    { dir: 'daily', name: '號外', when: '每天早上換新', tint: '#ece2cb', ink: '#1c1816' },
    { dir: 'music', name: '唱盤', when: '每天一張專輯', tint: '#dc9a8c', ink: '#1c1816', strip: '#22405c', feed: 'music/albums.json', pick: l => { const x = l[TODAY.pick(l).i]; return { date: x.slug, title: x.title, art: `daily/art/${x.art}.webp` } } },
    { dir: 'books', name: '週讀', when: '每週五換新', tint: '#2a6150', ink: '#f6eedb', art: 'books/art/lamp.webp' },
    { dir: 'beast', name: '異獸', when: '每天一種怪生物', tint: '#76803f', ink: '#f6eedb', strip: '#1c1816', feed: 'beast/beasts.json', pick: l => { const x = l[TODAY.pick(l).i]; return { date: x.slug, title: x.title, art: `beast/art/${x.art}.svg` } } },
    { dir: 'play', name: '開機', when: '每天一款遊戲', tint: '#8fb5b0', ink: '#1c1816', strip: '#b43725', feed: 'play/games.json', pick: l => { const x = l[TODAY.pick(l).i]; return { date: x.slug, title: x.title, art: `daily/art/${x.art}.webp` } } },
    { dir: 'case', name: '懸案', when: '每天一個謎團', tint: '#3a322d', ink: '#f6eedb', strip: '#e0a336', feed: 'case/cases.json', pick: l => { const x = l[TODAY.pick(l).i]; return { date: x.slug, title: x.title, art: `daily/art/${x.art}.webp` } } },
    { dir: 'care', name: '記得', when: '每週一換新', tint: '#6a4560', ink: '#f6eedb', strip: '#e6b9a6', feed: 'care/issues.json', pick: l => ({ date: l[0].slug, title: l[0].title, art: `daily/art/${l[0].art}.webp` }) },
    { dir: 'food', name: '開飯', when: '每天一道料理', tint: '#b43725', ink: '#f6eedb', strip: '#f0e2c0', feed: 'food/recipes.json', pick: l => { const x = l[TODAY.pick(l).i]; return { date: x.slug, title: x.title, art: `food/art/${x.art}.svg` } } },
    { dir: 'puzzle', name: '一題', when: '每天一道解謎', tint: '#e0a336', ink: '#1c1816', strip: '#1c1816', today: () => { const w = WEEK[dow(iso)]; return { date: iso, title: w.title, art: `daily/art/${w.art}.webp` } } }
  ];
  // 切換列：封面上只放「昱報」和這個專欄的名字。要看全部專欄就按「昱報」回首頁
  window.Tabs = dir => `<nav class="tabs" aria-label="專欄"><a href="../">昱報</a><b aria-current="page">${(COLUMNS.find(c => c.dir === dir) || {}).name || ''}</b></nav>`;
}

// 試用中的「大字」版面：每個專欄換成亮色
window.Look = document.documentElement.classList.contains('big');
if (Look) { const T = { daily: '#ffd400', music: '#ff8fb0', books: '#1fae6b', beast: '#ff5a1f', play: '#5cc8ff', case: '#e4e4e0', care: '#e4d6f0', food: '#ff4a3d', puzzle: '#b8e600' }; COLUMNS.forEach(c => { c.tint = T[c.dir] || c.tint; c.ink = c.strip = c.dir === 'care' ? '#3b2a52' : '#0d0d0d' }) }

// 轉場：點首頁的封面，封面從原地放大成整頁；按「昱報」，封面縮回原位。全程不換網頁：
// 首頁用一個 iframe 在底下打開專欄，上面蓋一張和封面一樣的紙（sheet），專欄畫好就把紙淡掉，網址用 pushState 換。手指一碰到封面就先開始載入。
// 專欄直接打開（別人傳的連結）時照樣是獨立的網頁，按「昱報」才需要換頁：先鋪紙、存進 sessionStorage，首頁 <head> 裡 id="glide-in" 的那一小段一開頭就鋪上同一張。
// 新專欄照抄 <head> 那一段就好。手機設定「減少動態效果」時不做動畫，直接換頁
{
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, EASE = 'cubic-bezier(.4,.3,.05,1)', doc = document, esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const box = () => { const W = innerWidth, H = innerHeight, one = W < 900 || W < H, w = one ? W : W / 2; return { W, H, one, w, q: Math.min(w / 100, H / (one ? 165 : 138)) } };
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k)); sessionStorage.setItem(k, JSON.stringify(v)) } catch { return null } };
  const on = () => doc.getElementById('glide'), off = () => doc.querySelectorAll('#glide').forEach(e => e.remove());
  // 一張和專欄封面同樣排法的紙。o：name 刊名、tint 底色、ink 字色、strip 色帶、sk 色帶字色、title 標題、art 主圖的完整網址
  const html = o => { const { H, one, w, q } = box(), p = n => (n * q).toFixed(1) + 'px';
    return `<div class="paper" style="position:absolute;inset:0;background-color:${o.tint};--wash:${o.tint};background-size:100% 100%,560px"></div><div style="position:absolute;left:0;top:0;width:${w}px;height:100%;display:flex;flex-direction:column;color:${o.ink}"><div style="flex:none;height:50px"></div><div style="flex:none;font:400 ${one ? `min(${p(45)},${(.34 * H).toFixed(1)}px)` : `${(.27 * H).toFixed(1)}px`}/.98 'WDXL Lubrifont TC','Chiron Hei HK','Noto Sans CJK TC',sans-serif;letter-spacing:-.02em;padding:0 ${p(5)};margin:${p(2)} 0;-webkit-mask:var(--worn) 0 0/560px;mask:var(--worn) 0 0/560px">${esc(o.name)}</div><div style="position:relative;flex:1 1 0;min-height:0">${o.art ? `<img src="${esc(o.art)}" alt="" style="position:absolute;inset:0 ${p(6)} ${p(-2)} auto;width:calc(100% - ${p(12)});height:calc(100% + ${p(1)});object-fit:contain;object-position:100% 100%;filter:drop-shadow(4px 5px 0 #0003)">` : ''}</div>${o.title ? `<div style="position:relative;flex:none;background:${o.strip};color:${o.sk};padding:${p(5)} ${p(6)} calc(${p(5)} + 6px);clip-path:polygon(0 7px,6% 2px,13% 8px,22% 3px,31% 9px,40% 2px,52% 7px,61% 1px,70% 8px,82% 3px,91% 9px,100% 4px,100% 100%,0 100%)"><div style="font:800 clamp(16px,${p(2.8)},20px)/1.5 sans-serif">&nbsp;</div><div style="font:900 ${p(10.5)}/1.25 'Noto Serif TC','Noto Serif CJK TC',serif;white-space:pre-line">${esc(o.title.join('\n'))}</div></div>` : ''}</div>` };
  // 試用中的「大字」版面（?look=big，樣式在 look.css）：封面的排法不同，這張紙也要跟著不同
  const bigHtml = o => { const { H, one, q } = box(), f = Math.min(100 * q, .465 * H), n = x => x.toFixed(1) + 'px', F = "'Noto Sans TC','Noto Sans CJK TC',sans-serif";
    return `<div style="position:absolute;inset:0;background:${o.tint}"></div><div style="position:absolute;left:0;top:0;width:${one ? '100%' : '50%'};height:100%;overflow:hidden;color:${o.ink}"><div style="position:absolute;left:0;top:${n(.052 * H)};width:1em;font:900 ${n(f)}/.96 ${F};word-break:break-all">${esc(o.name)}</div>${o.art ? `<img src="${esc(o.art)}" alt="" style="position:absolute;right:${n((one ? -2 : 2) * q)};top:${one ? 27 : 22}%;width:${n((one ? 66 : 80) * q)};height:${one ? 47 : 54}%;object-fit:contain;object-position:100% 50%;transform:rotate(6deg)">` : ''}${o.title ? `<div style="position:absolute;left:0;bottom:0;background:${o.ink};color:#fff;padding:${n(3 * q)} ${n(5 * q)} ${n(3.6 * q)}"><div style="font:800 clamp(16px,${n(2.8 * q)},20px)/1.5 sans-serif">&nbsp;</div><div style="font:900 ${n(8.6 * q)}/1.25 ${F};letter-spacing:-.02em;white-space:pre-line">${esc(o.title.join('\n'))}</div></div>` : ''}</div>` };
  const CSS = 'position:fixed;inset:0;z-index:2147483000;overflow:hidden;transform-origin:0 0;will-change:transform,clip-path,opacity;pointer-events:none';
  const lay = o => { off(); const e = doc.createElement('div'); e.id = 'glide'; e.style.cssText = CSS; e.innerHTML = (window.Look ? bigHtml : html)(o); doc.documentElement.append(e); return e };
  const pass = e => store('glide', { t: Date.now(), h: e.innerHTML, css: CSS });
  // 縮到首頁那個封面的位置和大小
  const at = r => { const { W, H, w } = box(), s = Math.max(r.width / w, r.height / H); return { transform: `translate(${r.left}px,${r.top}px) scale(${s})`, clipPath: `inset(0 ${W - r.width / s}px ${H - r.height / s}px 0)` } }, full = { transform: 'translate(0px,0px) scale(1)', clipPath: 'inset(0 0 0 0)' };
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
    let S = null, len = 0, skip = false;
    const bez = x => { let lo = 0, hi = 1, u = x; const f = (u, a, b) => 3 * u * (1 - u) ** 2 * a + 3 * u * u * (1 - u) * b + u ** 3; for (let i = 0; i < 18; i++) { u = (lo + hi) / 2; f(u, .4, .05) < x ? lo = u : hi = u } return f(u, .3, 1) };
    const move = (s, open, ms) => { const { W, H, w } = box(), r = cardOf(s.dir).querySelector('.cv').getBoundingClientRect(), k = Math.max(r.width / w, r.height / H), A = [], B = [];
      for (let i = 0; i <= 36; i++) { const e = bez(i / 36), v = open ? 1 - e : e, m = (a, b) => a + (b - a) * v, sx = m(1, r.width / W), sy = m(1, r.height / H), z = m(1, k); A.push({ transform: `translate(${m(0, r.left)}px,${m(0, r.top)}px) scale(${sx},${sy})` }); B.push({ transform: `scale(${z / sx},${z / sy})` }) }
      const o = { duration: ms, fill: 'both' }; s.inner.animate(B, o); return s.box.animate(A, o) };
    const kill = s => { if (s) { s.dead = true; clearTimeout(s.t); s.box.remove(); if (S === s) S = null } };
    // 先在看不到的地方載入，一次只準備一個
    const warm = d => { if (S) { if (S.dir === d || S.open) return S; kill(S) }
      const el = cardOf(d), c = COLUMNS.find(x => x.dir === d), o = el.sheet || { dir: d, name: c.name, tint: c.tint, ink: c.ink }, b = doc.createElement('div'); b.style.cssText = 'position:fixed;inset:0;z-index:2147483000;overflow:hidden;transform-origin:0 0;visibility:hidden;will-change:transform;background:' + o.tint;
      b.innerHTML = `<div style="position:absolute;inset:0;transform-origin:0 0;will-change:transform"><iframe title="${esc(c.name)}" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe><div style="position:absolute;inset:0;will-change:opacity"></div></div>`;
      const inner = b.firstChild, [frame, sheet] = inner.children; sheet.innerHTML = (window.Look ? bigHtml : html)(o); frame.src = el.href; doc.body.append(b);
      return S = { dir: d, box: b, inner, frame, sheet, url: el.href, name: c.name } };
    const bare = s => { if (s.dead || s.closing || !s.ready || !s.open || s.bared) return; s.bared = true; s.sheet.style.pointerEvents = 'none'; s.sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' }) };
    const veil = (s, ms) => { s.bared = false; s.sheet.style.pointerEvents = ''; return s.sheet.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease-out', fill: 'forwards' }) };
    const open = (d, o = {}) => { if (S && S.open) return; const s = warm(d); s.open = true; s.box.style.visibility = ''; main.inert = true;
      if (!o.keep) { len = history.length + 1; history.pushState({ dir: d }, '', s.url) } doc.title = '昱報《' + s.name + '》';
      const end = () => { if (s.dead || s.closing) return; s.still = true; s.box.getAnimations().concat(s.inner.getAnimations()).forEach(a => a.cancel()); if (s.ready) s.frame.contentWindow.focus(); cardOf(d).querySelector('.pin')?.remove() };
      if (o.still) end(); else { if (window.Look) s.box.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 170 }); move(s, true, 580).onfinish = end; rack.animate([{ transform: 'scale(1)' }, { transform: 'scale(.95)' }], { duration: 580, easing: EASE }) }
      setTimeout(() => { s.early = true; bare(s) }, o.still ? 0 : 230); s.t = setTimeout(() => { if (!s.ready) location.href = s.url }, 9000) };
    const shut = (o = {}) => { const s = S; if (!s || !s.open || s.closing) return; s.closing = true; clearTimeout(s.t); main.inert = false; doc.title = name;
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
      ready(w) { if (S && S.frame.contentWindow === w) { S.ready = true; if (S.still) w.focus(); if (S.early) bare(S) } },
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
      if (pg && !fonts) { fonts = true; const q = s => (doc.querySelector('#book .pg') || doc).querySelector(s), load = (f, t) => t ? doc.fonts.load(f, t) : 0; Promise.race([doc.fonts.ready, Promise.all([load('400 40px "WDXL Lubrifont TC"', mine.name + '昱報'), load('900 40px "Noto Serif TC"', q('.hl, .say')?.textContent)])]).catch(() => { }).then(() => { fonts = 2 }) }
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

// 手機常把整頁存起來，打開還是舊的。打開頁面或切回來時和網站上的比對，內容不同就自動換上
{
  const path = location.pathname, get = cache => fetch(path, { cache }).then(r => r.ok ? r.text() : ''), key = 'fresh' + path;
  const mine = (window === top || window.HOST) && /^http/.test(location.protocol) ? get('force-cache').catch(() => '') : null; let at = 0;
  const fresh = async () => {
    if (!mine || Date.now() - at < 6e4 || (window.GlideHost && GlideHost.open)) return; at = Date.now();
    try {
      const a = await mine, b = await get('no-cache');
      if (!a || !b || a === b || Date.now() - (sessionStorage.getItem(key) || 0) < 6e4) return;
      sessionStorage.setItem(key, Date.now()); if (Glide.swap) Glide.swap(() => location.reload()); else location.reload();
    } catch { }
  };
  fresh(); addEventListener('pageshow', e => e.persisted && fresh()); document.addEventListener('visibilitychange', () => { if (!document.hidden) fresh() });
}
