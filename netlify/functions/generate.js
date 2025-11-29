/**
 * Vibe Coding 捕夢網 v3.0 - Netlify Function
 * 作者：阿亮老師（3A科技研究室）
 * 功能：處理 AI 提示詞生成請求（類別專屬提示詞 + AI 工具推薦）
 */

const https = require('https');

// ===== 類別專屬配置 =====
const CATEGORY_CONFIG = {
    "網頁應用": {
        "name": "網頁應用",
        "icon": "🌐",
        "ai_tools": [
            {"name": "Claude Code", "desc": "程式碼生成與重構", "url": "https://claude.ai"},
            {"name": "Cursor", "desc": "AI 程式碼編輯器", "url": "https://cursor.sh"},
            {"name": "Bolt.new", "desc": "一鍵生成全端網頁", "url": "https://bolt.new"},
            {"name": "v0.dev", "desc": "Vercel UI 生成器", "url": "https://v0.dev"},
            {"name": "Lovable", "desc": "網頁應用生成", "url": "https://lovable.dev"},
            {"name": "Manus", "desc": "通用 AI Agent", "url": "https://manus.ai"}
        ],
        "output_structure": ["專案概述", "技術架構", "功能清單", "實作步驟", "AI 提示詞"]
    },
    "音樂創作": {
        "name": "音樂創作",
        "icon": "🎵",
        "ai_tools": [
            {"name": "Suno", "desc": "詞曲創作，自訂歌詞", "url": "https://suno.ai"},
            {"name": "Udio", "desc": "音質優秀，風格多元", "url": "https://udio.com"},
            {"name": "Stable Audio", "desc": "背景音樂生成", "url": "https://stableaudio.com"}
        ],
        "output_structure": ["創作概念", "風格與編曲設定", "歌詞參考", "AI 提示詞"]
    },
    "影片製作": {
        "name": "影片製作",
        "icon": "🎬",
        "ai_tools": [
            {"name": "Runway", "desc": "專業影片生成 Gen-3", "url": "https://runwayml.com"},
            {"name": "Pika", "desc": "簡單易用，特效多樣", "url": "https://pika.art"},
            {"name": "Kling（可靈）", "desc": "效果媲美 Sora", "url": "https://kling.kuaishou.com"},
            {"name": "Veo", "desc": "Google 最新影片生成", "url": "https://deepmind.google/veo"},
            {"name": "Hailuo", "desc": "免費生成，效果不錯", "url": "https://hailuoai.video"},
            {"name": "Vidu", "desc": "清華大學開發，10秒生成", "url": "https://www.vidu.io"}
        ],
        "output_structure": ["創意概念", "分鏡描述", "視覺風格設定", "AI 提示詞"]
    },
    "圖片生成": {
        "name": "圖片生成",
        "icon": "🖼️",
        "ai_tools": [
            {"name": "Midjourney", "desc": "藝術風格最強", "url": "https://midjourney.com"},
            {"name": "DALL-E 3", "desc": "OpenAI 最新版", "url": "https://openai.com/dall-e-3"},
            {"name": "Gemini Pro", "desc": "圖片理解與生成", "url": "https://gemini.google.com"},
            {"name": "Ideogram", "desc": "文字生成效果佳", "url": "https://ideogram.ai"},
            {"name": "Stable Diffusion", "desc": "開源可本地運行", "url": "https://stability.ai"}
        ],
        "output_structure": ["主題概念", "風格設定", "構圖元素", "AI 提示詞（中英對照）"]
    },
    "GAS 專案": {
        "name": "GAS 專案",
        "icon": "📋",
        "ai_tools": [
            {"name": "Claude", "desc": "程式碼生成首選", "url": "https://claude.ai"},
            {"name": "ChatGPT", "desc": "OpenAI 對話模型", "url": "https://chat.openai.com"},
            {"name": "Gemini", "desc": "Google AI 助手", "url": "https://gemini.google.com"}
        ],
        "output_structure": ["需求說明", "觸發設定", "功能邏輯", "程式碼框架"]
    },
    "Line AI 機器人": {
        "name": "Line AI 機器人",
        "icon": "🤖",
        "ai_tools": [
            {"name": "Claude Code", "desc": "程式碼生成與重構", "url": "https://claude.ai"},
            {"name": "Cursor", "desc": "AI 程式碼編輯器", "url": "https://cursor.sh"}
        ],
        "output_structure": ["功能規劃", "對話流程", "API 整合說明", "部署步驟"]
    },
    "互動簡報": {
        "name": "互動簡報",
        "icon": "📊",
        "ai_tools": [
            {"name": "Manus", "desc": "簡報自動生成", "url": "https://manus.ai"},
            {"name": "Felo", "desc": "簡報製作與心智圖", "url": "https://felo.ai"},
            {"name": "Gamma", "desc": "AI 簡報設計", "url": "https://gamma.app"}
        ],
        "output_structure": ["簡報主題", "大綱架構", "視覺風格", "互動元素", "AI 提示詞"]
    },
    "遊戲開發": {
        "name": "遊戲開發",
        "icon": "🎮",
        "ai_tools": [
            {"name": "Claude Code", "desc": "遊戲邏輯開發", "url": "https://claude.ai"},
            {"name": "Cursor", "desc": "AI 程式碼編輯器", "url": "https://cursor.sh"},
            {"name": "Midjourney", "desc": "遊戲美術素材", "url": "https://midjourney.com"}
        ],
        "output_structure": ["遊戲概念", "玩法機制", "技術架構", "美術風格", "實作步驟"]
    },
    "數據視覺化": {
        "name": "數據視覺化",
        "icon": "📈",
        "ai_tools": [
            {"name": "Claude", "desc": "數據分析與視覺化", "url": "https://claude.ai"},
            {"name": "Felo", "desc": "資料搜尋與圖表", "url": "https://felo.ai"}
        ],
        "output_structure": ["數據需求", "圖表類型", "互動功能", "實作步驟"]
    },
    "其他專案": {
        "name": "其他專案",
        "icon": "✨",
        "ai_tools": [
            {"name": "Manus", "desc": "通用 AI Agent", "url": "https://manus.ai"},
            {"name": "Felo", "desc": "多語言 AI 搜尋", "url": "https://felo.ai"},
            {"name": "Claude", "desc": "通用 AI 助手", "url": "https://claude.ai"}
        ],
        "output_structure": ["專案概述", "功能需求", "實作步驟", "AI 提示詞"]
    }
};

// 取得類別專屬系統提示詞
function getCategorySystemPrompt(projectType) {
    const basePrompt = `你是一位專業的提示詞工程師，擅長撰寫結構清晰、可直接使用的提示詞。
你的輸出必須：
1. 結構分明，使用標題分隔各區塊
2. 內容精確，可直接複製使用
3. 針對該類別的 AI 工具優化
4. 使用繁體中文`;

    const categoryPrompts = {
        "網頁應用": basePrompt + "\n\n你專精於網頁開發提示詞，了解前後端技術、框架選擇、部署流程。輸出應包含完整的技術架構和可執行的程式碼提示。",
        "音樂創作": basePrompt + "\n\n你專精於 AI 音樂生成提示詞（Suno、Udio 等）。了解音樂風格、節奏、情緒描述的最佳實踐。輸出應包含可直接貼入 AI 音樂工具的提示詞。",
        "影片製作": basePrompt + "\n\n你專精於 AI 影片生成提示詞（Runway、Pika、Kling 等）。了解鏡頭語言、視覺風格、動態描述的技巧。輸出應包含詳細的分鏡描述和可直接使用的提示詞。",
        "圖片生成": basePrompt + "\n\n你專精於 AI 圖片生成提示詞（Midjourney、DALL-E、Stable Diffusion 等）。了解構圖、風格、光影、細節描述的技巧。輸出應包含中英對照的提示詞，可直接複製使用。",
        "GAS 專案": basePrompt + "\n\n你專精於 Google Apps Script 開發。了解 GAS 的 API、觸發器、與 Google 服務的整合。輸出應包含完整的程式碼結構和功能邏輯。",
        "Line AI 機器人": basePrompt + "\n\n你專精於 Line Bot 開發和 AI 整合。了解 Line Messaging API、Webhook、對話流程設計。輸出應包含完整的架構說明和部署步驟。",
        "互動簡報": basePrompt + "\n\n你專精於互動簡報設計。了解視覺設計原則、資訊架構、互動元素。輸出應包含簡報大綱和可用於 AI 簡報工具的提示詞。",
        "遊戲開發": basePrompt + "\n\n你專精於遊戲設計和開發。了解遊戲機制、玩家體驗、技術實現。輸出應包含遊戲設計文檔和實作步驟。",
        "數據視覺化": basePrompt + "\n\n你專精於數據視覺化設計。了解圖表類型選擇、互動設計、資料呈現最佳實踐。輸出應包含視覺化需求和實作建議。"
    };

    return categoryPrompts[projectType] || basePrompt;
}

// 取得類別專屬使用者提示詞
function getCategoryUserPrompt(projectType, theme, workflow, technologies, outputStructure) {
    const structureText = outputStructure.map((item, i) => `## ${i + 1}. ${item}`).join('\n');
    const techList = technologies && technologies.length > 0 ? technologies.join('、') : '未指定';
    const workflowText = workflow || '未提供';

    const categoryTemplates = {
        "網頁應用": `請為以下網頁專案生成完整的 Vibe Coding 提示詞：

專案主題：${theme}
使用技術：${techList}
使用者操作流程：${workflowText}

請依照以下結構輸出（每個區塊都要有內容）：

${structureText}

注意：
- AI 提示詞區塊請提供可直接貼入 Claude/Cursor/Bolt.new 等工具的完整提示詞
- 技術架構要具體說明前後端分工
- 功能清單要條列式呈現`,

        "音樂創作": `請為以下音樂創作專案生成 AI 音樂提示詞：

創作主題：${theme}
風格偏好：${techList}
其他需求：${workflowText}

請依照以下結構輸出：

${structureText}

注意：
- AI 提示詞區塊請提供可直接貼入 Suno/Udio 的完整提示詞
- 包含英文版提示詞（音樂 AI 效果較佳）
- 如有歌詞需求，提供歌詞參考`,

        "影片製作": `請為以下影片專案生成 AI 影片提示詞：

影片主題：${theme}
風格偏好：${techList}
劇情/內容描述：${workflowText}

請依照以下結構輸出：

${structureText}

注意：
- AI 提示詞區塊請提供可直接貼入 Runway/Pika/Kling 的完整提示詞
- 分鏡描述要具體（鏡頭角度、動作、時長）
- 提供中英對照的提示詞`,

        "圖片生成": `請為以下圖片生成需求提供 AI 繪圖提示詞：

圖片主題：${theme}
風格偏好：${techList}
其他細節：${workflowText}

請依照以下結構輸出：

${structureText}

注意：
- AI 提示詞必須提供中英對照版本
- 英文提示詞要包含：主題、風格、構圖、光影、細節等描述
- 可直接貼入 Midjourney/DALL-E/Stable Diffusion 使用`,

        "GAS 專案": `請為以下 Google Apps Script 專案生成開發提示詞：

專案需求：${theme}
整合服務：${techList}
功能流程：${workflowText}

請依照以下結構輸出：

${structureText}

注意：
- 程式碼框架要包含完整的 GAS 程式碼結構
- 說明觸發器設定方式
- 提供可直接複製使用的程式碼範例`,

        "Line AI 機器人": `請為以下 Line Bot 專案生成開發提示詞：

機器人功能：${theme}
技術選擇：${techList}
對話場景：${workflowText}

請依照以下結構輸出：

${structureText}

注意：
- 對話流程要包含使用者與機器人的對話範例
- API 整合說明要具體
- 部署步驟要包含平台選擇（如 Render、Railway）`,

        "互動簡報": `請為以下互動簡報專案生成設計提示詞：

簡報主題：${theme}
風格偏好：${techList}
呈現需求：${workflowText}

請依照以下結構輸出：

${structureText}

注意：
- 大綱架構要條列各頁內容重點
- 互動元素要具體說明互動方式
- AI 提示詞可用於 Manus/Felo/Gamma 等工具`
    };

    // 預設模板
    const defaultTemplate = `請為以下專案生成完整的 Vibe Coding 提示詞：

專案類型：${projectType}
專案主題：${theme}
相關技術/風格：${techList}
詳細描述：${workflowText}

請依照以下結構輸出：

${structureText}

注意：
- 每個區塊都要有具體內容
- AI 提示詞要可直接複製使用
- 使用繁體中文`;

    return categoryTemplates[projectType] || defaultTemplate;
}

// 調用 OpenAI API
async function callOpenAI(apiKey, model, systemPrompt, userPrompt) {
    return new Promise((resolve, reject) => {
        const requestBody = {
            model: model,
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
            ],
            temperature: 0.7,
            max_tokens: 4000
        };

        const data = Buffer.from(JSON.stringify(requestBody), 'utf-8');

        const options = {
            hostname: 'api.openai.com',
            path: '/v1/chat/completions',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Authorization': `Bearer ${apiKey}`,
                'Content-Length': data.length
            }
        };

        const req = https.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => { body += chunk; });
            res.on('end', () => {
                try {
                    const response = JSON.parse(body);
                    if (response.error) {
                        reject(new Error(response.error.message || 'OpenAI API 錯誤'));
                    } else if (response.choices && response.choices[0]) {
                        resolve(response.choices[0].message.content);
                    } else {
                        reject(new Error('無效的 API 回應'));
                    }
                } catch (error) {
                    reject(new Error('解析 API 回應失敗'));
                }
            });
        });

        req.on('error', (error) => reject(error));
        req.write(data);
        req.end();
    });
}

// 調用 Google Gemini API
async function callGemini(apiKey, model, systemPrompt, userPrompt) {
    return new Promise((resolve, reject) => {
        const fullPrompt = systemPrompt + "\n\n" + userPrompt;

        const requestBody = {
            contents: [{ parts: [{ text: fullPrompt }] }],
            generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 4000
            }
        };

        const data = Buffer.from(JSON.stringify(requestBody), 'utf-8');

        const options = {
            hostname: 'generativelanguage.googleapis.com',
            path: `/v1beta/models/${model}:generateContent?key=${apiKey}`,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Content-Length': data.length
            }
        };

        const req = https.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => { body += chunk; });
            res.on('end', () => {
                try {
                    const response = JSON.parse(body);
                    if (response.error) {
                        reject(new Error(response.error.message || 'Gemini API 錯誤'));
                    } else if (response.candidates && response.candidates[0]?.content?.parts?.[0]) {
                        resolve(response.candidates[0].content.parts[0].text);
                    } else {
                        reject(new Error('無效的 API 回應'));
                    }
                } catch (error) {
                    reject(new Error('解析 API 回應失敗'));
                }
            });
        });

        req.on('error', (error) => reject(error));
        req.write(data);
        req.end();
    });
}

// Netlify Function Handler
exports.handler = async (event, context) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Content-Type': 'application/json'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            headers,
            body: JSON.stringify({ success: false, error: '只接受 POST 請求' })
        };
    }

    try {
        const data = JSON.parse(event.body);
        const { project_type, technologies, theme, workflow, ai_provider, ai_model, api_key } = data;

        if (!project_type || !theme || !ai_provider || !ai_model || !api_key) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ success: false, error: '缺少必要參數' })
            };
        }

        // 取得類別配置
        const categoryConfig = CATEGORY_CONFIG[project_type] || CATEGORY_CONFIG["其他專案"];
        const outputStructure = categoryConfig.output_structure;
        const aiTools = categoryConfig.ai_tools;

        // 建立類別專屬提示詞
        const systemPrompt = getCategorySystemPrompt(project_type);
        const userPrompt = getCategoryUserPrompt(project_type, theme, workflow, technologies, outputStructure);

        // 調用 AI API
        let generatedPrompt;
        if (ai_provider === 'openai') {
            generatedPrompt = await callOpenAI(api_key, ai_model, systemPrompt, userPrompt);
        } else if (ai_provider === 'google') {
            generatedPrompt = await callGemini(api_key, ai_model, systemPrompt, userPrompt);
        } else {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ success: false, error: '不支援的 AI 提供者' })
            };
        }

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                prompt: generatedPrompt,
                ai_tools: aiTools,
                output_structure: outputStructure,
                metadata: {
                    project_type,
                    technologies,
                    theme,
                    ai_provider,
                    ai_model,
                    category_icon: categoryConfig.icon,
                    generated_at: new Date().toISOString()
                }
            })
        };

    } catch (error) {
        console.error('生成錯誤:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                success: false,
                error: error.message || '生成提示詞失敗'
            })
        };
    }
};
