// 把這一期做成 A4 PDF，存到 pdf/issue.pdf，讀者按「借回家看」時下載。每期直接蓋過上一期。用法：在 books/ 執行 node make_pdf.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), ROOT = path.join(__dirname, '..');
const TYPE = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.js': 'text/javascript', '.html': 'text/html; charset=utf-8' };
(async () => {
  const web = http.createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d || '') }) });
  await new Promise(k => web.listen(0, '127.0.0.1', k));
  const b = await chromium.launch(fs.existsSync(chromium.executablePath()) ? {} : { executablePath: '/usr/bin/google-chrome' }), p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  // 連不到 Google 字型時：FONTS 指到放字型的資料夾（裡面有 all.css 和 node_modules）
  if (process.env.FONTS) await p.route(/fonts\.(googleapis|gstatic)\.com/, r => { const u = new URL(r.request().url()); return u.hostname === 'fonts.googleapis.com' ? r.fulfill({ contentType: 'text/css', path: path.join(process.env.FONTS, 'all.css') }) : r.fulfill({ path: path.join(process.env.FONTS, 'node_modules', u.pathname), headers: { 'access-control-allow-origin': '*' } }) });
  await p.goto(`http://127.0.0.1:${web.address().port}/books/`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  const [issue, pages] = await p.evaluate(async () => { mag.prep(1122); await document.fonts.ready; await Promise.all([...document.querySelectorAll('#sheet img')].map(i => i.decode().catch(() => {}))); await mag.tint(); return [mag.issue, document.querySelectorAll('#sheet .pg').length] });
  await p.waitForTimeout(500);
  if (!await p.evaluate(() => [...document.fonts].some(f => /Lubrifont/.test(f.family) && f.status === 'loaded'))) { console.error('字型沒有載到，先不要換掉舊的 PDF'); await b.close(); process.exit(1) }
  const dir = path.join(__dirname, 'pdf'), tmp = path.join(dir, 'new.pdf'); fs.mkdirSync(dir, { recursive: true });
  await p.pdf({ path: tmp, preferCSSPageSize: true, printBackground: true });
  const n = (fs.readFileSync(tmp, 'latin1').match(/\/Type\s*\/Page\b/g) || []).length;
  if (n !== pages) { console.error(`頁數不對，做出 ${n} 頁，應該是 ${pages} 頁`); fs.unlinkSync(tmp); process.exitCode = 1 }
  else { fs.renameSync(tmp, path.join(dir, 'issue.pdf')); fs.writeFileSync(path.join(dir, 'issue.txt'), issue + '\n'); console.log(issue, n + ' 頁', Math.round(fs.statSync(path.join(dir, 'issue.pdf')).size / 1024) + ' KB') }
  await b.close(); web.close();
})();
