# Vibe Coding 捕夢網 v3.0 - Netlify 版本

AI 驅動的提示詞生成系統 - Netlify Serverless 部署版
作者：曾慶良 (阿亮老師) - 3A科技研究室

## 線上體驗 & 原始碼

- **線上版**：https://vibe-coding-gem.netlify.app/
- **GitHub**：https://github.com/ChatGPT3a01/Vibe_Coding_DreamCatcher

---

## 專案簡介

這是 **Vibe Coding 捕夢網 v3.0** 的 Netlify 部署版本，使用純靜態網站 + Netlify Functions (Serverless) 架構。

### v3.0 新功能

- **10 種專案類別**：網頁應用、圖片生成、音樂創作、影片製作、互動簡報、GAS 專案、Line AI 機器人、遊戲開發、數據視覺化、其他專案
- **類別專屬提示詞**：每個類別有獨立的提示詞模板
- **AI 工具推薦**：根據類別推薦 2025 最新 AI 工具
- **動態表單切換**：選擇類別自動切換對應選項

### 主要特色

- 純靜態網站 - HTML/CSS/JavaScript
- Serverless Functions - Netlify Functions 處理 AI 請求
- 使用者自付費 - 使用者輸入自己的 API Key
- 科技藍紫色風格 - 現代化響應式設計
- 快速部署 - 一鍵部署，免費 HTTPS 和 CDN
- 安全設計 - API Key 不會被儲存

---

## 專案結構

```
netlify/
├── public/                    # 靜態網站資源
│   ├── index.html            # 主頁面 (v3.0)
│   ├── css/
│   │   └── style.css         # 樣式表
│   └── js/
│       └── script.js         # 前端 JavaScript (v3.0)
├── functions/                 # Netlify Functions
│   └── generate.js           # AI 提示詞生成函數 (v3.0)
├── netlify.toml              # Netlify 部署配置
├── package.json              # Node.js 依賴
├── .gitignore                # Git 忽略檔案
└── README.md                 # 本文件
```

---

## 部署到 Netlify

### 方法一：透過網頁界面（推薦）

#### 步驟 1：從 GitHub 複製專案

```bash
git clone https://github.com/ChatGPT3a01/Vibe_Coding_DreamCatcher.git
cd Vibe_Coding_DreamCatcher/netlify
```

或自行上傳到您的 GitHub：

```bash
cd netlify
git init
git add .
git commit -m "Vibe Coding v3.0 Netlify版"
git branch -M main
git remote add origin https://github.com/您的帳號/您的repo名稱.git
git push -u origin main
```

#### 步驟 2：連接 Netlify

1. 登入 [Netlify](https://app.netlify.com)
2. 點擊 **「Add new site」** → **「Import an existing project」**
3. 選擇 GitHub 並授權
4. 選擇你的 repository

#### 步驟 3：部署

1. Netlify 會自動偵測 `netlify.toml` 配置
2. 點擊 **「Deploy site」**
3. 等待約 30 秒完成部署
4. 獲得免費 `.netlify.app` 網址

### 方法二：使用 Netlify CLI

```bash
# 安裝 CLI
npm install -g netlify-cli

# 登入
netlify login

# 初始化（在 netlify 資料夾中）
cd netlify
netlify init

# 本地測試
netlify dev

# 部署
netlify deploy --prod
```

---

## 本地開發

### 安裝依賴

```bash
cd netlify
npm install
```

### 啟動開發伺服器

```bash
npm run dev
```

訪問 `http://localhost:8888` 測試

---

## 10 種專案類別

每個類別有專屬的提示詞模板和 AI 工具推薦：

| 類別 | 適用專案 | 推薦工具 |
|------|----------|----------|
| 網頁應用 | 前端、全端、SPA | Claude Code、Cursor、Bolt.new |
| 圖片生成 | AI 繪圖、風格化 | Midjourney、DALL-E 3、Leonardo.ai |
| 音樂創作 | AI 作曲、歌曲生成 | Suno、Udio、AIVA |
| 影片製作 | AI 影片、動畫 | Runway、Pika、Kling AI |
| 互動簡報 | AI 簡報生成 | Gamma、Beautiful.ai、Tome |
| GAS 專案 | Google Apps Script | Claude Code、GAS Editor |
| Line 機器人 | 聊天機器人 | Claude Code、Dify、Coze |
| 遊戲開發 | 網頁/手機遊戲 | Claude Code、Unity |
| 數據視覺化 | 圖表、Dashboard | Claude Code、Tableau |
| 其他專案 | 特殊專案 | Manus、Felo、Perplexity |

---

## API Key 說明

### 重要提醒

- 使用者需要自行提供 API Key
- API Key 不會被儲存，僅用於當次請求
- 所有 AI API 費用由使用者承擔

### 取得 API Key

#### OpenAI
1. 前往 [OpenAI Platform](https://platform.openai.com/api-keys)
2. 點擊「Create new secret key」
3. 複製 API Key

#### Google Gemini
1. 前往 [Google AI Studio](https://aistudio.google.com/app/apikey)
2. 點擊「Get API Key」
3. 複製 API Key

---

## 費用說明

### 部署費用

Netlify 免費方案包含：
- 每月 100GB 流量
- 125,000 次 Serverless Function 請求
- 免費 HTTPS 和 CDN

### AI API 費用（使用者自付）

- **GPT-5.6 Terra**: ~$0.005/1K tokens
- **GPT-5.6 Luna**: ~$0.0005/1K tokens
- **Gemini Flash**: 免費層級每分鐘 15 次
- **Gemini Pro**: 前 50 次請求/天免費

---

## 常見問題

### 生成失敗
- 檢查 API Key 是否正確
- 確認 API 帳戶有足夠額度
- 查看 Netlify Functions 日誌

### API Key 無效
- OpenAI Key 應以 `sk-` 開頭
- Google Key 應以 `AIza` 開頭
- 確認沒有多餘空格

### 生成速度慢
- 高峰期 API 較慢，可切換 Google Gemini
- 簡化專案描述

---

## 授權說明

© 2025 曾慶良 (阿亮老師) - 3A科技研究室

- ✅ 提供個人學習使用
- ✅ 可自由修改和部署
- ❌ 嚴禁營利用途
- ❌ 禁止移除作者資訊

---

## 作者資訊

**曾慶良 (阿亮老師)**
3A科技研究室

---

**Keep Vibing, Keep Coding!**
