/**
 * 工具函數和初始化功能
 */

/**
 * ID 生成器類別
 */
class IDGenerator {
  /**
   * 生成唯一的需求 ID
   */
  static generateRequestId() {
    const prefix = CONFIG.ID_PREFIX.REQUEST;
    const timestamp = new Date().getTime().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const id = prefix + timestamp.slice(0, 3) + random;
    
    // 檢查 ID 是否已存在
    const sheetsWrapper = getSheetsWrapper();
    const existing = sheetsWrapper.findByRequestId(id);
    
    if (existing) {
      // 如果 ID 已存在，遞迴重新生成
      return this.generateRequestId();
    }
    
    return id;
  }

  /**
   * 生成唯一的開發 ID
   */
  static generateDevelopmentId() {
    const prefix = CONFIG.ID_PREFIX.DEVELOPMENT;
    const timestamp = new Date().getTime().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const id = prefix + timestamp.slice(0, 3) + random;
    
    // 檢查 ID 是否已存在（檢查開發 ID 欄位）
    const sheetsWrapper = getSheetsWrapper();
    const results = sheetsWrapper.findRows(CONFIG.SHEET_NAMES.MASTER_REQUESTS, 2, id);
    
    if (results.length > 0) {
      // 如果 ID 已存在，遞迴重新生成
      return this.generateDevelopmentId();
    }
    
    return id;
  }
}

/**
 * 使用者角色判斷工具
 */
class UserRoleManager {
  /**
   * 根據 Email 判斷使用者角色
   * 這裡使用簡單的規則，實際部署時可能需要更複雜的邏輯
   */
  static getUserRole(email) {
    // 預設規則：根據 Email 域名或特定清單判斷
    // 這裡提供基本實作，實際使用時需要根據組織結構調整
    
    if (email.includes('dev.') || email.includes('developer')) {
      return USER_ROLES.DEVELOPER;
    }
    
    if (email.includes('ops.') || email.includes('operations')) {
      return USER_ROLES.OPERATIONS;
    }
    
    // 預設為需求單位
    return USER_ROLES.REQUESTER;
  }

  /**
   * 檢查使用者是否有特定操作權限
   */
  static hasPermission(userEmail, operation, requestData = null) {
    const userRole = this.getUserRole(userEmail);
    
    // 基本權限檢查
    switch (operation) {
      case 'create_request':
        return userRole === USER_ROLES.REQUESTER;
        
      case 'evaluate_request':
        return userRole === USER_ROLES.DEVELOPER;
        
      case 'deploy_system':
        return userRole === USER_ROLES.OPERATIONS;
        
      case 'uat_testing':
        // 只有原申請人可以進行 UAT
        return userRole === USER_ROLES.REQUESTER && 
               requestData && 
               requestData.requester_email === userEmail;
        
      case 'final_confirmation':
        // 只有原申請人可以進行最終確認
        return userRole === USER_ROLES.REQUESTER && 
               requestData && 
               requestData.requester_email === userEmail;
        
      default:
        return false;
    }
  }
}

/**
 * 資料驗證工具
 */
class DataValidator {
  /**
   * 驗證 Email 格式
   */
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * 驗證需求 ID 格式
   */
  static isValidRequestId(id) {
    const regex = /^REQ-[A-Z0-9]{6}$/;
    return regex.test(id);
  }

  /**
   * 驗證開發 ID 格式
   */
  static isValidDevelopmentId(id) {
    const regex = /^DEV-[A-Z0-9]{6}$/;
    return regex.test(id);
  }

  /**
   * 驗證狀態值
   */
  static isValidStatus(status) {
    return Object.values(CONFIG.STATUS).includes(status);
  }

  /**
   * 清理和驗證輸入資料
   */
  static sanitizeInput(input) {
    if (typeof input !== 'string') {
      return input;
    }
    
    // 移除前後空白
    input = input.trim();
    
    // 移除潛在的惡意腳本
    input = input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    
    return input;
  }
}

/**
 * 系統初始化函數
 */
function initializeSystem() {
  try {
    Logger.log('開始初始化系統...');
    
    // 檢查 Spreadsheet ID 是否已設定
    if (!CONFIG.SPREADSHEET_ID) {
      throw new Error('請先設定 SPREADSHEET_ID');
    }
    
    // 初始化 SheetsWrapper
    const sheetsWrapper = getSheetsWrapper();
    
    // 確保需求總表存在
    const masterSheet = sheetsWrapper.getSheet(CONFIG.SHEET_NAMES.MASTER_REQUESTS);
    
    Logger.log('系統初始化完成');
    return true;
    
  } catch (error) {
    Logger.log('系統初始化失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 測試函數 - 用於驗證系統基本功能
 */
function testSystemBasics() {
  try {
    Logger.log('開始測試系統基本功能...');
    
    // 測試 ID 生成
    const requestId = IDGenerator.generateRequestId();
    const devId = IDGenerator.generateDevelopmentId();
    Logger.log('生成的需求 ID: ' + requestId);
    Logger.log('生成的開發 ID: ' + devId);
    
    // 測試資料驗證
    Logger.log('需求 ID 驗證: ' + DataValidator.isValidRequestId(requestId));
    Logger.log('開發 ID 驗證: ' + DataValidator.isValidDevelopmentId(devId));
    
    // 測試使用者角色
    const testEmail = Session.getActiveUser().getEmail();
    const userRole = UserRoleManager.getUserRole(testEmail);
    Logger.log('使用者角色: ' + userRole);
    
    // 測試 RequestRecord
    const testRecord = new RequestRecord({
      requester_email: testEmail,
      requester_name: '測試使用者',
      request_title: '測試需求',
      request_description: '這是一個測試需求'
    });
    
    const validationErrors = testRecord.validate();
    Logger.log('資料驗證結果: ' + (validationErrors.length === 0 ? '通過' : validationErrors.join(', ')));
    
    Logger.log('系統基本功能測試完成');
    return true;
    
  } catch (error) {
    Logger.log('系統測試失敗: ' + error.toString());
    return false;
  }
}

/**
 * 測試資料存取層功能
 */
function testDataAccessLayer() {
  try {
    Logger.log('開始測試資料存取層功能...');
    
    const sheetsWrapper = getSheetsWrapper();
    
    // 測試健康檢查
    Logger.log('執行健康檢查...');
    const healthStatus = sheetsWrapper.healthCheck();
    Logger.log('健康檢查結果: ' + healthStatus.status);
    
    // 測試資料庫資訊
    Logger.log('取得資料庫資訊...');
    const dbInfo = sheetsWrapper.getDatabaseInfo();
    Logger.log('資料庫記錄數: ' + dbInfo.recordCount);
    
    // 測試統計資料
    Logger.log('取得統計資料...');
    const stats = sheetsWrapper.getStatistics();
    Logger.log('總記錄數: ' + stats.total);
    Logger.log('最近一週需求數: ' + stats.recentRequests);
    
    // 測試搜尋功能
    Logger.log('測試搜尋功能...');
    const searchResults = sheetsWrapper.searchRecords({
      status: CONFIG.STATUS.UNDER_EVALUATION
    });
    Logger.log('評估中的需求數: ' + searchResults.length);
    
    Logger.log('資料存取層功能測試完成');
    return true;
    
  } catch (error) {
    Logger.log('資料存取層測試失敗: ' + error.toString());
    return false;
  }
}

/**
 * 取得系統屬性
 * @param {string} propertyName 屬性名稱
 * @param {string} defaultValue 預設值
 * @returns {string} 屬性值
 */
function getSystemProperty(propertyName, defaultValue = '') {
  try {
    const properties = PropertiesService.getScriptProperties();
    return properties.getProperty(propertyName) || defaultValue;
  } catch (error) {
    Logger.log('取得系統屬性失敗: ' + error.toString());
    return defaultValue;
  }
}

/**
 * 設定系統屬性
 * @param {string} propertyName 屬性名稱
 * @param {string} propertyValue 屬性值
 */
function setSystemProperty(propertyName, propertyValue) {
  try {
    const properties = PropertiesService.getScriptProperties();
    properties.setProperty(propertyName, propertyValue);
    Logger.log(`已設定系統屬性: ${propertyName} = ${propertyValue}`);
  } catch (error) {
    Logger.log('設定系統屬性失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 記錄操作日誌
 * @param {string} operation 操作類型
 * @param {string} userEmail 使用者郵件
 * @param {Object} details 詳細資訊
 */
function logOperation(operation, userEmail, details) {
  try {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp: timestamp,
      operation: operation,
      userEmail: userEmail,
      details: details
    };
    
    Logger.log(`[${operation}] 使用者: ${userEmail}, 詳情: ${JSON.stringify(details)}`);
    
    // 這裡可以擴展為寫入專門的日誌工作表
    // 目前先使用 Google Apps Script 的內建日誌
    
  } catch (error) {
    Logger.log('記錄操作日誌失敗: ' + error.toString());
  }
}

/**
 * 記錄錯誤日誌
 * @param {string} errorType 錯誤類型
 * @param {Error} error 錯誤物件
 * @param {Object} context 上下文資訊
 */
function logError(errorType, error, context) {
  try {
    const errorInfo = {
      type: errorType,
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
      context: context
    };
    
    Logger.log(`[ERROR] ${JSON.stringify(errorInfo)}`);
    
    // 這裡可以擴展為寫入專門的錯誤日誌工作表
    // 或發送錯誤通知給管理員
    
  } catch (logError) {
    Logger.log('記錄錯誤日誌失敗: ' + logError.toString());
  }
}

/**
 * 完整的系統測試
 */
function runFullSystemTest() {
  try {
    Logger.log('=== 開始完整系統測試 ===');
    
    // 1. 初始化系統
    Logger.log('1. 初始化系統...');
    const initResult = initializeSystem();
    if (!initResult) {
      throw new Error('系統初始化失敗');
    }
    
    // 2. 測試基本功能
    Logger.log('2. 測試基本功能...');
    const basicResult = testSystemBasics();
    if (!basicResult) {
      throw new Error('基本功能測試失敗');
    }
    
    // 3. 測試資料存取層
    Logger.log('3. 測試資料存取層...');
    const dataResult = testDataAccessLayer();
    if (!dataResult) {
      throw new Error('資料存取層測試失敗');
    }
    
    // 4. 測試 CRUD 操作
    Logger.log('4. 測試 CRUD 操作...');
    const crudResult = testCRUDOperations();
    if (!crudResult) {
      throw new Error('CRUD 操作測試失敗');
    }
    
    Logger.log('=== 完整系統測試通過 ===');
    return true;
    
  } catch (error) {
    Logger.log('=== 完整系統測試失敗: ' + error.toString() + ' ===');
    return false;
  }
}

/**
 * 測試 CRUD 操作
 */
function testCRUDOperations() {
  try {
    Logger.log('開始測試 CRUD 操作...');
    
    const sheetsWrapper = getSheetsWrapper();
    const testEmail = Session.getActiveUser().getEmail();
    
    // 建立測試記錄
    const testRecord = new RequestRecord({
      requester_email: testEmail,
      requester_name: '測試使用者',
      requester_unit: '測試單位',
      request_title: '測試需求 - CRUD',
      request_description: '這是一個用於測試 CRUD 操作的需求',
      business_justification: '測試業務需求',
      expected_completion: '2024-12-31',
      priority: '中'
    });
    
    // 測試新增 (Create)
    Logger.log('測試新增記錄...');
    const createResult = sheetsWrapper.addRequestRecord(testRecord);
    if (!createResult.success) {
      throw new Error('新增記錄失敗');
    }
    const testRequestId = createResult.requestId;
    Logger.log('成功新增記錄，ID: ' + testRequestId);
    
    // 測試讀取 (Read)
    Logger.log('測試讀取記錄...');
    const readResult = sheetsWrapper.findByRequestId(testRequestId);
    if (!readResult) {
      throw new Error('讀取記錄失敗');
    }
    Logger.log('成功讀取記錄');
    
    // 測試更新 (Update)
    Logger.log('測試更新記錄...');
    const updateResult = sheetsWrapper.updateRequestRecord(testRequestId, {
      evaluation_notes: '測試評估備註',
      status: CONFIG.STATUS.IN_DEVELOPMENT
    });
    if (!updateResult.success) {
      throw new Error('更新記錄失敗');
    }
    Logger.log('成功更新記錄');
    
    // 測試狀態更新
    Logger.log('測試狀態更新...');
    const statusResult = sheetsWrapper.updateRequestStatus(
      testRequestId, 
      CONFIG.STATUS.DEV_TESTING_COMPLETE,
      { development_notes: '測試開發備註' }
    );
    if (!statusResult.success) {
      throw new Error('狀態更新失敗');
    }
    Logger.log('成功更新狀態');
    
    // 測試軟刪除 (Delete)
    Logger.log('測試軟刪除記錄...');
    const deleteResult = sheetsWrapper.deleteRequestRecord(testRequestId, '測試完成，清理資料');
    if (!deleteResult.success) {
      throw new Error('軟刪除失敗');
    }
    Logger.log('成功軟刪除記錄');
    
    Logger.log('CRUD 操作測試完成');
    return true;
    
  } catch (error) {
    Logger.log('CRUD 操作測試失敗: ' + error.toString());
    return false;
  }
}