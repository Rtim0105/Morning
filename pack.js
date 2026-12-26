// 所有專欄共用的打包：在讀者自己的裝置上畫好 A4，直接存成 PDF，網站上不放 PDF 檔
// 用法：await Pack('檔名', [c => {...}, c => {...}])，每個函式畫一頁。座標以 1240 x 1754 為準
{
const K = 1.36, W = 1240, H = 1754, F = { hei: '"Chiron Hei HK","Noto Sans TC","Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif', ming: '"Noto Serif TC","Noto Serif CJK TC","PMingLiU",serif', sign: '"WDXL Lubrifont TC","Chiron Hei HK","Noto Sans CJK TC",sans-serif' };
const INK = '#1c1816', NOSTART = '，。、；：？！」』）》〉％', NOEND = '「『（《〈';
const pen = (g, seen, hot = []) => {
  const font = o => { const f = `${o.w || (o.f === 'sign' ? 400 : 600)} ${o.s}px ${F[o.f || 'hei']}`; g.font = f; g.fillStyle = o.c || INK; g.textAlign = o.a || 'left'; g.textBaseline = 'alphabetic'; return f };
  const c = {
    W, H, INK, g,
    // PDF 裡可以點的連結
    link(x, y, w, h, url) { hot.push([x, y, w, h, url]) },
    // 一行字，y 是字的上緣
    t(s, x, y, o) { const f = font(o); s = String(s); if (seen) seen[f] = (seen[f] || '') + s; g.fillText(s, x, y + o.s * .88); return g.measureText(s).width },
    fitS(s, w, o) { let z = o.s; for (; z > 20; z -= 2) { font({ ...o, s: z }); if (g.measureText(s).width <= w) break } return z },
    lines(s, w, o) {
      font(o); const out = []; let l = '';
      for (const u of String(s).match(/（\d+ 分鐘）|[A-Za-z0-9.\/%]+|\s|[^]/gu) || []) {
        if (l && g.measureText(l + u).width > w && !NOSTART.includes(u)) { let carry = ''; if (NOEND.includes(l.at(-1))) { carry = l.at(-1); l = l.slice(0, -1) } out.push(l.trimEnd()); l = carry + (u === ' ' ? '' : u) } else l += u;
      }
      if (l) out.push(l); return out;
    },
    // 一段字，自動換行，回傳下緣
    p(s, x, y, w, o) { const h = o.s * (o.lh || 1.6); for (const l of c.lines(s, w, o)) { c.t(l, x, y + (h - o.s) / 2, o); y += h } return y },
    box(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h) },
    rim(x, y, w, h, t = 3, col = INK) { g.strokeStyle = col; g.lineWidth = t; g.strokeRect(x, y, w, h) },
    line(x, y, x2, y2, t = 2, col = INK) { g.strokeStyle = col; g.lineWidth = t; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke() },
    cover(im, x, y, w, h) { const iw = im.naturalWidth, ih = im.naturalHeight, r = Math.max(w / iw, h / ih), sw = w / r, sh = h / r; g.drawImage(im, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h) },
    contain(im, x, y, w, h) { const a = im.naturalWidth / im.naturalHeight || 1, dw = Math.min(w, h * a), dh = dw / a; g.drawImage(im, x + w - dw, y + (h - dh) / 2, dw, dh) },
    // 內容太長就整段縮小：draw(k) 回傳下緣，超過 max 就用更小的 k 重畫
    shrink(top, max, draw, big = 1.2) { let k = big; g.save(); g.beginPath(); g.rect(0, 0, 0, 0); g.clip(); while (k > .55 && draw(k) > max) k -= .03; g.restore(); return draw(k) }
  };
  return c;
};
const blank = () => { const v = document.createElement('canvas'); v.width = W * K; v.height = H * K; const g = v.getContext('2d'); g.scale(K, K); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); return [v, g] };
const pdf = shots => {
  const enc = new TextEncoder(), out = [], pos = []; let n = 0; const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; out.push(b); n += b.length };
  const obj = (id, ...body) => { pos[id] = n; put(`${id} 0 obj\n`); body.forEach(put); put('\nendobj\n') };
  put('%PDF-1.4\n%\u00e2\u00e3\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${shots.length}/Kids[${shots.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
  shots.forEach(({ b, w, h, hot }, i) => { const z = 595.28 / W, an = hot.map(([x, y, w, h, u]) => `<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${[x * z, 841.89 - (y + h) * z, (x + w) * z, 841.89 - y * z].map(n => n.toFixed(1)).join(' ')}]/A<</S/URI/URI(${new URL(u).href.replace(/[\\()]/g, '\\$&')})>>>>`).join(''); const a = 3 + i * 3, s = 'q 595.28 0 0 841.89 0 0 cm /I Do Q'; obj(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Contents ${a + 1} 0 R/Annots[${an}]/Resources<</XObject<</I ${a + 2} 0 R>>>>>>`); obj(a + 1, `<</Length ${s.length}>>stream\n${s}\nendstream`); obj(a + 2, `<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>stream\n`, b, '\nendstream') });
  const at = n; put(`xref\n0 ${pos.length}\n0000000000 65535 f \n${pos.slice(1).map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${pos.length}/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`);
  return new Blob(out, { type: 'application/pdf' });
};
window.Pack = async (name, pages) => {
  // 第一遍只收集用到的字，把網路字型載齊，第二遍才真的畫
  const seen = {}; { const [, g] = blank(), c = pen(g, seen); pages.forEach(f => f(c)) }
  await Promise.race([Promise.allSettled(Object.entries(seen).map(([f, s]) => document.fonts.load(f, [...new Set(s)].join('')))), new Promise(r => setTimeout(r, 6000))]);
  const shots = []; for (const f of pages) { const [v, g] = blank(), hot = []; f(pen(g, null, hot)); const b = await new Promise(r => v.toBlob(r, 'image/jpeg', .9)); shots.push({ b: new Uint8Array(await b.arrayBuffer()), w: v.width, h: v.height, hot }) }
  const u = URL.createObjectURL(pdf(shots)), a = document.createElement('a'); a.href = u; a.download = name + '.pdf'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
};
window.Pic = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src });
// 按鈕：按下去先說正在做，做好再說好了
window.PackBtn = (b, busy, done, job, fail = '沒有成功，再按一次') => { const old = b.textContent; b.onclick = async () => { if (b.disabled) return; b.disabled = true; b.textContent = busy; try { await job(); b.textContent = done } catch (e) { console.error(e); b.textContent = fail } b.disabled = false; setTimeout(() => b.textContent = old, 2600) } };
}
