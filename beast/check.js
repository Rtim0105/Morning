// 檢查 beasts.json 的格式。用法：在 beast/ 執行 node check.js
const fs = require('fs'), path = require('path'), at = p => path.join(__dirname, p), all = JSON.parse(fs.readFileSync(at('beasts.json'), 'utf8')), bad = [], no = (c, t) => c && bad.push(t), len = t => [...String(t || '')].length;
all.forEach((x, i) => {
  const n = `第 ${i + 1} 個 ${x.name}：`;
  no(!/^[a-z0-9-]+$/.test(x.slug || ''), n + 'slug 只能用小寫英文、數字和連字號');
  no(!Array.isArray(x.title) || x.title.length !== 2 || x.title.some(t => len(t) > 9), n + '標題要兩行，每行最多 9 個字');
  no(len(x.lead) < 10 || len(x.lead) > 60, n + 'lead 要 10 到 60 字');
  no(!fs.existsSync(at(`art/${x.art}.svg`)), n + '沒有插圖'); no(!x.photo?.by || !x.photo.license || !/^https:\/\//.test(x.photo.page || '') || !fs.existsSync(at(x.photo.src || '-')), n + '照片要有檔案、by、license、page');
  no(!(x.cm > 0) || !x.latin || !x.size || !x.home || !x.eat, n + '體型、學名、住哪裡、吃什麼'); no(len(x.odd) > 34 || len(x.odd) < 8, n + 'odd 要 8 到 34 字'); no(len(x.why) > 120 || len(x.why) < 30, n + 'why 要 30 到 120 字'); no(x.more?.length !== 3 || x.more.some(t => len(t) > 44), n + 'more 要 3 則，每則 44 字以內');
  no(!x.sources?.length || x.sources.some(s => !s.name || !/^https:\/\//.test(s.url)), n + '來源連結');
  const t = JSON.stringify(x); no(/——|顯示|明顯/.test(t), n + '有不用的詞或破折號');
});
for (const k of ['slug', 'name']) { const l = all.map(x => x[k]), d = l.filter((v, i) => l.indexOf(v) !== i); no(d.length, '重複：' + d.join('、')) }
if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1 } else console.log(`格式正確，共 ${all.length} 種。照順序：${all.map(x => x.name).join('、')}`);
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date()), left = all.length - 1 - Math.round((Date.parse(today) - Date.parse('2026-12-25')) / 864e5);
console.log(left < 90 ? `存量剩 ${Math.max(0, left)} 天，今天要補 14 種` : `存量還有 ${left} 天，今天不用補`);
