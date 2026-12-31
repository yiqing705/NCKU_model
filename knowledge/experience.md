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
