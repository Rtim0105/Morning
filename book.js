// 《一題》《開飯》共用的翻頁程式，手感和號外、週讀一樣。內容不會被重畫，換頁或轉向時作答和計時都還在
// cls 可以加 tone（整頁用專欄自己的底色）；el 加上 class fill，內容會撐滿整頁，不留半頁空白
// 用法：const b = Book(one => [{ el, cls, k, max }, ...])；one 是手機一次一頁。el 是內容，太長會自動縮小，max 是最多放大幾倍
window.Book = pagesOf => {
const $ = s => document.querySelector(s), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, cap = x => x < 0 ? 0 : x > 1 ? 1 : x;
const desk = document.createElement('div'); desk.id = 'desk';
const arrow = d => `<svg viewBox="0 0 56 56" fill="none" stroke="currentColor" stroke-width="3"><path d="${d}"/></svg>`;
desk.innerHTML = `<div id="stage"><div id="book"></div></div><button class="turn" id="prev" aria-label="上一頁">${arrow('M33 16L21 28 33 40')}</button><button class="turn" id="next" aria-label="下一頁">${arrow('M23 16L35 28 23 40')}</button><p id="turnup">請把手機轉成直向閱讀</p>`;
root.classList.add('live'); document.body.append(desk);
const stage = $('#stage'), book = $('#book');
let W, H, N, one, list = [], els = [], box = [], verso, blank, roll, under, ahead, B, at = 0, late = new Set(), more = false;
const last = () => one ? N - 1 : N / 2 - 1, spreadOf = i => one ? i : i >> 1;
const frame = d => { const e = document.createElement('div'); e.className = 'bx'; e.style.cssText = `width:${B}px;height:${B}px`; e.append(d); return e };
const strip = n => { const e = document.createElement('div'); e.className = 'sh ' + n; e.style.cssText = `width:${{ roll: .42, under: .3, ahead: .26 }[n] * W}px;height:${B}px`; return e };
// 內容放大或縮小到剛好一頁
const fit = i => {
  const p = list[i], e = p.el; if (/cover|end|full/.test(p.cls || '')) return; if (mv) { late.add(i); return }
  const room = e.parentNode.clientHeight - parseFloat(getComputedStyle(e.parentNode).paddingTop) - parseFloat(getComputedStyle(e.parentNode).paddingBottom);
  const ok = z => { e.style.zoom = z; return e.getBoundingClientRect().height <= room + 1 };
  const full = e.classList.contains('fill'), done = z => { e.style.zoom = z; if (full) e.style.minHeight = room / z + 'px' }; e.style.minHeight = '';
  let hi = p.max || 1.2, lo = .5; if (ok(hi)) return done(hi); for (let n = 0; n < 7; n++) { const m = (hi + lo) / 2; ok(m) ? lo = m : hi = m } done(lo);
};
const build = page => {
  const vw = innerWidth, vh = innerHeight; one = vw < 900 || vw < vh; root.classList.toggle('one', one);
  W = one ? vw : vw / 2; H = vh; stage.style.setProperty('--q', Math.min(W / 100, H / (one ? 165 : 138)).toFixed(3) + 'px'); stage.style.setProperty('--h', H + 'px');
  list = pagesOf(one).filter(Boolean);
  // 之前的清單只留第一頁，頁尾按「更早的」才全部展開，讀到底才不用一直翻舊的
  { const k = list.at(-1).k; let n = 0; while (k && list.at(-1 - n)?.k === k) n++; if (n > 1 && !more) { list.splice(1 - n); list.at(-1).more = true } }
  if (one && window.Chain?.next) list.push({ cls: 'end', el: Chain.page() });
  if (!one && list.length % 2) { const e = document.createElement('div'), m = list[0].el.querySelector('.art img'); e.className = 'bye'; e.innerHTML = window.Chain?.next ? `<p class="on">接著讀<br>${Chain.next.name}</p>` : '<p>明天見</p>'; if (m) e.prepend(m.cloneNode()); list.push({ cls: 'end', el: e }) } N = list.length;
  book.replaceChildren(); box = []; book.style.left = (one ? 0 : W) + 'px'; B = Math.ceil(Math.hypot(W, H) * 2.4);
  els = list.map((p, i) => {
    const d = document.createElement('div'), n = document.createElement('div'); d.className = `pg paper ${p.cls || ''} ${i % 2 ? 'R' : 'L'}`; d.style.cssText = `width:${W}px;height:${H}px;left:0`;
    n.className = 'in'; n.append(p.el); d.append(n); p.el.querySelectorAll('h2').forEach(h => h.style.setProperty('--n', Math.max(2, [...h.textContent].reduce((s, c) => s + (c < '\u2000' ? .6 : 1), 0))));
    if (!/cover|end/.test(p.cls || '')) d.insertAdjacentHTML('beforeend', `<div class="foot"><nav><a class="hm" href="../">昱報</a><button data-to="0">封面</button><button class="pf">打包</button>${p.more ? '<button class="mr">更早的</button>' : ''}</nav><b class="ck"></b><span>${p.k ? p.k + '　' : ''}${i + 1}</span></div>`);
    // 每一頁都能打包：各專欄把 window.Take 換成自己的打包動作
    const pf = d.querySelector('.pf'); if (pf) window.PackBtn && window.Take ? PackBtn(pf, '打包中', '好了', () => Take(), '再試') : pf.remove();
    const mr = d.querySelector('.mr'); if (mr) mr.onclick = () => { more = true; const p0 = pageNow(); settle(); build(p0); next() };
    const bx = frame(d); box.push(bx); book.append(bx); return d;
  });
  const paper = () => { const d = document.createElement('div'); d.className = 'pg paper verso'; d.style.cssText = `width:${W}px;height:${H}px;left:0`; return d };
  verso = paper(); blank = frame(verso);
  const dark = document.createElement('div'); dark.className = 'dark'; dark.style.cssText = `left:${-W}px;width:${2 * W}px;height:${H}px`;
  roll = strip('roll'); under = strip('under'); ahead = strip('ahead'); dark.append(under, ahead); book.append(blank, dark);
  blank.style.visibility = 'hidden'; blank.style.zIndex = 4;
  els.forEach((_, i) => still(i)); list.forEach((_, i) => fit(i));
  at = Math.min(last(), spreadOf(page)); rest();
};
// 靜止時前後頁先畫好放在底下，翻的時候不會閃
const rest = () => {
  box.forEach((d, i) => { const s = spreadOf(i), n = Math.abs(s - at); d.style.visibility = n <= 1 ? 'visible' : 'hidden'; d.style.zIndex = s === at ? 3 : 1; d.inert = s !== at });
  $('#prev').disabled = at === 0 && !(window.Chain && Chain.prev); $('#next').disabled = at === last() && !(window.Chain && Chain.next); if (!mv) window.Chain?.seat(at, last(), one);
};


/* ---------- 翻頁：從右下角掀起，斜斜帶過書脊，攤平在左邊；往回翻就倒著走 ---------- */
// 摺線把紙分成兩半：還沒翻的留在右邊，翻起來的是紙背，位置等於「先對書脊、再對摺線」各鏡射一次。
// 頁面不複製、不重畫，只改位置，所以不會閃
let mv = null, raf = 0, wait = 0;
const T = (x, y) => new DOMMatrix([1, 0, 0, 1, x, y]), FLIP = new DOMMatrix([-1, 0, 0, 1, 0, 0]);
const set = (e, m) => e.style.transform = `matrix(${m.a.toFixed(6)},${m.b.toFixed(6)},${m.c.toFixed(6)},${m.d.toFixed(6)},${m.e.toFixed(3)},${m.f.toFixed(3)})`;
const home = i => T(one || i % 2 ? 0 : -W, 0);
const hold = (bx, pg, line, m) => { const b = line.multiply(T(-B, -B / 2)); set(bx, b); set(pg, b.inverse().multiply(m)) };
const still = i => { const h = home(i), x = B / 2 | 0, y = B / 2 | 0; set(box[i], T(-x, -y)); set(els[i], T(x + h.e, y)) };
const smooth = x => (x = cap(x), x * x * (3 - 2 * x));
// 往後翻：右頁從右下角掀起，落到左邊。往回翻：左頁從左下角掀起，蓋回右邊。p 一律是 0 到 1
const begin = to => {
  if (to < 0 || to > last() || to === at) return false;
  const dir = to > at ? 1 : -1, a = Math.min(at, to), b = Math.max(at, to), R = one ? a : 2 * a + 1, L = one ? -1 : 2 * b;      // 同一張紙的右面和左面
  const base = one ? [b] : [2 * a, 2 * b + 1], face = i => i < 0 ? [blank, verso] : [box[i], els[i]];
  box.forEach((d, i) => d.style.visibility = base.includes(i) || i === R || i === L ? 'visible' : 'hidden'); box.forEach(d => d.style.zIndex = 1);
  const [kb, kp] = face(one || dir > 0 ? R : L), [fb, fp] = face(one || dir > 0 ? L : R);
  mv = { to, dir, R, L, kb, kp, fb, fp, p: 0, v: 0 }; kb.style.zIndex = 2; fb.style.zIndex = 4; fp.append(roll);
  root.classList.add('turning');
  if (one) blank.style.visibility = 'visible';
  turn(0); return true;
};
const turn = p => {
  const m = mv, fw = one || m.dir > 0; m.p = p; if (one && m.dir < 0) p = 1 - p; const up = Math.sin(Math.PI * cap(p));
  const deg = one ? 0 : 11 * Math.max(0, 1 - p) ** .75 * smooth(p * 5), th = deg * Math.PI / 180;      // 角落先走，越過書脊後慢慢轉正
  let line = T(W * (1 - p) + Math.tan(th) * H / 2, H / 2).rotate(deg); if (!fw) line = FLIP.multiply(line);
  const mir = line.multiply(FLIP).multiply(line.inverse()).multiply(FLIP), flap = mir.multiply(T(fw ? -W : 0, 0));
  hold(m.kb, m.kp, line, T(fw ? 0 : -W, 0));
  hold(m.fb, m.fp, line, flap);
  set(roll, flap.inverse().multiply(line).multiply(T(-.42 * W, -B / 2)));
  set(under, T(W, 0).multiply(line).multiply(T(0, -B / 2)));
  set(ahead, T(W, 0).multiply(flap).multiply(fw ? T(0, 0) : T(W, 0).multiply(FLIP)).multiply(T(-.26 * W, -B / 2)));
  roll.style.opacity = cap(up * 2); under.style.opacity = cap(up * 1.5); ahead.style.opacity = cap(up * 1.3);
};
const settle = () => {
  if (!mv) return; cancelAnimationFrame(raf); const m = mv; mv = null; if (m.go !== false) at = m.to;
  still(m.R); if (one) blank.style.visibility = 'hidden'; else still(m.L);
  roll.style.opacity = under.style.opacity = ahead.style.opacity = 0; root.classList.remove('turning'); rest();
};
// 彈簧收尾：接續手指放開時的速度，不會頓一下
const glide = (ok, v = 0, k = 95) => {
  const m = mv, goal = ok ? 1 : 0, c = 2 * Math.sqrt(k); m.go = ok; m.v = v; m.k = k; let t0;
  const step = t => {
    if (mv !== m) return; let dt = Math.min(.034, t0 ? (t - t0) / 1000 : .016), p = m.p; t0 = t;
    for (let n = 0; n < 4; n++) { const h = dt / 4; m.v += (-(m.k) * (p - goal) - 2 * Math.sqrt(m.k) * m.v) * h; p += m.v * h }
    if (Math.abs(p - goal) < .003 || (goal ? p >= 1 : p <= 0)) { turn(goal); raf = requestAnimationFrame(() => { if (mv !== m) return; settle(); if (wait) { const d = wait; wait = 0; go(d) } }); return }
    turn(p); raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
};
const flip = to => { if (to < 0 || to > last() || to === at) return; if (calm) { at = to; rest(); return } if (begin(to)) glide(true, 0, one ? 120 : 58) };
const go = d => { if (mv) { wait = d; mv.k = 240; return } if (d < 0 && !at) return window.Chain?.back(); if (d > 0 && at === last()) return window.Chain?.go(); flip(at + d) };   // 翻到一半又按：先加速翻完，再接下一頁
const next = () => go(1), prev = () => go(-1);

/* ---------- 手勢：畫面任何地方都能滑 ---------- */
let g = null, hush = false;
desk.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button > 0) return; hush = false; g = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, lt: e.timeStamp, v: 0, d: 0, min: e.target.closest?.('a,button,label') ? 16 : 7 } });
addEventListener('pointermove', e => {
  if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x;
  if (!g.d) { if (Math.abs(dx) < g.min || Math.abs(dx) < Math.abs(e.clientY - g.y)) return; hush = true; g.d = dx < 0 ? 1 : -1; if (calm) return; wait = 0; settle(); g.on = begin(at + g.d); g.x = e.clientX }
  const dt = Math.max(1, e.timeStamp - g.lt); g.v = g.v * .6 + (e.clientX - g.lx) / dt * .4; g.lx = e.clientX; g.lt = e.timeStamp; g.span = W * (one ? 1.25 : 2);
  if (g.on && mv && !g.q) g.q = requestAnimationFrame(() => { if (!g) return; g.q = 0; if (!mv) return; const q = cap((g.x - g.lx) * g.d / g.span); turn(q) });
});
const drop = e => {
  if (!g || e.pointerId !== g.id) return; const q = g; g = null; cancelAnimationFrame(q.q);
  if (!q.d) { if (e.type === 'pointerup' && !e.target.closest?.('a,button,label,.nt')) { const f = e.clientX / innerWidth; if (f > .7) next(); else if (f < .3) prev() } return }
  if (calm) return q.d > 0 ? next() : prev();
  if (!q.on && !mv && Math.abs(q.x - q.lx) > 40) return go(q.d); if (!q.on || !mv) return; if (e.timeStamp - q.lt > 90) q.v = 0;
  const done = cap((q.x - q.lx) * q.d / q.span), push = -q.v * q.d, ok = e.type === 'pointerup' && (push > .25 || (done > .2 && push > -.25));
  glide(ok, Math.max(-6, Math.min(6, push * 1000 / q.span)), one ? 200 : 90);
};
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
desk.addEventListener('click', e => { if (hush) { e.preventDefault(); e.stopPropagation(); hush = false; return } const b = e.target.closest('[data-to]'); if (b) { wait = 0; settle(); flip(+b.dataset.to ? spreadOf(+b.dataset.to - 1) : 0) } }, true);
desk.addEventListener('dragstart', e => e.preventDefault());
$('#prev').onclick = prev; $('#next').onclick = next;
addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'PageDown') next(); if (e.key === 'ArrowLeft' || e.key === 'PageUp') prev() });

const whole = () => { if (late.size && !mv) { const l = [...late]; late.clear(); l.forEach(i => list[i] && fit(i)) } };
setInterval(whole, 200);
const pageNow = () => one ? at : at * 2, find = e => list.findIndex(p => p.el === e || p.el.contains(e));
let rt, lw = innerWidth, lh = innerHeight; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth === lw && innerHeight === lh) return; const e = list[pageNow()]?.el; settle(); lw = innerWidth; lh = innerHeight; build(0); const i = find(e); if (i > 0) { at = spreadOf(i); rest() } }, 220) });
build(0); if (window.Chain) { at = Chain.from(last(), one); rest() } document.fonts?.ready.then(() => { settle(); build(pageNow()) });
return {
  build: (p = pageNow()) => { settle(); build(p) },
  fit: e => { const i = find(e); if (i >= 0) fit(i) },
  to: (e, now) => { const i = find(e); if (i < 0) return; wait = 0; settle(); if (now) { at = spreadOf(i); rest() } else flip(spreadOf(i)) },
  jump: i => { settle(); at = spreadOf(i); rest() }, get n() { return N }, get at() { return at }, get one() { return one }, els: () => els, list: () => list
};
};
// 封面：刊名、日期、兩行標題和一張圖
window.Cover = (dir, name) => {
  const e = document.createElement('div'); e.className = 'cv';
  e.innerHTML = `${Tabs(dir)}<h1 class="mast">${name}</h1><div class="art"></div><div class="band"><p class="day"></p><p class="hl"></p></div>`;
  return { el: e, set(day, title, img) { e.querySelector('.day').textContent = day; e.querySelector('.hl').textContent = title.join('\n'); e.querySelector('.art').innerHTML = `<img class="pic" src="${img}" alt="">` } };
};
