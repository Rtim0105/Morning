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

// 轉場：點首頁的封面，封面從原地放大成整頁；按「昱報」回首頁，封面縮回原位。
// 做法是先在這一頁鋪一張和封面一樣的紙（sheet），把它存進 sessionStorage，下一頁的 <head> 一開頭就鋪上同一張，等內容畫好才收掉，中間不會閃白。
// 每一頁 <head> 裡有 id="glide-in" 的那一小段就是在鋪這張紙，新專欄也要照抄。手機設定「減少動態效果」時不做動畫
{
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, EASE = 'cubic-bezier(.4,.3,.05,1)', doc = document, esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const box = () => { const W = innerWidth, H = innerHeight, one = W < 900 || W < H, w = one ? W : W / 2; return { W, H, one, w, q: Math.min(w / 100, H / (one ? 165 : 138)) } };
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k)); sessionStorage.setItem(k, JSON.stringify(v)) } catch { return null } };
  const on = () => doc.getElementById('glide'), off = () => doc.querySelectorAll('#glide').forEach(e => e.remove());
  // 一張和專欄封面同樣排法的紙。o：name 刊名、tint 底色、ink 字色、strip 色帶、sk 色帶字色、title 標題、art 主圖的完整網址
  const html = o => { const { H, one, w, q } = box(), p = n => (n * q).toFixed(1) + 'px';
    return `<div class="paper" style="position:absolute;inset:0;background-color:${o.tint};--wash:${o.tint};background-size:100% 100%,560px"></div><div style="position:absolute;left:0;top:0;width:${w}px;height:100%;display:flex;flex-direction:column;color:${o.ink}"><div style="flex:none;height:50px"></div><div style="flex:none;font:400 ${one ? `min(${p(45)},${(.34 * H).toFixed(1)}px)` : `${(.27 * H).toFixed(1)}px`}/.98 'WDXL Lubrifont TC','Chiron Hei HK','Noto Sans CJK TC',sans-serif;letter-spacing:-.02em;padding:0 ${p(5)};margin:${p(2)} 0;-webkit-mask:var(--worn) 0 0/560px;mask:var(--worn) 0 0/560px">${esc(o.name)}</div><div style="position:relative;flex:1 1 0;min-height:0">${o.art ? `<img src="${esc(o.art)}" alt="" style="position:absolute;inset:0 ${p(6)} ${p(-2)} auto;width:calc(100% - ${p(12)});height:calc(100% + ${p(1)});object-fit:contain;object-position:100% 100%;filter:drop-shadow(4px 5px 0 #0003)">` : ''}</div>${o.title ? `<div style="position:relative;flex:none;background:${o.strip};color:${o.sk};padding:${p(5)} ${p(6)} calc(${p(5)} + 6px);clip-path:polygon(0 7px,6% 2px,13% 8px,22% 3px,31% 9px,40% 2px,52% 7px,61% 1px,70% 8px,82% 3px,91% 9px,100% 4px,100% 100%,0 100%)"><div style="font:800 clamp(16px,${p(2.8)},20px)/1.5 sans-serif">&nbsp;</div><div style="font:900 ${p(10.5)}/1.25 'Noto Serif TC','Noto Serif CJK TC',serif;white-space:pre-line">${esc(o.title.join('\n'))}</div></div>` : ''}</div>` };
  const CSS = 'position:fixed;inset:0;z-index:2147483000;overflow:hidden;transform-origin:0 0;will-change:transform,clip-path,opacity;pointer-events:none';
  const lay = o => { off(); const e = doc.createElement('div'); e.id = 'glide'; e.style.cssText = CSS; e.innerHTML = html(o); doc.documentElement.append(e); return e };
  const pass = e => store('glide', { t: Date.now(), h: e.innerHTML, css: CSS });
  // 縮到首頁那個封面的位置和大小
  const at = r => { const { W, H, w } = box(), s = Math.max(r.width / w, r.height / H); return { transform: `translate(${r.left}px,${r.top}px) scale(${s})`, clipPath: `inset(0 ${W - r.width / s}px ${H - r.height / s}px 0)` } }, full = { transform: 'translate(0px,0px) scale(1)', clipPath: 'inset(0 0 0 0)' };
  const go = u => { location.href = u }, plain = e => e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
  let busy = false;
  window.Glide = {
    calm,
    // 首頁：點下去放大
    open(card, o, u) {
      if (busy) return; busy = true; store('sheet-' + o.dir, o); const e = lay(o), r = card.getBoundingClientRect(), rack = doc.getElementById('rack');
      rack.animate([{ transform: 'scale(1)' }, { transform: 'scale(.95)' }], { duration: 580, easing: EASE, fill: 'forwards' });
      e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 110 }); const a = e.animate([at(r), full], { duration: 580, easing: EASE, fill: 'forwards' });
      pass(e); let gone = false; const done = () => { if (!gone) { gone = true; pass(e); go(u) } }; a.onfinish = done; setTimeout(done, 760);
    },
    // 首頁：從專欄回來，縮回原位
    back(card, dir) {
      const e = on(); if (!e) return; const r = card.getBoundingClientRect(); if (!r.width) return off();
      doc.getElementById('rack').animate([{ transform: 'scale(.95)' }, { transform: 'none' }], { duration: 560, easing: EASE });
      e.animate([full, at(r)], { duration: 560, easing: EASE, fill: 'forwards' }); const f = e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: 420, fill: 'forwards' }); f.onfinish = off; setTimeout(off, 900);
    },
    off
  };
  const dir = (location.pathname.match(/([a-z]+)\/(?:index\.html)?$/) || [])[1], mine = COLUMNS.find(c => c.dir === dir);
  if (mine && !calm) {
    // 專欄頁：內容、字體和主圖都好了，才把紙收掉
    if (on()) { const t0 = performance.now(); let fonts = false; const look = () => {
      const e = on(); if (!e) return; const pg = doc.querySelector('#book .pg'), im = pg && pg.querySelector('img'), late = performance.now() - t0 > 2500;
      if (pg && !fonts) { fonts = true; doc.fonts.ready.then(() => { fonts = 2 }) }
      if (late || (fonts === 2 && (!im || im.complete))) return requestAnimationFrame(() => { const a = e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'forwards' }); a.onfinish = off; setTimeout(off, 500) });
      setTimeout(look, 40) }; look() }
    const cloak = then => { busy = true; const e = lay(store('sheet-' + dir) || { dir, name: mine.name, tint: mine.tint, ink: mine.ink }), x = e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out', fill: 'forwards' }); let gone = false; const done = () => { if (!gone) { gone = true; pass(e); then() } }; x.onfinish = done; setTimeout(done, 350) };
    Glide.swap = then => { if (!busy) cloak(then) };
    // 按「昱報」：封面先淡入蓋住這一頁，回到首頁再縮回去
    addEventListener('click', ev => {
      const a = ev.target.closest && ev.target.closest('a[href="../"]'); if (!a || plain(ev) || a.target || busy) return; ev.preventDefault(); store('glide-from', dir); cloak(() => go(a.href));
    });
    // 同一頁換到別期：舊的畫面淡出，新的在底下接上
    addEventListener('hashchange', () => { const s = doc.getElementById('stage'); if (!s) return; const c = s.cloneNode(true); c.style.zIndex = 8; c.style.pointerEvents = 'none'; c.inert = true; s.after(c); const a = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' }); a.onfinish = () => c.remove(); setTimeout(() => c.remove(), 600) });
  }
  // 按上一頁回來時，手機會把整頁原封不動拿出來，把放大到一半的紙收掉
  addEventListener('pageshow', e => { if (e.persisted) { busy = false; off(); doc.getElementById('rack')?.getAnimations().forEach(a => a.cancel()) } });
}

// 手機常把整頁存起來，打開還是舊的。打開頁面或切回來時和網站上的比對，內容不同就自動換上
{
  const get = cache => fetch(location.pathname, { cache }).then(r => r.ok ? r.text() : ''), key = 'fresh' + location.pathname;
  const mine = window === top && /^http/.test(location.protocol) ? get('force-cache').catch(() => '') : null; let at = 0;
  const fresh = async () => {
    if (!mine || Date.now() - at < 6e4) return; at = Date.now();
    try {
      const a = await mine, b = await get('no-cache');
      if (!a || !b || a === b || Date.now() - (sessionStorage.getItem(key) || 0) < 6e4) return;
      sessionStorage.setItem(key, Date.now()); if (Glide.swap) Glide.swap(() => location.reload()); else location.reload();
    } catch { }
  };
  fresh(); addEventListener('pageshow', e => e.persisted && fresh()); document.addEventListener('visibilitychange', () => { if (!document.hidden) fresh() });
}
