// 把 index.html 今天這一期做成 A4 PDF，存到 pdf/月日.pdf。只留當天這一份，前幾天的會刪掉。用法：node make_pdf.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto('file://' + path.join(__dirname, 'index.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(800);
  const want = await p.evaluate(async () => { mag.prep(1122); await document.fonts.ready; await mag.tint(); return [mag.file, document.querySelectorAll('#sheet .pg').length] });
  await p.waitForTimeout(500);
  const out = path.join(__dirname, want[0]); fs.mkdirSync(path.dirname(out), { recursive: true });
  await p.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
  const n = (fs.readFileSync(out, 'latin1').match(/\/Type\s*\/Page\b/g) || []).length;
  console.log(want[0], n + ' 頁', Math.round(fs.statSync(out).size / 1024) + ' KB');
  if (n !== want[1]) { console.error('頁數不對，應該是 ' + want[1] + ' 頁'); process.exitCode = 1 }
  else for (const f of fs.readdirSync(path.dirname(out))) if (/^\d{4}\.pdf$/.test(f) && f !== path.basename(out)) { fs.unlinkSync(path.join(path.dirname(out), f)); console.log('刪掉舊的 ' + f) }
  await b.close();
})();
