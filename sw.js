// 讓《昱報》一點就開：看過的東西存在手機裡，打開先用存好的，同時到網站拿新的。排程不用管這個檔案
// 網頁和每日清單：首頁先給存好的；專欄最多等網站 1.5 秒，來不及或沒網路才用存好的
// 樣式和程式：先給存好的。新舊比對在 columns.js 最後一段，有新版會一起換上，不會新舊混著用
const PAGE = 'page-1', PIC = 'pic-1', FONT = 'font-1', HOME = new URL('./', location.href).href, KEEP = 160, RECENT = 12e4, WAIT = 1500;
const shown = new Map(), last = new Map(), busy = new Map();
const key = u => { const x = new URL(u); x.search = x.hash = ''; x.pathname = x.pathname.replace(/index\.html$/, ''); return x.href };
const good = r => r && r.ok && !r.redirected;
// 到網站拿新的並存起來，同一個檔案同時只拿一次。標成 no-cache，重新載入時瀏覽器才不會拿自己記住的舊檔
const pull = k => { if (busy.has(k)) return busy.get(k); const p = fetch(k, { cache: 'no-cache' }).then(async r => { if (good(r)) { const h = new Headers(r.headers); h.set('cache-control', 'no-cache'); await (await caches.open(PAGE)).put(k, new Response(await r.clone().blob(), { headers: h })); last.set(k, Date.now()) } return r }).finally(() => busy.delete(k)); busy.set(k, p); return p };
const give = (k, r) => { shown.set(k, r.clone()); return r };
const fast = async k => { const c = await caches.match(k, { cacheName: PAGE }); return give(k, c || (await pull(k)).clone()) };
// 剛拿過的直接給；不然等網站，等太久就先給存好的
const fresh = async (k, wait) => { const c = await caches.match(k, { cacheName: PAGE }); if (c && Date.now() - (last.get(k) || 0) < RECENT) return c;
  const net = pull(k).then(r => r.ok || !c ? r.clone() : c.clone()); if (!c) return net; net.catch(() => { });
  return Promise.race([net.catch(() => c), ...(wait ? [new Promise(r => setTimeout(() => r(c), wait))] : [])]) };
const trim = async () => { const s = await caches.open(PIC), a = await s.keys(); await Promise.all(a.slice(0, Math.max(0, a.length - KEEP)).map(x => s.delete(x))) };
// 圖片：存好的先用，超過一天才在背景換新
const pic = async (e, u) => { const s = await caches.open(PIC), c = await s.match(u), get = () => fetch(u, { cache: 'no-cache' }).then(async r => { if (good(r)) { await s.delete(u); await s.put(u, r.clone()); await trim() } return r });
  if (!c) return get(); if (Date.now() - Date.parse(c.headers.get('date') || 0) > 864e5) e.waitUntil(get().catch(() => { })); return c };
// Google 字型：字型檔不會變，存了就一直用；清單超過一星期在背景換新
const font = async (e, u) => { const s = await caches.open(FONT), c = await s.match(u), get = () => fetch(u, { mode: 'cors', credentials: 'omit' }).then(async r => { if (r.ok) await s.put(u, r.clone()); return r });
  if (!c) return get(); if (u.includes('googleapis') && Date.now() - Date.parse(c.headers.get('date') || Date.now()) > 6048e5) e.waitUntil(get().catch(() => { })); return c };

addEventListener('install', e => { skipWaiting(); e.waitUntil(Promise.all(['', 'look.css', 'page.css', 'columns.js', 'book.js', 'pack.js'].map(f => pull(HOME + f)).concat(['paper.webp', 'newyear.webp'].map(f => fetch(HOME + f).then(r => good(r) && caches.open(PIC).then(s => s.put(HOME + f, r))).catch(() => { }))))) });
addEventListener('activate', e => e.waitUntil((async () => { for (const n of await caches.keys()) if (![PAGE, PIC, FONT].includes(n)) await caches.delete(n); await clients.claim() })()));
addEventListener('fetch', e => {
  const q = e.request, u = q.url; if (q.method !== 'GET' || q.headers.has('range')) return;
  if (/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u)) return e.respondWith(font(e, u).catch(() => fetch(q)));
  if (!u.startsWith(HOME)) return;
  const k = key(u), safe = p => e.respondWith(p.catch(() => fetch(q)));
  if (/\.(webp|jpe?g|png|svg|gif)$/.test(k)) return safe(pic(e, u));
  if (!/(\/|\.(css|js|json))$/.test(k) || k.endsWith('sw.js')) return;
  if (q.cache === 'force-cache') return safe((async () => (shown.get(k) || await caches.match(k, { cacheName: PAGE }) || await pull(k)).clone())()); // 比對用：現在畫面上的那一份
  if (q.mode === 'navigate') return safe(k === HOME ? fast(k) : fresh(k, WAIT).then(r => give(k, r)));
  if (/\.(css|js)$/.test(k) && q.cache !== 'no-cache') return safe(fast(k));
  safe(fresh(k, k.endsWith('.json') ? WAIT : 0));
});
