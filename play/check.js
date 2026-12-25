// 檢查 games.json 的格式。用法：在 play/ 執行 node check.js
const fs = require('fs'), path = require('path'), at = p => path.join(__dirname, p), all = JSON.parse(fs.readFileSync(at('games.json'), 'utf8')), bad = [], no = (c, t) => c && bad.push(t), len = t => [...String(t || '')].length;
all.forEach((x, i) => {
  const n = `第 ${i + 1} 個 ${x.name}：`;
  no(!/^[a-z0-9-]+$/.test(x.slug || ''), n + 'slug 只能用小寫英文、數字和連字號');
  no(!Array.isArray(x.title) || x.title.length !== 2 || x.title.some(t => len(t) > 9), n + '標題要兩行，每行最多 9 個字');
  no(len(x.lead) < 10 || len(x.lead) > 60, n + 'lead 要 10 到 60 字');
  no(!fs.existsSync(at(`../daily/art/${x.art}.webp`)), n + '沒有這張圖'); no(!/^\d+\/.+\.jpg$/.test(x.cover || '') || x.shots?.length !== 3 || x.shots.some(s => !/^\d+\/.*ss_[0-9a-f]+\.jpg$/.test(s)), n + '要有官方封面 cover 和 3 張遊戲畫面 shots'); no(!['生存建造', '種田經營', '動作經營', '溫馨經營', '解謎', '療癒解謎', '探索'].includes(x.kind), n + '類型'); no(!(x.year > 2000) || !x.maker || !x.people || !/^2D/.test(x.view || ''), n + '年份、製作團隊、人數，畫面要是 2D');
  no(x.good?.length !== 3 || x.good.some(t => len(t) > 40), n + 'good 要 3 則，每則 40 字以內'); no(!x.note?.length || x.note.length > 3 || x.note.some(t => len(t) > 40), n + 'note 1 到 3 則'); no(len(x.hour) < 20 || len(x.hour) > 70, n + 'hour 20 到 70 字'); no(!x.mood || len(x.mood) > 20, n + 'mood 20 字以內'); no(!/^https:\/\/store\.steampowered\.com\/app\/\d+\/$/.test(x.sources?.[0]?.url || ''), n + '第一個來源要是 Steam 商店頁');
  no(!x.sources?.length || x.sources.some(s => !s.name || !/^https:\/\//.test(s.url)), n + '來源連結');
  const t = JSON.stringify(x); no(/——|顯示|明顯/.test(t), n + '有不用的詞或破折號');
});
for (const k of ['slug', 'name']) { const l = all.map(x => x[k]), d = l.filter((v, i) => l.indexOf(v) !== i); no(d.length, '重複：' + d.join('、')) }
if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1 } else console.log(`格式正確，共 ${all.length} 款。照順序：${all.map(x => x.name).join('、')}`);
const g = all.slice(-14), s = g.filter(x => x.kind === '生存建造').length / g.length; if (s < .5) { console.error('最近 14 款的生存建造不到一半'); process.exitCode = 1 }
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date()), left = all.length - 1 - Math.round((Date.parse(today) - Date.parse('2026-12-25')) / 864e5);
console.log(left < 90 ? `存量剩 ${Math.max(0, left)} 天，今天要補 14 款` : `存量還有 ${left} 天，今天不用補`);
