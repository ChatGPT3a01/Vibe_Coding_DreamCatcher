# Vibe Coding 捕夢網 v3.0

AI 驅動的提示詞生成系統 - 類別專屬提示詞 + AI 工具推薦

![Version](https://img.shields.io/badge/version-3.0.0-blue)
![Python](https://img.shields.io/badge/python-3.8+-green)
![License](https://img.shields.io/badge/license-個人學習使用-orange)

## 線上體驗 & 原始碼

| 項目 | 連結 |
|------|------|
| **線上版** | https://vibe-coding-gem.netlify.app/ |
| **GitHub** | https://github.com/ChatGPT3a01/Vibe_Coding_DreamCatcher |

> 線上版使用者需自行提供 OpenAI 或 Google Gemini API Key，費用由使用者自行承擔。

---

## 專案簡介

「Vibe Coding 捕夢網」是一個創新的 AI 提示詞生成系統，透過互動式介面協助使用者快速建立高品質的 Vibe Coding 風格提示詞。

v3.0 版本全新升級，提供 **10 種專案類別**，每個類別都有專屬的提示詞模板和 AI 工具推薦，讓生成的提示詞更加專業、結構化。

### v3.0 核心特色

- **10 種專案類別**：網頁應用、圖片生成、音樂創作、影片製作、互動簡報、GAS 專案、Line AI 機器人、遊戲開發、數據視覺化、其他專案
- **類別專屬提示詞**：每個類別有獨立的提示詞模板和輸出結構
- **AI 工具推薦**：根據專案類別推薦最適合的 AI 工具
- **動態表單切換**：選擇類別後自動切換對應的選項
- **多 AI 模型支援**：OpenAI (GPT-5.6 Terra、GPT-5.6 Terra、GPT-5.6 Terra) 和 Google Gemini (2.5 Flash、2.5 Pro)
- **科技藍紫色風格**：現代化設計，響應式介面

---

## 快速開始

### 方式一：線上版（推薦）

直接訪問 https://vibe-coding-gem.netlify.app/ 即可使用，無需安裝。

### 方式二：本地安裝

#### 系統需求

- Python 3.8 或更高版本
- pip（Python 套件管理工具）
- OpenAI API Key 或 Google AI Studio API Key

#### 安裝步驟

##### 1. 下載專案

```bash
git clone https://github.com/ChatGPT3a01/Vibe_Coding_DreamCatcher.git
cd Vibe_Coding_DreamCatcher
```

#### 2. 建立虛擬環境

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

#### 3. 安裝相依套件

```bash
pip install -r requirements.txt
```

#### 4. 設定環境變數（可選）

```bash
# 複製環境變數範例檔案
copy .env.example .env

# 編輯 .env 檔案，填入您的 API Keys（可選）
# 也可以直接在網頁介面輸入 API Key
```

#### 5. 啟動系統

```bash
python app.py
```

系統啟動後，開啟瀏覽器訪問：**http://127.0.0.1:5006**

---

## 10 種專案類別

### 網頁應用
適用於前端網頁、全端應用、SPA 等專案
- 推薦工具：Claude Code、Cursor、Windsurf、Bolt.new

### 圖片生成
適用於 AI 繪圖、圖片轉換、風格化等專案
- 推薦工具：Midjourney、DALL-E 3、Leonardo.ai、Ideogram

### 音樂創作
適用於 AI 作曲、歌曲生成、音效製作等專案
- 推薦工具：Suno、Udio、AIVA、Loudly

### 影片製作
適用於 AI 影片生成、動畫製作、特效合成等專案
- 推薦工具：Runway、Pika、Kling AI、Veo 2

### 互動簡報
適用於 AI 簡報生成、視覺化報告等專案
- 推薦工具：Gamma、Beautiful.ai、Tome、Canva

### GAS 專案
適用於 Google Apps Script、Google 服務整合專案
- 推薦工具：Claude Code、Google Apps Script Editor

### Line AI 機器人
適用於 Line 聊天機器人、客服系統等專案
- 推薦工具：Claude Code、Cursor、Dify、Coze

### 遊戲開發
適用於網頁遊戲、手機遊戲、互動體驗等專案
- 推薦工具：Claude Code、Unity、Cursor

### 數據視覺化
適用於圖表生成、數據分析、Dashboard 等專案
- 推薦工具：Claude Code、Tableau、Observable

### 其他專案
適用於無法歸類的特殊專案
- 推薦工具：Manus、Felo、Perplexity

---

## 使用指南

### 步驟 1：選擇專案類別
從 10 種類別中選擇最符合您需求的類型

### 步驟 2：選擇對應選項
系統會自動切換為該類別的專屬選項：
- 網頁應用：技術堆疊（HTML、CSS、React 等）
- 圖片生成：風格與用途（寫實、動漫、商業等）
- 音樂創作：音樂風格（流行、古典、電子等）
- 影片製作：影片類型（廣告、MV、動畫等）
- 其他類別各有對應選項

### 步驟 3：描述專案主題
清楚描述您想建立的專案

### 步驟 4：說明開發流程（選填）
描述預期的開發步驟或特殊需求

### 步驟 5：選擇 AI 模型並輸入 API Key

### 步驟 6：生成提示詞
系統會生成類別專屬的結構化提示詞

### 步驟 7：查看 AI 工具推薦
結果頁面會顯示該類別推薦的 AI 工具

---

## API Key 取得方式

### OpenAI API Key
1. 前往 [OpenAI Platform](https://platform.openai.com/api-keys)
2. 登入或註冊帳號
3. 點擊「Create new secret key」
4. 複製生成的 API Key

### Google AI Studio API Key
1. 前往 [Google AI Studio](https://aistudio.google.com/app/apikey)
2. 使用 Google 帳號登入
3. 點擊「Get API Key」或「Create API Key」
4. 複製生成的 API Key

---

## 專案結構

```
Vibe_Coding捕夢網/
├── app.py                    # Flask 主程式 (v3.0)
├── requirements.txt          # Python 套件需求
├── config.json              # 系統設定
├── .env.example             # 環境變數範例
├── .gitignore               # Git 忽略檔案
├── README.md                # 專案說明文件
│
├── templates/               # HTML 模板
│   ├── index.html          # 主頁面 (v3.0 更新)
│   ├── admin_login.html    # 管理員登入頁
│   └── admin_dashboard.html # 管理控制台
│
├── static/                  # 靜態資源
│   ├── css/
│   │   └── style.css       # 樣式表 (v3.0 更新)
│   └── js/
│       └── script.js       # JavaScript (v3.0 更新)
│
└── netlify/                 # Netlify 部署版本
    ├── public/             # 靜態網站
    ├── functions/          # Serverless 函數
    ├── netlify.toml        # Netlify 配置
    └── README.md           # Netlify 版說明
```

---

## Netlify 部署

專案包含完整的 Netlify 部署檔案，請參考 `netlify/README.md` 了解詳細部署步驟。

### 快速部署
1. 將 `netlify` 資料夾內容上傳到 GitHub
2. 在 Netlify 連接該 Repository
3. 自動部署完成

---

## 技術架構

### 後端技術
- **Flask 3.0+**：Python Web 框架
- **OpenAI API 2.0+**：OpenAI Python SDK
- **Google Generative AI**：Google Gemini 模型支援
- **Python-dotenv**：環境變數管理

### 前端技術
- **HTML5**：語義化標籤
- **CSS3**：科技藍紫色風格
- **JavaScript (ES6+)**：原生 JavaScript

---

## 注意事項

1. **API Key 安全**：請勿將 API Key 上傳到公開平台
2. **使用額度**：AI API 調用會消耗額度，請注意帳戶餘額
3. **網路連線**：系統需要網路連線才能調用 AI 服務
4. **瀏覽器相容**：建議使用 Chrome、Firefox、Edge 等現代瀏覽器

---

## 更新日誌

### v3.0.0 (2025-01-29)
- **類別專屬提示詞**：10 種類別各有專屬模板
- **AI 工具推薦**：根據類別推薦最適合的工具
- **動態表單**：選擇類別自動切換對應選項
- **新增類別**：圖片生成、GAS 專案、Line AI 機器人
- **2025 AI 工具**：更新最新 AI 工具推薦（Manus、Felo、Kling 等）
- **精簡架構**：移除冗餘文件，統一文檔

### v2.0.0 (2025-01-15)
- 科技藍紫色風格設計
- 管理後台功能
- Google 整合支援
- 完整教學系統

### v1.0.0 (2025-01-10)
- 初始版本發布

---

## 作者資訊

**曾慶良 (阿亮老師)**
- 組織：3A科技研究室
- 用途：提供個人學習使用

---

## 授權說明

© 2025 曾慶良 (阿亮老師) - 3A科技研究室

**使用條款**：
- ✅ 提供個人學習使用
- ❌ 嚴禁營利用途
- ❌ 未經授權不得商業使用

---

**Keep Vibing, Keep Coding!**
