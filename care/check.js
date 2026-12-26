// 檢查 issues.json 的格式，並看這週要不要出刊。用法：在 care/ 執行 node check.js
const fs = require('fs'), path = require('path'), at = p => path.join(__dirname, p), all = JSON.parse(fs.readFileSync(at('issues.json'), 'utf8')), bad = [], no = (c, t) => c && bad.push(t), len = t => [...String(t || '')].length, web = u => /^https:\/\//.test(u || '');
const two = t => !Array.isArray(t) || t.length !== 2 || t.some(s => len(s) < 2 || len(s) > 9), art = a => !fs.existsSync(at(`../daily/art/${a}.webp`)), monday = d => new Date(d + 'T00:00:00Z').getUTCDay() === 1;
const seen = new Map();
all.forEach((x, i) => {
  const n = `${x.slug}：`;
  no(!/^\d{4}-\d\d-\d\d$/.test(x.slug || '') || !monday(x.slug), n + 'slug 要是星期一的日期'); no(i && x.slug >= all[i - 1].slug, n + '新的一期要放最前面');
  no(two(x.title), n + '標題要兩行，每行最多 9 個字'); no(art(x.art), n + '找不到封面圖'); no(!(x.items?.length >= 3 && x.items.length <= 5), n + '要 3 到 5 則');
  for (const t of x.items || []) { const m = n + (t.title || []).join('') + '：';
    no(!['台灣', '法規', '研究', '現場', '國外'].includes(t.tag), m + 'tag 只能是台灣、法規、研究、現場、國外'); no(two(t.title), m + '標題要兩行，每行最多 9 個字'); no(art(t.art), m + '找不到圖');
    no(len(t.body) < 60 || len(t.body) > 130, m + `body 要 60 到 130 字，現在 ${len(t.body)}`); no(len(t.use) < 15 || len(t.use) > 50, m + `use 要 15 到 50 字，現在 ${len(t.use)}`); no(len(t.hold) < 15 || len(t.hold) > 50, m + `hold 要 15 到 50 字，現在 ${len(t.hold)}`);
    no(!t.sources?.length || t.sources.length > 2 || t.sources.some(s => !s.name || !web(s.url)), m + '來源要 1 到 2 個');
    for (const s of t.sources || []) { no(seen.has(s.url), m + `這個來源 ${seen.get(s.url)} 用過了`); seen.set(s.url, x.slug) } }
  const a = (x.items || []).map(t => t.art); no(new Set(a).size !== a.length, n + '同一期的圖不要重複');
  no(!(x.next?.length >= 1 && x.next.length <= 2) || x.next.some(o => len(o.when) > 12 || len(o.text) > 70 || !web(o.url)), n + 'next 要 1 到 2 則，每則 70 字以內，附連結');
  const t = JSON.stringify(x); no(/——|顯示|明顯|患者|癡呆|痴呆/.test(t), n + '有不用的詞或破折號');
});
if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1 } else console.log(`格式正確，共 ${all.length} 期，最新是 ${all[0].slug}`);
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date()), d = new Date(today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); const mon = d.toISOString().slice(0, 10);
console.log(all[0].slug >= mon ? '這週已經出刊，不用做' : `這週還沒出刊，要做 ${mon} 這一期`);
