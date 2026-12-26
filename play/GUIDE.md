# 《開機》守則

每天一款電腦遊戲。網頁自己照 `games.json` 的順序一天換一款，從 2026 年 12 月 25 日的第一款開始，排程只負責補存量。只改 `games.json`。

## 步驟

1. 在 `play/` 執行 `node check.js`，看存量剩幾天。寫「今天不用補」就結束。
2. 今天是星期五就先不補，留給《週讀》，星期六再補。存量剩 1 天以內例外。
3. 存量不到 30 天才補，一開始補就補到滿 90 天，`check.js` 會寫還差幾款。每寫好 7 款就檢查、commit、push 一次，中途停下來也不會白做。當天沒補滿，隔天再接著補，`refill.txt` 是「還在補」的記號，由 `check.js` 自動新增和刪除，跟著一起 commit。加的時候**接在清單最後面**。不要插隊、不要改順序，也不要刪掉以前的，不然今天那款會跳掉。
4. 每一款都用 curl（被擋再用雲端瀏覽器）打開 Steam 資料核對，再找一個別的來源。
5. 每寫好 5 款就執行 `node check.js`，通過後 `git add -A .`，commit 訊息寫「開機：加上某某遊戲」，push 到 main。
6. 上線後用雲端瀏覽器打開 `https://rtim0105.github.io/Morning/play/preview.html?from=原本的款數`，一次看新加的封面和畫面，載不到或看不出玩法的就換一張。
7. 用手機 390px 寬看新的幾款（網址後面加 `#slug`），確認文字沒有跑出去。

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
- art：封面和首頁的繪圖，從 `daily/art/` 挑一張合適的，只寫檔名。
- cover：官方封面。shots：剛好 3 張遊戲畫面。翻進去一定要看到遊戲實際長怎樣，這是使用者指定的，沒有就不收。
  - 查法：上面的網址把 data_request 改成 `{"include_assets":true,"include_screenshots":true}`。cover 用 `assets.header_2x`（沒有就 `header`），shots 從 `all_ages_screenshots` 挑，不用 `mature_content_screenshots`。
  - 寫成 `編號/檔名`，拿掉前面的 `steam/apps/` 和後面的 `?t=`。第一張最重要，選看得出玩法的畫面，不要選純文字或標題畫面。
  - 圖直接從 Steam 載入，不要下載到這個儲存庫。
- kind：生存建造、種田經營、動作經營、溫馨經營、解謎、療癒解謎、探索。
- people 人數；view 以「2D」開頭。
- good 剛好 3 則，note 1 到 3 則，每則 40 字以內。note 要誠實寫哪裡會煩、會不會緊張、有沒有血腥。
- hour：第一個小時會做什麼，20 到 70 字，不要透露劇情。mood：什麼時候適合玩，20 字以內。
- 不寫價格和特價，會變。遊玩時數查不到可靠來源就不寫。
