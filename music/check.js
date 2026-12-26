// 檢查 albums.json 的格式和存量。用法：在 music/ 執行 node check.js
const fs = require('fs'), path = require('path'), all = JSON.parse(fs.readFileSync(path.join(__dirname, 'albums.json'), 'utf8')), bad = [], no = (c, t) => c && bad.push(t), len = t => [...t].length;
all.forEach((x, i) => {
  const at = `第 ${i + 1} 張 ${x.album}：`;
  no(!/^[a-z0-9-]+$/.test(x.slug || ''), at + 'slug 只能用小寫英文、數字和連字號'); no(!x.album || !x.artist || !/^\d{4}$/.test(x.year), at + '專輯、歌手、年份');
  no(!['藍調', '爵士樂', '搖滾樂', '靈魂樂', '獨立音樂'].includes(x.genre), at + '類型'); no(!['日語', '英語', '日本', '美國', '英國'].includes(x.lang), at + 'lang');
  no(!Array.isArray(x.title) || x.title.length !== 2 || x.title.some(t => len(t) > 8), at + '標題要兩行，每行最多 8 個字'); no(!fs.existsSync(path.join(__dirname, '../daily/art', x.art + '.webp')), at + '沒有這張圖'); no(!/^#[0-9a-f]{6}$/.test(x.color), at + '圓標顏色');
  no(len(x.lead) > 90, at + 'lead 90 字以內'); no(x.about.length !== 2 || len(x.about.join('')) > 260, at + 'about 兩段，合計 260 字以內'); no(x.facts.length < 3 || x.facts.length > 4 || x.facts.some(t => len(t) > 80), at + 'facts 3 到 4 則，每則 80 字以內');
  no(x.start.length !== 3 || x.start.some(t => !t.name || !t.why), at + '先聽這三首'); no(!x.sources.length || x.sources.some(s => !/^https:\/\//.test(s.url)), at + '來源連結'); no(!/^[0-9a-f]{24}$/.test(x.cover || ''), at + '要有專輯封面 cover'); no(!/^https:\/\/open\.spotify\.com\/album\//.test(x.spotify || ''), at + 'Spotify 連結'); no(x.apple !== undefined && !/^https:\/\/music\.apple\.com\/tw\/album\/\d+$/.test(x.apple), at + 'Apple Music 連結要像 https://music.apple.com/tw/album/數字');
});
const dup = all.map(x => x.slug).filter((n, i, a) => a.indexOf(n) !== i); no(dup.length, '重複：' + dup.join('、'));
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date()), left = all.length - 1 - Math.round((Date.parse(today) - Date.parse('2026-12-25')) / 864e5);
if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1 } else console.log(`格式正確，共 ${all.length} 張：${all.map(x => `${x.album}（${x.artist}）`).join('、')}`);
console.log(left < 90 ? `存量剩 ${Math.max(0, left)} 天，今天要補 30 張` : `存量還有 ${left} 天，今天不用補`);
