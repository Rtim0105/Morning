// 檢查 words.json 的格式和存量。用法：在 word/ 執行 node check.js
const fs = require('fs'), path = require('path'), at = p => path.join(__dirname, p), all = JSON.parse(fs.readFileSync(at('words.json'), 'utf8')), bad = [], no = (c, t) => c && bad.push(t), len = t => [...String(t || '')].length, out = (t, a, b) => len(t) < a || len(t) > b;
all.forEach((x, i) => {
  const n = `第 ${i + 1} 個 ${x.name}：`; no(!/^[a-z0-9-]+$/.test(x.slug || ''), n + 'slug 只能用小寫英文、數字和連字號');
  no(out(x.name, 1, 8), n + 'name 8 字以內'); no(!Array.isArray(x.title) || x.title.length !== 2 || x.title.some(t => out(t, 2, 10)), n + '標題要兩行，每行最多 10 個字'); no(out(x.lead, 10, 60), n + 'lead 要 10 到 60 字'); no(out(x.from, 2, 6), n + 'from 2 到 6 字');
  no(x.fact?.length !== 3 || x.fact.some(f => out(f.k, 1, 9) || out(f.v, 1, 16)), n + 'fact 三格，k 9 字、v 16 字以內'); no(!(x.way?.length >= 3 && x.way.length <= 4) || x.way.some(w => out(w.k, 1, 16) || out(w.t, 6, 40)), n + 'way 三到四格，k 16 字、t 40 字以內');
  no(x.see?.length !== 3 || x.see.some(t => out(t, 6, 50)), n + 'see 三則，每則 50 字以內'); no(out(x.now, 8, 70), n + 'now 8 到 70 字');
  no(!fs.existsSync(at(`../daily/art/${x.art}.webp`)), n + '沒有這張插圖'); no(x.art === all[i - 1]?.art, n + '插圖和前一筆一樣');
  const f = at(x.photo?.src || '-'); no(!x.photo?.by || !x.photo.license || !/^https:\/\//.test(x.photo.page || '') || !fs.existsSync(f), n + '照片要有檔案、by、license、page'); no(fs.existsSync(f) && fs.statSync(f).size > 450e3, n + '照片超過 450KB');
  no(!(x.sources?.length >= 2) || x.sources.some(s => !s.name || !/^https:\/\//.test(s.url)) || x.sources.every(s => /wikipedia/.test(s.url)), n + '來源至少兩個，其中一個不能是維基百科'); no(/——|顯示|明顯/.test(JSON.stringify(x)), n + '有不用的詞或破折號');
});
for (const k of ['slug', 'name']) { const l = all.map(x => x[k]), d = l.filter((v, i) => l.indexOf(v) !== i); no(d.length, '重複：' + d.join('、')) }
if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1 } else console.log(`格式正確，共 ${all.length} 個。照順序：${all.map(x => x.name).join('、')}`);
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date()), left = all.length - 1 - Math.round((Date.parse(today) - Date.parse('2027-01-02')) / 864e5);
console.log(require('../stock.js')(__dirname, left, '個'));
