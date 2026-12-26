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
