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
  // 唱盤、開飯、異獸、開機：從 2026-12-25 起一天一個，照 JSON 清單的順序；放完就從頭再輪
  const pick = list => { const d = Math.max(0, Math.round((Date.parse(iso) - Date.parse('2026-12-25')) / 864e5)); return { i: d % list.length, d } };
  window.TODAY = { iso, label, dow, WEEK, pick };
  window.COLUMNS = [
    { dir: 'daily', name: '號外', when: '每天早上換新', tint: '#ece2cb', ink: '#1c1816' },
    { dir: 'music', name: '唱盤', when: '每天一張專輯', tint: '#dc9a8c', ink: '#1c1816', strip: '#22405c', feed: 'music/albums.json', pick: l => { const x = l[TODAY.pick(l).i]; return { date: x.slug, title: x.title, art: `daily/art/${x.art}.webp` } } },
    { dir: 'books', name: '週讀', when: '每週五換新', tint: '#2a6150', ink: '#f6eedb', art: 'books/art/lamp.webp' },
    { dir: 'beast', name: '異獸', when: '每天一種怪生物', tint: '#76803f', ink: '#f6eedb', strip: '#1c1816', feed: 'beast/beasts.json', pick: l => { const x = l[TODAY.pick(l).i]; return { date: x.slug, title: x.title, art: `beast/art/${x.art}.svg` } } },
    { dir: 'play', name: '開機', when: '每天一款遊戲', tint: '#8fb5b0', ink: '#1c1816', strip: '#b43725', feed: 'play/games.json', pick: l => { const x = l[TODAY.pick(l).i]; return { date: x.slug, title: x.title, art: `daily/art/${x.art}.webp` } } },
    { dir: 'food', name: '開飯', when: '每天一道料理', tint: '#b43725', ink: '#f6eedb', strip: '#f0e2c0', feed: 'food/recipes.json', pick: l => { const x = l[TODAY.pick(l).i]; return { date: x.slug, title: x.title, art: `food/art/${x.art}.svg` } } },
    { dir: 'puzzle', name: '一題', when: '每天一道解謎', tint: '#e0a336', ink: '#1c1816', strip: '#1c1816', today: () => { const w = WEEK[dow(iso)]; return { date: iso, title: w.title, art: `daily/art/${w.art}.webp` } } }
  ];
  // 切換列：封面上只放「昱報、這個專欄、目錄」，專欄再多也放得下
  window.Tabs = dir => `<nav class="tabs" aria-label="專欄"><a href="../">昱報</a><b aria-current="page">${(COLUMNS.find(c => c.dir === dir) || {}).name || ''}</b><button data-menu>目錄</button></nav>`;
  // 目錄：蓋滿整個畫面，格子依專欄數量自動排，不用捲動
  const F = '"WDXL Lubrifont TC","Chiron Hei HK","Noto Sans CJK TC",sans-serif', H = '"Chiron Hei HK","Noto Sans TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif';
  const css = `#allcols{position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;background:#1f4a7c;color:#f6eedb;font:800 16px/1.4 ${H};padding:0 14px 14px;padding-bottom:calc(14px + env(safe-area-inset-bottom))}#allcols[hidden]{display:none}#allcols header{display:flex;align-items:center;justify-content:space-between;flex:none;height:64px}#allcols header b{font:400 38px/1 ${F}}#allcols header button{font:inherit;color:#1c1816;background:#f0b433;border:0;height:44px;padding:0 1.1em;cursor:pointer}#allcols div{flex:1;min-height:0;display:grid;gap:10px;grid-auto-rows:minmax(0,1fr)}#allcols a{container-type:size;position:relative;overflow:hidden;text-decoration:none;min-width:0}#allcols a[aria-current]{outline:4px solid #f0b433;outline-offset:-4px}#allcols a b{position:absolute;left:7cqw;top:10cqh;font:400 min(40cqw,50cqh)/1 ${F};white-space:nowrap}#allcols a span{position:absolute;left:7cqw;bottom:8cqh;font-size:clamp(14px,13cqh,20px);line-height:1.2;white-space:nowrap}#allcols :focus-visible{outline:4px solid #f0b433;outline-offset:2px}`;
  let box, back; const shape = () => { const n = COLUMNS.length, up = innerHeight > innerWidth, w = up ? (n > 18 ? 4 : n > 10 ? 3 : 2) : n > 18 ? 6 : n > 8 ? 5 : 4; box.querySelector('div').style.gridTemplateColumns = `repeat(${w},minmax(0,1fr))` };
  const shut = () => { if (box && !box.hidden) { box.hidden = true; back?.focus?.() } };
  window.Menu = () => {
    if (!box) {
      const home = /\/(\w+)\/(index\.html)?$/.exec(location.pathname)?.[1], inside = COLUMNS.some(c => c.dir === home), st = document.createElement('style'); st.textContent = css; document.head.append(st);
      box = document.createElement('section'); box.id = 'allcols'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '目錄'); box.hidden = true;
      box.innerHTML = `<header><b>目錄</b><button>關起來</button></header><div>${COLUMNS.map(c => `<a href="${inside ? '../' : ''}${c.dir}/" style="background:${c.tint};color:${c.ink}"${c.dir === home ? ' aria-current="page"' : ''}><b>${c.name}</b><span>${c.when}</span></a>`).join('')}</div>`;
      box.querySelector('button').onclick = shut; box.querySelector('[aria-current]')?.addEventListener('click', e => { e.preventDefault(); shut() }); document.body.append(box); addEventListener('resize', shape);
      // 目錄開著的時候，底下的書不要跟著翻
      for (const t of ['pointerdown', 'pointermove', 'pointerup', 'keydown']) addEventListener(t, e => { if (box.hidden) return; if (e.key === 'Escape') shut(); if (t !== 'keydown' || /^(Arrow|Page|Escape)/.test(e.key)) e.stopImmediatePropagation() }, true);
    }
    back = document.activeElement; shape(); box.hidden = false; box.querySelector('button').focus();
  };
  document.addEventListener('click', e => { if (e.target.closest?.('[data-menu]')) Menu() });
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
      sessionStorage.setItem(key, Date.now()); location.reload();
    } catch { }
  };
  fresh(); addEventListener('pageshow', e => e.persisted && fresh()); document.addEventListener('visibilitychange', () => { if (!document.hidden) fresh() });
}
