# RIFF 戰棋研究室 · S19

[開啟網站](https://amin089527.github.io/riff-tft-s19/)　·　[特性階梯](https://amin089527.github.io/riff-tft-s19/#ladder)　·　[轉陣助手](https://amin089527.github.io/riff-tft-s19/#pivot)　·　[英雄裝備](https://amin089527.github.io/riff-tft-s19/#champions)　·　[查看更新紀錄](https://github.com/Amin089527/riff-tft-s19/actions/workflows/publish.yml)

繁體中文的聯盟戰棋攻略站。訪客免登入，收藏、配陣條件和轉陣名單存在各自的瀏覽器。

開場拿到保鑣徽章時，進入「特性階梯」後選「載入保鑣轉職範例」。選擇人口和手上的英雄，查看達標需要的棋子。點英雄頭像可以看裝備與合成方式，再用「轉陣助手」確認後期該留誰、換誰。

## 運作方式

- GitHub Pages 只發布 public 目錄。GitHub Actions 在 main 變更時、手動啟動時及每天台北時間約 02:17、08:17、14:17、20:17 執行，排程可能延遲。公開專案若長期沒有活動，請確認 Actions 的排程仍在啟用中。
- 更新器透過 [OP.GG 官方 MCP](https://github.com/opgginc/opgg-mcp) 查詢版本陣容、英雄配裝及單件裝備。陣容須能核對版本、英雄和欄位。OP.GG 單件查詢未附版號時，另行比對英雄、場次、前四次數及吃雞次數。成功時標示「來源未標版號」與查詢時間，不將陣容的版號套用到裝備。
- 每次檢查陣容。同版裝備約每日重新整理一次，遇到新版則立即排入更新。每位英雄必須有至少三件可辨識成裝的前四率、吃雞率與正整數場次。優先反查各件裝備的英雄統計，若不支援才查詢英雄配裝。
- 陣容以完整辨認至少三套為門檻。不把整套出裝勝率當作單件勝率。單件場次可能重疊，統計無法證明因果。
- 陣容缺少版本、來源改變欄位、連線失敗或改到其他賽季時，保留可驗證的舊資料。內建攻略為 19.2b，包含站位、換牌、技能、特性和推薦出裝順序。新賽季需要另行更新英雄與特性圖鑑。
- 網站在開啟時讀取 api/current.json，開啟期間每 15 分鐘重讀。訪客按「重新讀取」只讀取已發布的資料，不會啟動外部抓取。
- 原始來源請見網站「資料來源與計算方式」。本專案為玩家製作，未獲 Riot Games、OP.GG 背書。

## 部署與驗收

1. 將此資料夾內容放在獨立 GitHub 公開儲存庫根目錄，預設分支使用 main，包含 .github/workflows/publish.yml。
2. 在 Settings 的 Pages 設定內，選擇以 GitHub Actions 發布。若初次建立尚未啟用 Pages，啟用後到 Actions 的 Publish RIFF 點 Run workflow。
3. 查看 Publish RIFF 執行摘要，確認部署網址、陣容版本、取得套數和英雄涵蓋數。發布成功只代表網頁已上線。若同步狀態為 network、schema、patch、coverage 或 unavailable，請查看上游回傳，頁面會清楚標示備份。
4. 進入網站測試英雄裝備、版本排行和特性階梯。預設不需要自行設定任何秘密金鑰。避免將權杖或登入資料放在專案。

## 本機驗證

使用 Node.js 22 或以上，不需要安裝額外套件。

- `node --test` 驗證轉換規則、更新流程和網頁功能。
- `node scripts/build.mjs` 核對圖片與英雄裝備資料。
- `node scripts/check.mjs` 連線測試 OP.GG。若無法同時核實陣容與單件資料，程式以非零狀態結束。
- `node scripts/pages.mjs` 產生靜態資料。只發布 public，不發布 .cache。
- `node server.mjs` 在本機開啟測試伺服器。預設網址為 http://127.0.0.1:8832/。

