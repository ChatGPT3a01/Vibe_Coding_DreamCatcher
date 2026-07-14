/**
 * Vibe Coding 捕夢網 - Google Apps Script
 * 作者：阿亮老師（3A科技研究室）
 * 版本：v2.0.0
 *
 * 功能：
 * 1. 接收來自地端系統的資料並寫入 Google Sheets
 * 2. 提供 API 查詢功能
 * 3. 資料統計與分析
 */

// ===== 設定區 =====
const SHEET_NAME = 'Vibe_Coding_Records'; // 試算表名稱
const TIMEZONE = 'Asia/Taipei'; // 時區設定

/**
 * doGet - 處理 GET 請求（查詢功能）
 *
 * 使用範例：
 * https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec?action=query&keyword=網頁
 */
function doGet(e) {
  try {
    const action = e.parameter.action;
    const keyword = e.parameter.keyword || '';

    switch(action) {
      case 'query':
        return queryData(keyword);

      case 'stats':
        return getStatistics();

      case 'all':
        return getAllRecords();

      default:
        return createResponse({
          success: false,
          error: 'Invalid action. Use: query, stats, or all'
        });
    }
  } catch (error) {
    return createResponse({
      success: false,
      error: error.toString()
    });
  }
}

/**
 * doPost - 處理 POST 請求（新增資料）
 *
 * 使用範例：
 * POST https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
 * Body: {
 *   "project_type": "網頁應用",
 *   "technologies": "HTML, CSS, JavaScript",
 *   "theme": "音樂視覺化系統",
 *   "workflow": "...",
 *   "ai_provider": "openai",
 *   "ai_model": "gpt-5.6-terra"
 * }
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = getSheet();

    // 新增資料到試算表
    const timestamp = Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss');

    sheet.appendRow([
      timestamp,
      data.project_type || '',
      data.technologies || '',
      data.theme || '',
      data.workflow || '',
      data.ai_provider || '',
      data.ai_model || ''
    ]);

    return createResponse({
      success: true,
      message: 'Data saved successfully',
      timestamp: timestamp
    });
  } catch (error) {
    return createResponse({
      success: false,
      error: error.toString()
    });
  }
}

/**
 * 查詢資料
 */
function queryData(keyword) {
  try {
    const sheet = getSheet();
    const data = sheet.getDataRange().getValues();
    const results = [];

    // 跳過標題列（第一列）
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const searchText = row.join(' ').toLowerCase();

      // 關鍵字搜尋
      if (keyword === '' || searchText.includes(keyword.toLowerCase())) {
        results.push({
          timestamp: row[0],
          project_type: row[1],
          technologies: row[2],
          theme: row[3],
          workflow: row[4],
          ai_provider: row[5],
          ai_model: row[6]
        });
      }
    }

    return createResponse({
      success: true,
      count: results.length,
      results: results
    });
  } catch (error) {
    return createResponse({
      success: false,
      error: error.toString()
    });
  }
}

/**
 * 取得統計資訊
 */
function getStatistics() {
  try {
    const sheet = getSheet();
    const data = sheet.getDataRange().getValues();
    const today = Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd');

    let todayCount = 0;
    let totalCount = data.length - 1; // 扣除標題列

    const projectTypes = {};
    const aiProviders = {};

    // 統計分析
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const timestamp = row[0].toString();
      const projectType = row[1];
      const aiProvider = row[5];

      // 今日計數
      if (timestamp.includes(today)) {
        todayCount++;
      }

      // 專案類型統計
      projectTypes[projectType] = (projectTypes[projectType] || 0) + 1;

      // AI 提供者統計
      aiProviders[aiProvider] = (aiProviders[aiProvider] || 0) + 1;
    }

    return createResponse({
      success: true,
      statistics: {
        today_count: todayCount,
        total_count: totalCount,
        project_types: projectTypes,
        ai_providers: aiProviders,
        last_updated: Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss')
      }
    });
  } catch (error) {
    return createResponse({
      success: false,
      error: error.toString()
    });
  }
}

/**
 * 取得所有記錄
 */
function getAllRecords() {
  try {
    const sheet = getSheet();
    const data = sheet.getDataRange().getValues();
    const records = [];

    // 跳過標題列
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      records.push({
        timestamp: row[0],
        project_type: row[1],
        technologies: row[2],
        theme: row[3],
        workflow: row[4],
        ai_provider: row[5],
        ai_model: row[6]
      });
    }

    return createResponse({
      success: true,
      count: records.length,
      records: records
    });
  } catch (error) {
    return createResponse({
      success: false,
      error: error.toString()
    });
  }
}

/**
 * 取得或建立試算表
 */
function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);

  // 如果試算表不存在，建立新的
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);

    // 設定標題列
    const headers = [
      '時間戳記',
      '專案類型',
      '使用技術',
      '專案主題',
      '開發流程',
      'AI 提供者',
      'AI 模型'
    ];

    sheet.appendRow(headers);

    // 格式化標題列
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setBackground('#4facfe');
    headerRange.setFontColor('#ffffff');
    headerRange.setFontWeight('bold');
    headerRange.setHorizontalAlignment('center');
  }

  return sheet;
}

/**
 * 建立回應
 */
function createResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * 測試函數 - 在 Apps Script 編輯器中執行此函數來測試
 */
function testInsertData() {
  const testData = {
    project_type: '網頁應用',
    technologies: 'HTML, CSS, JavaScript, Flask',
    theme: '測試專案 - 音樂視覺化系統',
    workflow: '1. 上傳音樂\n2. 分析音訊\n3. 生成視覺化',
    ai_provider: 'openai',
    ai_model: 'gpt-5.6-terra'
  };

  const e = {
    postData: {
      contents: JSON.stringify(testData)
    }
  };

  const result = doPost(e);
  Logger.log(result.getContent());
}

/**
 * 測試查詢函數
 */
function testQuery() {
  const e = {
    parameter: {
      action: 'query',
      keyword: '網頁'
    }
  };

  const result = doGet(e);
  Logger.log(result.getContent());
}

/**
 * 測試統計函數
 */
function testStatistics() {
  const e = {
    parameter: {
      action: 'stats'
    }
  };

  const result = doGet(e);
  Logger.log(result.getContent());
}

/**
 * 定時清理舊資料（可選）
 * 建議設定觸發條件：每月執行一次
 */
function cleanOldData() {
  try {
    const sheet = getSheet();
    const data = sheet.getDataRange().getValues();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    let deleteCount = 0;

    // 從最後一列往前檢查（避免刪除時索引錯亂）
    for (let i = data.length - 1; i > 0; i--) {
      const timestamp = new Date(data[i][0]);

      if (timestamp < sixMonthsAgo) {
        sheet.deleteRow(i + 1); // +1 因為陣列索引從 0 開始
        deleteCount++;
      }
    }

    Logger.log(`已清理 ${deleteCount} 筆超過 6 個月的資料`);
  } catch (error) {
    Logger.log('清理資料時發生錯誤：' + error.toString());
  }
}
