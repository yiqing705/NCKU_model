# 專案經驗

## 發布驗收：GitHub Pages

- 2026-12-31（UTC）確認 `Deploy NCKU campus to GitHub Pages` 最近兩次公開 workflow run 成功，線上網址 `https://yiqing705.github.io/NCKU_model/` 回應 HTTP 200。
- 公開 repo 的 GitHub Actions run 頁可在匿名 GitHub API 達速率限制時，檢查 run 結果、build/deploy 工作和 `github-pages` environment。Pages artifact 上傳步驟包含在綠色的 build 工作中；run 摘要的 artifact 計數可能顯示為空，不能單靠該計數判斷。
- 未登入時 Settings 頁和 Pages API 可能無法查看。成功的 `deploy-pages` job 代表 Actions 發布路徑可用，但不能讀取所有私有設定細節。
- **可用範圍：** 公開 GitHub repo、GitHub Actions workflow 與 Pages 靜態站的唯讀部署驗收。若要檢查頁面互動、登入限定的設定或變更發布設定，需另用瀏覽器／登入權限或本機瀏覽器驗收。

## 外部 GIS 來源查核

- 2026-12-31（UTC）從命令列與瀏覽器開啟成大 GIS `map.php` 均連線逾時；校園圖及建物分布 PDF 在命令列回應 HTTP 403。repo 的 `references/` 目前只有空目錄標記，沒有 GIS 檔案。
- HTTP 403 或連線逾時只能描述當次網路結果，不能證明資料是否開放或有無再發布授權；JSON 內的來源名稱和日期也不等於授權聲明。
- `.gitignore` 原本排除整個 `references/`，會連可追蹤的來源文件一起忽略。放行 `references/README.md`、繼續忽略素材子目錄，可記錄來源而不把待核准影像納入版本控制。
- **可用範圍：** 評估外部 GIS 是否可達和建立資料來源紀錄。遇到無法取用的來源時保留待查狀態，不推測圖層內容或授權；先維持既有示意資料，待可取得來源及授權後再做幾何校正。

## 校區與建物定位

- `src/ncku.js` 的校區按鈕和目的地下拉原本只更新透視相機，但鳥瞰模式每幀都改用另一台全校相機，因此選擇後畫面沒有聚焦。讓兩種控制共用鳥瞰焦點與範圍，回到步行時保留所選目的地作為起點。
- 以 Playwright 手動推進 animation frame，再檢查校區／建物標籤位置，可在不依賴時間等待的情況驗證取景。`npm run build:pages` 和 `npm test` 通過；新測試同時涵蓋按鈕、下拉搜尋及步行／鳥瞰切換。
- 鳥瞰定位點及原本的初始步行位置都可能落在建物碰撞範圍內，不能直接當步行相機起點。以碰撞資料向外掃描最近的可行走點，並讓行進方向朝向所選建物；回歸測試分別從初始起點及建物定位按前進鍵並確認場景畫面有移動。
- 既有 `tests/verify.cjs` 等測試仍針對封存家齊高中場景；目前執行會在 `tick is not defined` 中止。把它們保留在 `npm run test:legacy`，讓 `npm test` 對準目前成大入口。
- **可用範圍：** Three.js 場景以獨立相機呈現鳥瞰／步行時，測試所有定位控制是否共用正確的視角焦點；為 fork 專案建立測試前，先確認預設測試實際對應哪個入口。
- 以 390×844、啟用觸控的 Playwright viewport 檢查手機版方向鍵，並在按住控制時手動推進影格；畫面有移動才算完成操作驗證。
- **可用範圍：** 有 CSS touch breakpoint 或螢幕方向鍵的網頁遊戲／3D 漫遊；需同時驗證控制項可見和按住期間真的送出移動輸入。

## 鳥瞰標籤效能

- 鳥瞰相機在沒有使用者操作時固定不動，但原本每一影格仍會重投影所有道路、校區、地標和建物標籤並改寫 CSS 位置。加上 dirty flag 後，只在首次載入、切換角度／取景或視窗尺寸變更時更新。
- `tests/ncku-navigation-test.cjs` 以 `MutationObserver` 確認相機未變動的影格不會再修改標籤樣式；`npm test` 通過。此改動減少固定視角下的 DOM 工作，不代表已完成整體 GPU 或低規格裝置效能驗收。
- 角度切換和視窗尺寸變更都必須標記鳥瞰相機為 dirty；測試時要手動推進 animation frame，並觀察標籤的 style 變更，才能確認取景被重新計算。
- 鳥瞰場景靜止時可停止 `requestAnimationFrame` 迴圈，並讓模式切換、校區／建物定位、相機角度和視窗 resize 各自喚醒一次繪製；步行輸入仍需要持續迴圈。測試可檢查靜止鳥瞰沒有待執行影格，再觸發每一種喚醒來源。
- **可用範圍：** 不含動畫的互動 3D 場景，以事件喚醒靜態視角的繪製，降低閒置時 GPU／CPU 工作；加入動畫、拖曳鳥瞰或即時時間效果時需恢復對應的持續更新。
- **可用範圍：** 靜態相機畫面中的 DOM 疊加層或標籤。新增會移動相機的手勢或動畫時，需確保對應事件會標記投影快取為過期。
