/**
 * 系統開發流程電子化主程式
 * 主要入口點和全域設定
 */

// 全域常數定義
const CONFIG = {
  // 重要：部署前請設定正確的 Google Sheets ID
  // 可以從 Google Sheets URL 中取得：https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit
  SPREADSHEET_ID: '', // 將在部署時設定
  
  SHEET_NAMES: {
    MASTER_REQUESTS: '需求總表'
  },
  
  STATUS: {
    UNDER_EVALUATION: '評估中',
    REJECTED: '已退回',
    IN_DEVELOPMENT: '開發中',
    DEV_TESTING_COMPLETE: '開發測試完成',
    TESTING_FAILED: '測試失敗',
    UAT_COMPLETE: 'UAT完成',
    DEPLOYED: '已上線',
    COMPLETE: '開發完成以上線'
  },
  
  ID_PREFIX: {
    REQUEST: 'REQ-',
    DEVELOPMENT: 'DEV-'
  },
  
  // 系統設定
  SETTINGS: {
    MAX_RETRIES: 3,
    RETRY_DELAY_MS: 1000,
    MAX_BACKUP_COUNT: 10,
    BATCH_SIZE: 100
  },
  
  // 通知設定
  NOTIFICATIONS: {
    ENABLED: true,
    DEV_NOTIFICATION_EMAIL: '', // 開發單位通知信箱，可在腳本屬性中設定
    ADMIN_NOTIFICATION_EMAIL: '' // 管理員通知信箱，可在腳本屬性中設定
  },
  
  // 監控和日誌設定
  MONITORING: {
    ENABLED: true,
    LOG_RETENTION_DAYS: 90, // 日誌保留天數
    PERFORMANCE_MONITORING: true,
    ERROR_NOTIFICATION: true,
    SECURITY_MONITORING: true,
    HEALTH_CHECK_INTERVAL: 24 // 健康檢查間隔（小時）
  }
};

/**
 * 主要入口函數 - 顯示主頁面
 */
function doGet(e) {
  try {
    // 使用 AuthManager 進行認證
    const userInfo = AuthManager.authenticateAndGetUser();
    
    // 檢查是否有指定頁面參數
    const page = e.parameter.page;
    
    if (page) {
      return loadSpecificPage(page, userInfo);
    }
    
    // 載入主頁面
    const template = HtmlService.createTemplateFromFile('index');
    template.userEmail = userInfo.email;
    template.userRole = userInfo.role;
    template.permissions = JSON.stringify(userInfo.permissions);
    template.sessionId = userInfo.session.sessionId;
    
    return template.evaluate()
      .setTitle('系統開發流程電子化')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
      
  } catch (error) {
    Logger.log('doGet 錯誤: ' + error.toString());
    
    // 如果是認證錯誤，顯示登入頁面
    if (error.toString().includes('使用者未登入') || error.toString().includes('認證失敗')) {
      return createLoginPage();
    }
    
    return HtmlService.createHtmlOutput('系統錯誤，請稍後再試。錯誤詳情：' + error.toString());
  }
}

/**
 * 載入特定頁面
 * @param {string} page 頁面名稱
 * @param {Object} userInfo 使用者資訊
 * @returns {HtmlOutput} HTML 輸出
 */
function loadSpecificPage(page, userInfo) {
  try {
    let templateFile = '';
    let pageTitle = '';
    let requiredPermission = '';
    
    switch (page) {
      case 'pending-evaluation':
        templateFile = 'pending-evaluation-dashboard';
        pageTitle = '待評估需求儀表板';
        requiredPermission = 'view_pending_evaluation';
        break;
      case 'development-request':
        templateFile = 'development-request-form';
        pageTitle = '開發需求申請';
        requiredPermission = 'submit_request';
        break;
      case 'in-development':
        templateFile = 'in-development-dashboard';
        pageTitle = '開發中需求管理';
        requiredPermission = 'manage_development';
        break;
      case 'my-applications':
        templateFile = 'my-applications';
        pageTitle = '我的申請';
        requiredPermission = 'view_own_requests';
        break;
      case 'uat-testing':
        templateFile = 'uat-testing';
        pageTitle = 'UAT 測試';
        requiredPermission = 'view_own_requests';
        break;
      case 'pending-deployment':
        templateFile = 'pending-deployment-dashboard';
        pageTitle = '待上線清單儀表板';
        requiredPermission = 'view_pending_deployment';
        break;
      case 'final-confirmation':
        templateFile = 'final-confirmation';
        pageTitle = '最終確認';
        requiredPermission = 'view_own_requests';
        break;
      default:
        throw new Error('未知的頁面: ' + page);
    }
    
    // 檢查權限
    if (requiredPermission && !AuthManager.hasPermission(userInfo.email, requiredPermission)) {
      throw new Error('您沒有權限存取此頁面');
    }
    
    // 載入指定頁面
    const template = HtmlService.createTemplateFromFile(templateFile);
    template.userEmail = userInfo.email;
    template.userRole = userInfo.role;
    template.permissions = JSON.stringify(userInfo.permissions);
    template.sessionId = userInfo.session.sessionId;
    
    return template.evaluate()
      .setTitle(pageTitle + ' - 系統開發流程電子化')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
      
  } catch (error) {
    Logger.log('載入特定頁面失敗: ' + error.toString());
    
    if (error.message.includes('權限')) {
      return HtmlService.createHtmlOutput(`
        <div style="text-align: center; padding: 2rem; font-family: Arial, sans-serif;">
          <h2>權限不足</h2>
          <p>${error.message}</p>
          <button onclick="window.location.href = window.location.origin + window.location.pathname" 
                  style="padding: 0.5rem 1rem; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">
            返回首頁
          </button>
        </div>
      `).setTitle('權限不足');
    }
    
    return HtmlService.createHtmlOutput(`
      <div style="text-align: center; padding: 2rem; font-family: Arial, sans-serif;">
        <h2>載入頁面失敗</h2>
        <p>錯誤詳情：${error.toString()}</p>
        <button onclick="window.location.href = window.location.origin + window.location.pathname" 
                style="padding: 0.5rem 1rem; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">
          返回首頁
        </button>
      </div>
    `).setTitle('載入失敗');
  }
}

/**
 * 建立登入頁面
 */
function createLoginPage() {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <base target="_top">
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>系統開發流程電子化 - 登入</title>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
        <style>
            body {
                background-color: #f8f9fa;
                height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .login-container {
                max-width: 400px;
                width: 100%;
            }
            .card {
                box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
            }
        </style>
    </head>
    <body>
        <div class="login-container">
            <div class="card">
                <div class="card-header bg-primary text-white text-center">
                    <h4 class="mb-0">系統開發流程電子化</h4>
                </div>
                <div class="card-body text-center">
                    <div class="mb-4">
                        <i class="fas fa-user-circle fa-4x text-muted"></i>
                    </div>
                    <h5 class="card-title">請登入您的 Google 帳號</h5>
                    <p class="card-text text-muted">
                        此系統需要 Google 帳號認證才能使用
                    </p>
                    <button class="btn btn-primary btn-lg" onclick="window.location.reload()">
                        <i class="fab fa-google me-2"></i>
                        使用 Google 帳號登入
                    </button>
                </div>
                <div class="card-footer text-center text-muted">
                    <small>請確保您已登入正確的 Google 帳號</small>
                </div>
            </div>
        </div>
        
        <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/js/bootstrap.bundle.min.js"></script>
        <script src="https://kit.fontawesome.com/your-fontawesome-kit.js" crossorigin="anonymous"></script>
    </body>
    </html>
  `;
  
  return HtmlService.createHtmlOutput(html)
    .setTitle('系統開發流程電子化 - 登入')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * 包含其他 HTML 檔案的輔助函數
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * 開啟使用者手冊
 * @param {string} role 使用者角色 (requester, developer, operations)
 */
function openUserManual(role) {
  try {
    // 驗證角色參數
    const validRoles = ['requester', 'developer', 'operations'];
    if (!validRoles.includes(role)) {
      throw new Error('無效的角色參數');
    }
    
    // 根據角色決定手冊檔案
    const manualFiles = {
      'requester': 'user-manual-requester',
      'developer': 'user-manual-developer',
      'operations': 'user-manual-operations'
    };
    
    const templateFile = manualFiles[role];
    const titles = {
      'requester': '需求單位使用者手冊',
      'developer': '開發單位使用者手冊',
      'operations': '維運單位使用者手冊'
    };
    
    // 建立並顯示手冊頁面
    const template = HtmlService.createTemplateFromFile(templateFile);
    const htmlOutput = template.evaluate()
      .setTitle(titles[role])
      .setWidth(900)
      .setHeight(700);
    
    SpreadsheetApp.getUi().showModalDialog(htmlOutput, titles[role]);
    
    Logger.log(`成功開啟 ${role} 使用者手冊`);
    
  } catch (error) {
    Logger.log('開啟使用者手冊失敗: ' + error.toString());
    throw new Error('開啟使用者手冊失敗: ' + error.message);
  }
}

/**
 * 開啟說明中心
 */
function openHelpCenter() {
  try {
    const template = HtmlService.createTemplateFromFile('help-center');
    const htmlOutput = template.evaluate()
      .setTitle('說明中心')
      .setWidth(1000)
      .setHeight(800);
    
    SpreadsheetApp.getUi().showModalDialog(htmlOutput, '說明中心');
    
    Logger.log('成功開啟說明中心');
    
  } catch (error) {
    Logger.log('開啟說明中心失敗: ' + error.toString());
    throw new Error('開啟說明中心失敗: ' + error.message);
  }
}

/**
 * 開啟常見問題解答
 */
function openFAQ() {
  try {
    const template = HtmlService.createTemplateFromFile('faq');
    const htmlOutput = template.evaluate()
      .setTitle('常見問題解答')
      .setWidth(1000)
      .setHeight(800);
    
    SpreadsheetApp.getUi().showModalDialog(htmlOutput, '常見問題解答');
    
    Logger.log('成功開啟常見問題解答');
    
  } catch (error) {
    Logger.log('開啟常見問題解答失敗: ' + error.toString());
    throw new Error('開啟常見問題解答失敗: ' + error.message);
  }
}

/**
 * 開啟快速說明
 */
function openQuickHelp() {
  try {
    const template = HtmlService.createTemplateFromFile('quick-help');
    const htmlOutput = template.evaluate()
      .setTitle('快速說明')
      .setWidth(900)
      .setHeight(700);
    
    SpreadsheetApp.getUi().showModalDialog(htmlOutput, '快速說明');
    
    Logger.log('成功開啟快速說明');
    
  } catch (error) {
    Logger.log('開啟快速說明失敗: ' + error.toString());
    throw new Error('開啟快速說明失敗: ' + error.message);
  }
}

/**
 * 部署前檢查函數
 */
function checkDeploymentReadiness() {
  const checks = {
    timestamp: new Date(),
    ready: true,
    issues: [],
    warnings: []
  };
  
  try {
    // 檢查 SPREADSHEET_ID 是否已設定
    if (!CONFIG.SPREADSHEET_ID || CONFIG.SPREADSHEET_ID.trim() === '') {
      checks.issues.push('SPREADSHEET_ID 尚未設定，請在 CONFIG 中設定正確的 Google Sheets ID');
      checks.ready = false;
    }
    
    // 檢查 Google Sheets 連接
    if (CONFIG.SPREADSHEET_ID) {
      try {
        const sheetsWrapper = getSheetsWrapper();
        const healthStatus = sheetsWrapper.healthCheck();
        
        if (healthStatus.status === 'error') {
          checks.issues.push('Google Sheets 連接失敗: ' + healthStatus.errors.join(', '));
          checks.ready = false;
        } else if (healthStatus.status === 'warning') {
          checks.warnings.push('Google Sheets 連接有警告，請檢查健康檢查結果');
        }
      } catch (error) {
        checks.issues.push('無法執行健康檢查: ' + error.toString());
        checks.ready = false;
      }
    }
    
    // 檢查必要的權限
    try {
      const user = Session.getActiveUser();
      if (!user.getEmail()) {
        checks.issues.push('無法取得使用者資訊，請檢查權限設定');
        checks.ready = false;
      }
    } catch (error) {
      checks.issues.push('權限檢查失敗: ' + error.toString());
      checks.ready = false;
    }
    
    // 檢查腳本屬性（如果需要的話）
    try {
      const properties = PropertiesService.getScriptProperties();
      // 這裡可以檢查是否有必要的腳本屬性
    } catch (error) {
      checks.warnings.push('無法存取腳本屬性: ' + error.toString());
    }
    
  } catch (error) {
    checks.issues.push('部署檢查過程中發生錯誤: ' + error.toString());
    checks.ready = false;
  }
  
  // 記錄檢查結果
  Logger.log('=== 部署準備檢查結果 ===');
  Logger.log('準備狀態: ' + (checks.ready ? '就緒' : '未就緒'));
  
  if (checks.issues.length > 0) {
    Logger.log('問題:');
    checks.issues.forEach(issue => Logger.log('  - ' + issue));
  }
  
  if (checks.warnings.length > 0) {
    Logger.log('警告:');
    checks.warnings.forEach(warning => Logger.log('  - ' + warning));
  }
  
  Logger.log('========================');
  
  return checks;
}

/**
 * 設定 Spreadsheet ID 的輔助函數
 */
function setSpreadsheetId(spreadsheetId) {
  try {
    // 驗證 ID 格式
    if (!spreadsheetId || typeof spreadsheetId !== 'string') {
      throw new Error('無效的 Spreadsheet ID');
    }
    
    // 測試連接
    const testSpreadsheet = SpreadsheetApp.openById(spreadsheetId);
    Logger.log('成功連接到 Spreadsheet: ' + testSpreadsheet.getName());
    
    Logger.log('請手動更新 Code.gs 中的 CONFIG.SPREADSHEET_ID 為: ' + spreadsheetId);
    Logger.log('然後重新部署應用程式');
    
    return {
      success: true,
      spreadsheetId: spreadsheetId,
      spreadsheetName: testSpreadsheet.getName(),
      message: '請手動更新 CONFIG.SPREADSHEET_ID 並重新部署'
    };
    
  } catch (error) {
    Logger.log('設定 Spreadsheet ID 失敗: ' + error.toString());
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * 取得系統統計數據 API（供前端呼叫）
 * @returns {Object} 統計數據物件
 */
function getSystemStatistics() {
  try {
    // 驗證使用者身份（所有已認證用戶都可以查看統計數據）
    const user = AuthManager.authenticateAndGetUser();
    
    if (!user || !user.email) {
      throw new Error('使用者未登入或認證失敗');
    }
    
    Logger.log('開始取得系統統計數據，使用者: ' + user.email);
      
      // 取得 SheetsWrapper 實例
      const sheetsWrapper = getSheetsWrapper();
      
      // 呼叫現有的統計方法
      const rawStats = sheetsWrapper.getStatistics();
      
      // 根據設計文件格式化統計數據
      const formattedStats = {
        success: true,
        data: {
          total: rawStats.total || 0,
          pending: (rawStats.byStatus[CONFIG.STATUS.UNDER_EVALUATION] || 0) + 
                  (rawStats.byStatus[CONFIG.STATUS.REJECTED] || 0),
          inProgress: (rawStats.byStatus[CONFIG.STATUS.IN_DEVELOPMENT] || 0) + 
                     (rawStats.byStatus[CONFIG.STATUS.DEV_TESTING_COMPLETE] || 0) + 
                     (rawStats.byStatus[CONFIG.STATUS.TESTING_FAILED] || 0) + 
                     (rawStats.byStatus[CONFIG.STATUS.UAT_COMPLETE] || 0),
          completed: (rawStats.byStatus[CONFIG.STATUS.DEPLOYED] || 0) + 
                    (rawStats.byStatus[CONFIG.STATUS.COMPLETE] || 0),
          byStatus: rawStats.byStatus || {},
          byPriority: rawStats.byPriority || {},
          recentRequests: rawStats.recentRequests || 0,
          averageProcessingTime: rawStats.averageProcessingTime || 0
        },
        timestamp: new Date().toISOString()
      };
      
      Logger.log('成功取得系統統計數據: ' + JSON.stringify(formattedStats.data));
      
      // 記錄操作日誌
      logOperation('GET_SYSTEM_STATISTICS', user.email, {
        totalRequests: formattedStats.data.total,
        timestamp: formattedStats.timestamp
      });
      
      return formattedStats;
      
  } catch (error) {
    Logger.log('取得系統統計數據失敗: ' + error.toString());
    
    // 記錄錯誤日誌
    logError('GET_SYSTEM_STATISTICS_ERROR', error, {
      userEmail: user ? user.email : 'unknown'
    });
    
    // 返回錯誤格式的回應
    return {
      success: false,
      error: '取得統計數據失敗: ' + error.message,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * 取得當前 Web App 的 URL（供前端呼叫）
 * @returns {string} Web App 的完整 URL
 */
function getAppUrl() {
  try {
    // 驗證使用者身份
    const user = AuthManager.authenticateAndGetUser();
    
    if (!user || !user.email) {
      throw new Error('使用者未登入或認證失敗');
    }
    
    Logger.log('取得 Web App URL，使用者: ' + user.email);
    
    // 取得當前 Web App 的部署 URL
    const appUrl = ScriptApp.getService().getUrl();
    
    if (!appUrl) {
      throw new Error('無法取得 Web App URL，請確認應用程式已正確部署');
    }
    
    Logger.log('成功取得 Web App URL: ' + appUrl);
    
    // 記錄操作日誌
    logOperation('GET_APP_URL', user.email, {
      appUrl: appUrl,
      timestamp: new Date().toISOString()
    });
    
    return appUrl;
    
  } catch (error) {
    Logger.log('取得 Web App URL 失敗: ' + error.toString());
    
    // 記錄錯誤日誌
    logError('GET_APP_URL_ERROR', error, {
      timestamp: new Date().toISOString()
    });
    
    throw new Error('取得 Web App URL 失敗: ' + error.message);
  }
}

/**
 * 取得使用者的申請記錄（供前端呼叫）
 */
function getMyApplications() {
  return requirePermission('view_own_requests', function(user) {
    try {
      const sheetsWrapper = getSheetsWrapper();
      const userRequests = sheetsWrapper.getUserRequests(user.email);
      
      // 轉換資料格式供前端使用
      const applications = userRequests.map(request => {
        const record = request.record;
        return {
          request_id: record.request_id,
          dev_id: record.dev_id,
          status: record.status,
          request_title: record.request_title,
          request_description: record.request_description,
          business_justification: record.business_justification,
          expected_completion: record.expected_completion,
          priority: record.priority,
          request_timestamp: record.request_timestamp,
          last_updated: record.last_updated,
          evaluation_notes: record.evaluation_notes,
          developer_email: record.developer_email,
          development_notes: record.development_notes,
          uat_notes: record.uat_notes,
          deployment_notes: record.deployment_notes,
          requester_name: record.requester_name,
          requester_unit: record.requester_unit
        };
      });
      
      // 按申請時間倒序排列（最新的在前面）
      applications.sort((a, b) => new Date(b.request_timestamp) - new Date(a.request_timestamp));
      
      Logger.log(`成功取得使用者 ${user.email} 的 ${applications.length} 筆申請記錄`);
      
      return applications;
      
    } catch (error) {
      Logger.log('取得使用者申請記錄失敗: ' + error.toString());
      throw new Error('取得申請記錄失敗: ' + error.message);
    }
  });
}

/**
 * 取得需求詳細資訊（供最終確認頁面使用）
 * @param {string} requestId 需求ID
 * @returns {Object} 需求詳細資訊
 */
function getRequestForFinalConfirmation(requestId) {
  return requirePermission('view_own_requests', function(user) {
    try {
      Logger.log('開始取得最終確認需求詳細資訊: ' + requestId);
      
      // 驗證參數
      if (!requestId || requestId.trim() === '') {
        throw new Error('需求ID不能為空');
      }
      
      // 從資料庫取得需求資料
      const sheetsWrapper = getSheetsWrapper();
      const requestRecord = sheetsWrapper.getRequestById(requestId);
      
      if (!requestRecord) {
        throw new Error('找不到指定的需求記錄');
      }
      
      // 轉換為 RequestRecord 物件
      const record = RequestRecord.fromArray(requestRecord.data);
      
      // 檢查權限：只有原申請人可以查看自己的需求
      if (record.requester_email !== user.email) {
        throw new Error('您只能查看自己提交的需求');
      }
      
      // 檢查狀態：只有已上線的需求才能進行最終確認
      if (record.status !== CONFIG.STATUS.DEPLOYED) {
        throw new Error(`需求狀態為「${record.status}」，無法進行最終確認`);
      }
      
      // 解析完整表單資料
      let fullFormData = {};
      try {
        if (record.full_form_data) {
          fullFormData = JSON.parse(record.full_form_data);
        }
      } catch (parseError) {
        Logger.log('解析完整表單資料失敗: ' + parseError.toString());
      }
      
      // 準備回傳資料
      const requestDetails = {
        request_id: record.request_id,
        dev_id: record.dev_id,
        status: record.status,
        requester_email: record.requester_email,
        requester_name: record.requester_name,
        requester_unit: record.requester_unit,
        request_title: record.request_title,
        request_description: record.request_description,
        business_justification: record.business_justification,
        expected_completion: record.expected_completion,
        priority: record.priority,
        request_timestamp: record.request_timestamp,
        last_updated: record.last_updated,
        evaluation_notes: record.evaluation_notes,
        developer_email: record.developer_email,
        development_notes: record.development_notes,
        uat_notes: record.uat_notes,
        deployment_notes: record.deployment_notes,
        deployment_timestamp: record.deployment_timestamp,
        
        // 從完整表單資料中提取的額外資訊
        request_type: fullFormData.requestType || '',
        acceptance_criteria: fullFormData.acceptanceCriteria || '',
        non_functional_requirements: fullFormData.nonFunctionalRequirements || '',
        expected_start_date: fullFormData.expectedStartDate || '',
        resource_requirements: fullFormData.resourceRequirements || '',
        estimated_effort: fullFormData.estimatedEffort || '',
        impacted_systems: fullFormData.impactedSystems || '',
        risk_assessment: fullFormData.riskAssessment || '',
        additional_info: fullFormData.additionalInfo || ''
      };
      
      Logger.log('成功取得最終確認需求詳細資訊: ' + requestId);
      return requestDetails;
      
    } catch (error) {
      Logger.log('取得最終確認需求詳細資訊失敗: ' + error.toString());
      throw new Error('取得需求詳細資訊失敗: ' + error.message);
    }
  });
}

/**
 * 確認需求完成並結案
 * @param {Object} confirmationData 確認資料
 * @returns {Object} 處理結果
 */
function confirmRequestCompletion(confirmationData) {
  return requirePermission('view_own_requests', function(user) {
    try {
      Logger.log('開始處理需求完成確認');
      Logger.log('確認資料: ' + JSON.stringify(confirmationData));
      
      // 驗證確認資料
      const validationResult = validateConfirmationData(confirmationData);
      if (!validationResult.isValid) {
        throw new Error('確認資料驗證失敗: ' + validationResult.errors.join(', '));
      }
      
      // 取得現有需求記錄
      const sheetsWrapper = getSheetsWrapper();
      const requestRecord = sheetsWrapper.getRequestById(confirmationData.requestId);
      
      if (!requestRecord) {
        throw new Error('找不到指定的需求記錄');
      }
      
      const record = RequestRecord.fromArray(requestRecord.data);
      
      // 檢查權限：只有原申請人可以進行最終確認
      if (record.requester_email !== user.email) {
        throw new Error('您只能對自己提交的需求進行最終確認');
      }
      
      // 檢查狀態：只有已上線的需求才能進行最終確認
      if (record.status !== CONFIG.STATUS.DEPLOYED) {
        throw new Error(`需求狀態為「${record.status}」，無法進行最終確認`);
      }
      
      // 準備確認備註資料
      const confirmationNotes = formatConfirmationNotes(confirmationData, user);
      
      // 更新需求狀態為完成
      const updateData = {
        confirmation_notes: confirmationNotes,
        completion_timestamp: new Date().toISOString()
      };
      
      const updateResult = sheetsWrapper.updateRequestStatus(
        confirmationData.requestId, 
        CONFIG.STATUS.COMPLETE, 
        updateData
      );
      
      if (!updateResult.success) {
        throw new Error('更新需求狀態失敗: ' + updateResult.error);
      }
      
      // 記錄操作日誌
      logOperation('CONFIRM_REQUEST_COMPLETION', user.email, {
        requestId: confirmationData.requestId,
        confirmationTimestamp: confirmationData.confirmationTimestamp
      });
      
      // 發送完成通知
      try {
        sendCompletionNotification(record, confirmationData, user);
      } catch (notificationError) {
        Logger.log('發送完成通知失敗: ' + notificationError.toString());
        // 通知失敗不影響主要流程
      }
      
      Logger.log('需求完成確認成功，需求ID: ' + confirmationData.requestId);
      
      return {
        success: true,
        message: '需求已成功確認完成並結案！',
        requestId: confirmationData.requestId,
        completionTime: new Date().toISOString(),
        finalStatus: CONFIG.STATUS.COMPLETE
      };
      
    } catch (error) {
      Logger.log('確認需求完成失敗: ' + error.toString());
      
      // 記錄錯誤日誌
      logError('CONFIRM_REQUEST_COMPLETION_ERROR', error, {
        userEmail: user.email,
        confirmationData: confirmationData
      });
      
      throw new Error('確認失敗: ' + error.message);
    }
  });
}

/**
 * 驗證確認資料
 * @param {Object} confirmationData 確認資料
 * @returns {Object} 驗證結果
 */
function validateConfirmationData(confirmationData) {
  const errors = [];
  
  try {
    // 必填欄位驗證
    const requiredFields = ['requestId', 'confirmationTimestamp'];
    
    requiredFields.forEach(field => {
      if (!confirmationData[field] || confirmationData[field].toString().trim() === '') {
        errors.push(`${getConfirmationFieldDisplayName(field)} 為必填欄位`);
      }
    });
    
    // 需求ID格式驗證
    if (confirmationData.requestId && !confirmationData.requestId.match(/^REQ-[A-Z0-9]{6,}$/)) {
      errors.push('需求ID格式不正確');
    }
    
    // 確認備註長度驗證
    if (confirmationData.confirmationNotes && confirmationData.confirmationNotes.length > 1000) {
      errors.push('確認備註不能超過 1000 個字元');
    }
    
  } catch (error) {
    Logger.log('確認資料驗證過程中發生錯誤: ' + error.toString());
    errors.push('資料驗證過程中發生錯誤');
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/**
 * 格式化確認備註
 * @param {Object} confirmationData 確認資料
 * @param {Object} userInfo 使用者資訊
 * @returns {string} 格式化的確認備註
 */
function formatConfirmationNotes(confirmationData, userInfo) {
  const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
  
  let notes = `=== 最終確認記錄 ===\n`;
  notes += `確認人員：${userInfo.email}\n`;
  notes += `確認時間：${timestamp}\n`;
  notes += `確認狀態：功能確認完成，需求正式結案\n\n`;
  
  if (confirmationData.confirmationNotes && confirmationData.confirmationNotes.trim() !== '') {
    notes += `確認備註：\n${confirmationData.confirmationNotes}\n\n`;
  }
  
  notes += `==========================================`;
  
  return notes;
}

/**
 * 發送完成通知
 * @param {Object} record 需求記錄
 * @param {Object} confirmationData 確認資料
 * @param {Object} userInfo 使用者資訊
 */
function sendCompletionNotification(record, confirmationData, userInfo) {
  try {
    // 發送給申請人的確認通知
    const applicantSubject = `[系統開發流程] 需求已完成並結案 - ${record.request_id}`;
    let applicantBody = `
親愛的 ${record.requester_name}，

您的開發需求已完成最終確認並正式結案。

需求ID：${record.request_id}
需求標題：${record.request_title}
確認時間：${Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')}
最終狀態：開發完成以上線

感謝您使用系統開發流程電子化系統！
`;

    if (confirmationData.confirmationNotes && confirmationData.confirmationNotes.trim() !== '') {
      applicantBody += `
確認備註：${confirmationData.confirmationNotes}
`;
    }

    applicantBody += `
如有任何問題，請聯絡系統管理員。

此為系統自動發送的通知郵件，請勿直接回覆。
    `;
    
    MailApp.sendEmail({
      to: record.requester_email,
      subject: applicantSubject,
      body: applicantBody
    });
    
    // 通知開發單位需求已完成
    if (record.developer_email) {
      const devSubject = `[系統開發流程] 需求已完成並結案 - ${record.request_id}`;
      const devBody = `
開發單位同仁，

需求 ${record.request_id} 已由申請人確認完成並正式結案：

需求ID：${record.request_id}
需求標題：${record.request_title}
申請人：${record.requester_name} (${record.requester_email})
確認時間：${Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')}

感謝您的開發工作！

此為系統自動發送的通知郵件。
      `;
      
      MailApp.sendEmail({
        to: record.developer_email,
        subject: devSubject,
        body: devBody
      });
    }
    
    // 通知管理員
    const adminNotificationEmail = getSystemProperty('ADMIN_NOTIFICATION_EMAIL');
    if (adminNotificationEmail) {
      const adminSubject = `[系統開發流程] 需求完成統計 - ${record.request_id}`;
      const adminBody = `
系統管理員，

需求 ${record.request_id} 已完成整個開發流程並結案：

需求ID：${record.request_id}
需求標題：${record.request_title}
申請人：${record.requester_name} (${record.requester_email})
申請單位：${record.requester_unit}
開發人員：${record.developer_email || '未指定'}
申請時間：${Utilities.formatDate(new Date(record.request_timestamp), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')}
完成時間：${Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')}

此需求已完成整個開發生命週期。

此為系統自動發送的通知郵件。
      `;
      
      MailApp.sendEmail({
        to: adminNotificationEmail,
        subject: adminSubject,
        body: adminBody
      });
    }
    
    Logger.log('完成通知發送成功');
    
  } catch (error) {
    Logger.log('發送完成通知失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 取得確認欄位顯示名稱
 * @param {string} fieldName 欄位名稱
 * @returns {string} 顯示名稱
 */
function getConfirmationFieldDisplayName(fieldName) {
  const displayNames = {
    'requestId': '需求ID',
    'confirmationTimestamp': '確認時間',
    'confirmationNotes': '確認備註'
  };
  
  return displayNames[fieldName] || fieldName;
}

/**
 * 取得系統屬性
 * @param {string} key 屬性鍵值
 * @param {string} defaultValue 預設值
 * @returns {string} 屬性值
 */
function getSystemProperty(key, defaultValue = '') {
  try {
    const properties = PropertiesService.getScriptProperties();
    const value = properties.getProperty(key);
    return value || defaultValue;
  } catch (error) {
    Logger.log('取得系統屬性失敗: ' + error.toString());
    return defaultValue;
  }
}

/**
 * 設定系統屬性
 * @param {string} key 屬性鍵值
 * @param {string} value 屬性值
 */
function setSystemProperty(key, value) {
  try {
    const properties = PropertiesService.getScriptProperties();
    properties.setProperty(key, value);
    Logger.log('系統屬性設定成功: ' + key);
  } catch (error) {
    Logger.log('設定系統屬性失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 記錄操作日誌（便利函數）
 * @param {string} action 操作名稱
 * @param {string} userEmail 使用者Email
 * @param {Object} details 操作詳細資訊
 */
function logOperation(action, userEmail, details = {}) {
  try {
    if (CONFIG.MONITORING.ENABLED) {
      MonitoringLogger.logUserAction(action, details, userEmail);
    }
  } catch (error) {
    Logger.log('記錄操作日誌失敗: ' + error.toString());
  }
}

/**
 * 記錄錯誤日誌（便利函數）
 * @param {string} context 錯誤上下文
 * @param {Error} error 錯誤物件
 * @param {Object} additionalInfo 額外資訊
 */
function logError(context, error, additionalInfo = {}) {
  try {
    if (CONFIG.MONITORING.ENABLED) {
      ErrorHandler.handleError(error, context, additionalInfo);
    }
  } catch (handlingError) {
    Logger.log('記錄錯誤日誌失敗: ' + handlingError.toString());
  }
}

/**
 * 執行系統健康檢查（定時觸發器使用）
 */
function performScheduledHealthCheck() {
  try {
    Logger.log('開始執行定時系統健康檢查');
    
    if (!CONFIG.MONITORING.ENABLED) {
      Logger.log('監控功能已停用，跳過健康檢查');
      return;
    }
    
    // 執行健康檢查
    const healthStatus = SystemHealthChecker.performHealthCheck();
    
    // 記錄健康檢查結果
    MonitoringLogger.logSystemEvent('SCHEDULED_HEALTH_CHECK', healthStatus, LOG_LEVELS.INFO);
    
    // 如果健康狀態不佳，發送警告
    if (healthStatus.overall === 'WARNING' || healthStatus.overall === 'UNHEALTHY') {
      const adminEmail = getSystemProperty('ADMIN_NOTIFICATION_EMAIL');
      if (adminEmail) {
        const subject = `[系統開發流程] 系統健康檢查警告 - ${healthStatus.overall}`;
        const body = `
系統管理員，

定時健康檢查發現系統狀態異常：

整體狀態：${healthStatus.overall}
檢查時間：${healthStatus.timestamp}

各元件狀態：
${Object.entries(healthStatus.components).map(([component, status]) => 
  `${component}: ${status.status} - ${status.message}`
).join('\n')}

請檢查系統狀態並採取必要的修復措施。

此為系統自動發送的健康檢查警告郵件。
        `;
        
        MailApp.sendEmail({
          to: adminEmail,
          subject: subject,
          body: body
        });
      }
    }
    
    Logger.log('定時系統健康檢查完成，狀態: ' + healthStatus.overall);
    
  } catch (error) {
    Logger.log('定時系統健康檢查失敗: ' + error.toString());
    
    // 記錄健康檢查失敗事件
    try {
      MonitoringLogger.logSystemEvent('HEALTH_CHECK_FAILED', {
        error: error.message,
        stack: error.stack
      }, LOG_LEVELS.ERROR);
    } catch (logError) {
      Logger.log('記錄健康檢查失敗事件失敗: ' + logError.toString());
    }
  }
}

/**
 * 清理舊日誌資料（定時觸發器使用）
 */
function cleanupOldLogs() {
  try {
    Logger.log('開始清理舊日誌資料');
    
    if (!CONFIG.MONITORING.ENABLED) {
      Logger.log('監控功能已停用，跳過日誌清理');
      return;
    }
    
    const retentionDays = CONFIG.MONITORING.LOG_RETENTION_DAYS || 90;
    const cutoffDate = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);
    
    const sheetsWrapper = getSheetsWrapper();
    const spreadsheet = sheetsWrapper.getSpreadsheet();
    
    // 需要清理的日誌工作表
    const logSheets = [
      '操作日誌',
      '系統事件日誌',
      '效能監控',
      '資料變更日誌',
      '安全日誌',
      'API呼叫日誌',
      '錯誤日誌'
    ];
    
    let totalCleaned = 0;
    
    logSheets.forEach(sheetName => {
      try {
        const sheet = spreadsheet.getSheetByName(sheetName);
        if (!sheet) {
          return; // 工作表不存在，跳過
        }
        
        const lastRow = sheet.getLastRow();
        if (lastRow <= 1) {
          return; // 只有標題列或空白，跳過
        }
        
        // 取得時間戳記欄位的資料（假設在第一欄）
        const timestampRange = sheet.getRange(2, 1, lastRow - 1, 1);
        const timestamps = timestampRange.getValues();
        
        // 找出需要刪除的列
        const rowsToDelete = [];
        timestamps.forEach((row, index) => {
          const timestamp = new Date(row[0]);
          if (timestamp < cutoffDate) {
            rowsToDelete.push(index + 2); // +2 因為陣列從0開始且要跳過標題列
          }
        });
        
        // 從後往前刪除列（避免索引變化問題）
        rowsToDelete.reverse().forEach(rowIndex => {
          sheet.deleteRow(rowIndex);
          totalCleaned++;
        });
        
        Logger.log(`清理工作表 ${sheetName}：刪除 ${rowsToDelete.length} 筆舊記錄`);
        
      } catch (error) {
        Logger.log(`清理工作表 ${sheetName} 失敗: ${error.toString()}`);
      }
    });
    
    // 記錄清理結果
    MonitoringLogger.logSystemEvent('LOG_CLEANUP_COMPLETED', {
      retentionDays: retentionDays,
      cutoffDate: cutoffDate.toISOString(),
      totalCleaned: totalCleaned
    }, LOG_LEVELS.INFO);
    
    Logger.log(`日誌清理完成，共清理 ${totalCleaned} 筆舊記錄`);
    
  } catch (error) {
    Logger.log('清理舊日誌資料失敗: ' + error.toString());
    
    // 記錄清理失敗事件
    try {
      MonitoringLogger.logSystemEvent('LOG_CLEANUP_FAILED', {
        error: error.message,
        stack: error.stack
      }, LOG_LEVELS.ERROR);
    } catch (logError) {
      Logger.log('記錄日誌清理失敗事件失敗: ' + logError.toString());
    }
  }
}

/**
 * 設定定時觸發器
 */
function setupScheduledTriggers() {
  try {
    Logger.log('開始設定定時觸發器');
    
    // 刪除現有的觸發器
    const triggers = ScriptApp.getProjectTriggers();
    triggers.forEach(trigger => {
      if (trigger.getHandlerFunction() === 'performScheduledHealthCheck' || 
          trigger.getHandlerFunction() === 'cleanupOldLogs') {
        ScriptApp.deleteTrigger(trigger);
      }
    });
    
    // 設定健康檢查觸發器（每日執行）
    ScriptApp.newTrigger('performScheduledHealthCheck')
      .timeBased()
      .everyDays(1)
      .atHour(2) // 凌晨2點執行
      .create();
    
    // 設定日誌清理觸發器（每週執行）
    ScriptApp.newTrigger('cleanupOldLogs')
      .timeBased()
      .everyWeeks(1)
      .onWeekDay(ScriptApp.WeekDay.SUNDAY)
      .atHour(3) // 週日凌晨3點執行
      .create();
    
    Logger.log('定時觸發器設定完成');
    
    return {
      success: true,
      message: '定時觸發器設定完成',
      triggers: [
        { function: 'performScheduledHealthCheck', schedule: '每日凌晨2點' },
        { function: 'cleanupOldLogs', schedule: '每週日凌晨3點' }
      ]
    };
    
  } catch (error) {
    Logger.log('設定定時觸發器失敗: ' + error.toString());
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * 移除定時觸發器
 */
function removeScheduledTriggers() {
  try {
    Logger.log('開始移除定時觸發器');
    
    const triggers = ScriptApp.getProjectTriggers();
    let removedCount = 0;
    
    triggers.forEach(trigger => {
      if (trigger.getHandlerFunction() === 'performScheduledHealthCheck' || 
          trigger.getHandlerFunction() === 'cleanupOldLogs') {
        ScriptApp.deleteTrigger(trigger);
        removedCount++;
      }
    });
    
    Logger.log(`定時觸發器移除完成，共移除 ${removedCount} 個觸發器`);
    
    return {
      success: true,
      message: `定時觸發器移除完成，共移除 ${removedCount} 個觸發器`,
      removedCount: removedCount
    };
    
  } catch (error) {
    Logger.log('移除定時觸發器失敗: ' + error.toString());
    return {
      success: false,
      error: error.toString()
    };
  }
}