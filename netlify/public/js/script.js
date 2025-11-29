// Vibe Coding 捕夢網 v3.0 - Netlify 版 JavaScript
// 作者：阿亮老師（3A科技研究室）
// 版本：3.0.0 - 類別專屬提示詞 + AI 工具推薦

document.addEventListener('DOMContentLoaded', function() {
    // 獲取 DOM 元素
    const form = document.getElementById('promptForm');
    const aiProviderSelect = document.getElementById('ai_provider');
    const openaiModels = document.getElementById('openai_models');
    const googleModels = document.getElementById('google_models');
    const generateBtn = document.getElementById('generateBtn');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const resultSection = document.getElementById('resultSection');
    const resultContent = document.getElementById('resultContent');
    const copyBtn = document.getElementById('copyBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const newPromptBtn = document.getElementById('newPromptBtn');
    const aiToolsGrid = document.getElementById('aiToolsGrid');
    const step2Title = document.getElementById('step2Title');

    // 類別對應的選項組和標題
    const categoryConfig = {
        '網頁應用': { optionsId: 'techOptions', title: '選擇技術堆疊' },
        '圖片生成': { optionsId: 'imageOptions', title: '選擇風格與用途' },
        '音樂創作': { optionsId: 'musicOptions', title: '選擇音樂風格' },
        '影片製作': { optionsId: 'videoOptions', title: '選擇影片類型' },
        '互動簡報': { optionsId: 'slideOptions', title: '選擇簡報類型' },
        'GAS 專案': { optionsId: 'gasOptions', title: '選擇整合服務' },
        'Line AI 機器人': { optionsId: 'techOptions', title: '選擇技術堆疊' },
        '遊戲開發': { optionsId: 'techOptions', title: '選擇技術堆疊' },
        '數據視覺化': { optionsId: 'techOptions', title: '選擇技術堆疊' },
        '其他專案': { optionsId: 'techOptions', title: '選擇相關技術/風格' }
    };

    // 監聽專案類型變更
    document.querySelectorAll('input[name="project_type"]').forEach(radio => {
        radio.addEventListener('change', function() {
            updateStep2Options(this.value);
        });
    });

    // 更新步驟 2 的選項
    function updateStep2Options(projectType) {
        const config = categoryConfig[projectType] || categoryConfig['其他專案'];

        // 隱藏所有選項組
        document.querySelectorAll('.options-group').forEach(group => {
            group.style.display = 'none';
        });

        // 顯示對應的選項組
        const targetOptions = document.getElementById(config.optionsId);
        if (targetOptions) {
            targetOptions.style.display = 'block';
        }

        // 更新標題
        if (step2Title) {
            step2Title.textContent = config.title;
        }

        // 清除之前的選擇
        document.querySelectorAll('input[name="technologies"]').forEach(checkbox => {
            checkbox.checked = false;
        });
    }

    // 快速選擇技術堆疊
    const techPresets = {
        'web-basic': ['HTML', 'CSS', 'JavaScript'],
        'web-advanced': ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js'],
        'ai-chatbot': ['Python', 'Flask', 'OpenAI API'],
        'line-bot': ['Python', 'Flask', 'Line Bot API', 'OpenAI API']
    };

    document.querySelectorAll('.quick-select-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const preset = this.dataset.preset;
            const technologies = techPresets[preset];

            if (!technologies) return;

            // 先取消所有選項
            document.querySelectorAll('#techOptions input[name="technologies"]').forEach(checkbox => {
                checkbox.checked = false;
            });

            // 勾選預設的技術
            technologies.forEach(tech => {
                const checkbox = document.querySelector(`#techOptions input[name="technologies"][value="${tech}"]`);
                if (checkbox) {
                    checkbox.checked = true;
                }
            });

            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);

            showNotification(`已選擇：${technologies.join('、')}`, 'success');
        });
    });

    // AI 提供者切換
    aiProviderSelect.addEventListener('change', function() {
        if (this.value === 'openai') {
            openaiModels.style.display = 'block';
            googleModels.style.display = 'none';
        } else {
            openaiModels.style.display = 'none';
            googleModels.style.display = 'block';
        }
    });

    // 表單提交
    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        const formData = new FormData(form);
        const aiProvider = formData.get('ai_provider');

        let aiModel;
        if (aiProvider === 'openai') {
            aiModel = document.getElementById('openai_model').value;
        } else if (aiProvider === 'google') {
            aiModel = document.getElementById('google_model').value;
        }

        const data = {
            project_type: formData.get('project_type'),
            technologies: formData.getAll('technologies'),
            theme: formData.get('theme'),
            workflow: formData.get('workflow'),
            ai_provider: aiProvider,
            ai_model: aiModel,
            api_key: formData.get('api_key')
        };

        // 驗證必填欄位
        if (!data.project_type) {
            showNotification('請選擇專案類型', 'error');
            return;
        }

        if (!data.theme.trim()) {
            showNotification('請輸入專案主題', 'error');
            return;
        }

        if (!data.api_key.trim()) {
            showNotification('請輸入 API Key', 'error');
            return;
        }

        loadingOverlay.style.display = 'flex';
        generateBtn.disabled = true;

        try {
            const response = await fetch('/.netlify/functions/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            loadingOverlay.style.display = 'none';
            generateBtn.disabled = false;

            if (!response.ok) {
                const errorText = await response.text();
                showNotification(`請求失敗 (${response.status})`, 'error');
                return;
            }

            const result = await response.json();

            if (result.success) {
                displayResult(result.prompt, result.metadata, result.ai_tools);
                showNotification('提示詞生成成功！', 'success');

                setTimeout(() => {
                    resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 300);
            } else {
                showNotification(`生成失敗：${result.error || '未知錯誤'}`, 'error');
            }
        } catch (error) {
            loadingOverlay.style.display = 'none';
            generateBtn.disabled = false;
            showNotification(`發生錯誤：${error.message}`, 'error');
            console.error('Error:', error);
        }
    });

    // 顯示結果
    function displayResult(prompt, metadata, aiTools) {
        resultContent.textContent = prompt;
        resultSection.style.display = 'block';

        // 更新結果圖示
        const resultIcon = document.getElementById('resultIcon');
        if (resultIcon && metadata.category_icon) {
            resultIcon.textContent = metadata.category_icon;
        }

        // 顯示 AI 工具推薦
        if (aiTools && aiTools.length > 0 && aiToolsGrid) {
            aiToolsGrid.innerHTML = aiTools.map(tool => `
                <a href="${tool.url}" target="_blank" class="ai-tool-card">
                    <div class="ai-tool-name">${tool.name}</div>
                    <div class="ai-tool-desc">${tool.desc}</div>
                </a>
            `).join('');
            document.getElementById('aiToolsSection').style.display = 'block';
        } else if (document.getElementById('aiToolsSection')) {
            document.getElementById('aiToolsSection').style.display = 'none';
        }

        resultSection.dataset.metadata = JSON.stringify(metadata);
        resultSection.dataset.aiTools = JSON.stringify(aiTools || []);
    }

    // 複製按鈕
    copyBtn.addEventListener('click', async function() {
        const text = resultContent.textContent;

        try {
            await navigator.clipboard.writeText(text);
            showNotification('已複製到剪貼簿！', 'success');

            const originalText = copyBtn.textContent;
            copyBtn.textContent = '✓ 已複製';
            setTimeout(() => {
                copyBtn.textContent = originalText;
            }, 2000);
        } catch (error) {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();

            try {
                document.execCommand('copy');
                showNotification('已複製到剪貼簿！', 'success');
            } catch (e) {
                showNotification('複製失敗，請手動複製', 'error');
            }

            document.body.removeChild(textarea);
        }
    });

    // 下載按鈕
    downloadBtn.addEventListener('click', function() {
        const text = resultContent.textContent;
        const metadata = JSON.parse(resultSection.dataset.metadata || '{}');

        const fileContent = `Vibe Coding 提示詞 v3.0
作者：阿亮老師（3A科技研究室）
生成時間：${new Date().toLocaleString('zh-TW')}

=== 專案資訊 ===
專案類型：${metadata.project_type || 'N/A'}
使用技術：${metadata.technologies ? metadata.technologies.join(', ') : 'N/A'}
主題：${metadata.theme || 'N/A'}
AI 模型：${metadata.ai_provider || 'N/A'} - ${metadata.ai_model || 'N/A'}

=== 生成的提示詞 ===

${text}

---
© 2025 曾慶良 (阿亮老師) - 3A科技研究室
提供個人學習，嚴禁營利用途
`;

        const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Vibe_Coding_提示詞_${new Date().getTime()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showNotification('檔案下載成功！', 'success');
    });

    // 建立新提示詞按鈕
    newPromptBtn.addEventListener('click', function() {
        resultSection.style.display = 'none';
        form.reset();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showNotification('已重置，可以建立新的提示詞', 'info');
    });

    // 通知訊息函數
    function showNotification(message, type = 'info') {
        const oldNotification = document.querySelector('.notification');
        if (oldNotification) oldNotification.remove();

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 25px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '600',
            zIndex: '10000',
            animation: 'slideInRight 0.3s ease',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
            maxWidth: '400px',
            wordWrap: 'break-word'
        });

        const colors = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#3b82f6'
        };
        notification.style.background = colors[type] || colors.info;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // 添加動畫樣式
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        .notification { transition: all 0.3s ease; }
        @media (max-width: 768px) {
            .notification { top: 10px; right: 10px; left: 10px; max-width: none; }
        }
    `;
    document.head.appendChild(style);

    console.log('%c🌟 Vibe Coding 捕夢網 v3.0 (Netlify版) 已載入', 'color: #6366f1; font-size: 16px; font-weight: bold');
});
