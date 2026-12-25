# 《異獸》守則

每天一種少見的生物。網頁自己照 `beasts.json` 的順序一天換一種，從 2026 年 12 月 25 日的第一種開始，排程只負責補存量。只改 `beasts.json`、`art/` 和 `photos/`。看過的會收進讀者自己裝置上的圖鑑，沒看的留剪影，之後可以補看。

## 步驟

1. 在 `beast/` 執行 `node check.js`，看存量剩幾天。寫「今天不用補」就結束。
2. 今天是星期五就先不補，留給《週讀》，星期六再補。存量剩 1 天以內例外。
3. 要補就一次補 14 種，**接在清單最後面**。不要插隊、不要改順序，也不要刪掉以前的，不然今天那種會跳掉。
4. 每一種先找照片和授權，再打開資料來源讀過，最後畫插圖。
5. 每寫好 3 種就執行 `node check.js`，通過後 `git add beasts.json art photos`，commit 訊息寫「異獸：加上某某」，push 到 main。
6. 用手機 390px 寬看新的幾種（網址後面加 `#slug`），確認照片沒切到頭、比大小和文字都正常。

## 選什麼

- 大家沒聽過、長相或行為很怪的真實動物。不選貓、蝴蝶、青蛙、貓熊、水熊蟲這類大家都熟的。
- 怪但不噁心，讀者可能邊吃早餐邊看。不選寄生蟲、大特寫的蟲、傷口、屍體，也不寫噁心的細節。
- 哺乳類、鳥、魚、海洋生物、爬蟲輪流，同一類不要連續三種。
- 中文名用台灣的叫法，避開手機可能沒有的罕用字。

## 照片

- 用維基共享資源的 CC0、公有領域、CC BY、CC BY-SA 照片，主體夠大。不用 AI 生成的圖。
- 授權和作者用這個網址查：`https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=size|extmetadata&iiextmetadatafilter=LicenseShortName|Artist&format=json&formatversion=2&titles=File:檔名`
- 用雲端瀏覽器開 `https://commons.wikimedia.org/wiki/Special:FilePath/檔名?width=1280`，再用 `browser_take_screenshot` 加 `save: true` 存下來。**一次只抓一張，每張中間等 20 秒**，太快會被擋。被擋就等幾分鐘，不要一直重試。
- 裁掉黑邊，長邊 1200 以內，存成 `photos/slug.jpg`，不超過 450KB。可能是標本的在 `photo.note` 寫清楚。
- 手機上照片會裁掉左右，用 `photo.focus`（0 最左，100 最右）讓頭留在畫面裡。

## 插圖

封面、圖鑑和剪影共用 `art/slug.svg`。照現有的風格畫：米白貼紙外框、黑色粗線、網點、全黑色塊，表情可愛。只用自己畫的形狀，不描照片，也不畫別人的角色。viewBox 貼齊圖案，四邊留 15。

## 欄位

- title：兩行，每行最多 9 個字，不要直接講出名字，讓人想翻開。
- lead：60 字以內，寫看到牠的第一印象。
- odd：一句話講最怪的事，34 字以內。why：解釋怎麼做到的，30 到 120 字。more：剛好 3 則，每則 44 字以內。
- cm：插圖整張圖的寬度大約幾公分，用來跟硬幣、手機或人比大小。站著的動物加 `tall: true`，cm 就代表高度。
- size、home、eat：體型、住哪裡、吃什麼。
- sources：至少一個，優先用動物園、博物館、保育單位和大學。每個數字都要在來源裡找得到。還沒有定論的寫「推測」。
