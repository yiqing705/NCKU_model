# 成大校園 3D 漫遊｜願景與路線圖

- 更新日期：2026-12-24
- GitHub 專案：[`yiqing705/NCKU_model`](https://github.com/yiqing705/NCKU_model)
- 目前主分支成大版本提交：`8c5e8b1`

## 願景

把這個從家齊高中模型 fork 出來的專案，逐步轉成國立成功大學的互動式 3D 校園漫遊。目標視覺參考使用者提供的[成大 3D 校園導覽影片](https://www.youtube.com/watch?v=2i8Ysi5h-Mo)：從空拍鳥瞰到步行視角都能看出成大校園的空間樣貌，包含建築群、榕園樹冠、道路、步道、植栽和校園地標。

長期目標是讓校園位置與建物資料有可靠來源，並逐步以實際建物輪廓、樓層高度和外觀特徵取代通用示意量體。使用者應能在瀏覽器中瀏覽八個校區、切換鳥瞰與步行、搜尋建物並前往指定地點；網站由 GitHub Actions 建置，透過 GitHub Pages 發布。

## 目前狀態

- 專案已同步到上游 `timcsy/CCSH_model` 的最新基底；原 fork 已改名為 `yiqing705/NCKU_model`，成大版本在其 `main` 分支。
- 入口已改為成大八校區漫遊：光復、成功、自強、成杏、力行、敬業、勝利、東寧。
- 目前場景是程序生成的示意模型。校區與建物清單參考成大校園圖和建物分布資料，但多數建物座標、足跡、尺寸、樓層和立面仍是估值，不能視為測繪成果。
- 已加入較豐富的建物立面、屋頂量體、翼樓、步道、綠地和樹冠；視覺仍未達到影片中的真實建築模型精度。
- GitHub Actions workflow 已存在於 `.github/workflows/pages.yml`：推送到 `main` 或手動啟動時，執行 `npm ci`、`npm run build:pages`，再上傳 `dist/` 並部署到 Pages。
- `npm run build:pages` 最近已成功；`dist/` 由 `scripts/package-pages.cjs` 產生，包含網頁入口、打包程式與 Three.js 授權檔。
- **線上發布已確認。** 2026-12-31（UTC）檢查 GitHub Actions 公開頁，最近兩次 Pages workflow 均成功；`https://yiqing705.github.io/NCKU_model/` 回應 HTTP 200。Settings 頁與 Pages API 受匿名存取限制，但成功部署證實 Actions 發布路徑已啟用。
- **GIS 來源查核受阻。** 2026-12-31（UTC）官方 GIS 網站在命令列和瀏覽器都連線逾時；校園圖與建物分布 PDF 回應 HTTP 403。已記錄於 `references/README.md` 和 `knowledge/decision.md`，來源及資料再發布權仍未確認。
- **互動與 Pages 檢查已更新。** 2026-12-31 推送後，Actions run #5 的 `build` 和 `deploy` 均成功；校區／建物定位測試在本機及部署前通過。

## 已完成

- [x] 同步上游 repo 更新，並保留成大工作版本。
- [x] 將入口與主建置流程切換至成大校園模型。
- [x] 建立八校區、建物名稱和榕園、成功湖、操場等地標資料。
- [x] 加入校區選擇、建物搜尋、樓名顯示、鳥瞰／步行切換和基本漫遊控制。
- [x] 改善程序生成建物與植栽的視覺細節。
- [x] 將原家齊高中建模文件封存到 `docs/legacy-ccsh/`，原始程式和舊資料仍保留在舊路徑。
- [x] 建立 GitHub Pages Actions workflow 和 `build:pages` 產物打包流程。
- [x] 成大版本已提交並推送到 GitHub：`8c5e8b1`。
- [x] 最近一次 `npm run build:pages` 成功。

## 路線圖

### 1. 確認 GitHub Pages 首次發布

- [x] 確認 GitHub Pages 可透過 **GitHub Actions** 發布。Settings 頁匿名存取受限；成功的 Pages deploy job 證實此發布路徑已啟用。
- [x] 在 **Actions** 頁籤執行 `Deploy NCKU campus to GitHub Pages`；如果 workflow 已自動執行，檢查最近一次 run。2026-12-31 查核時最近兩次 run 均成功。
- [x] 確認 build 與 deploy jobs 成功，並確認 deploy job 在 `github-pages` environment 執行。workflow 的 build 工作包含 Pages artifact 打包與上傳步驟。
- [x] 開啟預期網址 `https://yiqing705.github.io/NCKU_model/`，確認首頁、校區場景與操作控制可用；頁面回應 HTTP 200，校區按鈕可操作。
- [x] 將實際成功的 Pages URL 和查核日期補到 README 與本計畫。

### 2. 建立可靠的校園空間資料

- [ ] 盤點成大官方 GIS 的建物範圍圖、正射影像圖層，以及校方可公開使用的下載或服務介面。（官方 map.php 目前逾時，圖層清單尚未取得；見 `references/README.md`。）
- [ ] 確認每份資料的授權、來源、日期和可否隨網站發布；把來源與限制記錄在 `references/` 或資料說明文件。
- [ ] 以校區平面圖和 GIS 資料校正八校區相對位置、建物足跡、道路、步道和主要空地。
- [ ] 為主要建物補上可查證的樓層或高度資料；無法查證的欄位保留「估值」標記。
- [ ] 將地理資料整理成可維護的 JSON／GeoJSON，避免把名稱、座標與建模程式混在一起。

### 3. 提升建築與校園寫實度

- [ ] 先選光復校區與榕園作為示範區，依實際輪廓和位置重建，再擴展到其餘校區。
- [ ] 針對總圖書館、雲平大樓、成大醫院、成功湖周邊和歷史建築等地標，加入可辨認的屋頂、入口、樓層節奏與立面差異。
- [ ] 以實地照片、校方授權照片或可合法使用的影像作為立面參考；記錄每個模型的參考來源。
- [ ] 依影片和校園資料調整榕園樹冠、道路樹列、草地、步道、廣場與停車區的配置。
- [ ] 以鳥瞰和步行兩種視角檢視材質、光影、比例和樹木遮擋，反覆校正。
- [ ] 移除或明確標示尚未核實的程序生成量體，不把估值描述成真實測量資料。

### 4. 完成互動、效能與發布驗收

- [x] 修正校區按鈕及目的地下拉選單的鳥瞰定位：所選校區／建物會置中取景；`npm test` 已通過定位互動檢查。
- [x] 選取建物後，步行起點會避開建物碰撞範圍並朝向建物；自動檢查確認可以移動。
- [x] 初次切換到步行時也會把預設位置移至可行走點；回歸檢查確認初始起點可移動。
- [x] 在手機寬度下顯示方向鍵，觸控方向鍵可移動；Playwright 行動版檢查通過。
- [x] 鳥瞰斜視／正俯視切換與視窗大小改變會更新標籤取景；角度、尺寸變化的自動檢查通過。
- [ ] 校正其餘步行碰撞、相機角度和行動裝置適配。
- [x] 靜態鳥瞰時只在視角、取景範圍或視窗大小改變後重新計算 DOM 標籤位置；測試確認未變動的影格不再寫入標籤樣式。
- [x] 靜止鳥瞰不再持續排繪圖影格；初次載入、角度／取景／視窗改變時單次更新，步行模式才持續繪製；自動檢查確認靜止時沒有下一影格。
- [ ] 控制大型場景的繪製成本；確保低規格筆電與手機仍可載入及操作。
- [x] 為成大入口的校區／建物定位加入自動化檢查，GitHub Actions 在 Pages artifact 上傳與部署前執行；本機 `npm test` 和 run #5 均成功。
- [ ] 確認 Pages 使用 `dist/` artifact 發布，避免把本機依賴或未打包原始資料當成網站根目錄。
- [x] 推送本次互動修正後檢查 Actions run #5，`build`／測試和 `deploy` 均成功。後續每次推送 `main` 仍需檢查 run，重大版本再從 Pages 網址驗收。

## GitHub Actions 與 Pages 發布流程

1. 修改原始碼或校園資料後，在本機執行 `npm run build:pages`，確認 `dist/` 可產生。
2. 將變更推送到 `main`；workflow 會安裝依賴、建置並上傳 `dist/` artifact。
3. 部署 job 將 artifact 發布到 GitHub Pages。也可從 GitHub Actions 手動執行 workflow。
4. 在 Actions run 和 Pages 網址檢查部署結果。部署失敗時先查看 build／deploy job log，再修正 workflow 或建置產物。

最近查核：2026-12-31（UTC），Actions run 成功，Pages 網址回應 HTTP 200。

本機常用命令：

```sh
npm ci
npm run build:pages
```

## 重要資料來源與限制

- [成大校園平面圖 PDF](https://adms-acad.ncku.edu.tw/var/file/44/1044/img/4427/118862549.pdf)：校區相對位置和建物名稱參考。
- [成大建築物單位分布表 PDF](https://secr.ncku.edu.tw/var/file/24/1024/img/117/m847.pdf#page=15)：建物名稱參考。
- [成大 GIS 地圖](https://nckumap.ncku.edu.tw/map.php)：可進一步確認建物範圍圖與正射影像圖層；目前尚未成功取用其資料。
- [成大 3D 校園導覽影片](https://www.youtube.com/watch?v=2i8Ysi5h-Mo)：寫實度與空拍視覺參考。

官方平面圖和建物名單本身不能提供所有建物的精確足跡、高度、材質或外觀。要達到影片中的寫實程度，仍需 GIS／測量資料、合適的影像參考和逐區校正。
