// 看這一期《週讀》出刊了沒、書封齊不齊。用法：在 books/ 執行 node check.js
const fs = require('fs'), path = require('path'), at = p => path.join(__dirname, p), s = fs.readFileSync(at('index.html'), 'utf8'), src = s.slice(s.indexOf('<main id="src"'), s.indexOf('</main>', s.indexOf('<main id="src"')));
const have = src.match(/data-date="([\d-]+)"/)[1], covers = [...src.matchAll(/data-cover="([^"]+)"/g)].map(m => m[1]), miss = covers.filter(c => !fs.existsSync(at(c)));
const old = fs.readdirSync(at('covers')).filter(f => !covers.includes('covers/' + f));
const d = new Date(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date()) + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 2) % 7); const fri = d.toISOString().slice(0, 10);
console.log(have >= fri ? `${have} 這一期已經出刊，不用做` : `還沒出刊，要補做 ${fri} 這一期，data-date 和 p.bar 都寫這個星期五`);
if (miss.length) console.log('缺書封：' + miss.join('、'));
if (old.length) console.log('沒用到的書封，可以刪：' + old.join('、'));
