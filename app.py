"""
Vibe Coding 捕夢網 - AI 提示詞生成系統 (Enhanced Version)
作者：阿亮老師（3A科技研究室）
版本：3.0.0
描述：協助使用者生成完整的 Vibe Coding 提示詞專案
新增：類別專屬提示詞模板、AI 工具推薦、系統化輸出
"""

from flask import Flask, render_template, request, jsonify, session, redirect, url_for
import os
import json
import datetime
from dotenv import load_dotenv
import google.generativeai as genai
from openai import OpenAI
import requests
from functools import wraps

# 載入環境變數
load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv('SECRET_KEY', 'vibe-coding-dreamcatcher-2025')

# 管理員帳號密碼
ADMIN_USERNAME = os.getenv('ADMIN_USERNAME', 'admin')
ADMIN_PASSWORD = os.getenv('ADMIN_PASSWORD', 'admin123')

# ===== 類別專屬配置 =====
CATEGORY_CONFIG = {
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
        "icon": "📊",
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
}

# 初始化 AI 客戶端
openai_client = None
gemini_model = None

# 系統設定（從管理介面設定）
system_config = {
    'google_sheet_url': '',
    'google_form_url': '',
    'gas_web_app_url': '',
    'openai_api_key': '',
    'google_api_key': '',
    'default_ai_provider': 'google',
    'default_openai_model': 'gpt-5.6-terra',
    'default_google_model': 'gemini-3.5-flash',
    'line_channel_access_token': '',
    'line_channel_secret': ''
}

def login_required(f):
    """登入驗證裝飾器"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'logged_in' not in session:
            return redirect(url_for('admin_login'))
        return f(*args, **kwargs)
    return decorated_function

def get_category_system_prompt(project_type):
    """根據類別返回專屬的系統提示詞"""

    base_prompt = """你是一位專業的提示詞工程師，擅長撰寫結構清晰、可直接使用的提示詞。
你的輸出必須：
1. 結構分明，使用標題分隔各區塊
2. 內容精確，可直接複製使用
3. 針對該類別的 AI 工具優化
4. 使用繁體中文"""

    category_prompts = {
        "網頁應用": base_prompt + """

你專精於網頁開發提示詞，了解前後端技術、框架選擇、部署流程。
輸出應包含完整的技術架構和可執行的程式碼提示。""",

        "音樂創作": base_prompt + """

你專精於 AI 音樂生成提示詞（Suno、Udio 等）。
了解音樂風格、節奏、情緒描述的最佳實踐。
輸出應包含可直接貼入 AI 音樂工具的提示詞。""",

        "影片製作": base_prompt + """

你專精於 AI 影片生成提示詞（Runway、Pika、Kling 等）。
了解鏡頭語言、視覺風格、動態描述的技巧。
輸出應包含詳細的分鏡描述和可直接使用的提示詞。""",

        "圖片生成": base_prompt + """

你專精於 AI 圖片生成提示詞（Midjourney、DALL-E、Stable Diffusion 等）。
了解構圖、風格、光影、細節描述的技巧。
輸出應包含中英對照的提示詞，可直接複製使用。""",

        "GAS 專案": base_prompt + """

你專精於 Google Apps Script 開發。
了解 GAS 的 API、觸發器、與 Google 服務的整合。
輸出應包含完整的程式碼結構和功能邏輯。""",

        "Line AI 機器人": base_prompt + """

你專精於 Line Bot 開發和 AI 整合。
了解 Line Messaging API、Webhook、對話流程設計。
輸出應包含完整的架構說明和部署步驟。""",

        "互動簡報": base_prompt + """

你專精於互動簡報設計。
了解視覺設計原則、資訊架構、互動元素。
輸出應包含簡報大綱和可用於 AI 簡報工具的提示詞。""",

        "遊戲開發": base_prompt + """

你專精於遊戲設計和開發。
了解遊戲機制、玩家體驗、技術實現。
輸出應包含遊戲設計文檔和實作步驟。""",

        "數據視覺化": base_prompt + """

你專精於數據視覺化設計。
了解圖表類型選擇、互動設計、資料呈現最佳實踐。
輸出應包含視覺化需求和實作建議。"""
    }

    return category_prompts.get(project_type, base_prompt)


def get_category_user_prompt(project_type, theme, workflow, technologies, output_structure):
    """根據類別生成專屬的使用者提示詞"""

    # 建立輸出結構描述
    structure_text = "\n".join([f"## {i+1}. {item}" for i, item in enumerate(output_structure)])

    category_templates = {
        "網頁應用": f"""請為以下網頁專案生成完整的 Vibe Coding 提示詞：

專案主題：{theme}
使用技術：{', '.join(technologies) if technologies else '未指定'}
使用者操作流程：{workflow if workflow else '未提供'}

請依照以下結構輸出（每個區塊都要有內容）：

{structure_text}

注意：
- AI 提示詞區塊請提供可直接貼入 Claude/Cursor/Bolt.new 等工具的完整提示詞
- 技術架構要具體說明前後端分工
- 功能清單要條列式呈現""",

        "音樂創作": f"""請為以下音樂創作專案生成 AI 音樂提示詞：

創作主題：{theme}
風格偏好：{', '.join(technologies) if technologies else '未指定'}
其他需求：{workflow if workflow else '未提供'}

請依照以下結構輸出：

{structure_text}

注意：
- AI 提示詞區塊請提供可直接貼入 Suno/Udio 的完整提示詞
- 包含英文版提示詞（音樂 AI 效果較佳）
- 如有歌詞需求，提供歌詞參考""",

        "影片製作": f"""請為以下影片專案生成 AI 影片提示詞：

影片主題：{theme}
風格偏好：{', '.join(technologies) if technologies else '未指定'}
劇情/內容描述：{workflow if workflow else '未提供'}

請依照以下結構輸出：

{structure_text}

注意：
- AI 提示詞區塊請提供可直接貼入 Runway/Pika/Kling 的完整提示詞
- 分鏡描述要具體（鏡頭角度、動作、時長）
- 提供中英對照的提示詞""",

        "圖片生成": f"""請為以下圖片生成需求提供 AI 繪圖提示詞：

圖片主題：{theme}
風格偏好：{', '.join(technologies) if technologies else '未指定'}
其他細節：{workflow if workflow else '未提供'}

請依照以下結構輸出：

{structure_text}

注意：
- AI 提示詞必須提供中英對照版本
- 英文提示詞要包含：主題、風格、構圖、光影、細節等描述
- 可直接貼入 Midjourney/DALL-E/Stable Diffusion 使用""",

        "GAS 專案": f"""請為以下 Google Apps Script 專案生成開發提示詞：

專案需求：{theme}
整合服務：{', '.join(technologies) if technologies else '未指定'}
功能流程：{workflow if workflow else '未提供'}

請依照以下結構輸出：

{structure_text}

注意：
- 程式碼框架要包含完整的 GAS 程式碼結構
- 說明觸發器設定方式
- 提供可直接複製使用的程式碼範例""",

        "Line AI 機器人": f"""請為以下 Line Bot 專案生成開發提示詞：

機器人功能：{theme}
技術選擇：{', '.join(technologies) if technologies else '未指定'}
對話場景：{workflow if workflow else '未提供'}

請依照以下結構輸出：

{structure_text}

注意：
- 對話流程要包含使用者與機器人的對話範例
- API 整合說明要具體
- 部署步驟要包含平台選擇（如 Render、Railway）""",

        "互動簡報": f"""請為以下互動簡報專案生成設計提示詞：

簡報主題：{theme}
風格偏好：{', '.join(technologies) if technologies else '未指定'}
呈現需求：{workflow if workflow else '未提供'}

請依照以下結構輸出：

{structure_text}

注意：
- 大綱架構要條列各頁內容重點
- 互動元素要具體說明互動方式
- AI 提示詞可用於 Manus/Felo/Gamma 等工具"""
    }

    # 預設模板
    default_template = f"""請為以下專案生成完整的 Vibe Coding 提示詞：

專案類型：{project_type}
專案主題：{theme}
相關技術/風格：{', '.join(technologies) if technologies else '未指定'}
詳細描述：{workflow if workflow else '未提供'}

請依照以下結構輸出：

{structure_text}

注意：
- 每個區塊都要有具體內容
- AI 提示詞要可直接複製使用
- 使用繁體中文"""

    return category_templates.get(project_type, default_template)


def init_ai_clients(openai_key=None, google_key=None, model_name='gemini-3.5-flash'):
    """初始化 AI 客戶端"""
    global openai_client, gemini_model

    if openai_key:
        openai_client = OpenAI(api_key=openai_key)
    elif system_config.get('openai_api_key'):
        openai_client = OpenAI(api_key=system_config['openai_api_key'])
    elif os.getenv('OPENAI_API_KEY'):
        openai_client = OpenAI(api_key=os.getenv('OPENAI_API_KEY'))

    if google_key:
        genai.configure(api_key=google_key)
        gemini_model = genai.GenerativeModel(model_name)
    elif system_config.get('google_api_key'):
        genai.configure(api_key=system_config['google_api_key'])
        gemini_model = genai.GenerativeModel(model_name)
    elif os.getenv('GOOGLE_API_KEY'):
        genai.configure(api_key=os.getenv('GOOGLE_API_KEY'))
        gemini_model = genai.GenerativeModel(model_name)

def save_to_google_form(data):
    """儲存資料到 Google 表單"""
    try:
        if not system_config.get('google_form_url'):
            return False

        # Google 表單的 POST URL
        form_url = system_config['google_form_url']

        # 構建表單資料
        form_data = {
            'entry.1': data.get('project_type', ''),
            'entry.2': ', '.join(data.get('technologies', [])),
            'entry.3': data.get('theme', ''),
            'entry.4': data.get('workflow', ''),
            'entry.5': data.get('ai_provider', ''),
            'entry.6': data.get('ai_model', ''),
            'entry.7': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        }

        response = requests.post(form_url, data=form_data, timeout=5)
        return response.status_code == 200
    except Exception as e:
        print(f"儲存到 Google 表單失敗: {e}")
        return False

@app.route('/')
def index():
    """主頁面"""
    return render_template('index.html')

@app.route('/admin/login')
def admin_login():
    """管理員登入頁面"""
    return render_template('admin_login.html')

@app.route('/admin/auth', methods=['POST'])
def admin_auth():
    """管理員驗證"""
    data = request.json
    username = data.get('username', '')
    password = data.get('password', '')

    if username == ADMIN_USERNAME and password == ADMIN_PASSWORD:
        session['logged_in'] = True
        session['username'] = username
        return jsonify({'success': True})
    else:
        return jsonify({'success': False, 'error': '帳號或密碼錯誤'})

@app.route('/admin/logout')
def admin_logout():
    """管理員登出"""
    session.clear()
    return redirect(url_for('index'))

@app.route('/admin/dashboard')
@login_required
def admin_dashboard():
    """管理員控制台"""
    return render_template('admin_dashboard.html', config=system_config)

@app.route('/admin/config', methods=['GET', 'POST'])
@login_required
def admin_config():
    """取得或更新系統設定"""
    if request.method == 'POST':
        data = request.json
        system_config.update({
            'google_sheet_url': data.get('google_sheet_url', ''),
            'google_form_url': data.get('google_form_url', ''),
            'gas_web_app_url': data.get('gas_web_app_url', ''),
            'openai_api_key': data.get('openai_api_key', ''),
            'google_api_key': data.get('google_api_key', ''),
            'default_ai_provider': data.get('default_ai_provider', 'openai'),
            'default_openai_model': data.get('default_openai_model', 'gpt-5.6-terra'),
            'default_google_model': data.get('default_google_model', 'gemini-3.5-flash'),
            'line_channel_access_token': data.get('line_channel_access_token', ''),
            'line_channel_secret': data.get('line_channel_secret', '')
        })

        # 儲存到檔案
        try:
            with open('config.json', 'w', encoding='utf-8') as f:
                json.dump(system_config, f, ensure_ascii=False, indent=2)
        except Exception as e:
            print(f"儲存設定失敗: {e}")

        return jsonify({'success': True, 'message': '設定已更新'})
    else:
        return jsonify(system_config)

@app.route('/generate', methods=['POST'])
def generate_prompt():
    """生成 Vibe Coding 提示詞"""
    try:
        data = request.json

        # 取得使用者輸入
        project_type = data.get('project_type', '')
        technologies = data.get('technologies', [])
        theme = data.get('theme', '')
        workflow = data.get('workflow', '')

        # 從管理後台設定讀取預設的 AI 提供者和模型
        ai_provider = system_config.get('default_ai_provider', 'openai')

        if ai_provider == 'openai':
            ai_model = system_config.get('default_openai_model', 'gpt-5.6-terra')
        else:
            ai_model = system_config.get('default_google_model', 'gemini-3.5-flash')

        # 初始化 AI 客戶端（使用系統設定的 API Key）
        if ai_provider == 'openai':
            init_ai_clients(openai_key=system_config.get('openai_api_key'))
        else:
            init_ai_clients(google_key=system_config.get('google_api_key'), model_name=ai_model)

        # 取得類別配置
        category_config = CATEGORY_CONFIG.get(project_type, CATEGORY_CONFIG["其他專案"])
        output_structure = category_config.get("output_structure", ["專案概述", "功能需求", "實作步驟"])
        ai_tools = category_config.get("ai_tools", [])

        # 建立類別專屬的提示詞模板
        system_prompt = get_category_system_prompt(project_type)
        user_prompt = get_category_user_prompt(project_type, theme, workflow, technologies, output_structure)

        # 根據選擇的 AI 提供者生成回應
        if ai_provider == 'openai':
            if not openai_client:
                return jsonify({
                    'success': False,
                    'error': '請在管理後台設定 OpenAI API Key'
                })

            response = openai_client.chat.completions.create(
                model=ai_model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                temperature=0.7,
                max_tokens=4000
            )

            generated_prompt = response.choices[0].message.content

        else:  # Google AI
            if not gemini_model:
                return jsonify({
                    'success': False,
                    'error': '請在管理後台設定 Google AI API Key'
                })

            full_prompt = f"{system_prompt}\n\n{user_prompt}"
            response = gemini_model.generate_content(full_prompt)
            generated_prompt = response.text

        # 儲存記錄到 Google 表單
        record_data = {
            'project_type': project_type,
            'technologies': technologies,
            'theme': theme,
            'workflow': workflow,
            'ai_provider': ai_provider,
            'ai_model': ai_model
        }
        save_to_google_form(record_data)

        return jsonify({
            'success': True,
            'prompt': generated_prompt,
            'ai_tools': ai_tools,
            'output_structure': output_structure,
            'metadata': {
                'project_type': project_type,
                'technologies': technologies,
                'theme': theme,
                'ai_provider': ai_provider,
                'ai_model': ai_model,
                'category_icon': category_config.get('icon', '✨')
            }
        })

    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        })

@app.route('/query', methods=['POST'])
def query_prompts():
    """查詢歷史提示詞（透過 GAS）"""
    try:
        if not system_config.get('gas_web_app_url'):
            return jsonify({
                'success': False,
                'error': '未設定 GAS Web App URL'
            })

        data = request.json
        keyword = data.get('keyword', '')

        # 調用 GAS API
        response = requests.get(
            system_config['gas_web_app_url'],
            params={'action': 'query', 'keyword': keyword},
            timeout=10
        )

        if response.status_code == 200:
            return jsonify({
                'success': True,
                'results': response.json()
            })
        else:
            return jsonify({
                'success': False,
                'error': 'GAS API 調用失敗'
            })

    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        })

@app.route('/health')
def health_check():
    """健康檢查"""
    return jsonify({
        'status': 'healthy',
        'service': 'Vibe Coding 捕夢網',
        'version': '3.0.0'
    })

@app.route('/api/categories')
def get_categories():
    """取得所有類別配置"""
    return jsonify(CATEGORY_CONFIG)

# 啟動時載入設定
try:
    if os.path.exists('config.json'):
        with open('config.json', 'r', encoding='utf-8') as f:
            system_config.update(json.load(f))
except Exception as e:
    print(f"載入設定失敗: {e}")

if __name__ == '__main__':
    # 啟動 Flask 應用程式
    print("=" * 60)
    print("🌟 Vibe Coding 捕夢網 v3.0 正在啟動...")
    print("=" * 60)
    print("📍 地端網址：http://127.0.0.1:5006")
    print("📍 網路網址：http://localhost:5006")
    print("📍 管理後台：http://127.0.0.1:5006/admin/login")
    print("=" * 60)
    print("💡 作者：阿亮老師（3A科技研究室）")
    print("💡 版本：3.0.0 (類別專屬提示詞 + AI 工具推薦)")
    print("💡 管理帳號：admin / admin123")
    print("=" * 60)

    app.run(host='0.0.0.0', port=5006, debug=True)
