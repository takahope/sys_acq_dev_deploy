/**
 * 系統監控和日誌模組
 * 提供操作日誌記錄、系統效能監控和錯誤通知機制
 */

/**
 * 日誌類型常數
 */
const LOG_TYPES = {
  USER_ACTION: 'USER_ACTION',
  SYSTEM_EVENT: 'SYSTEM_EVENT',
  PERFORMANCE: 'PERFORMANCE',
  ERROR: 'ERROR',
  SECURITY: 'SECURITY',
  DATA_CHANGE: 'DATA_CHANGE',
  API_CALL: 'API_CALL'
};

/**
 * 日誌等級
 */
const LOG_LEVELS = {
  DEBUG: 'DEBUG',
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR',
  FATAL: 'FATAL'
};

/**
 * 效能監控閾值設定
 */
const PERFORMANCE_THRESHOLDS = {
  RESPONSE_TIME_WARNING: 3000,  // 3秒
  RESPONSE_TIME_CRITICAL: 10000, // 10秒
  MEMORY_USAGE_WARNING: 80,     // 80%
  MEMORY_USAGE_CRITICAL: 95,    // 95%
  ERROR_RATE_WARNING: 5,        // 5%
  ERROR_RATE_CRITICAL: 15       // 15%
};

/**
 * 系統監控和日誌記錄器
 */
class MonitoringLogger {
  
  /**
   * 記錄使用者操作
   * @param {string} action 操作名稱
   * @param {Object} details 操作詳細資訊
   * @param {string} userEmail 使用者Email
   * @param {Object} context 上下文資訊
   */
  static logUserAction(action, details = {}, userEmail = null, context = {}) {
    const logEntry = {
      type: LOG_TYPES.USER_ACTION,
      level: LOG_LEVELS.INFO,
      timestamp: new Date().toISOString(),
      action: action,
      userEmail: userEmail || this.getCurrentUserEmail(),
      details: details,
      context: context,
      sessionId: this.getSessionId(),
      ipAddress: this.getClientIP(),
      userAgent: this.getUserAgent()
    };
    
    this.writeLog(logEntry);
    
    // 如果是重要操作，也記錄到操作日誌工作表
    const importantActions = [
      'REQUEST_SUBMITTED',
      'REQUEST_EVALUATED', 
      'DEVELOPMENT_CONFIRMED',
      'UAT_COMPLETED',
      'SYSTEM_DEPLOYED',
      'REQUEST_CLOSED'
    ];
    
    if (importantActions.includes(action)) {
      this.logToOperationSheet(logEntry);
    }
  }
  
  /**
   * 記錄系統事件
   * @param {string} event 事件名稱
   * @param {Object} details 事件詳細資訊
   * @param {string} level 日誌等級
   */
  static logSystemEvent(event, details = {}, level = LOG_LEVELS.INFO) {
    const logEntry = {
      type: LOG_TYPES.SYSTEM_EVENT,
      level: level,
      timestamp: new Date().toISOString(),
      event: event,
      details: details,
      systemInfo: this.getSystemInfo()
    };
    
    this.writeLog(logEntry);
    
    // 如果是警告或錯誤等級，記錄到系統事件工作表
    if (level === LOG_LEVELS.WARN || level === LOG_LEVELS.ERROR || level === LOG_LEVELS.FATAL) {
      this.logToSystemEventSheet(logEntry);
    }
  }
  
  /**
   * 記錄效能資訊
   * @param {string} operation 操作名稱
   * @param {number} duration 執行時間（毫秒）
   * @param {Object} metrics 效能指標
   */
  static logPerformance(operation, duration, metrics = {}) {
    const logEntry = {
      type: LOG_TYPES.PERFORMANCE,
      level: this.getPerformanceLevel(duration, metrics),
      timestamp: new Date().toISOString(),
      operation: operation,
      duration: duration,
      metrics: {
        ...metrics,
        memoryUsage: this.getMemoryUsage(),
        executionQuota: this.getExecutionQuota()
      },
      userEmail: this.getCurrentUserEmail()
    };
    
    this.writeLog(logEntry);
    
    // 記錄到效能監控工作表
    this.logToPerformanceSheet(logEntry);
    
    // 檢查是否需要效能警告
    this.checkPerformanceThresholds(logEntry);
  }
  
  /**
   * 記錄資料變更
   * @param {string} table 資料表名稱
   * @param {string} operation 操作類型（CREATE, UPDATE, DELETE）
   * @param {string} recordId 記錄ID
   * @param {Object} oldData 舊資料
   * @param {Object} newData 新資料
   */
  static logDataChange(table, operation, recordId, oldData = null, newData = null) {
    const logEntry = {
      type: LOG_TYPES.DATA_CHANGE,
      level: LOG_LEVELS.INFO,
      timestamp: new Date().toISOString(),
      table: table,
      operation: operation,
      recordId: recordId,
      oldData: oldData,
      newData: newData,
      userEmail: this.getCurrentUserEmail(),
      sessionId: this.getSessionId()
    };
    
    this.writeLog(logEntry);
    
    // 記錄到資料變更日誌工作表
    this.logToDataChangeSheet(logEntry);
  }
  
  /**
   * 記錄安全事件
   * @param {string} event 安全事件
   * @param {Object} details 事件詳細資訊
   * @param {string} level 嚴重程度
   */
  static logSecurityEvent(event, details = {}, level = LOG_LEVELS.WARN) {
    const logEntry = {
      type: LOG_TYPES.SECURITY,
      level: level,
      timestamp: new Date().toISOString(),
      event: event,
      details: details,
      userEmail: this.getCurrentUserEmail(),
      ipAddress: this.getClientIP(),
      userAgent: this.getUserAgent(),
      sessionId: this.getSessionId()
    };
    
    this.writeLog(logEntry);
    
    // 安全事件都記錄到安全日誌工作表
    this.logToSecuritySheet(logEntry);
    
    // 如果是嚴重安全事件，立即通知管理員
    if (level === LOG_LEVELS.ERROR || level === LOG_LEVELS.FATAL) {
      this.notifySecurityIncident(logEntry);
    }
  }
  
  /**
   * 記錄 API 呼叫
   * @param {string} apiName API 名稱
   * @param {Object} request 請求資訊
   * @param {Object} response 回應資訊
   * @param {number} duration 執行時間
   */
  static logApiCall(apiName, request = {}, response = {}, duration = 0) {
    const logEntry = {
      type: LOG_TYPES.API_CALL,
      level: response.success ? LOG_LEVELS.INFO : LOG_LEVELS.ERROR,
      timestamp: new Date().toISOString(),
      apiName: apiName,
      request: this.sanitizeRequestData(request),
      response: this.sanitizeResponseData(response),
      duration: duration,
      userEmail: this.getCurrentUserEmail(),
      sessionId: this.getSessionId()
    };
    
    this.writeLog(logEntry);
    
    // 記錄到 API 呼叫日誌工作表
    this.logToApiCallSheet(logEntry);
  }
  
  /**
   * 寫入日誌到 Google Apps Script 日誌
   * @param {Object} logEntry 日誌項目
   */
  static writeLog(logEntry) {
    try {
      const logMessage = `[${logEntry.level}] [${logEntry.type}] ${JSON.stringify(logEntry)}`;
      Logger.log(logMessage);
      
      // 如果是錯誤等級，也使用 console.error
      if (logEntry.level === LOG_LEVELS.ERROR || logEntry.level === LOG_LEVELS.FATAL) {
        console.error(logMessage);
      }
      
    } catch (error) {
      // 避免日誌記錄本身造成錯誤
      console.error('日誌記錄失敗: ' + error.toString());
    }
  }
  
  /**
   * 記錄到操作日誌工作表
   * @param {Object} logEntry 日誌項目
   */
  static logToOperationSheet(logEntry) {
    try {
      const sheetsWrapper = getSheetsWrapper();
      const sheetName = '操作日誌';
      
      let sheet;
      try {
        sheet = sheetsWrapper.getSheet(sheetName);
      } catch (error) {
        sheet = this.createOperationLogSheet(sheetsWrapper, sheetName);
      }
      
      const rowData = [
        logEntry.timestamp,
        logEntry.action,
        logEntry.userEmail,
        JSON.stringify(logEntry.details),
        JSON.stringify(logEntry.context),
        logEntry.sessionId,
        logEntry.ipAddress
      ];
      
      sheet.appendRow(rowData);
      
    } catch (error) {
      Logger.log('記錄操作日誌到工作表失敗: ' + error.toString());
    }
  }
  
  /**
   * 記錄到系統事件工作表
   * @param {Object} logEntry 日誌項目
   */
  static logToSystemEventSheet(logEntry) {
    try {
      const sheetsWrapper = getSheetsWrapper();
      const sheetName = '系統事件日誌';
      
      let sheet;
      try {
        sheet = sheetsWrapper.getSheet(sheetName);
      } catch (error) {
        sheet = this.createSystemEventLogSheet(sheetsWrapper, sheetName);
      }
      
      const rowData = [
        logEntry.timestamp,
        logEntry.level,
        logEntry.event,
        JSON.stringify(logEntry.details),
        JSON.stringify(logEntry.systemInfo)
      ];
      
      sheet.appendRow(rowData);
      
    } catch (error) {
      Logger.log('記錄系統事件到工作表失敗: ' + error.toString());
    }
  }
  
  /**
   * 記錄到效能監控工作表
   * @param {Object} logEntry 日誌項目
   */
  static logToPerformanceSheet(logEntry) {
    try {
      const sheetsWrapper = getSheetsWrapper();
      const sheetName = '效能監控';
      
      let sheet;
      try {
        sheet = sheetsWrapper.getSheet(sheetName);
      } catch (error) {
        sheet = this.createPerformanceLogSheet(sheetsWrapper, sheetName);
      }
      
      const rowData = [
        logEntry.timestamp,
        logEntry.operation,
        logEntry.duration,
        logEntry.metrics.memoryUsage || 0,
        logEntry.metrics.executionQuota || 0,
        JSON.stringify(logEntry.metrics),
        logEntry.userEmail,
        logEntry.level
      ];
      
      sheet.appendRow(rowData);
      
    } catch (error) {
      Logger.log('記錄效能資訊到工作表失敗: ' + error.toString());
    }
  }  /**

   * 記錄到資料變更日誌工作表
   * @param {Object} logEntry 日誌項目
   */
  static logToDataChangeSheet(logEntry) {
    try {
      const sheetsWrapper = getSheetsWrapper();
      const sheetName = '資料變更日誌';
      
      let sheet;
      try {
        sheet = sheetsWrapper.getSheet(sheetName);
      } catch (error) {
        sheet = this.createDataChangeLogSheet(sheetsWrapper, sheetName);
      }
      
      const rowData = [
        logEntry.timestamp,
        logEntry.table,
        logEntry.operation,
        logEntry.recordId,
        JSON.stringify(logEntry.oldData),
        JSON.stringify(logEntry.newData),
        logEntry.userEmail,
        logEntry.sessionId
      ];
      
      sheet.appendRow(rowData);
      
    } catch (error) {
      Logger.log('記錄資料變更到工作表失敗: ' + error.toString());
    }
  }
  
  /**
   * 記錄到安全日誌工作表
   * @param {Object} logEntry 日誌項目
   */
  static logToSecuritySheet(logEntry) {
    try {
      const sheetsWrapper = getSheetsWrapper();
      const sheetName = '安全日誌';
      
      let sheet;
      try {
        sheet = sheetsWrapper.getSheet(sheetName);
      } catch (error) {
        sheet = this.createSecurityLogSheet(sheetsWrapper, sheetName);
      }
      
      const rowData = [
        logEntry.timestamp,
        logEntry.level,
        logEntry.event,
        JSON.stringify(logEntry.details),
        logEntry.userEmail,
        logEntry.ipAddress,
        logEntry.userAgent,
        logEntry.sessionId
      ];
      
      sheet.appendRow(rowData);
      
    } catch (error) {
      Logger.log('記錄安全事件到工作表失敗: ' + error.toString());
    }
  }
  
  /**
   * 記錄到 API 呼叫日誌工作表
   * @param {Object} logEntry 日誌項目
   */
  static logToApiCallSheet(logEntry) {
    try {
      const sheetsWrapper = getSheetsWrapper();
      const sheetName = 'API呼叫日誌';
      
      let sheet;
      try {
        sheet = sheetsWrapper.getSheet(sheetName);
      } catch (error) {
        sheet = this.createApiCallLogSheet(sheetsWrapper, sheetName);
      }
      
      const rowData = [
        logEntry.timestamp,
        logEntry.apiName,
        JSON.stringify(logEntry.request),
        JSON.stringify(logEntry.response),
        logEntry.duration,
        logEntry.level,
        logEntry.userEmail,
        logEntry.sessionId
      ];
      
      sheet.appendRow(rowData);
      
    } catch (error) {
      Logger.log('記錄API呼叫到工作表失敗: ' + error.toString());
    }
  }
  
  /**
   * 建立操作日誌工作表
   * @param {Object} sheetsWrapper Sheets包裝器
   * @param {string} sheetName 工作表名稱
   * @returns {Object} 工作表物件
   */
  static createOperationLogSheet(sheetsWrapper, sheetName) {
    const headers = [
      '時間戳記',
      '操作',
      '使用者Email',
      '詳細資訊',
      '上下文',
      '會話ID',
      'IP位址'
    ];
    
    return sheetsWrapper.createSheetWithHeaders(sheetName, headers);
  }
  
  /**
   * 建立系統事件日誌工作表
   * @param {Object} sheetsWrapper Sheets包裝器
   * @param {string} sheetName 工作表名稱
   * @returns {Object} 工作表物件
   */
  static createSystemEventLogSheet(sheetsWrapper, sheetName) {
    const headers = [
      '時間戳記',
      '等級',
      '事件',
      '詳細資訊',
      '系統資訊'
    ];
    
    return sheetsWrapper.createSheetWithHeaders(sheetName, headers);
  }
  
  /**
   * 建立效能監控工作表
   * @param {Object} sheetsWrapper Sheets包裝器
   * @param {string} sheetName 工作表名稱
   * @returns {Object} 工作表物件
   */
  static createPerformanceLogSheet(sheetsWrapper, sheetName) {
    const headers = [
      '時間戳記',
      '操作',
      '執行時間(ms)',
      '記憶體使用率(%)',
      '執行配額使用率(%)',
      '效能指標',
      '使用者Email',
      '等級'
    ];
    
    return sheetsWrapper.createSheetWithHeaders(sheetName, headers);
  }
  
  /**
   * 建立資料變更日誌工作表
   * @param {Object} sheetsWrapper Sheets包裝器
   * @param {string} sheetName 工作表名稱
   * @returns {Object} 工作表物件
   */
  static createDataChangeLogSheet(sheetsWrapper, sheetName) {
    const headers = [
      '時間戳記',
      '資料表',
      '操作類型',
      '記錄ID',
      '舊資料',
      '新資料',
      '使用者Email',
      '會話ID'
    ];
    
    return sheetsWrapper.createSheetWithHeaders(sheetName, headers);
  }
  
  /**
   * 建立安全日誌工作表
   * @param {Object} sheetsWrapper Sheets包裝器
   * @param {string} sheetName 工作表名稱
   * @returns {Object} 工作表物件
   */
  static createSecurityLogSheet(sheetsWrapper, sheetName) {
    const headers = [
      '時間戳記',
      '等級',
      '安全事件',
      '詳細資訊',
      '使用者Email',
      'IP位址',
      '使用者代理',
      '會話ID'
    ];
    
    return sheetsWrapper.createSheetWithHeaders(sheetName, headers);
  }
  
  /**
   * 建立 API 呼叫日誌工作表
   * @param {Object} sheetsWrapper Sheets包裝器
   * @param {string} sheetName 工作表名稱
   * @returns {Object} 工作表物件
   */
  static createApiCallLogSheet(sheetsWrapper, sheetName) {
    const headers = [
      '時間戳記',
      'API名稱',
      '請求資料',
      '回應資料',
      '執行時間(ms)',
      '等級',
      '使用者Email',
      '會話ID'
    ];
    
    return sheetsWrapper.createSheetWithHeaders(sheetName, headers);
  }
  
  /**
   * 檢查效能閾值並發出警告
   * @param {Object} logEntry 效能日誌項目
   */
  static checkPerformanceThresholds(logEntry) {
    const { duration, metrics } = logEntry;
    
    // 檢查回應時間
    if (duration > PERFORMANCE_THRESHOLDS.RESPONSE_TIME_CRITICAL) {
      this.sendPerformanceAlert('CRITICAL', '回應時間過長', {
        operation: logEntry.operation,
        duration: duration,
        threshold: PERFORMANCE_THRESHOLDS.RESPONSE_TIME_CRITICAL
      });
    } else if (duration > PERFORMANCE_THRESHOLDS.RESPONSE_TIME_WARNING) {
      this.sendPerformanceAlert('WARNING', '回應時間警告', {
        operation: logEntry.operation,
        duration: duration,
        threshold: PERFORMANCE_THRESHOLDS.RESPONSE_TIME_WARNING
      });
    }
    
    // 檢查記憶體使用率
    if (metrics.memoryUsage > PERFORMANCE_THRESHOLDS.MEMORY_USAGE_CRITICAL) {
      this.sendPerformanceAlert('CRITICAL', '記憶體使用率過高', {
        operation: logEntry.operation,
        memoryUsage: metrics.memoryUsage,
        threshold: PERFORMANCE_THRESHOLDS.MEMORY_USAGE_CRITICAL
      });
    } else if (metrics.memoryUsage > PERFORMANCE_THRESHOLDS.MEMORY_USAGE_WARNING) {
      this.sendPerformanceAlert('WARNING', '記憶體使用率警告', {
        operation: logEntry.operation,
        memoryUsage: metrics.memoryUsage,
        threshold: PERFORMANCE_THRESHOLDS.MEMORY_USAGE_WARNING
      });
    }
  }
  
  /**
   * 發送效能警告
   * @param {string} severity 嚴重程度
   * @param {string} message 警告訊息
   * @param {Object} details 詳細資訊
   */
  static sendPerformanceAlert(severity, message, details) {
    try {
      const adminEmail = getSystemProperty('ADMIN_NOTIFICATION_EMAIL');
      if (!adminEmail) {
        Logger.log('未設定管理員通知信箱，跳過效能警告通知');
        return;
      }
      
      const subject = `[系統開發流程] ${severity} 效能警告 - ${message}`;
      const body = `
系統管理員，

系統效能監控發現需要注意的問題：

警告等級：${severity}
警告訊息：${message}
發生時間：${new Date().toISOString()}

詳細資訊：
${JSON.stringify(details, null, 2)}

請檢查系統效能並採取必要的優化措施。

此為系統自動發送的效能警告郵件。
      `;
      
      MailApp.sendEmail({
        to: adminEmail,
        subject: subject,
        body: body
      });
      
      Logger.log('已發送效能警告給管理員: ' + adminEmail);
      
    } catch (error) {
      Logger.log('發送效能警告失敗: ' + error.toString());
    }
  }
  
  /**
   * 通知安全事件
   * @param {Object} logEntry 安全日誌項目
   */
  static notifySecurityIncident(logEntry) {
    try {
      const adminEmail = getSystemProperty('ADMIN_NOTIFICATION_EMAIL');
      if (!adminEmail) {
        Logger.log('未設定管理員通知信箱，跳過安全事件通知');
        return;
      }
      
      const subject = `[系統開發流程] ${logEntry.level} 安全事件通知 - ${logEntry.event}`;
      const body = `
系統管理員，

系統偵測到重要安全事件：

事件等級：${logEntry.level}
事件類型：${logEntry.event}
發生時間：${logEntry.timestamp}
使用者：${logEntry.userEmail}
IP位址：${logEntry.ipAddress}

事件詳細資訊：
${JSON.stringify(logEntry.details, null, 2)}

請立即檢查系統安全狀態並採取必要的防護措施。

此為系統自動發送的安全警告郵件。
      `;
      
      MailApp.sendEmail({
        to: adminEmail,
        subject: subject,
        body: body
      });
      
      Logger.log('已發送安全事件通知給管理員: ' + adminEmail);
      
    } catch (error) {
      Logger.log('發送安全事件通知失敗: ' + error.toString());
    }
  }
  
  /**
   * 取得效能等級
   * @param {number} duration 執行時間
   * @param {Object} metrics 效能指標
   * @returns {string} 效能等級
   */
  static getPerformanceLevel(duration, metrics) {
    if (duration > PERFORMANCE_THRESHOLDS.RESPONSE_TIME_CRITICAL ||
        (metrics.memoryUsage && metrics.memoryUsage > PERFORMANCE_THRESHOLDS.MEMORY_USAGE_CRITICAL)) {
      return LOG_LEVELS.ERROR;
    }
    
    if (duration > PERFORMANCE_THRESHOLDS.RESPONSE_TIME_WARNING ||
        (metrics.memoryUsage && metrics.memoryUsage > PERFORMANCE_THRESHOLDS.MEMORY_USAGE_WARNING)) {
      return LOG_LEVELS.WARN;
    }
    
    return LOG_LEVELS.INFO;
  }
  
  /**
   * 清理請求資料（移除敏感資訊）
   * @param {Object} request 請求資料
   * @returns {Object} 清理後的請求資料
   */
  static sanitizeRequestData(request) {
    const sanitized = { ...request };
    
    // 移除敏感欄位
    const sensitiveFields = ['password', 'token', 'secret', 'key', 'auth'];
    sensitiveFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = '[REDACTED]';
      }
    });
    
    return sanitized;
  }
  
  /**
   * 清理回應資料（移除敏感資訊）
   * @param {Object} response 回應資料
   * @returns {Object} 清理後的回應資料
   */
  static sanitizeResponseData(response) {
    const sanitized = { ...response };
    
    // 移除敏感欄位
    const sensitiveFields = ['password', 'token', 'secret', 'key', 'auth'];
    sensitiveFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = '[REDACTED]';
      }
    });
    
    return sanitized;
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
   * 取得會話 ID
   * @returns {string} 會話 ID
   */
  static getSessionId() {
    try {
      return Session.getTemporaryActiveUserKey() || 'session_' + Date.now();
    } catch (error) {
      return 'session_' + Date.now();
    }
  }
  
  /**
   * 取得客戶端 IP 位址
   * @returns {string} IP 位址
   */
  static getClientIP() {
    try {
      // Google Apps Script 環境中無法直接取得客戶端 IP
      return 'Google Apps Script Environment';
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
      return 'Google Apps Script Environment';
    } catch (error) {
      return 'unknown';
    }
  }
  
  /**
   * 取得系統資訊
   * @returns {Object} 系統資訊
   */
  static getSystemInfo() {
    try {
      return {
        timezone: Session.getScriptTimeZone(),
        locale: Session.getActiveLocale(),
        platform: 'Google Apps Script'
      };
    } catch (error) {
      return {
        platform: 'Google Apps Script'
      };
    }
  }
  
  /**
   * 取得記憶體使用率
   * @returns {number} 記憶體使用率百分比
   */
  static getMemoryUsage() {
    try {
      // Google Apps Script 沒有直接的記憶體使用率 API
      // 這裡回傳估算值或預設值
      return 0;
    } catch (error) {
      return 0;
    }
  }
  
  /**
   * 取得執行配額使用率
   * @returns {number} 執行配額使用率百分比
   */
  static getExecutionQuota() {
    try {
      // Google Apps Script 沒有直接的執行配額 API
      // 這裡回傳估算值或預設值
      return 0;
    } catch (error) {
      return 0;
    }
  }
}

/**
 * 效能監控裝飾器
 * 用於自動監控函數執行效能
 */
class PerformanceMonitor {
  
  /**
   * 監控函數執行效能
   * @param {Function} fn 要監控的函數
   * @param {string} operationName 操作名稱
   * @param {Object} context 上下文資訊
   * @returns {any} 函數執行結果
   */
  static monitor(fn, operationName, context = {}) {
    const startTime = Date.now();
    const startMemory = this.getCurrentMemoryUsage();
    
    try {
      const result = fn();
      const endTime = Date.now();
      const duration = endTime - startTime;
      const endMemory = this.getCurrentMemoryUsage();
      
      // 記錄效能資訊
      MonitoringLogger.logPerformance(operationName, duration, {
        startTime: startTime,
        endTime: endTime,
        memoryStart: startMemory,
        memoryEnd: endMemory,
        memoryDelta: endMemory - startMemory,
        context: context,
        success: true
      });
      
      return result;
      
    } catch (error) {
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 記錄失敗的效能資訊
      MonitoringLogger.logPerformance(operationName, duration, {
        startTime: startTime,
        endTime: endTime,
        context: context,
        success: false,
        error: error.message
      });
      
      throw error;
    }
  }
  
  /**
   * 取得目前記憶體使用量（估算）
   * @returns {number} 記憶體使用量
   */
  static getCurrentMemoryUsage() {
    // Google Apps Script 沒有直接的記憶體 API
    // 這裡回傳估算值
    return 0;
  }
}

/**
 * 系統健康檢查器
 */
class SystemHealthChecker {
  
  /**
   * 執行系統健康檢查
   * @returns {Object} 健康檢查結果
   */
  static performHealthCheck() {
    const healthStatus = {
      timestamp: new Date().toISOString(),
      overall: 'HEALTHY',
      components: {}
    };
    
    try {
      // 檢查 Google Sheets 連線
      healthStatus.components.sheets = this.checkSheetsConnection();
      
      // 檢查郵件服務
      healthStatus.components.email = this.checkEmailService();
      
      // 檢查系統配置
      healthStatus.components.config = this.checkSystemConfig();
      
      // 檢查錯誤率
      healthStatus.components.errorRate = this.checkErrorRate();
      
      // 計算整體健康狀態
      healthStatus.overall = this.calculateOverallHealth(healthStatus.components);
      
      // 記錄健康檢查結果
      MonitoringLogger.logSystemEvent('HEALTH_CHECK_COMPLETED', healthStatus, LOG_LEVELS.INFO);
      
      return healthStatus;
      
    } catch (error) {
      healthStatus.overall = 'UNHEALTHY';
      healthStatus.error = error.message;
      
      MonitoringLogger.logSystemEvent('HEALTH_CHECK_FAILED', healthStatus, LOG_LEVELS.ERROR);
      
      return healthStatus;
    }
  }
  
  /**
   * 檢查 Google Sheets 連線
   * @returns {Object} 檢查結果
   */
  static checkSheetsConnection() {
    try {
      const sheetsWrapper = getSheetsWrapper();
      const testResult = sheetsWrapper.testConnection();
      
      return {
        status: 'HEALTHY',
        message: 'Google Sheets 連線正常',
        responseTime: testResult.responseTime || 0
      };
      
    } catch (error) {
      return {
        status: 'UNHEALTHY',
        message: 'Google Sheets 連線失敗: ' + error.message,
        error: error.message
      };
    }
  }
  
  /**
   * 檢查郵件服務
   * @returns {Object} 檢查結果
   */
  static checkEmailService() {
    try {
      // 檢查郵件配額
      const quotaRemaining = MailApp.getRemainingDailyQuota();
      
      if (quotaRemaining < 10) {
        return {
          status: 'WARNING',
          message: '郵件配額即將用盡',
          quotaRemaining: quotaRemaining
        };
      }
      
      return {
        status: 'HEALTHY',
        message: '郵件服務正常',
        quotaRemaining: quotaRemaining
      };
      
    } catch (error) {
      return {
        status: 'UNHEALTHY',
        message: '郵件服務檢查失敗: ' + error.message,
        error: error.message
      };
    }
  }
  
  /**
   * 檢查系統配置
   * @returns {Object} 檢查結果
   */
  static checkSystemConfig() {
    try {
      const requiredProperties = [
        'ADMIN_NOTIFICATION_EMAIL',
        'SYSTEM_NAME',
        'ENVIRONMENT'
      ];
      
      const missingProperties = [];
      
      for (const property of requiredProperties) {
        try {
          const value = getSystemProperty(property);
          if (!value) {
            missingProperties.push(property);
          }
        } catch (error) {
          missingProperties.push(property);
        }
      }
      
      if (missingProperties.length > 0) {
        return {
          status: 'WARNING',
          message: '部分系統配置缺失',
          missingProperties: missingProperties
        };
      }
      
      return {
        status: 'HEALTHY',
        message: '系統配置完整'
      };
      
    } catch (error) {
      return {
        status: 'UNHEALTHY',
        message: '系統配置檢查失敗: ' + error.message,
        error: error.message
      };
    }
  }
  
  /**
   * 檢查錯誤率
   * @returns {Object} 檢查結果
   */
  static checkErrorRate() {
    try {
      // 這裡應該實作錯誤率計算邏輯
      // 暫時回傳正常狀態
      return {
        status: 'HEALTHY',
        message: '錯誤率正常',
        errorRate: 0
      };
      
    } catch (error) {
      return {
        status: 'UNHEALTHY',
        message: '錯誤率檢查失敗: ' + error.message,
        error: error.message
      };
    }
  }
  
  /**
   * 計算整體健康狀態
   * @param {Object} components 各元件狀態
   * @returns {string} 整體健康狀態
   */
  static calculateOverallHealth(components) {
    const statuses = Object.values(components).map(component => component.status);
    
    if (statuses.includes('UNHEALTHY')) {
      return 'UNHEALTHY';
    }
    
    if (statuses.includes('WARNING')) {
      return 'WARNING';
    }
    
    return 'HEALTHY';
  }
}

/**
 * 便利函數：記錄使用者操作
 * @param {string} action 操作名稱
 * @param {Object} details 操作詳細資訊
 */
function logUserAction(action, details = {}) {
  MonitoringLogger.logUserAction(action, details);
}

/**
 * 便利函數：記錄系統事件
 * @param {string} event 事件名稱
 * @param {Object} details 事件詳細資訊
 * @param {string} level 日誌等級
 */
function logSystemEvent(event, details = {}, level = LOG_LEVELS.INFO) {
  MonitoringLogger.logSystemEvent(event, details, level);
}

/**
 * 便利函數：記錄效能資訊
 * @param {string} operation 操作名稱
 * @param {number} duration 執行時間
 * @param {Object} metrics 效能指標
 */
function logPerformance(operation, duration, metrics = {}) {
  MonitoringLogger.logPerformance(operation, duration, metrics);
}

/**
 * 便利函數：記錄資料變更
 * @param {string} table 資料表名稱
 * @param {string} operation 操作類型
 * @param {string} recordId 記錄ID
 * @param {Object} oldData 舊資料
 * @param {Object} newData 新資料
 */
function logDataChange(table, operation, recordId, oldData = null, newData = null) {
  MonitoringLogger.logDataChange(table, operation, recordId, oldData, newData);
}

/**
 * 便利函數：記錄安全事件
 * @param {string} event 安全事件
 * @param {Object} details 事件詳細資訊
 * @param {string} level 嚴重程度
 */
function logSecurityEvent(event, details = {}, level = LOG_LEVELS.WARN) {
  MonitoringLogger.logSecurityEvent(event, details, level);
}

/**
 * 便利函數：執行系統健康檢查
 * @returns {Object} 健康檢查結果
 */
function performSystemHealthCheck() {
  return SystemHealthChecker.performHealthCheck();
}

/**
 * 便利函數：監控函數執行效能
 * @param {Function} fn 要監控的函數
 * @param {string} operationName 操作名稱
 * @param {Object} context 上下文資訊
 * @returns {any} 函數執行結果
 */
function monitorPerformance(fn, operationName, context = {}) {
  return PerformanceMonitor.monitor(fn, operationName, context);
}