# 國立成功大學全校區漫遊

以成大校區平面圖和校園空拍／導覽影像為參考的互動 3D 示意模型。入口頁呈現成大在臺南的八個校區，可鳥瞰、步行和依名稱定位建物。

線上體驗：[https://yiqing705.github.io/NCKU_model/](https://yiqing705.github.io/NCKU_model/)（2026-12-31 查核可連線）

## 校區與內容

目前收錄光復、成功、自強、成杏、力行、敬業、勝利、東寧校區。校區相對位置依[成大校區平面圖](https://adms-acad.ncku.edu.tw/var/file/44/1044/img/4427/118862549.pdf)整理；主要建物名稱參考[成大建築物單位分佈表](https://secr.ncku.edu.tw/var/file/24/1024/img/117/m847.pdf#page=15)；榕園、成功湖、操場等景觀參照平面圖和[成大校園 4K 導覽](https://youtu.be/sl3tC0zGYlI)。各校區內的建物方塊位置為示意排布。

校區圖標示的是校區分佈和建物名稱，沒有提供所有建物的實測足跡、尺寸或樓層數。模型中的建物方塊、細節和高度因此是示意估值。榕園的大榕樹與成功湖已作為可辨識地標呈現。

## 操作

- WASD 或方向鍵移動，拖曳畫面環顧，Shift 快走。
- 按 M 或「回到步行」／「全校鳥瞰」切換步行與全校視角。
- 用左側選單或校區按鈕定位校區和建物。
- 「顯示樓名」可在鳥瞰時顯示完整建物標籤。
- 右上角小圖顯示校區分佈。

## 開發

| 路徑 | 用途 |
| --- | --- |
| `index.html` | 離線與線上入口 |
| `data/ncku-campus.json` | 八校區、建物名稱與景觀地標 |
| `src/ncku.js` | Three.js 場景、建物示意量體和漫遊控制 |
| `campus.js` | 打包後供入口頁載入 |
| `docs/legacy-ccsh/` | 原始家齊高中建模紀錄封存 |

安裝 Node.js 後執行 `npm ci`、`npm test` 和 `npm run build`。`npm test` 驗證成大校區與建物定位。家齊高中舊測試保留在 `npm run test:legacy`，但目前測試頁與入口已分流，舊測試需修復測試頁後才能使用。用 Chrome 開啟 `index.html` 可離線瀏覽。

原先家齊高中模型的程式與資料仍留在 `src/main.js` 和舊 `data/` 檔案中，入口建置已改用 `src/ncku.js` 與 `data/ncku-campus.json`。
