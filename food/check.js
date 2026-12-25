// 檢查 recipes.json 的格式。用法：在 food/ 執行 node check.js
const fs = require('fs'), path = require('path'), all = JSON.parse(fs.readFileSync(path.join(__dirname, 'recipes.json'), 'utf8')), bad = [], wait = [], no = (c, t) => c && bad.push(t);
all.forEach((x, i) => {
  const at = `第 ${i + 1} 道 ${x.name}：`;
  no(!/^[a-z0-9-]+$/.test(x.slug || ''), at + 'slug 只能用小寫英文、數字和連字號');
  no(!Array.isArray(x.title) || x.title.length !== 2 || x.title.some(t => [...t].length > 8), at + '標題要兩行，每行最多 8 個字');
  no(!fs.existsSync(path.join(__dirname, 'art', x.art + '.svg')), at + '沒有這張圖'); no(!(x.minutes > 0 && x.serves > 0), at + '時間或份量');
  no(!['簡單', '普通', '有點難'].includes(x.level), at + '難度'); no([...x.tool].length > 4, at + '用具最多 4 個字');
  const P = x.photo; if (P) { no(!P.src || !P.by || !P.license || !/^https:\/\//.test(P.page || ''), at + '照片要有 src、by、license、page'); if (!fs.existsSync(path.join(__dirname, P.src || '-'))) wait.push(x.name) } else no(1, at + '一定要有實際照片，找不到就換一道菜');
  no(x.items.length < 3 || x.items.some(t => !t.name || !t.unit || !(t.n === null || t.n > 0)), at + '材料'); no(x.steps.length < 3 || x.steps.some(s => !s.text || (s.minutes !== undefined && !(s.minutes > 0))), at + '步驟');
  no(!x.tips.length || x.tips.length > 4, at + '提醒 1 到 4 則'); no(!x.sources.length || x.sources.some(s => !/^https:\/\//.test(s.url)), at + '來源連結');
});
// 不用的食材，見 GUIDE.md
all.forEach(x => { const t = x.items.map(o => o.name + (o.swap || '')).join('、'), hit = t.match(/海帶|昆布|紫菜|海苔|海藻|海菜|裙帶|石花|蝦|蟹|蛤|蚵|牡蠣|干貝|花枝|魷|魚|蠔油|柴魚|七味/); no(hit, `${x.name}：用到「${hit?.[0]}」，換掉`) });
const names = all.map(x => x.name), dup = names.filter((n, i) => names.indexOf(n) !== i); no(dup.length, '重複的料理：' + dup.join('、'));
if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1 } else console.log(`格式正確，共 ${all.length} 道。照順序：${names.join('、')}`);
if (wait.length) process.exitCode = 1, console.log('還缺照片：' + wait.join('、'));
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date()), left = all.length - 1 - Math.round((Date.parse(today) - Date.parse('2026-12-25')) / 864e5);
console.log(left < 90 ? `存量剩 ${Math.max(0, left)} 天，今天要補 14 道` : `存量還有 ${left} 天，今天不用補`);
