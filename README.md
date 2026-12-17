# ref-hub

個人靜態參考網站集合，透過單一子網域（如 `ref.asjijiasdecree.com`）集中託管於 GitHub Pages。

## 目錄結構

- `index.html`：首頁索引
- `control-tutorial/`：PSU 數位電源自動控制實戰指南
- `skin-care/`：男性臉部保養完全指南
- `2026-kyoto-trip/`：酷企鵝京都一日手冊
- `xp10t-toast-guide/`：Sharp AX-XP10T 水波爐・柔軟濕潤全麥吐司新手指南
- `kartrider-guide/`：跑跑卡丁車經典 PC 版技巧圖鑑、按鍵節奏練習器與 Three.js 3D 模擬場

## 新增其他靜態網站的方式

1. 在根目錄建立新的子資料夾（例如 `my-note/`），放入 `index.html` 與相關靜態資源。
2. 確認子網站內部的資源引用使用**相對路徑**（如 `./style.css`；若使用 Vite 打包請設定 `base: './'`）。
3. 在根目錄的 `index.html` 加上一張卡片連結至 `./my-note/`。
4. Commit 並 Push 至 `main` 分支即可自動更新。
