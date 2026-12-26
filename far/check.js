// 檢查 places.json 的格式和存量。用法：在 far/ 執行 node check.js
const fs = require('fs'), path = require('path'), at = p => path.join(__dirname, p), all = JSON.parse(fs.readFileSync(at('places.json'), 'utf8')), bad = [], no = (c, t) => c && bad.push(t), len = t => [...String(t || '')].length, out = (t, a, b) => len(t) < a || len(t) > b;
all.forEach((x, i) => {
  const n = `第 ${i + 1} 個 ${x.name}：`; no(!/^[a-z0-9-]+$/.test(x.slug || ''), n + 'slug 只能用小寫英文、數字和連字號');
  no(out(x.name, 2, 14), n + 'name 14 字以內'); no(!Array.isArray(x.title) || x.title.length !== 2 || x.title.some(t => len(t) > 9), n + '標題要兩行，每行最多 9 個字'); no(out(x.lead, 10, 60), n + 'lead 要 10 到 60 字');
  no(out(x.where, 2, 9), n + 'where 9 字以內'); no(x.fact?.length !== 3 || x.fact.some(f => out(f.k, 1, 9) || out(f.v, 1, 14)), n + 'fact 三格，k 9 字、v 14 字以內'); no(out(x.story, 30, 160), n + 'story 30 到 160 字');
  no(x.see?.length !== 3 || x.see.some(t => out(t, 6, 50)), n + 'see 三則，每則 50 字以內'); no(out(x.go, 8, 70), n + 'go 8 到 70 字'); no(!(Math.abs(x.lat) <= 90 && Math.abs(x.lon) <= 180), n + 'lat、lon 要是數字');
  no(!fs.existsSync(at(`../daily/art/${x.art}.webp`)), n + '沒有這張插圖'); no(x.art === all[i - 1]?.art, n + '插圖和前一筆一樣');
  const f = at(x.photo?.src || '-'); no(!x.photo?.by || !x.photo.license || !/^https:\/\//.test(x.photo.page || '') || !fs.existsSync(f), n + '照片要有檔案、by、license、page'); no(fs.existsSync(f) && fs.statSync(f).size > 450e3, n + '照片超過 450KB');
  no(!x.sources?.length || x.sources.some(s => !s.name || !/^https:\/\//.test(s.url)), n + '來源連結'); no(/——|顯示|明顯/.test(JSON.stringify(x)), n + '有不用的詞或破折號');
});
for (const k of ['slug', 'name']) { const l = all.map(x => x[k]), d = l.filter((v, i) => l.indexOf(v) !== i); no(d.length, '重複：' + d.join('、')) }
if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1 } else console.log(`格式正確，共 ${all.length} 個。照順序：${all.map(x => x.name).join('、')}`);
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date()), left = all.length - 1 - Math.round((Date.parse(today) - Date.parse('2026-12-25')) / 864e5);
console.log(require('../stock.js')(__dirname, left, '個'));
