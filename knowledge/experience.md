# 專案經驗

## 發布驗收：GitHub Pages

- 2026-12-31（UTC）確認 `Deploy NCKU campus to GitHub Pages` 最近兩次公開 workflow run 成功，線上網址 `https://yiqing705.github.io/NCKU_model/` 回應 HTTP 200。
- 公開 repo 的 GitHub Actions run 頁可在匿名 GitHub API 達速率限制時，檢查 run 結果、build/deploy 工作和 `github-pages` environment。Pages artifact 上傳步驟包含在綠色的 build 工作中；run 摘要的 artifact 計數可能顯示為空，不能單靠該計數判斷。
- 未登入時 Settings 頁和 Pages API 可能無法查看。成功的 `deploy-pages` job 代表 Actions 發布路徑可用，但不能讀取所有私有設定細節。
- **可用範圍：** 公開 GitHub repo、GitHub Actions workflow 與 Pages 靜態站的唯讀部署驗收。若要檢查頁面互動、登入限定的設定或變更發布設定，需另用瀏覽器／登入權限或本機瀏覽器驗收。
