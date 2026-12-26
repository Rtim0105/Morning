// 自動換的專欄共用：存量不到 30 天就開始補，補滿 90 天才停，這是使用者指定的。
// 一天補不完時，資料夾裡會留一個 refill.txt，隔天看到就接著補；補滿後 check.js 會自己刪掉
const fs = require('fs'), path = require('path'), LOW = 30, FULL = 90;
module.exports = (dir, left, unit) => {
  const flag = path.join(dir, 'refill.txt'), had = fs.existsSync(flag), go = left < LOW || (had && left < FULL);
  if (go && !had) fs.writeFileSync(flag, '正在補存量，補滿 90 天後由 check.js 自動刪除\n');
  if (!go && had) fs.unlinkSync(flag);
  return go ? `存量剩 ${Math.max(0, left)} 天，今天要補，還差 ${FULL - Math.max(0, left)} ${unit}才滿三個月` : `存量還有 ${left} 天，今天不用補`;
};
