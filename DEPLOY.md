# Money 加韓圜＋WOWPASS — 人手部署清單

次序唔可以調轉：**後端先，前端後**。調轉做，韓圜紀錄會被舊後端拒絕，離線佇列會丟棄。

## 第一步：後端 Apps Script（先做）

1. 開正式試算表嘅 Apps Script 編輯器（擴充功能 → Apps Script）。
2. 將 `apps-script/Code.production.gs` 嘅全部內容，貼入去取代原本嘅 Code.gs（全選刪除，再貼上）。
3. 部署 → 管理部署 → 編輯（鉛筆）→ 版本揀「新版本」→ 部署。**保持同一個部署、同一條 URL**，唔好開新部署。
4. （可選，建議先試）測試表就用 `apps-script/Code.tester.gs`，同樣貼入測試專案再重新部署。

試算表本身唔使改：唔使加分頁、唔使改表結構。韓圜／WOWPASS 預算行同匯率行，後端會自己處理；舊日本紀錄原樣保留。

## 第二步：前端檔案（後端部署好先做）

將以下檔案上傳覆蓋你而家部署緊嘅位置（保持原本資料夾結構）：

- `index.html`
- `app.js`
- `styles.css`
- `embedded-icons.js`（新，韓圜／WOWPASS／T-money 圖示內嵌版，唔使再上傳三張 PNG）

`dictionary/ui-strings.zh-Hant.json` 係文件同步，唔影響 app 運行，上唔上傳都得。

## 第三步：測試

1. 開 app，重新整理。標題應該變「旅行記帳」，幣別掣多咗韓圜圖同 WOWPASS 卡圖。
2. 記一筆韓圜現金支出（例如餐飲 ₩30,000 一人一半），睇總覽韓圜段同結算有冇出數。
3. 分類揀 WOWPASS 增值 ₩100,000，睇 WOWPASS 錢包餘額。
4. 用 WOWPASS 俾一筆，餘額應該扣減，韓圜「用咗」唔會重複計。
5. 撥去 T-money：交通分類＋WOWPASS 付款，描述寫「撥去 T-money」。
6. 改預算：每人韓圜預設 ₩1,000,000，匯率預設 0.0059（₩10,000 ≈ HK$59），可改。
7. 睇返舊日本紀錄同日圓結算，應該完全冇變。
8. 離線記一筆韓圜，返 online 等同步，紀錄唔應該消失。

## 注意

- 改動已推上 GitHub repo `tomchan212/money` main（後端＋前端＋字典＋本清單）。三張新圖示已內嵌喺 `embedded-icons.js`（base64 分段），唔使人手上傳 PNG 都出到圖；`icons/` 入面原圖只做後備。字體仍要用部署位置原本嘅 `fonts/CanvaHandwritingStyleTC.woff2`，唔好刪 fonts 資料夾。推上 GitHub 唔等於部署：live app 同 Apps Script 仍要照上面步驟人手處理。
- 圖示係跟返現有 `icons/jpy.png` 嘅做法用檔案引用，所以三張新圖一定要一齊上傳，唔好漏。
