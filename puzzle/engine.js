// 《一題》的出題程式。同一個日期永遠出同一題，每一題都先由程式解過，確認答案只有一個（或一定解得開）。
(root => {
const rng = seed => { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.codePointAt(0), 16777619); let a = h >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } };
const int = (r, n) => Math.floor(r() * n), pick = (r, a) => a[int(r, a.length)];
const mix = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(r, i + 1); [a[i], a[j]] = [a[j], a[i]] } return a };
const NUM = ['零', '一', '兩', '三', '四', '五'];

/* 密碼鎖 */
const feed = (g, s) => { let hit = 0, near = 0; for (let i = 0; i < g.length; i++) if (g[i] === s[i]) hit++; else if (s.includes(g[i])) near++; return [hit, near] };
const codes = n => { const out = [], go = s => { if (s.length === n) return out.push(s); for (let d = 0; d < 10; d++) if (!s.includes(d)) go(s + d) }; go(''); return out };
const POOL = {};
const lock = (r, n) => {
  const all = POOL[n] ||= codes(n), s = pick(r, all), fit = cl => all.filter(c => cl.every(([g, h, m]) => { const f = feed(g, c); return f[0] === h && f[1] === m }));
  let cl = [], left = all.length;
  while (left > 1) { const g = pick(r, all), f = feed(g, s); if (f[0] === n || f[0] + f[1] === n || f[0] > 1 || cl.some(c => c[0] === g)) continue; const k = fit([...cl, [g, ...f]]).length; if (k < left) { cl.push([g, ...f]); left = k } }
  for (let i = cl.length - 1; i >= 0; i--) { const t = cl.filter((_, j) => j !== i); if (fit(t).length === 1) cl = t }
  const path = cl.map((_, i) => fit(cl.slice(0, i + 1)).length);
  return { kind: 'lock', n, answer: s, clues: cl, path };
};

/* 誰在說謊 */
const FOLK = ['阿寬', '小滿', '老周', '米亞', '阿芳', '大樹', '可可', '石頭'], TREAT = ['最後一塊檸檬塔', '冰箱裡的布丁', '桌上的紅豆麵包', '留給房東的蛋捲', '剛出爐的蘋果派', '櫃子裡的巧克力'];
const liar = r => {
  const N = 5;
  for (;;) {
    const who = mix(r, FOLK).slice(0, N), c = int(r, N), say = [];
    for (let i = 0; i < N; i++) {
      const o = pick(r, [...Array(N).keys()].filter(x => x !== i)), o2 = pick(r, [...Array(N).keys()].filter(x => x !== i && x !== o)), k = int(r, i ? 5 : 4);
      say.push(k === 0 ? ['self'] : k === 1 ? ['is', o] : k === 2 ? ['not', o] : k === 3 ? ['or', o, o2] : ['lie', int(r, i)]);
    }
    const truth = x => { const t = []; say.forEach((s, i) => t.push(s[0] === 'self' ? x !== i : s[0] === 'is' ? x === s[1] : s[0] === 'not' ? x !== s[1] : s[0] === 'or' ? x === s[1] || x === s[2] : !t[s[1]])); return t };
    const T = [...Array(N).keys()].map(truth), n = T[c].filter(Boolean).length;
    if (n < 1 || n > 3 || T.filter(t => t.filter(Boolean).length === n).length !== 1) continue;
    if (new Set(say.map(String)).size < N || new Set(say.map(s => s[0])).size < 3) continue;
    const text = s => s[0] === 'self' ? '不是我吃的。' : s[0] === 'is' ? `是${who[s[1]]}吃的。` : s[0] === 'not' ? `不是${who[s[1]]}吃的。` : s[0] === 'or' ? `不是${who[s[1]]}就是${who[s[2]]}。` : `${who[s[1]]}在說謊。`;
    return { kind: 'liar', who, answer: c, n, say: say.map(text), T, treat: pick(r, TREAT) };
  }
};

/* 關燈 */
const S = 5, cross = i => [i, i % S ? i - 1 : -1, i % S < S - 1 ? i + 1 : -1, i - S, i + S].filter(x => x >= 0 && x < S * S).reduce((m, x) => m | 1 << x, 0);
const X = [...Array(S * S).keys()].map(cross), bits = m => { let n = 0; while (m) { m &= m - 1; n++ } return n };
const press = (st, i) => st ^ X[i];
const solveLights = st => {
  const rows = X.map((v, i) => [v, 1 << i]), piv = []; let R = 0, nul = [];
  for (let b = 0; b < S * S; b++) { const p = rows.findIndex((w, i) => i >= R && w[0] >> b & 1); if (p < 0) continue; [rows[R], rows[p]] = [rows[p], rows[R]]; rows.forEach((w, i) => { if (i !== R && w[0] >> b & 1) { w[0] ^= rows[R][0]; w[1] ^= rows[R][1] } }); piv.push(b); R++ }
  let sol = 0, cur = st; piv.forEach((b, i) => { if (cur >> b & 1) { cur ^= rows[i][0]; sol ^= rows[i][1] } }); if (cur) return null;
  nul = rows.slice(R).map(w => w[1]); let best = null;
  for (let k = 0; k < 1 << nul.length; k++) { let s = sol; nul.forEach((v, j) => { if (k >> j & 1) s ^= v }); if (best === null || bits(s) < bits(best)) best = s }
  return [...Array(S * S).keys()].filter(i => best >> i & 1);
};
const lights = r => { for (;;) { let st = 0; for (const i of mix(r, [...Array(25).keys()]).slice(0, 4 + int(r, 3))) st = press(st, i); const s = solveLights(st); if (s && s.length >= 4 && s.length <= 6 && bits(st) >= 7) return { kind: 'lights', state: st, par: s.length } } };

/* 誰是凶手 */
const SCENE = [
  { what: '展示櫃裡的老懷錶不見了', place: ['溫室', '書房', '閣樓', '酒窖'], item: ['雨傘', '相機', '手電筒', '皮箱'], mark: { 雨傘: '櫃子旁有一灘雨水', 相機: '地上掉了一顆底片盒的蓋子', 手電筒: '櫃子底下滾著一顆電池', 皮箱: '地毯上壓出一道皮箱的痕跡' } },
  { what: '劇團的王冠在開演前消失了', place: ['化妝間', '布景倉庫', '售票口', '燈光室'], item: ['剪刀', '保溫瓶', '捲尺', '扇子'], mark: { 剪刀: '綁王冠的緞帶被剪斷了', 保溫瓶: '桌上留著一圈熱茶的水痕', 捲尺: '地上有一截斷掉的捲尺', 扇子: '椅子下有一片扇子的竹骨' } },
  { what: '夜車上的藍寶石胸針被拿走了', place: ['餐車', '臥鋪', '行李車', '觀景台'], item: ['書', '枴杖', '望遠鏡', '帽子'], mark: { 書: '座位上夾著一張撕下的書頁', 枴杖: '地毯上有一排圓圓的小凹洞', 望遠鏡: '窗台上放著一片鏡頭布', 帽子: '衣帽鉤上勾著一根羽毛' } },
  { what: '圖書館的初版詩集被抽走了', place: ['地圖室', '閱覽室', '地下書庫', '修復室'], item: ['放大鏡', '圍巾', '鋼筆', '手套'], mark: { 放大鏡: '書架上留著一圈鏡框的灰塵印', 圍巾: '書架勾住了一撮毛線', 鋼筆: '目錄卡上滴了一滴墨水', 手套: '整排書背上完全沒有指紋' } }
];
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])), P4 = perms([0, 1, 2, 3]);
const WORLDS = P4.flatMap(p => P4.map(q => [p, q]));
const crime = r => {
  const sc = pick(r, SCENE), who = mix(r, FOLK).slice(0, 4), W = pick(r, WORLDS), pool = [], add = (t, f) => { if (f(W)) pool.push({ t, f }) };
  for (let a = 0; a < 4; a++) for (let x = 0; x < 4; x++) {
    add(`${who[a]}沒有去過${sc.place[x]}。`, w => w[0][a] !== x); add(`${who[a]}沒有帶${sc.item[x]}。`, w => w[1][a] !== x);
    add(`待在${sc.place[a]}的人帶著${sc.item[x]}。`, w => w[1][w[0].indexOf(a)] === x); add(`${sc.item[x]}沒有出現在${sc.place[a]}。`, w => w[1][w[0].indexOf(a)] !== x);
    for (let b = a + 1; b < 4; b++) { add(`${who[a]}和${who[b]}之中，有一個人在${sc.place[x]}。`, w => w[0][a] === x || w[0][b] === x); add(`${who[a]}和${who[b]}之中，有一個人帶著${sc.item[x]}。`, w => w[1][a] === x || w[1][b] === x) }
  }
  for (;;) {
    let cl = [], ws = WORLDS; for (const c of mix(r, pool)) { const n = ws.filter(c.f); if (n.length < ws.length) { cl.push(c); ws = n } if (ws.length === 1) break }
    for (let i = cl.length - 1; i >= 0; i--) { const t = cl.filter((_, j) => j !== i); if (WORLDS.filter(w => t.every(c => c.f(w))).length === 1) cl = t }
    if (cl.length < 5 || cl.length > 8) continue;
    const k = int(r, 4);
    return { kind: 'crime', what: sc.what, place: sc.place, item: sc.item, who, clues: cl.map(c => c.t), world: W, answer: W[1].indexOf(k), mark: sc.mark[sc.item[k]], tests: cl.map(c => c.f) };
  }
};

/* 倒水 */
const JUG = [[8, 5, 3], [10, 7, 3], [12, 7, 5], [12, 8, 5], [9, 7, 4], [11, 7, 4], [13, 8, 5], [10, 6, 5], [12, 9, 5], [14, 9, 5], [11, 9, 2], [13, 9, 4]];
const pour = (cap, s, a, b) => { const n = Math.min(s[a], cap[b] - s[b]), t = [...s]; t[a] -= n; t[b] += n; return t };
const route = (cap, from, goal) => { const seen = new Map([[String(from), null]]), q = [from]; while (q.length) { const s = q.shift(); if (s.includes(goal)) { const p = []; let k = String(s); while (seen.get(k)) { const [pk, m] = seen.get(k); p.unshift([...m, k.split(',').map(Number)]); k = pk } return p } for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== b && s[a] && s[b] < cap[b]) { const t = pour(cap, s, a, b); if (!seen.has(String(t))) { seen.set(String(t), [String(s), [a, b]]); q.push(t) } } } return null };
const jugs = r => { for (;;) { const cap = pick(r, JUG), start = [cap[0], 0, 0], goal = 1 + int(r, cap[0] - 1); if (cap.includes(goal)) continue; const p = route(cap, start, goal); if (p && p.length >= 4 && p.length <= 9) return { kind: 'jugs', cap, start, goal, par: p.length } } };

const make = (kind, seed) => { const r = rng(kind + seed); return kind === 'lock3' ? lock(r, 3) : kind === 'lock4' ? lock(r, 4) : { liar, lights, crime, jugs }[kind](r) };
root.PUZZLE = { make, feed, press, solveLights, pour, route, NUM, WORLDS, codes, bits };
})(typeof window === 'undefined' ? globalThis : window);
