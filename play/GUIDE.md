# 《開機》守則

每天一款電腦遊戲。網頁自己照 `games.json` 的順序一天換一款，從 2026 年 12 月 25 日的第一款開始，排程只負責補存量。只改 `games.json`。

## 步驟

1. 在 `play/` 執行 `node check.js`，看存量剩幾天。寫「今天不用補」就結束。
2. 今天是星期五就先不補，留給《週讀》，星期六再補。存量剩 1 天以內例外。
3. 要補就一次補 14 款，**接在清單最後面**。不要插隊、不要改順序，也不要刪掉以前的，不然今天那款會跳掉。
4. 每一款都用雲端瀏覽器打開 Steam 資料核對，再找一個別的來源。
5. 每寫好 5 款就執行 `node check.js`，通過後 `git add games.json`，commit 訊息寫「開機：加上某某遊戲」，push 到 main。
6. 用手機 390px 寬看新的幾款（網址後面加 `#slug`），確認文字沒有跑出去。

## 選什麼

- Steam 上買得到、已經正式推出、**有繁體中文**的遊戲。
- 每 14 款大約 9 款是「生存建造」，其他換口味：種田經營、解謎、探索、溫馨或動作經營。
- 自己操作一個角色、步調輕鬆的優先。少選只在旁邊指揮別人做事的管理遊戲。
- **會讓人 3D 暈的一律不選**：第一人稱、第三人稱 3D、鏡頭晃動或轉很快的。只選 2D，或固定視角的俯視、橫向畫面。
- 不選中國團隊製作、中國公司發行或主要持股的遊戲。不選成人遊戲、抽卡遊戲。
- 有名的和冷門的都要有。

## 怎麼查

- 一次查多款的語言、日期、製作團隊：`https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json={"ids":[{"appid":編號}],"context":{"language":"tchinese","country_code":"TW"},"data_request":{"include_basic_info":true,"include_supported_languages":true,"include_release":true}}`。`supported_languages` 裡有 `"elanguage":7` 才是有繁體中文。
- 用名字找編號：`https://store.steampowered.com/api/storesearch/?term=遊戲名&l=tchinese&cc=TW`

## 欄位

- title：兩行，每行最多 9 個字，講出玩起來的感覺。
- name 原名；zh 官方中文名，沒有就留空字串。
- art：從 `daily/art/` 挑一張合適的圖，只寫檔名。遊戲畫面和標誌有版權，不要放進網站，頁面上已經有商店連結可以看。
- kind：生存建造、種田經營、動作經營、溫馨經營、解謎、療癒解謎、探索。
- people 人數；view 以「2D」開頭。
- good 剛好 3 則，note 1 到 3 則，每則 40 字以內。note 要誠實寫哪裡會煩、會不會緊張、有沒有血腥。
- hour：第一個小時會做什麼，20 到 70 字，不要透露劇情。mood：什麼時候適合玩，20 字以內。
- 不寫價格和特價，會變。遊玩時數查不到可靠來源就不寫。
