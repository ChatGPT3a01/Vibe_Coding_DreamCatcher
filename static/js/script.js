// Vibe Coding 捕夢網 v3.0 - JavaScript 主程式
// 作者：阿亮老師（3A科技研究室）
// 版本：3.0.0 - 類別專屬提示詞 + AI 工具推薦

document.addEventListener('DOMContentLoaded', function() {
    // 獲取 DOM 元素
    const form = document.getElementById('promptForm');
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
        'data-viz': ['Python', 'JavaScript', 'Google Sheets'],
        'line-bot': ['Python', 'Flask', 'Line Bot API', 'OpenAI API']
    };

    // 初始化快速選擇按鈕
    function initQuickSelectButtons() {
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

                // 視覺回饋
                this.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    this.style.transform = 'scale(1)';
                }, 150);

                showNotification(`已選擇：${technologies.join('、')}`, 'success');
            });
        });
    }

    initQuickSelectButtons();

    // 表單提交
    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        // 收集表單數據
        const formData = new FormData(form);
        const data = {
            project_type: formData.get('project_type'),
            technologies: formData.getAll('technologies'),
            theme: formData.get('theme'),
            workflow: formData.get('workflow')
        };

        // 驗證必填欄位
        if (!data.project_type) {
            showNotification('請選擇專案類型', 'error');
            return;
        }

        if (data.technologies.length === 0) {
            showNotification('請至少選擇一個技術', 'error');
            return;
        }

        if (!data.theme.trim()) {
            showNotification('請輸入專案主題', 'error');
            return;
        }

        // 顯示載入動畫
        loadingOverlay.style.display = 'flex';
        generateBtn.disabled = true;

        try {
            // 發送請求到後端
            const response = await fetch('/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            // 隱藏載入動畫
            loadingOverlay.style.display = 'none';
            generateBtn.disabled = false;

            if (result.success) {
                // 顯示結果（包含 AI 工具推薦）
                displayResult(result.prompt, result.metadata, result.ai_tools);
                showNotification('提示詞生成成功！', 'success');

                // 平滑滾動到結果區域
                setTimeout(() => {
                    resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 300);
            } else {
                // 顯示錯誤訊息
                showNotification(`生成失敗：${result.error}`, 'error');
            }
        } catch (error) {
            // 處理網路錯誤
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

        // 儲存元數據供下載使用
        resultSection.dataset.metadata = JSON.stringify(metadata);
        resultSection.dataset.aiTools = JSON.stringify(aiTools || []);
    }

    // 複製按鈕
    copyBtn.addEventListener('click', async function() {
        const text = resultContent.textContent;

        try {
            await navigator.clipboard.writeText(text);
            showNotification('已複製到剪貼簿！', 'success');

            // 按鈕反饋
            const originalText = copyBtn.textContent;
            copyBtn.textContent = '✓ 已複製';
            setTimeout(() => {
                copyBtn.textContent = originalText;
            }, 2000);
        } catch (error) {
            // 降級方案：使用傳統方法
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

        // 建立檔案內容
        const fileContent = `Vibe Coding 提示詞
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

        // 建立並下載檔案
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
        // 隱藏結果區域
        resultSection.style.display = 'none';

        // 重置表單
        form.reset();

        // 平滑滾動到表單頂部
        window.scrollTo({ top: 0, behavior: 'smooth' });

        showNotification('已重置，可以建立新的提示詞', 'info');
    });

    // 通知訊息函數
    function showNotification(message, type = 'info') {
        // 移除舊的通知
        const oldNotification = document.querySelector('.notification');
        if (oldNotification) {
            oldNotification.remove();
        }

        // 建立新通知
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        // 設定樣式
        const styles = {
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
        };

        Object.assign(notification.style, styles);

        // 根據類型設定背景顏色
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#3b82f6'
        };
        notification.style.background = colors[type] || colors.info;

        // 加入到頁面
        document.body.appendChild(notification);

        // 3 秒後自動移除
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // 添加滑入滑出動畫的樣式
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }

        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }

        .notification {
            transition: all 0.3s ease;
        }

        @media (max-width: 768px) {
            .notification {
                top: 10px;
                right: 10px;
                left: 10px;
                max-width: none;
            }
        }
    `;
    document.head.appendChild(style);

    // 頁面載入完成提示
    console.log('%c🌟 Vibe Coding 捕夢網 已載入', 'color: #6366f1; font-size: 16px; font-weight: bold');
    console.log('%c作者：阿亮老師（3A科技研究室）', 'color: #8b5cf6; font-size: 12px');
});
