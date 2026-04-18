# 🧠 11歲智力潛能評測系統

包含 Claude AI 評分的完整 IQ 測驗網站。

## 功能特色

- 15 道題目，涵蓋 5 大維度：邏輯推理、數列規律、語言類比、空間思維、開放思維
- 客觀題自動評分（選擇題 + 填空題）
- 開放題由 Claude AI 評分並給予個人化評語
- 完整評測報告：IQ估算、各維度分析、題目回顧
- 精緻介面設計，適合兒童使用

## 快速開始

### 1. 安裝依賴套件

```bash
npm install
```

### 2. 設定 API 金鑰

將 Anthropic API 金鑰設為環境變數：

**macOS / Linux：**
```bash
export ANTHROPIC_API_KEY=sk-ant-你的金鑰
```

**Windows（命令提示字元）：**
```cmd
set ANTHROPIC_API_KEY=sk-ant-你的金鑰
```

**Windows（PowerShell）：**
```powershell
$env:ANTHROPIC_API_KEY="sk-ant-你的金鑰"
```

> 取得 API 金鑰：https://console.anthropic.com

### 3. 啟動伺服器

```bash
npm start
```

### 4. 開啟網站

瀏覽器前往：http://localhost:3000

## 專案結構

```
iq-test/
├── index.html     # 前端介面（測驗 + 結果頁）
├── server.js      # Node.js 後端（保護 API 金鑰 + AI 評分）
├── package.json   # 專案設定
└── README.md      # 說明文件
```

## 部署到 Vercel（免費）

1. 安裝 Vercel CLI：`npm i -g vercel`
2. 在專案目錄執行：`vercel`
3. 在 Vercel 控制台設定環境變數 `ANTHROPIC_API_KEY`

## 自訂題目

編輯 `index.html` 中的 `QUESTIONS` 陣列：

```js
{
  id: 1,
  type: 'choice',       // 'choice' | 'fill' | 'open'
  category: '邏輯推理',
  text: '題目文字',
  options: ['A','B','C','D'],  // 僅 choice 題需要
  answer: 1,            // choice: 選項索引；fill: 正確答案字串
  points: 6             // 配分
}
```

## 注意事項

- 本測驗僅供參考，不構成正式心理評估
- API 金鑰請勿公開或提交至版本控制（加入 .gitignore）
- 建議在生產環境加入 rate limiting 防止 API 濫用
