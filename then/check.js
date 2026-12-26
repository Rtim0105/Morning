// 檢查 days.json 的格式和存量。用法：在 then/ 執行 node check.js
const fs = require('fs'), path = require('path'), at = p => path.join(__dirname, p), all = JSON.parse(fs.readFileSync(at('days.json'), 'utf8')), bad = [], no = (c, t) => c && bad.push(t), len = t => [...String(t || '')].length, out = (t, a, b) => len(t) < a || len(t) > b;
all.forEach((x, i) => {
  const n = `${x.slug} ${x.name}：`, t = new Date(`2028-${x.slug}T00:00:00Z`);
  no(isNaN(t) || t.toISOString().slice(5, 10) !== x.slug, n + 'slug 要是兩位數的月-日，例如 03-05'); no(!Number.isInteger(x.year) || x.year > +new Date().getFullYear(), n + 'year 要是西元年的數字');
  no(out(x.name, 2, 14), n + 'name 14 字以內'); no(!Array.isArray(x.title) || x.title.length !== 2 || x.title.some(t => len(t) > 9), n + '標題要兩行，每行最多 9 個字'); no(out(x.lead, 10, 60), n + 'lead 要 10 到 60 字');
  no(out(x.where, 1, 9), n + 'where 9 字以內'); no(x.story?.length !== 2 || out(x.story.join(''), 60, 230), n + 'story 兩段，合計 60 到 230 字');
  no(x.more?.length !== 3 || x.more.some(t => out(t, 6, 50)), n + 'more 三則，每則 50 字以內'); no(out(x.ask, 6, 40) || !/？$/.test(x.ask), n + 'ask 一個問句，40 字以內');
  no(!fs.existsSync(at(`../daily/art/${x.art}.webp`)), n + '沒有這張插圖'); no(x.art === all[i - 1]?.art, n + '插圖和前一筆一樣');
  const f = at(x.photo?.src || '-'); no(!x.photo?.by || !x.photo.license || !/^https:\/\//.test(x.photo.page || '') || !fs.existsSync(f), n + '照片要有檔案、by、license、page'); no(fs.existsSync(f) && fs.statSync(f).size > 450e3, n + '照片超過 450KB');
  no(!x.sources?.length || x.sources.some(s => !s.name || !/^https:\/\//.test(s.url)), n + '來源連結'); no(/——|顯示|明顯/.test(JSON.stringify(x)), n + '有不用的詞或破折號');
});
for (const k of ['slug', 'name']) { const l = all.map(x => x[k]), d = l.filter((v, i) => l.indexOf(v) !== i); no(d.length, '重複：' + d.join('、')) }
if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1 } else console.log(`格式正確，共 ${all.length} 天。日期：${all.map(x => x.slug).join('、')}`);
// 存量：從明天起，連續有幾天已經寫好
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date()), has = new Set(all.map(x => x.slug)), day = k => new Date(Date.parse(today) + k * 864e5).toISOString().slice(5, 10); let left = 0; while (left < 366 && has.has(day(left + 1))) left++;
if (!has.has(day(0))) console.error(`今天（${day(0)}）沒有內容，網頁會先出最近一天的，請馬上補`);
console.log(left < 366 ? `下一個要寫的日期：${day(left + 1)}` : '一整年都有了'); console.log(require('../stock.js')(__dirname, left, '天'));
