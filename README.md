# 2020 總統大選「格鬥大會」開票網站

用 React 做的 2020 年台灣總統大選開票網站，以「格鬥大會」的搞笑風格介紹三位候選人，並用地圖和長條圖呈現各縣市、鄉鎮的得票結果。

🔗 **線上 Demo：** https://jinee5232.github.io/React_ElectionResults_Website/

> 本網站為個人練習作品，內容帶有娛樂與諷刺性質，與任何政黨、候選人或官方單位無關。

## 功能

- **首頁輪播**：候選人卡片輪播（Swiper 卡片效果），點卡片可開啟候選人介紹。
- **候選人介紹彈窗**：學經歷、語錄、「戰力指數」；支援 Esc 關閉與鍵盤操作。
- **開票地圖**
  - 切換三位候選人的得票分布地圖（plotDB 嵌入）
  - 點地圖或用下拉選單選縣市、鄉鎮，右側列表與左下方統計同步更新
  - 得票數、得票率全部由開票資料即時計算
- **字體大小**：4 段縮放，會記住上次的設定
- **分享**：Facebook、X、LINE、噗浪；Instagram 與手機使用系統分享選單或複製網址
- **RWD**：支援手機、平板與桌機

## 技術

| 用途 | 套件 |
|---|---|
| 框架 | React 18、Vite 5 |
| 路由 | React Router 6（HashRouter，適用 GitHub Pages） |
| 輪播 | Swiper 11 |
| SVG 元件 | vite-plugin-svgr |
| 地圖 | plotDB（iframe，以 `postMessage` 雙向溝通） |
| 部署 | GitHub Actions → GitHub Pages |

## 專案結構

```
src/
├── data/
│   ├── candidates.js   # 候選人資料：名字、顏色、學經歷、語錄、圖片
│   └── votes.js        # 開票資料的計算：全國／縣市總計、得票率
├── assets/json/
│   └── area_vote.json  # 各縣市、鄉鎮得票數
├── components/         # Header、Footer、輪播、介紹彈窗、開票列表
├── pages/              # 首頁、開票地圖頁
├── utils/              # 分享、無障礙（鍵盤操作）小工具
└── styles/
```

### 修改候選人語錄

語錄放在 [`src/data/candidates.js`](src/data/candidates.js)，用 `{{顏色:文字}}` 標出要強調的字：

```js
"「貨賣得出去，人跟錢進得來，高雄{{blue:發大財}}！」"
```

可用的顏色：`green`、`blue`、`red`、`orange`。

## 本機開發

需要 Node.js 20 以上。

```bash
npm install
npm run dev      # 開發伺服器
npm run lint     # 程式碼檢查
npm run build    # 打包到 dist/
npm run preview  # 預覽打包結果
```

推送到 `main` 分支後，GitHub Actions 會自動打包並部署到 `gh-pages` 分支。

## 資料來源

- 開票資料：[政府資料開放平台](https://data.gov.tw/)（中央選舉委員會 2020 年總統副總統選舉結果）
- 得票分布地圖：[plotDB](https://plotdb.io/)
