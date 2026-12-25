// 圖庫清單。用法：
//   node art.js          列出最近七天沒用過的圖，照主題分類
//   node art.js check    檢查 index.html 的 data-art：圖名對不對、有沒有重複、是不是七天內用過
//   node art.js save     把今天用的圖記進 used.json，只留七天
const fs = require('fs'), path = require('path');
const LIB = {
  'AI 與科技': 'chip 晶片,typewriter 打字機,satellite 衛星,dish 碟形天線,gears 齒輪,floppy 磁碟片,abacus 算盤,computer 復古電腦,mic 麥克風,headphones 耳機,battery 電池,plug 插頭,robot 鐵皮機器人,magnet 磁鐵,compass 羅盤,telescope 望遠鏡,microscope 顯微鏡,shield 盾牌,flask 燒瓶,key 鑰匙,lock 鎖,magnifier 放大鏡',
  '電影': 'reel 電影膠卷,clapper 場記板,lens 鏡頭,popcorn 爆米花,ticket 電影票,spotlight 聚光燈,chair 導演椅,moviecam 電影攝影機,projector 放映機,stage 舞台布幕,trophy 獎盃,hat 高禮帽,vinyl 黑膠唱片,trumpet 小號,marquee 燈泡招牌,tv 電視',
  '動漫': 'zoetrope 西洋鏡,mask 笑臉哭臉面具,paperplane 紙飛機,bell 鈴鐺,ink 墨水瓶,lantern 紙燈籠,wand 魔法棒,sword 劍,fan 摺扇,books 一疊書,pencil 鉛筆,brushes 畫筆,paint 調色盤,scroll 卷軸,crown 王冠,crystal 水晶球,gift 禮物',
  '電玩': 'joystick 搖桿,dice 骰子,chest 寶箱,chess 西洋棋,cards 撲克牌,handheld 掌上遊戲機,cartridge 遊戲卡帶,target 箭靶,map 地圖,torch 火把,slot 拉霸機,football 足球,windmill 風車',
  '失智症與生活': 'signpost 路標,cups 茶杯,watch 懷錶,album 相簿,cane 拐杖,radio 收音機,eyeglasses 眼鏡,lamp 檯燈,calendar 日曆,umbrella 雨傘,house 房子,flower 牽牛花',
  '通用新聞': 'ring 晶片婚戒,megaphone 大聲公,phone 電話,gavel 法槌,ballot 投票箱,coins 錢幣,hourglass 沙漏,globe 地球儀,envelope 信封,rocket 火箭,scale 天平,alarm 鬧鐘,newspaper 報紙,briefcase 皮箱,ladder 梯子,anchor 船錨,boat 帆船,car 汽車,balloon 熱氣球,mailbox 信箱'
};
const used = path.join(__dirname, 'used.json');
const read = () => { try { return JSON.parse(fs.readFileSync(used, 'utf8')) } catch { return {} } };
const src = () => fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').match(/<main id="src">[\s\S]*?<\/main>/)[0];
const today = () => { const [, m, d] = src().match(/(\d+)月(\d+)日/); return m.padStart(2, '0') + d.padStart(2, '0') };
const now = () => [...src().matchAll(/data-art="([^"]*)"/g)].flatMap(m => m[1].split(/\s+/)).filter(Boolean);
const recent = skip => new Set(Object.entries(read()).filter(([k]) => k !== skip).flatMap(([, v]) => v));
const save = () => { const u = read(), t = 'd' + today(); delete u[t]; const keep = Object.entries(u).slice(-6); fs.writeFileSync(used, '{\n' + [...keep, [t, now()]].map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(',\n') + '\n}\n') };
if (require.main === module) {
  const all = Object.values(LIB).flatMap(v => v.split(',').map(x => x.split(' ')[0]));
  if (process.argv[2] === 'check') {
    const n = now(), r = recent('d' + today()), bad = n.filter(x => !all.includes(x)), dup = n.filter((x, i) => n.indexOf(x) !== i), old = n.filter(x => r.has(x));
    console.log(bad.length ? '沒有這些圖：' + bad.join(' ') : '圖名都正確', dup.length ? '｜重複：' + dup.join(' ') : '', old.length ? '｜七天內用過：' + old.join(' ') : ''); if (bad.length || dup.length) process.exitCode = 1;
  } else if (process.argv[2] === 'save') { save(); console.log('記好了：' + now().join(' ')) } else { const r = recent(); for (const [k, v] of Object.entries(LIB)) console.log(k + '：' + v.split(',').filter(x => !r.has(x.split(' ')[0])).join('、')) }
}
