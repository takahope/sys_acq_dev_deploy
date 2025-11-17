/**
 * 錯誤處理模組
 * 提供統一的錯誤處理、記錄和重試機制
 */

/**
 * 錯誤類型常數
 */
const ERROR_TYPES = {
  VALIDATION: 'VALIDATION_ERROR',
  AUTHENTICATION: 'AUTHENTICATION_ERROR',
  AUTHORIZATION: 'AUTHORIZATION_ERROR',
  DATA_ACCESS: 'DATA_ACCESS_ERROR',
  NETWORK: 'NETWORK_ERROR',
  SYSTEM: 'SYSTEM_ERROR',
  BUSINESS_LOGIC: 'BUSINESS_LOGIC_ERROR',
  USER_INPUT: 'USER_INPUT_ERROR'
};

/**
 * 錯誤嚴重程度
 */
const ERROR_SEVERITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL'
};

/**
 * 自定義錯誤類別
 */
class SystemError extends Error {
  constructor(message, type = ERROR_TYPES.SYSTEM, severity = ERROR_SEVERITY.MEDIUM, context = {}) {
    super(message);
    this.name = 'SystemError';
    this.type = type;
    this.severity = severity;
    this.context = context;
    this.timestamp = new Date().toISOString();
    this.userEmail = this.getCurrentUserEmail();
  }
  
  getCurrentUserEmail() {
    try {
      return Session.getActiveUser().getEmail();
    } catch (error) {
      return 'unknown';
    }
  }
}

/**
 * 驗證錯誤類別
 */
class ValidationError extends SystemError {
  constructor(message, field = null, value = null) {
    super(message, ERROR_TYPES.VALIDATION, ERROR_SEVERITY.LOW, { field, value });
    this.name = 'ValidationError';
    this.field = field;
    this.value = value;
  }
}

/**
 * 認證錯誤類別
 */
class AuthenticationError extends SystemError {
  constructor(message) {
    super(message, ERROR_TYPES.AUTHENTICATION, ERROR_SEVERITY.HIGH);
    this.name = 'AuthenticationError';
  }
}

/**
 * 授權錯誤類別
 */
class AuthorizationError extends SystemError {
  constructor(message, requiredPermission = null) {
    super(message, ERROR_TYPES.AUTHORIZATION, ERROR_SEVERITY.MEDIUM, { requiredPermission });
    this.name = 'AuthorizationError';
    this.requiredPermission = requiredPermission;
  }
}

/**
 * 資料存取錯誤類別
 */
class DataAccessError extends SystemError {
  constructor(message, operation = null, data = null) {
    super(message, ERROR_TYPES.DATA_ACCESS, ERROR_SEVERITY.HIGH, { operation, data });
    this.name = 'DataAccessError';
    this.operation = operation;
  }
}

/**
 * 業務邏輯錯誤類別
 */
class BusinessLogicError extends SystemError {
  constructor(message, businessRule = null) {
    super(message, ERROR_TYPES.BUSINESS_LOGIC, ERROR_SEVERITY.MEDIUM, { businessRule });
    this.name = 'BusinessLogicError';
    this.businessRule = businessRule;
  }
}

/**
 * 錯誤處理器主類別
 */
class ErrorHandler {
  
  /**
   * 處理錯誤的主要方法
   * @param {Error} error 錯誤物件
   * @param {string} context 錯誤上下文
   * @param {Object} additionalInfo 額外資訊
   * @returns {Object} 處理結果
   */
  static handleError(error, context = 'Unknown', additionalInfo = {}) {
    try {
      // 記錄錯誤
      const errorRecord = this.logError(error, context, additionalInfo);
      
      // 根據錯誤類型決定處理方式
      const handlingResult = this.processErrorByType(error, context);
      
      // 決定是否需要通知
      if (this.shouldNotifyAdmin(error)) {
        this.notifyAdmin(error, context, errorRecord);
      }
      
      // 回傳使用者友善的錯誤訊息
      return {
        success: false,
        error: {
          message: this.getUserFriendlyMessage(error),
          type: error.type || ERROR_TYPES.SYSTEM,
          severity: error.severity || ERROR_SEVERITY.MEDIUM,
          canRetry: this.canRetry(error),
          errorId: errorRecord.id
        },
        originalError: error.message
      };
      
    } catch (handlingError) {
      // 如果錯誤處理本身失敗，記錄並回傳基本錯誤訊息
      Logger.log('錯誤處理器本身發生錯誤: ' + handlingError.toString());
      return {
        success: false,
        error: {
          message: '系統發生未預期的錯誤，請稍後再試',
          type: ERROR_TYPES.SYSTEM,
          severity: ERROR_SEVERITY.HIGH,
          canRetry: true,
          errorId: 'HANDLER_ERROR_' + Date.now()
        }
      };
    }
  }
  
  /**
   * 記錄錯誤到日誌
   * @param {Error} error 錯誤物件
   * @param {string} context 錯誤上下文
   * @param {Object} additionalInfo 額外資訊
   * @returns {Object} 錯誤記錄
   */
  static logError(error, context, additionalInfo) {
    const errorId = 'ERR_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8);
    
    const errorRecord = {
      id: errorId,
      timestamp: new Date().toISOString(),
      type: error.type || ERROR_TYPES.SYSTEM,
      severity: error.severity || ERROR_SEVERITY.MEDIUM,
      message: error.message,
      stack: error.stack,
      context: context,
      userEmail: error.userEmail || this.getCurrentUserEmail(),
      additionalInfo: additionalInfo,
      userAgent: this.getUserAgent(),
      sessionInfo: this.getSessionInfo()
    };
    
    // 記錄到 Google Apps Script 日誌
    Logger.log(`[ERROR] ${JSON.stringify(errorRecord)}`);
    
    // 如果是嚴重錯誤，也記錄到錯誤工作表（如果存在）
    if (error.severity === ERROR_SEVERITY.HIGH || error.severity === ERROR_SEVERITY.CRITICAL) {
      try {
        this.logToErrorSheet(errorRecord);
      } catch (sheetError) {
        Logger.log('記錄錯誤到工作表失敗: ' + sheetError.toString());
      }
    }
    
    return errorRecord;
  }
  
  /**
   * 根據錯誤類型進行特定處理
   * @param {Error} error 錯誤物件
   * @param {string} context 錯誤上下文
   * @returns {Object} 處理結果
   */
  static processErrorByType(error, context) {
    switch (error.type) {
      case ERROR_TYPES.VALIDATION:
        return this.handleValidationError(error, context);
        
      case ERROR_TYPES.AUTHENTICATION:
        return this.handleAuthenticationError(error, context);
        
      case ERROR_TYPES.AUTHORIZATION:
        return this.handleAuthorizationError(error, context);
        
      case ERROR_TYPES.DATA_ACCESS:
        return this.handleDataAccessError(error, context);
        
      case ERROR_TYPES.NETWORK:
        return this.handleNetworkError(error, context);
        
      case ERROR_TYPES.BUSINESS_LOGIC:
        return this.handleBusinessLogicError(error, context);
        
      default:
        return this.handleGenericError(error, context);
    }
  }
  
  /**
   * 處理驗證錯誤
   */
  static handleValidationError(error, context) {
    // 驗證錯誤通常不需要重試，直接回傳給使用者
    return {
      action: 'return_to_user',
      canRetry: false,
      userMessage: error.message
    };
  }
  
  /**
   * 處理認證錯誤
   */
  static handleAuthenticationError(error, context) {
    // 認證錯誤需要重新登入
    return {
      action: 'redirect_to_login',
      canRetry: true,
      userMessage: '請重新登入系統'
    };
  }
  
  /**
   * 處理授權錯誤
   */
  static handleAuthorizationError(error, context) {
    // 授權錯誤不能重試，需要聯絡管理員
    return {
      action: 'show_permission_error',
      canRetry: false,
      userMessage: '您沒有執行此操作的權限，請聯絡系統管理員'
    };
  }
  
  /**
   * 處理資料存取錯誤
   */
  static handleDataAccessError(error, context) {
    // 資料存取錯誤可能是暫時性的，可以重試
    return {
      action: 'allow_retry',
      canRetry: true,
      userMessage: '資料存取發生錯誤，請稍後再試'
    };
  }
  
  /**
   * 處理網路錯誤
   */
  static handleNetworkError(error, context) {
    // 網路錯誤通常是暫時性的
    return {
      action: 'allow_retry',
      canRetry: true,
      userMessage: '網路連線發生問題，請檢查網路連線後重試'
    };
  }
  
  /**
   * 處理業務邏輯錯誤
   */
  static handleBusinessLogicError(error, context) {
    // 業務邏輯錯誤通常不能重試
    return {
      action: 'return_to_user',
      canRetry: false,
      userMessage: error.message
    };
  }
  
  /**
   * 處理一般錯誤
   */
  static handleGenericError(error, context) {
    return {
      action: 'allow_retry',
      canRetry: true,
      userMessage: '系統發生錯誤，請稍後再試'
    };
  }
  
  /**
   * 取得使用者友善的錯誤訊息
   * @param {Error} error 錯誤物件
   * @returns {string} 使用者友善的錯誤訊息
   */
  static getUserFriendlyMessage(error) {
    // 如果是自定義錯誤且有使用者友善訊息，直接使用
    if (error instanceof SystemError) {
      return error.message;
    }
    
    // 根據錯誤類型回傳預設訊息
    const friendlyMessages = {
      [ERROR_TYPES.VALIDATION]: '輸入的資料格式不正確，請檢查後重新輸入',
      [ERROR_TYPES.AUTHENTICATION]: '身份驗證失敗，請重新登入',
      [ERROR_TYPES.AUTHORIZATION]: '您沒有執行此操作的權限',
      [ERROR_TYPES.DATA_ACCESS]: '資料存取發生錯誤，請稍後再試',
      [ERROR_TYPES.NETWORK]: '網路連線發生問題，請檢查網路後重試',
      [ERROR_TYPES.BUSINESS_LOGIC]: '操作不符合業務規則',
      [ERROR_TYPES.USER_INPUT]: '輸入的資料有誤，請檢查後重新輸入'
    };
    
    return friendlyMessages[error.type] || '系統發生未預期的錯誤，請稍後再試';
  }
  
  /**
   * 判斷錯誤是否可以重試
   * @param {Error} error 錯誤物件
   * @returns {boolean} 是否可以重試
   */
  static canRetry(error) {
    const nonRetryableTypes = [
      ERROR_TYPES.VALIDATION,
      ERROR_TYPES.AUTHORIZATION,
      ERROR_TYPES.BUSINESS_LOGIC
    ];
    
    return !nonRetryableTypes.includes(error.type);
  }
  
  /**
   * 判斷是否需要通知管理員
   * @param {Error} error 錯誤物件
   * @returns {boolean} 是否需要通知
   */
  static shouldNotifyAdmin(error) {
    return error.severity === ERROR_SEVERITY.HIGH || 
           error.severity === ERROR_SEVERITY.CRITICAL;
  }
  
  /**
   * 通知管理員
   * @param {Error} error 錯誤物件
   * @param {string} context 錯誤上下文
   * @param {Object} errorRecord 錯誤記錄
   */
  static notifyAdmin(error, context, errorRecord) {
    try {
      const adminEmail = getSystemProperty('ADMIN_NOTIFICATION_EMAIL');
      if (!adminEmail) {
        Logger.log('未設定管理員通知信箱，跳過錯誤通知');
        return;
      }
      
      const subject = `[系統開發流程] ${error.severity} 錯誤通知 - ${errorRecord.id}`;
      const body = `
系統管理員，

系統發生了需要注意的錯誤：

錯誤ID：${errorRecord.id}
錯誤時間：${errorRecord.timestamp}
錯誤類型：${error.type}
嚴重程度：${error.severity}
錯誤訊息：${error.message}
發生位置：${context}
使用者：${errorRecord.userEmail}

${error.stack ? '錯誤堆疊：\n' + error.stack : ''}

${errorRecord.additionalInfo ? '額外資訊：\n' + JSON.stringify(errorRecord.additionalInfo, null, 2) : ''}

請檢查系統狀態並採取必要的修復措施。

此為系統自動發送的通知郵件。
      `;
      
      MailApp.sendEmail({
        to: adminEmail,
        subject: subject,
        body: body
      });
      
      Logger.log('已發送錯誤通知給管理員: ' + adminEmail);
      
    } catch (notificationError) {
      Logger.log('發送管理員通知失敗: ' + notificationError.toString());
    }
  }
  
  /**
   * 記錄錯誤到錯誤工作表
   * @param {Object} errorRecord 錯誤記錄
   */
  static logToErrorSheet(errorRecord) {
    try {
      const sheetsWrapper = getSheetsWrapper();
      const errorSheetName = '錯誤日誌';
      
      // 檢查錯誤日誌工作表是否存在，不存在則建立
      let errorSheet;
      try {
        errorSheet = sheetsWrapper.getSheet(errorSheetName);
      } catch (error) {
        // 工作表不存在，建立新的
        errorSheet = sheetsWrapper.createErrorLogSheet(errorSheetName);
      }
      
      // 準備要寫入的資料
      const rowData = [
        errorRecord.id,
        errorRecord.timestamp,
        errorRecord.type,
        errorRecord.severity,
        errorRecord.message,
        errorRecord.context,
        errorRecord.userEmail,
        JSON.stringify(errorRecord.additionalInfo),
        errorRecord.stack || '',
        errorRecord.userAgent || '',
        JSON.stringify(errorRecord.sessionInfo)
      ];
      
      // 寫入資料
      errorSheet.appendRow(rowData);
      
      Logger.log('錯誤已記錄到錯誤日誌工作表: ' + errorRecord.id);
      
    } catch (error) {
      Logger.log('記錄錯誤到工作表失敗: ' + error.toString());
      // 不拋出錯誤，避免影響主要流程
    }
  }
  
  /**
   * 取得目前使用者 Email
   * @returns {string} 使用者 Email
   */
  static getCurrentUserEmail() {
    try {
      return Session.getActiveUser().getEmail();
    } catch (error) {
      return 'unknown';
    }
  }
  
  /**
   * 取得使用者代理字串
   * @returns {string} 使用者代理字串
   */
  static getUserAgent() {
    try {
      // Google Apps Script 環境中無法直接取得 User Agent
      // 這裡回傳基本資訊
      return 'Google Apps Script Environment';
    } catch (error) {
      return 'unknown';
    }
  }
  
  /**
   * 取得會話資訊
   * @returns {Object} 會話資訊
   */
  static getSessionInfo() {
    try {
      return {
        timezone: Session.getScriptTimeZone(),
        locale: Session.getActiveLocale(),
        temporaryActiveUserKey: Session.getTemporaryActiveUserKey()
      };
    } catch (error) {
      return {};
    }
  }
}

/**
 * 重試機制類別
 */
class RetryHandler {
  
  /**
   * 執行帶重試機制的操作
   * @param {Function} operation 要執行的操作
   * @param {Object} options 重試選項
   * @returns {any} 操作結果
   */
  static async executeWithRetry(operation, options = {}) {
    const {
      maxRetries = CONFIG.SETTINGS.MAX_RETRIES,
      retryDelay = CONFIG.SETTINGS.RETRY_DELAY_MS,
      retryCondition = this.defaultRetryCondition,
      onRetry = null
    } = options;
    
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
      try {
        const result = await operation();
        
        // 如果成功且有重試過，記錄成功資訊
        if (attempt > 1) {
          Logger.log(`操作在第 ${attempt} 次嘗試後成功`);
        }
        
        return result;
        
      } catch (error) {
        lastError = error;
        
        // 檢查是否應該重試
        if (attempt <= maxRetries && retryCondition(error, attempt)) {
          Logger.log(`操作失敗，第 ${attempt} 次重試: ${error.message}`);
          
          // 執行重試回調
          if (onRetry) {
            try {
              await onRetry(error, attempt);
            } catch (callbackError) {
              Logger.log('重試回調執行失敗: ' + callbackError.toString());
            }
          }
          
          // 等待後重試
          await this.delay(retryDelay * attempt); // 指數退避
          continue;
        }
        
        // 不應該重試或已達最大重試次數
        break;
      }
    }
    
    // 所有重試都失敗，拋出最後的錯誤
    throw new SystemError(
      `操作失敗，已重試 ${maxRetries} 次: ${lastError.message}`,
      ERROR_TYPES.SYSTEM,
      ERROR_SEVERITY.HIGH,
      { originalError: lastError.message, attempts: maxRetries + 1 }
    );
  }
  
  /**
   * 預設重試條件
   * @param {Error} error 錯誤物件
   * @param {number} attempt 嘗試次數
   * @returns {boolean} 是否應該重試
   */
  static defaultRetryCondition(error, attempt) {
    // 不重試的錯誤類型
    const nonRetryableTypes = [
      ERROR_TYPES.VALIDATION,
      ERROR_TYPES.AUTHORIZATION,
      ERROR_TYPES.BUSINESS_LOGIC
    ];
    
    if (error.type && nonRetryableTypes.includes(error.type)) {
      return false;
    }
    
    // 特定錯誤訊息不重試
    const nonRetryableMessages = [
      '權限不足',
      '資料驗證失敗',
      '使用者未登入'
    ];
    
    for (const message of nonRetryableMessages) {
      if (error.message.includes(message)) {
        return false;
      }
    }
    
    return true;
  }
  
  /**
   * 延遲函數
   * @param {number} ms 延遲毫秒數
   * @returns {Promise} Promise 物件
   */
  static delay(ms) {
    return new Promise(resolve => {
      Utilities.sleep(ms);
      resolve();
    });
  }
}

/**
 * 全域錯誤處理函數
 * 供其他模組使用的便利函數
 */

/**
 * 安全執行函數，自動處理錯誤
 * @param {Function} fn 要執行的函數
 * @param {string} context 執行上下文
 * @param {Object} options 選項
 * @returns {any} 執行結果
 */
function safeExecute(fn, context = 'Unknown', options = {}) {
  try {
    const result = fn();
    return {
      success: true,
      data: result
    };
  } catch (error) {
    return ErrorHandler.handleError(error, context, options);
  }
}

/**
 * 安全執行帶重試的函數
 * @param {Function} fn 要執行的函數
 * @param {string} context 執行上下文
 * @param {Object} retryOptions 重試選項
 * @returns {any} 執行結果
 */
function safeExecuteWithRetry(fn, context = 'Unknown', retryOptions = {}) {
  try {
    const result = RetryHandler.executeWithRetry(fn, retryOptions);
    return {
      success: true,
      data: result
    };
  } catch (error) {
    return ErrorHandler.handleError(error, context, retryOptions);
  }
}

/**
 * 拋出驗證錯誤
 * @param {string} message 錯誤訊息
 * @param {string} field 欄位名稱
 * @param {any} value 欄位值
 */
function throwValidationError(message, field = null, value = null) {
  throw new ValidationError(message, field, value);
}

/**
 * 拋出認證錯誤
 * @param {string} message 錯誤訊息
 */
function throwAuthenticationError(message) {
  throw new AuthenticationError(message);
}

/**
 * 拋出授權錯誤
 * @param {string} message 錯誤訊息
 * @param {string} requiredPermission 所需權限
 */
function throwAuthorizationError(message, requiredPermission = null) {
  throw new AuthorizationError(message, requiredPermission);
}

/**
 * 拋出資料存取錯誤
 * @param {string} message 錯誤訊息
 * @param {string} operation 操作類型
 * @param {any} data 相關資料
 */
function throwDataAccessError(message, operation = null, data = null) {
  throw new DataAccessError(message, operation, data);
}

/**
 * 拋出業務邏輯錯誤
 * @param {string} message 錯誤訊息
 * @param {string} businessRule 業務規則
 */
function throwBusinessLogicError(message, businessRule = null) {
  throw new BusinessLogicError(message, businessRule);
}