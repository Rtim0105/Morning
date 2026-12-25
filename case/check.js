// 檢查 cases.json 的格式和存量。用法：在 case/ 執行 node check.js
const fs = require('fs'), path = require('path'), at = p => path.join(__dirname, p), all = JSON.parse(fs.readFileSync(at('cases.json'), 'utf8')), bad = [], no = (c, t) => c && bad.push(t), len = t => [...String(t || '')].length, out = (t, a, b) => len(t) < a || len(t) > b;
all.forEach((x, i) => {
  const n = `第 ${i + 1} 件 ${x.name}：`;
  no(!/^[a-z0-9-]+$/.test(x.slug || ''), n + 'slug 只能用小寫英文、數字和連字號'); no(out(x.name, 2, 14), n + '案名 14 字以內');
  no(!Array.isArray(x.title) || x.title.length !== 2 || x.title.some(t => len(t) > 9), n + '標題要兩行，每行最多 9 個字'); no(out(x.lead, 10, 60), n + 'lead 要 10 到 60 字');
  no(out(x.when, 1, 8) || out(x.where, 1, 9), n + 'when 8 字以內，where 9 字以內'); no(!['未破', '部分破解', '已破解'].includes(x.state), n + 'state 只能寫未破、部分破解、已破解');
  no(x.story?.length !== 2 || out(x.story.join(''), 90, 230), n + 'story 兩段，合計 90 到 230 字'); no(!(x.clues?.length >= 3 && x.clues.length <= 4) || x.clues.some(t => out(t, 10, 60)), n + 'clues 3 到 4 則，每則 60 字以內');
  no(x.says?.length !== 3 || x.says.some(s => out(s.name, 2, 14) || out(s.text, 8, 50) || out(s.hole, 5, 40)), n + 'says 三個，name 14 字、text 50 字、hole 40 字以內'); no(out(x.now, 20, 110), n + 'now 要 20 到 110 字');
  no(!fs.existsSync(at(`../daily/art/${x.art}.webp`)), n + '沒有這張插圖'); no(x.art === all[i - 1]?.art, n + '插圖和前一件一樣');
  const f = at(x.photo?.src || '-'); no(!x.photo?.by || !x.photo.license || !/^https:\/\//.test(x.photo.page || '') || !fs.existsSync(f), n + '照片要有檔案、by、license、page'); no(fs.existsSync(f) && fs.statSync(f).size > 450e3, n + '照片超過 450KB');
  no(!x.sources?.length || x.sources.some(s => !s.name || !/^https:\/\//.test(s.url)), n + '來源連結'); no(/——|顯示|明顯/.test(JSON.stringify(x)), n + '有不用的詞或破折號');
});
for (const k of ['slug', 'name']) { const l = all.map(x => x[k]), d = l.filter((v, i) => l.indexOf(v) !== i); no(d.length, '重複：' + d.join('、')) }
if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1 } else console.log(`格式正確，共 ${all.length} 件。照順序：${all.map(x => x.name).join('、')}`);
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date()), left = all.length - 1 - Math.round((Date.parse(today) - Date.parse('2026-12-25')) / 864e5);
console.log(left < 90 ? `存量剩 ${Math.max(0, left)} 天，今天要補 14 件` : `存量還有 ${left} 天，今天不用補`);
