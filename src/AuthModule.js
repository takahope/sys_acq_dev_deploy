/**
 * 認證與授權模組
 * 處理 Google OAuth 認證、使用者 session 管理和角色權限
 * 
 * 支援的角色：
 * - requester: 需求單位 (Requesting Unit)
 * - developer: 開發單位 (Development Unit) 
 * - operations: 維運單位 (Operations Unit)
 */

// 注意：認證和權限錯誤類別已移至 ErrorHandler.gs
// 這裡保留舊的類別定義以維持向後相容性，但建議使用新的錯誤處理機制

/**
 * 自定義錯誤類別：認證錯誤（已棄用，請使用 AuthenticationError）
 */
class LegacyAuthenticationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AuthenticationError';
    this.type = 'AUTHENTICATION_ERROR';
    this.timestamp = new Date().toISOString();
  }
  
  toString() {
    return `${this.name}: ${this.message} (${this.timestamp})`;
  }
}

/**
 * 自定義錯誤類別：權限錯誤（已棄用，請使用 AuthorizationError）
 */
class LegacyPermissionError extends Error {
  constructor(message, requiredPermission = null, userRole = null, userEmail = null) {
    super(message);
    this.name = 'PermissionError';
    this.type = 'PERMISSION_ERROR';
    this.requiredPermission = requiredPermission;
    this.userRole = userRole;
    this.userEmail = userEmail;
    this.timestamp = new Date().toISOString();
  }
  
  toString() {
    return `${this.name}: ${this.message} (使用者: ${this.userEmail}, 角色: ${this.userRole}, 需要權限: ${this.requiredPermission}) [${this.timestamp}]`;
  }
  
  /**
   * 取得使用者友善的錯誤訊息
   * @return {string} 友善的錯誤訊息
   */
  getUserFriendlyMessage() {
    return this.message;
  }
  
  /**
   * 取得錯誤詳細資訊
   * @return {Object} 錯誤詳細資訊
   */
  getDetails() {
    return {
      type: this.type,
      message: this.message,
      requiredPermission: this.requiredPermission,
      userRole: this.userRole,
      userEmail: this.userEmail,
      timestamp: this.timestamp
    };
  }
}

/**
 * 認證管理類別
 */
class AuthManager {
  
  // 快取相關常數定義
  static get CACHE_KEY() { return 'user_roles_map'; }
  static get CACHE_DURATION() { return 600; } // 10 分鐘 (600 秒)
  static get ROLE_SHEET_PROPERTY() { return 'ROLE_SHEET_ID'; }
  
  /**
   * 取得目前登入的使用者資訊
   * @return {Object} 使用者資訊物件
   */
  static getCurrentUser() {
    try {
      const user = Session.getActiveUser();
      const email = user.getEmail();
      
      if (!email) {
        throwAuthenticationError('使用者未登入或無法取得使用者資訊');
      }
      
      return {
        email: email,
        isAuthenticated: true,
        loginTime: new Date(),
        role: this.getUserRole(email)
      };
      
    } catch (error) {
      Logger.log('取得使用者資訊失敗: ' + error.toString());
      return {
        email: null,
        isAuthenticated: false,
        error: error.toString()
      };
    }
  }
  
  /**
   * 驗證使用者是否已登入
   * @return {boolean} 是否已登入
   */
  static isUserAuthenticated() {
    try {
      const user = Session.getActiveUser();
      return user && user.getEmail() && user.getEmail().length > 0;
    } catch (error) {
      Logger.log('驗證使用者登入狀態失敗: ' + error.toString());
      return false;
    }
  }
  
  /**
   * 從快取載入角色資料
   * @return {Map|null} 角色對應表或 null（如果快取不存在或已過期）
   * @private
   */
  static _loadRolesFromCache() {
    try {
      const cache = CacheService.getScriptCache();
      const cachedData = cache.get(this.CACHE_KEY);
      
      if (cachedData) {
        // 反序列化快取資料
        const rolesObject = JSON.parse(cachedData);
        const rolesMap = new Map(Object.entries(rolesObject));
        
        Logger.log(`從快取載入角色資料，共 ${rolesMap.size} 筆記錄`);
        return rolesMap;
      }
      
      Logger.log('快取中無角色資料或已過期');
      return null;
      
    } catch (error) {
      Logger.log(`從快取載入角色資料失敗: ${error.toString()}`);
      return null;
    }
  }
  
  /**
   * 將角色資料儲存到快取
   * @param {Map} rolesMap 角色對應表
   * @private
   */
  static _saveRolesToCache(rolesMap) {
    try {
      const cache = CacheService.getScriptCache();
      
      // 序列化 Map 為 Object
      const rolesObject = Object.fromEntries(rolesMap);
      const serializedData = JSON.stringify(rolesObject);
      
      cache.put(this.CACHE_KEY, serializedData, this.CACHE_DURATION);
      
      Logger.log(`角色資料已儲存到快取，共 ${rolesMap.size} 筆記錄，快取時間 ${this.CACHE_DURATION} 秒`);
      
    } catch (error) {
      Logger.log(`儲存角色資料到快取失敗: ${error.toString()}`);
      // 快取失敗不應該影響主要功能，所以不拋出錯誤
    }
  }
  
  /**
   * 清除角色快取
   * @private
   */
  static _clearRolesCache() {
    try {
      const cache = CacheService.getScriptCache();
      cache.remove(this.CACHE_KEY);
      Logger.log('角色快取已清除');
    } catch (error) {
      Logger.log(`清除角色快取失敗: ${error.toString()}`);
    }
  }

  /**
   * 檢查舊的配置並給出遷移提示
   * @private
   */
  static _checkLegacyConfiguration() {
    try {
      // 檢查是否還有舊的 USER_ROLES 設定
      const properties = PropertiesService.getScriptProperties();
      const legacyUserRoles = properties.getProperty('USER_ROLES');
      
      if (legacyUserRoles) {
        // 檢查是否已經設定了新的 ROLE_SHEET_ID
        const roleSheetId = properties.getProperty(this.ROLE_SHEET_PROPERTY);
        
        if (!roleSheetId) {
          // 只在第一次檢測到時記錄警告，避免重複記錄
          const warningKey = 'LEGACY_CONFIG_WARNING_LOGGED';
          const warningLogged = properties.getProperty(warningKey);
          
          if (!warningLogged) {
            Logger.log('警告：檢測到舊的 USER_ROLES 設定，但未設定 ROLE_SHEET_ID。');
            Logger.log('建議：請設定 ROLE_SHEET_ID 並將角色資料遷移至 Google Sheet。');
            Logger.log('遷移完成後，可以刪除 Script Properties 中的 USER_ROLES 設定。');
            
            // 記錄已警告的標記，避免重複警告
            properties.setProperty(warningKey, new Date().toISOString());
          }
        }
      }
    } catch (error) {
      // 檢查舊配置失敗不應該影響主要功能
      Logger.log(`檢查舊配置時發生錯誤: ${error.toString()}`);
    }
  }

  /**
   * 從 Google Sheet 載入角色資料
   * @return {Map|null} 角色對應表或 null（如果載入失敗）
   * @private
   */
  static _loadRolesFromSheet() {
    try {
      // 從 Script Properties 取得 ROLE_SHEET_ID
      const properties = PropertiesService.getScriptProperties();
      const sheetId = properties.getProperty(this.ROLE_SHEET_PROPERTY);
      
      if (!sheetId) {
        this._handleError(
          new Error('ROLE_SHEET_ID not configured'),
          'ROLE_SHEET_ID 未設定在 Script Properties 中',
          { 
            method: '_loadRolesFromSheet',
            propertyKey: this.ROLE_SHEET_PROPERTY,
            expectedAction: 'return_default_role'
          }
        );
        return null;
      }
      
      // 驗證 Sheet ID 格式
      if (!this._isValidSheetId(sheetId)) {
        this._handleError(
          new Error('Invalid ROLE_SHEET_ID format'),
          `ROLE_SHEET_ID 格式不正確: ${sheetId}`,
          { 
            method: '_loadRolesFromSheet',
            sheetId: sheetId,
            expectedAction: 'return_default_role'
          }
        );
        return null;
      }
      
      // 開啟 Google Sheet
      let spreadsheet;
      try {
        spreadsheet = SpreadsheetApp.openById(sheetId);
      } catch (error) {
        this._handleError(
          error,
          `無法存取權限表 Google Sheet，ID: ${sheetId}`,
          { 
            method: '_loadRolesFromSheet',
            sheetId: sheetId,
            operation: 'SpreadsheetApp.openById',
            expectedAction: 'return_default_role'
          }
        );
        return null;
      }
      
      // 取得 Role_Permissions 工作表
      const worksheet = spreadsheet.getSheetByName('Role_Permissions');
      if (!worksheet) {
        this._handleError(
          new Error('Role_Permissions sheet not found'),
          `在 Google Sheet 中找不到 Role_Permissions 工作表`,
          { 
            method: '_loadRolesFromSheet',
            sheetId: sheetId,
            worksheetName: 'Role_Permissions',
            expectedAction: 'return_default_role'
          }
        );
        return null;
      }
      
      // 讀取工作表資料
      const range = worksheet.getDataRange();
      if (range.getNumRows() <= 1) {
        Logger.log('Role_Permissions 工作表沒有資料或只有標題行');
        return new Map(); // 返回空的 Map
      }
      
      const sheetData = range.getValues();
      Logger.log(`從 Google Sheet 讀取到 ${sheetData.length} 行資料`);
      
      // 解析資料為 Map
      const rolesMap = this._parseSheetData(sheetData);
      
      // 儲存到快取
      if (rolesMap && rolesMap.size > 0) {
        this._saveRolesToCache(rolesMap);
      }
      
      return rolesMap;
      
    } catch (error) {
      this._handleError(
        error, 
        '從 Google Sheet 載入角色資料時發生未預期的錯誤',
        { 
          method: '_loadRolesFromSheet',
          operation: 'general_sheet_loading',
          expectedAction: 'return_default_role'
        }
      );
      return null;
    }
  }

  /**
   * 解析工作表資料為 JavaScript Map
   * @param {Array<Array>} sheetData 工作表資料陣列
   * @return {Map} 角色對應表
   * @private
   */
  static _parseSheetData(sheetData) {
    const rolesMap = new Map();
    const validationResults = {
      totalRows: 0,
      validRecords: 0,
      invalidRecords: 0,
      skippedRows: 0,
      duplicateEmails: 0,
      errors: []
    };
    
    if (!sheetData || sheetData.length <= 1) {
      Logger.log('工作表資料為空或只有標題行');
      return rolesMap;
    }
    
    validationResults.totalRows = sheetData.length - 1; // 扣除標題行
    
    // 假設第一行是標題行，從第二行開始處理
    const headers = sheetData[0];
    const emailColumnIndex = this._findColumnIndex(headers, ['Email', 'email', 'EMAIL']);
    const roleColumnIndex = this._findColumnIndex(headers, ['Role', 'role', 'ROLE']);
    const descriptionColumnIndex = this._findColumnIndex(headers, ['Description', 'description', 'DESC', 'desc', '說明', '備註']);
    
    if (emailColumnIndex === -1 || roleColumnIndex === -1) {
      this._handleError(
        new Error('Required columns not found'),
        `找不到必要的欄位。需要 Email 和 Role 欄位，但找到的標題為: ${headers.join(', ')}`,
        { 
          method: '_parseSheetData',
          headers: headers,
          emailColumnIndex: emailColumnIndex,
          roleColumnIndex: roleColumnIndex,
          expectedAction: 'return_empty_map'
        }
      );
      return rolesMap;
    }
    
    Logger.log(`開始解析工作表資料，共 ${validationResults.totalRows} 行資料`);
    Logger.log(`欄位對應：Email(${emailColumnIndex}), Role(${roleColumnIndex}), Description(${descriptionColumnIndex})`);
    
    // 處理資料行（跳過標題行）
    for (let i = 1; i < sheetData.length; i++) {
      const row = sheetData[i];
      const rowNumber = i + 1;
      
      // 驗證並過濾資料行
      const rowValidation = this._validateDataRow(row, rowNumber, emailColumnIndex, roleColumnIndex, descriptionColumnIndex);
      
      if (rowValidation.shouldSkip) {
        if (rowValidation.isEmpty) {
          validationResults.skippedRows++;
        } else {
          validationResults.invalidRecords++;
          validationResults.errors.push(rowValidation.error);
        }
        continue;
      }
      
      const { email, normalizedRole } = rowValidation;
      
      // 檢查重複的 Email
      if (rolesMap.has(email)) {
        Logger.log(`第 ${rowNumber} 行：重複的 Email - ${email}，將使用最新的角色設定 (${normalizedRole})`);
        validationResults.duplicateEmails++;
      }
      
      rolesMap.set(email, normalizedRole);
      validationResults.validRecords++;
    }
    
    // 記錄詳細的解析結果
    this._logParsingResults(validationResults);
    
    return rolesMap;
  }

  /**
   * 驗證單一資料行
   * @param {Array} row 資料行
   * @param {number} rowNumber 行號（從 1 開始）
   * @param {number} emailColumnIndex Email 欄位索引
   * @param {number} roleColumnIndex Role 欄位索引
   * @param {number} descriptionColumnIndex Description 欄位索引
   * @return {Object} 驗證結果
   * @private
   */
  static _validateDataRow(row, rowNumber, emailColumnIndex, roleColumnIndex, descriptionColumnIndex) {
    const result = {
      shouldSkip: false,
      isEmpty: false,
      email: null,
      normalizedRole: null,
      description: null,
      error: null
    };
    
    // 檢查是否為空行
    if (!row || row.length === 0 || row.every(cell => !cell || cell.toString().trim() === '')) {
      result.shouldSkip = true;
      result.isEmpty = true;
      return result;
    }
    
    // 提取並清理資料
    const rawEmail = row[emailColumnIndex] ? row[emailColumnIndex].toString().trim() : '';
    const rawRole = row[roleColumnIndex] ? row[roleColumnIndex].toString().trim() : '';
    const rawDescription = descriptionColumnIndex >= 0 && row[descriptionColumnIndex] ? 
                          row[descriptionColumnIndex].toString().trim() : '';
    
    // 檢查必要欄位是否為空
    if (!rawEmail && !rawRole) {
      result.shouldSkip = true;
      result.isEmpty = true;
      return result;
    }
    
    if (!rawEmail) {
      result.shouldSkip = true;
      result.error = `第 ${rowNumber} 行：Email 欄位為空`;
      Logger.log(result.error);
      return result;
    }
    
    if (!rawRole) {
      result.shouldSkip = true;
      result.error = `第 ${rowNumber} 行：Role 欄位為空`;
      Logger.log(result.error);
      return result;
    }
    
    // 驗證 Email 格式
    if (!this._isValidEmail(rawEmail)) {
      result.shouldSkip = true;
      result.error = `第 ${rowNumber} 行：Email 格式無效 - ${rawEmail}`;
      Logger.log(result.error);
      return result;
    }
    
    // 驗證並正規化 Role
    const roleValidation = this.validateAndNormalizeRole(rawRole);
    if (!roleValidation.isValid) {
      result.shouldSkip = true;
      result.error = `第 ${rowNumber} 行：${roleValidation.error} - ${rawRole}`;
      Logger.log(result.error);
      return result;
    }
    
    // 額外的安全性檢查
    const securityValidation = this._performSecurityValidation(rawEmail, roleValidation.normalizedRole, rowNumber);
    if (!securityValidation.isValid) {
      result.shouldSkip = true;
      result.error = securityValidation.error;
      Logger.log(result.error);
      return result;
    }
    
    // 所有驗證通過
    result.email = rawEmail.toLowerCase(); // 統一轉為小寫
    result.normalizedRole = roleValidation.normalizedRole;
    result.description = rawDescription;
    
    return result;
  }

  /**
   * 執行安全性驗證
   * @param {string} email Email 地址
   * @param {string} role 角色
   * @param {number} rowNumber 行號
   * @return {Object} 驗證結果
   * @private
   */
  static _performSecurityValidation(email, role, rowNumber) {
    const result = {
      isValid: true,
      error: null
    };
    
    // 檢查是否包含可疑字元或模式
    const suspiciousPatterns = [
      /[<>'"]/,  // HTML/SQL 注入字元
      /javascript:/i,  // JavaScript 協議
      /data:/i,  // Data 協議
      /vbscript:/i,  // VBScript 協議
      /\x00-\x1f/,  // 控制字元
      /\x7f-\x9f/   // 擴展控制字元
    ];
    
    for (const pattern of suspiciousPatterns) {
      if (pattern.test(email) || pattern.test(role)) {
        result.isValid = false;
        result.error = `第 ${rowNumber} 行：檢測到可疑字元或模式，可能存在安全風險`;
        return result;
      }
    }
    
    // 檢查 Email 長度限制（防止 DoS 攻擊）
    if (email.length > 254) {
      result.isValid = false;
      result.error = `第 ${rowNumber} 行：Email 長度超過限制 (${email.length} > 254)`;
      return result;
    }
    
    // 檢查是否為已知的測試或無效 Email 模式
    const invalidEmailPatterns = [
      /^test@/i,
      /^example@/i,
      /^noreply@/i,
      /^no-reply@/i,
      /@example\./i,
      /@test\./i,
      /@localhost$/i,
      /@127\.0\.0\.1$/i
    ];
    
    for (const pattern of invalidEmailPatterns) {
      if (pattern.test(email)) {
        Logger.log(`第 ${rowNumber} 行：警告 - 檢測到可能的測試 Email: ${email}`);
        // 這裡只記錄警告，不阻止處理
        break;
      }
    }
    
    return result;
  }

  /**
   * 記錄解析結果
   * @param {Object} validationResults 驗證結果統計
   * @private
   */
  static _logParsingResults(validationResults) {
    Logger.log('=== 工作表資料解析結果 ===');
    Logger.log(`總行數: ${validationResults.totalRows}`);
    Logger.log(`有效記錄: ${validationResults.validRecords}`);
    Logger.log(`無效記錄: ${validationResults.invalidRecords}`);
    Logger.log(`跳過的空行: ${validationResults.skippedRows}`);
    Logger.log(`重複的 Email: ${validationResults.duplicateEmails}`);
    
    if (validationResults.errors.length > 0) {
      Logger.log('錯誤詳情:');
      validationResults.errors.forEach((error, index) => {
        Logger.log(`  ${index + 1}. ${error}`);
      });
    }
    
    const successRate = validationResults.totalRows > 0 ? 
                       (validationResults.validRecords / validationResults.totalRows * 100).toFixed(2) : 0;
    Logger.log(`資料有效率: ${successRate}%`);
    Logger.log('========================');
    
    // 如果有效率過低，記錄警告
    if (successRate < 80 && validationResults.totalRows > 0) {
      Logger.log(`警告：資料有效率較低 (${successRate}%)，請檢查工作表資料格式`);
    }
  }

  /**
   * 統一的錯誤處理方法
   * @param {Error} error 錯誤物件
   * @param {string} context 錯誤上下文描述
   * @param {Object} additionalContext 額外的上下文資訊
   * @private
   */
  static _handleError(error, context, additionalContext = {}) {
    // 建立標準化的錯誤記錄格式
    const errorLog = {
      timestamp: new Date().toISOString(),
      level: 'ERROR',
      component: 'AuthManager',
      message: context,
      error: {
        name: error.name || 'Error',
        message: error.message || 'Unknown error',
        stack: error.stack || 'No stack trace available'
      },
      context: {
        ...additionalContext,
        method: this._getCurrentMethodName(),
        userAgent: this._getUserAgent()
      }
    };
    
    // 根據錯誤類型設定特定的錯誤代碼和處理策略
    const errorType = this._categorizeError(error, context);
    errorLog.errorType = errorType;
    errorLog.errorCode = this._getErrorCode(errorType);
    
    // 記錄到標準日誌
    const logMessage = `ERROR [${errorLog.errorCode}] ${context}: ${error.message}`;
    Logger.log(logMessage);
    
    // 記錄詳細的錯誤資訊
    Logger.log(`錯誤詳細資訊: ${JSON.stringify(errorLog, null, 2)}`);
    
    // 嘗試記錄到 MonitoringLogger（如果可用）
    this._logToMonitoringSystem(errorLog);
    
    // 根據錯誤嚴重程度決定是否需要額外處理
    this._handleErrorBySeverity(errorLog);
    
    // 更新錯誤統計
    this._updateErrorStatistics(errorType);
  }

  /**
   * 取得目前執行的方法名稱
   * @return {string} 方法名稱
   * @private
   */
  static _getCurrentMethodName() {
    try {
      const stack = new Error().stack;
      const stackLines = stack.split('\n');
      // 尋找 AuthManager 類別中的方法
      for (let i = 2; i < stackLines.length; i++) {
        const line = stackLines[i];
        if (line.includes('AuthManager.') && !line.includes('_handleError')) {
          const match = line.match(/AuthManager\.(\w+)/);
          return match ? match[1] : 'unknown';
        }
      }
      return 'unknown';
    } catch (e) {
      return 'unknown';
    }
  }

  /**
   * 取得使用者代理資訊
   * @return {string} 使用者代理字串
   * @private
   */
  static _getUserAgent() {
    try {
      // 在 Google Apps Script 環境中，我們可以取得一些基本資訊
      return `Google Apps Script / ${Session.getActiveUser().getEmail() || 'anonymous'}`;
    } catch (e) {
      return 'Google Apps Script / unknown';
    }
  }

  /**
   * 分類錯誤類型
   * @param {Error} error 錯誤物件
   * @param {string} context 錯誤上下文
   * @return {string} 錯誤類型
   * @private
   */
  static _categorizeError(error, context) {
    const errorMessage = error.message.toLowerCase();
    const contextLower = context.toLowerCase();
    
    // ROLE_SHEET_ID 相關錯誤
    if (contextLower.includes('role_sheet_id') || errorMessage.includes('role_sheet_id')) {
      if (errorMessage.includes('not configured') || contextLower.includes('未設定')) {
        return 'ROLE_SHEET_ID_NOT_CONFIGURED';
      }
      if (errorMessage.includes('invalid') || contextLower.includes('格式不正確')) {
        return 'ROLE_SHEET_ID_INVALID';
      }
    }
    
    // Google Sheet 存取錯誤
    if (errorMessage.includes('spreadsheet') || contextLower.includes('google sheet')) {
      if (errorMessage.includes('not found') || errorMessage.includes('does not exist')) {
        return 'SHEET_NOT_FOUND';
      }
      if (errorMessage.includes('permission') || errorMessage.includes('access')) {
        return 'SHEET_ACCESS_DENIED';
      }
      return 'SHEET_ACCESS_ERROR';
    }
    
    // 工作表相關錯誤
    if (contextLower.includes('role_permissions') || errorMessage.includes('role_permissions')) {
      return 'WORKSHEET_NOT_FOUND';
    }
    
    // 網路或 API 錯誤
    if (errorMessage.includes('network') || errorMessage.includes('timeout') || 
        errorMessage.includes('service') || errorMessage.includes('api')) {
      return 'NETWORK_ERROR';
    }
    
    // 快取相關錯誤
    if (contextLower.includes('快取') || contextLower.includes('cache')) {
      return 'CACHE_ERROR';
    }
    
    // 資料驗證錯誤
    if (contextLower.includes('email') || contextLower.includes('role') || 
        contextLower.includes('驗證') || contextLower.includes('validation')) {
      return 'VALIDATION_ERROR';
    }
    
    // 預設為一般錯誤
    return 'GENERAL_ERROR';
  }

  /**
   * 取得錯誤代碼
   * @param {string} errorType 錯誤類型
   * @return {string} 錯誤代碼
   * @private
   */
  static _getErrorCode(errorType) {
    const errorCodes = {
      'ROLE_SHEET_ID_NOT_CONFIGURED': 'AUTH001',
      'ROLE_SHEET_ID_INVALID': 'AUTH002',
      'SHEET_NOT_FOUND': 'AUTH003',
      'SHEET_ACCESS_DENIED': 'AUTH004',
      'SHEET_ACCESS_ERROR': 'AUTH005',
      'WORKSHEET_NOT_FOUND': 'AUTH006',
      'NETWORK_ERROR': 'AUTH007',
      'CACHE_ERROR': 'AUTH008',
      'VALIDATION_ERROR': 'AUTH009',
      'GENERAL_ERROR': 'AUTH999'
    };
    
    return errorCodes[errorType] || 'AUTH999';
  }

  /**
   * 記錄到監控系統
   * @param {Object} errorLog 錯誤記錄物件
   * @private
   */
  static _logToMonitoringSystem(errorLog) {
    try {
      // 嘗試使用 MonitoringLogger
      if (typeof MonitoringLogger !== 'undefined') {
        MonitoringLogger.logError('AuthManager', errorLog.message, {
          errorCode: errorLog.errorCode,
          errorType: errorLog.errorType,
          originalError: errorLog.error,
          context: errorLog.context,
          timestamp: errorLog.timestamp
        });
      }
    } catch (loggingError) {
      Logger.log(`記錄錯誤到 MonitoringLogger 失敗: ${loggingError.toString()}`);
    }
    
    try {
      // 嘗試記錄到 Script Properties 作為備用
      const properties = PropertiesService.getScriptProperties();
      const errorKey = `AUTH_ERROR_${Date.now()}`;
      const errorData = JSON.stringify({
        code: errorLog.errorCode,
        type: errorLog.errorType,
        message: errorLog.message,
        timestamp: errorLog.timestamp
      });
      
      properties.setProperty(errorKey, errorData);
      
      // 清理舊的錯誤記錄（保留最近 10 筆）
      this._cleanupOldErrorLogs();
      
    } catch (backupLoggingError) {
      Logger.log(`備用錯誤記錄失敗: ${backupLoggingError.toString()}`);
    }
  }

  /**
   * 根據錯誤嚴重程度處理
   * @param {Object} errorLog 錯誤記錄物件
   * @private
   */
  static _handleErrorBySeverity(errorLog) {
    const criticalErrors = [
      'ROLE_SHEET_ID_NOT_CONFIGURED',
      'SHEET_ACCESS_DENIED'
    ];
    
    const warningErrors = [
      'CACHE_ERROR',
      'NETWORK_ERROR'
    ];
    
    if (criticalErrors.includes(errorLog.errorType)) {
      // 關鍵錯誤：記錄到系統日誌並可能需要通知管理員
      Logger.log(`CRITICAL ERROR [${errorLog.errorCode}]: ${errorLog.message}`);
      
      // 可以在這裡加入通知機制，例如發送 email 給管理員
      this._notifyAdministrator(errorLog);
      
    } else if (warningErrors.includes(errorLog.errorType)) {
      // 警告錯誤：記錄但不需要立即處理
      Logger.log(`WARNING [${errorLog.errorCode}]: ${errorLog.message}`);
    }
  }

  /**
   * 通知管理員關鍵錯誤
   * @param {Object} errorLog 錯誤記錄物件
   * @private
   */
  static _notifyAdministrator(errorLog) {
    try {
      // 檢查是否在短時間內已經發送過相同類型的通知
      const lastNotificationKey = `LAST_NOTIFICATION_${errorLog.errorType}`;
      const properties = PropertiesService.getScriptProperties();
      const lastNotification = properties.getProperty(lastNotificationKey);
      
      if (lastNotification) {
        const lastTime = new Date(lastNotification);
        const now = new Date();
        const timeDiff = (now - lastTime) / (1000 * 60); // 分鐘
        
        // 如果 30 分鐘內已經發送過通知，則跳過
        if (timeDiff < 30) {
          Logger.log(`跳過重複通知，上次通知時間: ${lastNotification}`);
          return;
        }
      }
      
      // 記錄通知時間
      properties.setProperty(lastNotificationKey, new Date().toISOString());
      
      // 這裡可以實作實際的通知機制
      Logger.log(`需要通知管理員的關鍵錯誤: ${JSON.stringify(errorLog, null, 2)}`);
      
    } catch (notificationError) {
      Logger.log(`發送管理員通知失敗: ${notificationError.toString()}`);
    }
  }

  /**
   * 更新錯誤統計
   * @param {string} errorType 錯誤類型
   * @private
   */
  static _updateErrorStatistics(errorType) {
    try {
      const properties = PropertiesService.getScriptProperties();
      const statsKey = 'AUTH_ERROR_STATS';
      
      let stats = {};
      const existingStats = properties.getProperty(statsKey);
      if (existingStats) {
        stats = JSON.parse(existingStats);
      }
      
      // 初始化統計資料結構
      if (!stats.daily) stats.daily = {};
      if (!stats.total) stats.total = {};
      
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      
      // 更新每日統計
      if (!stats.daily[today]) stats.daily[today] = {};
      if (!stats.daily[today][errorType]) stats.daily[today][errorType] = 0;
      stats.daily[today][errorType]++;
      
      // 更新總計統計
      if (!stats.total[errorType]) stats.total[errorType] = 0;
      stats.total[errorType]++;
      
      // 記錄最後更新時間
      stats.lastUpdated = new Date().toISOString();
      
      // 清理超過 30 天的每日統計
      this._cleanupOldStats(stats);
      
      properties.setProperty(statsKey, JSON.stringify(stats));
      
    } catch (statsError) {
      Logger.log(`更新錯誤統計失敗: ${statsError.toString()}`);
    }
  }

  /**
   * 清理舊的錯誤記錄
   * @private
   */
  static _cleanupOldErrorLogs() {
    try {
      const properties = PropertiesService.getScriptProperties();
      const allProperties = properties.getProperties();
      
      // 找出所有錯誤記錄
      const errorLogs = [];
      for (const [key, value] of Object.entries(allProperties)) {
        if (key.startsWith('AUTH_ERROR_')) {
          try {
            const timestamp = parseInt(key.replace('AUTH_ERROR_', ''));
            errorLogs.push({ key, timestamp });
          } catch (e) {
            // 忽略無法解析的 key
          }
        }
      }
      
      // 按時間排序，保留最新的 10 筆
      errorLogs.sort((a, b) => b.timestamp - a.timestamp);
      
      // 刪除超過 10 筆的舊記錄
      for (let i = 10; i < errorLogs.length; i++) {
        properties.deleteProperty(errorLogs[i].key);
      }
      
    } catch (cleanupError) {
      Logger.log(`清理舊錯誤記錄失敗: ${cleanupError.toString()}`);
    }
  }

  /**
   * 清理舊的統計資料
   * @param {Object} stats 統計資料物件
   * @private
   */
  static _cleanupOldStats(stats) {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const cutoffDate = thirtyDaysAgo.toISOString().split('T')[0];
      
      for (const date in stats.daily) {
        if (date < cutoffDate) {
          delete stats.daily[date];
        }
      }
    } catch (cleanupError) {
      Logger.log(`清理舊統計資料失敗: ${cleanupError.toString()}`);
    }
  }

  /**
   * 取得錯誤統計資料（供管理員使用）
   * @return {Object} 錯誤統計資料
   */
  static getErrorStatistics() {
    try {
      const properties = PropertiesService.getScriptProperties();
      const statsKey = 'AUTH_ERROR_STATS';
      const stats = properties.getProperty(statsKey);
      
      if (stats) {
        return JSON.parse(stats);
      }
      
      return {
        daily: {},
        total: {},
        lastUpdated: null
      };
      
    } catch (error) {
      Logger.log(`取得錯誤統計失敗: ${error.toString()}`);
      return null;
    }
  }

  /**
   * 驗證 Google Sheet ID 格式
   * @param {string} sheetId Sheet ID
   * @return {boolean} 是否為有效格式
   * @private
   */
  static _isValidSheetId(sheetId) {
    if (!sheetId || typeof sheetId !== 'string') {
      return false;
    }
    
    // Google Sheet ID 通常是 44 個字元的字母數字組合
    const sheetIdPattern = /^[a-zA-Z0-9-_]{40,50}$/;
    return sheetIdPattern.test(sheetId);
  }

  /**
   * 驗證 Email 格式
   * @param {string} email Email 地址
   * @return {boolean} 是否為有效格式
   * @private
   */
  static _isValidEmail(email) {
    if (!email || typeof email !== 'string') {
      return false;
    }
    
    // 移除前後空白
    email = email.trim();
    
    // 檢查基本長度限制
    if (email.length < 5 || email.length > 254) {
      return false;
    }
    
    // 增強的 Email 格式驗證
    // 1. 基本格式檢查：必須包含 @ 符號，且只能有一個
    const atCount = (email.match(/@/g) || []).length;
    if (atCount !== 1) {
      return false;
    }
    
    // 2. 分割本地部分和域名部分
    const [localPart, domainPart] = email.split('@');
    
    // 3. 驗證本地部分（@ 符號前的部分）
    if (!this._isValidEmailLocalPart(localPart)) {
      return false;
    }
    
    // 4. 驗證域名部分（@ 符號後的部分）
    if (!this._isValidEmailDomainPart(domainPart)) {
      return false;
    }
    
    // 5. 整體格式檢查
    const emailPattern = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    return emailPattern.test(email);
  }

  /**
   * 驗證 Email 本地部分（@ 符號前的部分）
   * @param {string} localPart Email 本地部分
   * @return {boolean} 是否為有效格式
   * @private
   */
  static _isValidEmailLocalPart(localPart) {
    if (!localPart || localPart.length === 0 || localPart.length > 64) {
      return false;
    }
    
    // 不能以點號開始或結束
    if (localPart.startsWith('.') || localPart.endsWith('.')) {
      return false;
    }
    
    // 不能有連續的點號
    if (localPart.includes('..')) {
      return false;
    }
    
    // 檢查允許的字元
    const localPartPattern = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
    return localPartPattern.test(localPart);
  }

  /**
   * 驗證 Email 域名部分（@ 符號後的部分）
   * @param {string} domainPart Email 域名部分
   * @return {boolean} 是否為有效格式
   * @private
   */
  static _isValidEmailDomainPart(domainPart) {
    if (!domainPart || domainPart.length === 0 || domainPart.length > 253) {
      return false;
    }
    
    // 不能以點號或連字號開始或結束
    if (domainPart.startsWith('.') || domainPart.endsWith('.') || 
        domainPart.startsWith('-') || domainPart.endsWith('-')) {
      return false;
    }
    
    // 必須包含至少一個點號（頂級域名）
    if (!domainPart.includes('.')) {
      return false;
    }
    
    // 分割域名標籤
    const labels = domainPart.split('.');
    
    // 每個標籤都必須有效
    for (const label of labels) {
      if (!this._isValidDomainLabel(label)) {
        return false;
      }
    }
    
    // 頂級域名必須至少 2 個字元且只包含字母
    const topLevelDomain = labels[labels.length - 1];
    if (topLevelDomain.length < 2 || !/^[a-zA-Z]+$/.test(topLevelDomain)) {
      return false;
    }
    
    return true;
  }

  /**
   * 驗證域名標籤
   * @param {string} label 域名標籤
   * @return {boolean} 是否為有效標籤
   * @private
   */
  static _isValidDomainLabel(label) {
    if (!label || label.length === 0 || label.length > 63) {
      return false;
    }
    
    // 不能以連字號開始或結束
    if (label.startsWith('-') || label.endsWith('-')) {
      return false;
    }
    
    // 只能包含字母、數字和連字號
    const labelPattern = /^[a-zA-Z0-9-]+$/;
    return labelPattern.test(label);
  }

  /**
   * 在標題行中尋找指定欄位的索引
   * @param {Array} headers 標題行陣列
   * @param {Array<string>} possibleNames 可能的欄位名稱
   * @return {number} 欄位索引，找不到時返回 -1
   * @private
   */
  static _findColumnIndex(headers, possibleNames) {
    for (let i = 0; i < headers.length; i++) {
      const header = headers[i] ? headers[i].toString().trim() : '';
      if (possibleNames.includes(header)) {
        return i;
      }
    }
    return -1;
  }

  /**
   * 驗證工作表結構
   * @param {Array<Array>} sheetData 工作表資料
   * @return {Object} 驗證結果
   */
  static validateSheetStructure(sheetData) {
    const result = {
      isValid: true,
      errors: [],
      warnings: [],
      columnMapping: {}
    };
    
    if (!sheetData || !Array.isArray(sheetData)) {
      result.isValid = false;
      result.errors.push('工作表資料無效或不是陣列格式');
      return result;
    }
    
    if (sheetData.length === 0) {
      result.isValid = false;
      result.errors.push('工作表沒有資料');
      return result;
    }
    
    if (sheetData.length === 1) {
      result.isValid = false;
      result.errors.push('工作表只有標題行，沒有資料行');
      return result;
    }
    
    // 檢查標題行
    const headers = sheetData[0];
    if (!headers || !Array.isArray(headers)) {
      result.isValid = false;
      result.errors.push('標題行無效');
      return result;
    }
    
    // 檢查必要欄位
    const emailColumnIndex = this._findColumnIndex(headers, ['Email', 'email', 'EMAIL']);
    const roleColumnIndex = this._findColumnIndex(headers, ['Role', 'role', 'ROLE']);
    
    if (emailColumnIndex === -1) {
      result.isValid = false;
      result.errors.push('找不到 Email 欄位。請確保標題行包含 "Email"、"email" 或 "EMAIL"');
    } else {
      result.columnMapping.email = emailColumnIndex;
    }
    
    if (roleColumnIndex === -1) {
      result.isValid = false;
      result.errors.push('找不到 Role 欄位。請確保標題行包含 "Role"、"role" 或 "ROLE"');
    } else {
      result.columnMapping.role = roleColumnIndex;
    }
    
    // 檢查可選欄位
    const descriptionColumnIndex = this._findColumnIndex(headers, ['Description', 'description', 'DESC', 'desc', '說明', '備註']);
    if (descriptionColumnIndex >= 0) {
      result.columnMapping.description = descriptionColumnIndex;
    } else {
      result.warnings.push('未找到 Description 欄位，將跳過說明資訊');
    }
    
    // 檢查重複的標題
    const headerCounts = {};
    headers.forEach((header, index) => {
      const normalizedHeader = header ? header.toString().trim().toLowerCase() : '';
      if (normalizedHeader) {
        headerCounts[normalizedHeader] = (headerCounts[normalizedHeader] || 0) + 1;
        if (headerCounts[normalizedHeader] > 1) {
          result.warnings.push(`重複的標題: "${header}" (第 ${index + 1} 欄)`);
        }
      }
    });
    
    // 檢查空的標題
    headers.forEach((header, index) => {
      if (!header || header.toString().trim() === '') {
        result.warnings.push(`第 ${index + 1} 欄的標題為空`);
      }
    });
    
    return result;
  }

  /**
   * 取得資料驗證統計資訊
   * @param {Map} rolesMap 角色對應表
   * @return {Object} 統計資訊
   */
  static getValidationStatistics(rolesMap) {
    if (!rolesMap || !(rolesMap instanceof Map)) {
      return {
        totalUsers: 0,
        roleDistribution: {},
        domainDistribution: {},
        validationSummary: '無有效資料'
      };
    }
    
    const stats = {
      totalUsers: rolesMap.size,
      roleDistribution: {},
      domainDistribution: {},
      validationSummary: ''
    };
    
    // 統計角色分布
    for (const [email, role] of rolesMap) {
      stats.roleDistribution[role] = (stats.roleDistribution[role] || 0) + 1;
      
      // 統計域名分布
        const domain = email.split('@')[1];
      if (domain) {
        stats.domainDistribution[domain] = (stats.domainDistribution[domain] || 0) + 1;
      }
    }
    
    // 生成摘要
    const roleSummary = Object.entries(stats.roleDistribution)
      .map(([role, count]) => `${this.getRoleDisplayName(role)}: ${count}`)
      .join(', ');
    
    stats.validationSummary = `共 ${stats.totalUsers} 位使用者 (${roleSummary})`;
    
    return stats;
  }

  /**
   * 匯出驗證報告
   * @param {Array<Array>} sheetData 原始工作表資料
   * @param {Map} rolesMap 解析後的角色對應表
   * @return {Object} 驗證報告
   */
  static generateValidationReport(sheetData, rolesMap) {
    const report = {
      timestamp: new Date().toISOString(),
      sheetStructure: this.validateSheetStructure(sheetData),
      statistics: this.getValidationStatistics(rolesMap),
      recommendations: []
    };
    
    // 生成建議
    if (report.statistics.totalUsers === 0) {
      report.recommendations.push('工作表中沒有有效的使用者資料，請檢查資料格式');
    }
    
    if (report.sheetStructure.warnings.length > 0) {
      report.recommendations.push('建議修正工作表結構警告以提高資料品質');
    }
    
    const roleCount = Object.keys(report.statistics.roleDistribution).length;
    if (roleCount < 2) {
      report.recommendations.push('建議設定多種角色以實現適當的權限分離');
    }
    
    const domainCount = Object.keys(report.statistics.domainDistribution).length;
    if (domainCount > 10) {
      report.recommendations.push('檢測到多個不同域名，建議確認是否為預期的使用者群組');
    }
    
    return report;
  }

  /**
   * 取得使用者角色
   * @param {string} email 使用者 email
   * @return {string} 使用者角色
   */
  static getUserRole(email) {
    try {
      if (!email) {
        this._handleError(
          new Error('Email parameter is required'),
          'Email 參數不能為空',
          { 
            method: 'getUserRole',
            providedEmail: email,
            expectedAction: 'return_default_role'
          }
        );
        return 'requester';
      }
      
      // 驗證 Email 格式
      if (!this._isValidEmail(email)) {
        this._handleError(
          new Error('Invalid email format'),
          `Email 格式無效: ${email}`,
          { 
            method: 'getUserRole',
            providedEmail: email,
            expectedAction: 'return_default_role'
          }
        );
        return 'requester';
      }
      
      // 檢查是否存在舊的 USER_ROLES 設定並給出遷移提示
      this._checkLegacyConfiguration();
      
      // 1. 首先嘗試從快取載入角色資料
      let rolesMap = this._loadRolesFromCache();
      
      // 2. 如果快取中沒有資料，從 Google Sheet 載入
      if (!rolesMap) {
        Logger.log('快取中無角色資料，嘗試從 Google Sheet 載入');
        rolesMap = this._loadRolesFromSheet();
      }
      
      // 3. 查詢使用者角色
      if (rolesMap && rolesMap.has(email)) {
        const role = rolesMap.get(email);
        Logger.log(`找到使用者 ${email} 的角色: ${role}`);
        return role;
      }
      
      // 4. 如果找不到特定使用者的角色，返回預設角色
      Logger.log(`使用者 ${email} 未在權限表中找到，使用預設角色: requester`);
      return 'requester';
      
    } catch (error) {
      this._handleError(
        error, 
        `取得使用者 ${email} 的角色時發生錯誤`,
        { 
          method: 'getUserRole',
          userEmail: email,
          operation: 'role_lookup',
          expectedAction: 'return_default_role'
        }
      );
      return 'requester'; // 確保在任何錯誤情況下都返回預設角色
    }
  }


  
  /**
   * 驗證角色是否有效
   * @param {string} role 角色名稱
   * @return {boolean} 是否為有效角色
   */
  static isValidRole(role) {
    if (!role || typeof role !== 'string') {
      return false;
    }
    
    // 移除前後空白並轉為小寫
    const normalizedRole = role.trim().toLowerCase();
    
    // 檢查是否為空字串
    if (normalizedRole.length === 0) {
      return false;
    }
    
    const validRoles = ['requester', 'developer', 'operations'];
    return validRoles.includes(normalizedRole);
  }

  /**
   * 正規化角色名稱
   * @param {string} role 原始角色名稱
   * @return {string} 正規化後的角色名稱
   */
  static normalizeRole(role) {
    if (!role || typeof role !== 'string') {
      return null;
    }
    
    const normalizedRole = role.trim().toLowerCase();
    
    // 支援常見的角色名稱變體
    const roleMapping = {
      'requester': 'requester',
      'request': 'requester',
      'req': 'requester',
      '需求單位': 'requester',
      '需求': 'requester',
      
      'developer': 'developer',
      'dev': 'developer',
      'development': 'developer',
      '開發單位': 'developer',
      '開發': 'developer',
      
      'operations': 'operations',
      'ops': 'operations',
      'operation': 'operations',
      '維運單位': 'operations',
      '維運': 'operations',
      '運維': 'operations'
    };
    
    return roleMapping[normalizedRole] || null;
  }

  /**
   * 驗證並正規化角色
   * @param {string} role 角色名稱
   * @return {Object} 驗證結果 {isValid: boolean, normalizedRole: string|null, error: string|null}
   */
  static validateAndNormalizeRole(role) {
    const result = {
      isValid: false,
      normalizedRole: null,
      error: null
    };
    
    if (!role) {
      result.error = '角色不能為空';
      return result;
    }
    
    if (typeof role !== 'string') {
      result.error = '角色必須是字串類型';
      return result;
    }
    
    const normalizedRole = this.normalizeRole(role);
    
    if (!normalizedRole) {
      result.error = `無效的角色: ${role}。有效角色為: requester, developer, operations`;
      return result;
    }
    
    result.isValid = true;
    result.normalizedRole = normalizedRole;
    return result;
  }
  
  /**
   * 取得角色的中文名稱
   * @param {string} role 角色名稱
   * @return {string} 角色中文名稱
   */
  static getRoleDisplayName(role) {
    const roleNames = {
      'requester': '需求單位',
      'developer': '開發單位',
      'operations': '維運單位'
    };
    return roleNames[role] || '未知角色';
  }
  
  /**
   * 取得所有可用角色
   * @return {Array} 角色清單
   */
  static getAllRoles() {
    return [
      { code: 'requester', name: '需求單位', description: '提交開發需求、進行 UAT 測試、最終確認' },
      { code: 'developer', name: '開發單位', description: '評估需求、進行開發、記錄測試' },
      { code: 'operations', name: '維運單位', description: '管理系統部署、上線作業' }
    ];
  }
  
  /**
   * 設定使用者角色（已棄用 - 請使用 Google Sheet 管理角色）
   * @param {string} email 使用者 email
   * @param {string} role 角色 (requester/developer/operations)
   * @deprecated 此方法已棄用，請直接在 Google Sheet 中管理使用者角色
   */
  static setUserRole(email, role) {
    try {
      const validRoles = ['requester', 'developer', 'operations'];
      if (!validRoles.includes(role)) {
        throwValidationError('無效的角色: ' + role, 'role', role);
      }
      
      // 記錄棄用警告
      Logger.log(`警告：setUserRole 方法已棄用。請在 Google Sheet (Role_Permissions 工作表) 中設定使用者 ${email} 的角色為 ${role}`);
      
      // 為了向後相容性，暫時將角色資訊儲存在快取中
      // 這樣測試和現有程式碼可以繼續運作，但會收到棄用警告
      try {
        const cache = CacheService.getScriptCache();
        let rolesMap = new Map();
        
        // 嘗試載入現有的快取資料
        const existingCache = cache.get(this.CACHE_KEY);
        if (existingCache) {
          const rolesObject = JSON.parse(existingCache);
          rolesMap = new Map(Object.entries(rolesObject));
        }
        
        // 更新角色
        rolesMap.set(email, role);
        
        // 儲存回快取
        this._saveRolesToCache(rolesMap);
        
        Logger.log(`暫時在快取中設定使用者 ${email} 的角色為 ${role}（僅供測試使用）`);
        Logger.log('重要提醒：請儘快遷移至 Google Sheet 管理方式');
        
      } catch (cacheError) {
        Logger.log(`快取操作失敗: ${cacheError.toString()}`);
        // 在生產環境中，應該拋出錯誤提醒使用者遷移
        throw new Error('此方法已棄用且快取操作失敗。請使用 Google Sheet 來管理使用者角色。');
      }
      
    } catch (error) {
      Logger.log('設定使用者角色失敗: ' + error.toString());
      throw error;
    }
  }
  
  /**
   * 檢查使用者是否有特定權限
   * @param {string} email 使用者 email
   * @param {string} permission 權限名稱
   * @return {boolean} 是否有權限
   */
  static hasPermission(email, permission) {
    try {
      if (!email || !permission) {
        return false;
      }
      
      const role = this.getUserRole(email);
      const permissions = this.getRolePermissions(role);
      return permissions.includes(permission);
    } catch (error) {
      Logger.log('檢查權限失敗: ' + error.toString());
      return false;
    }
  }
  
  /**
   * 檢查使用者是否有資料存取權限
   * @param {string} email 使用者 email
   * @param {string} role 使用者角色
   * @param {string} requestId 需求ID
   * @param {string} accessType 存取類型 ('read', 'write', 'delete')
   * @return {boolean} 是否有存取權限
   */
  static hasDataAccess(email, role, requestId, accessType) {
    try {
      if (!email || !role || !requestId || !accessType) {
        return false;
      }
      
      // 根據角色和存取類型檢查權限
      switch (role) {
        case 'requester':
          // 需求單位只能存取自己提交的需求
          if (accessType === 'read') {
            return this.isRequestOwner(email, requestId);
          } else if (accessType === 'write') {
            // 只能在特定狀態下修改（如 UAT 測試、最終確認）
            return this.isRequestOwner(email, requestId) && this.canRequesterModify(requestId);
          }
          return false;
          
        case 'developer':
          // 開發單位可以讀取所有需求，但只能修改特定狀態的需求
          if (accessType === 'read') {
            return true;
          } else if (accessType === 'write') {
            return this.canDeveloperModify(requestId);
          }
          return false;
          
        case 'operations':
          // 維運單位可以讀取所有需求，但只能修改特定狀態的需求
          if (accessType === 'read') {
            return true;
          } else if (accessType === 'write') {
            return this.canOperationsModify(requestId);
          }
          return false;
          
        default:
          return false;
      }
      
    } catch (error) {
      Logger.log('檢查資料存取權限失敗: ' + error.toString());
      return false;
    }
  }
  
  /**
   * 檢查是否為需求的擁有者
   * @param {string} email 使用者 email
   * @param {string} requestId 需求ID
   * @return {boolean} 是否為擁有者
   */
  static isRequestOwner(email, requestId) {
    try {
      // 這裡需要查詢 Google Sheets 來確認
      // 使用全域的 SheetsWrapper 實例
      try {
        const sheetsWrapper = getSheetsWrapper();
        const requestResult = sheetsWrapper.getRequestById(requestId);
        if (requestResult && requestResult.data) {
          const record = RequestRecord.fromArray(requestResult.data);
          return record.requester_email === email;
        }
        return false;
      } catch (error) {
        Logger.log('檢查需求擁有者時發生錯誤: ' + error.toString());
        return false;
      }
    } catch (error) {
      Logger.log('檢查需求擁有者失敗: ' + error.toString());
      return false;
    }
  }
  
  /**
   * 檢查需求單位是否可以修改需求
   * @param {string} requestId 需求ID
   * @return {boolean} 是否可以修改
   */
  static canRequesterModify(requestId) {
    try {
      // 需求單位只能在特定狀態下修改需求
      const allowedStatuses = [CONFIG.STATUS.DEV_TESTING_COMPLETE, CONFIG.STATUS.DEPLOYED];
      
      try {
        const sheetsWrapper = getSheetsWrapper();
        const requestResult = sheetsWrapper.getRequestById(requestId);
        if (requestResult && requestResult.data) {
          const record = RequestRecord.fromArray(requestResult.data);
          return allowedStatuses.includes(record.status);
        }
        return false;
      } catch (error) {
        Logger.log('檢查需求單位修改權限時發生錯誤: ' + error.toString());
        return false;
      }
    } catch (error) {
      Logger.log('檢查需求單位修改權限失敗: ' + error.toString());
      return false;
    }
  }
  
  /**
   * 檢查開發單位是否可以修改需求
   * @param {string} requestId 需求ID
   * @return {boolean} 是否可以修改
   */
  static canDeveloperModify(requestId) {
    try {
      // 開發單位可以在特定狀態下修改需求
      const allowedStatuses = [CONFIG.STATUS.UNDER_EVALUATION, CONFIG.STATUS.IN_DEVELOPMENT, CONFIG.STATUS.TESTING_FAILED];
      
      try {
        const sheetsWrapper = getSheetsWrapper();
        const requestResult = sheetsWrapper.getRequestById(requestId);
        if (requestResult && requestResult.data) {
          const record = RequestRecord.fromArray(requestResult.data);
          return allowedStatuses.includes(record.status);
        }
        return false;
      } catch (error) {
        Logger.log('檢查開發單位修改權限時發生錯誤: ' + error.toString());
        return false;
      }
    } catch (error) {
      Logger.log('檢查開發單位修改權限失敗: ' + error.toString());
      return false;
    }
  }
  
  /**
   * 檢查維運單位是否可以修改需求
   * @param {string} requestId 需求ID
   * @return {boolean} 是否可以修改
   */
  static canOperationsModify(requestId) {
    try {
      // 維運單位可以在特定狀態下修改需求
      const allowedStatuses = [CONFIG.STATUS.UAT_COMPLETE];
      
      try {
        const sheetsWrapper = getSheetsWrapper();
        const requestResult = sheetsWrapper.getRequestById(requestId);
        if (requestResult && requestResult.data) {
          const record = RequestRecord.fromArray(requestResult.data);
          return allowedStatuses.includes(record.status);
        }
        return false;
      } catch (error) {
        Logger.log('檢查維運單位修改權限時發生錯誤: ' + error.toString());
        return false;
      }
    } catch (error) {
      Logger.log('檢查維運單位修改權限失敗: ' + error.toString());
      return false;
    }
  }
  
  /**
   * 取得角色的權限清單
   * @param {string} role 角色
   * @return {Array} 權限清單
   */
  static getRolePermissions(role) {
    const rolePermissions = {
      'requester': [
        'submit_request',
        'view_own_requests',
        'perform_uat',
        'final_confirmation'
      ],
      'developer': [
        'view_pending_evaluation',
        'evaluate_request',
        'manage_development',
        'record_testing'
      ],
      'operations': [
        'view_pending_deployment',
        'manage_deployment',
        'system_administration'
      ]
    };
    
    return rolePermissions[role] || [];
  }
  
  /**
   * 建立使用者 session
   * @param {string} email 使用者 email
   * @return {Object} session 資訊
   */
  static createSession(email) {
    try {
      const sessionData = {
        email: email,
        role: this.getUserRole(email),
        loginTime: new Date().toISOString(),
        sessionId: Utilities.getUuid(),
        lastActivity: new Date().toISOString()
      };
      
      // 將 session 資訊儲存到使用者屬性中
      const userProperties = PropertiesService.getUserProperties();
      userProperties.setProperty('CURRENT_SESSION', JSON.stringify(sessionData));
      
      Logger.log(`已為使用者 ${email} 建立 session: ${sessionData.sessionId}`);
      
      return sessionData;
      
    } catch (error) {
      Logger.log('建立 session 失敗: ' + error.toString());
      throw error;
    }
  }
  
  /**
   * 取得目前的 session
   * @return {Object|null} session 資訊
   */
  static getCurrentSession() {
    try {
      const userProperties = PropertiesService.getUserProperties();
      const sessionData = userProperties.getProperty('CURRENT_SESSION');
      
      if (sessionData) {
        const session = JSON.parse(sessionData);
        
        // 檢查 session 是否過期（24小時）
        const loginTime = new Date(session.loginTime);
        const now = new Date();
        const hoursDiff = (now - loginTime) / (1000 * 60 * 60);
        
        if (hoursDiff > 24) {
          this.clearSession();
          return null;
        }
        
        // 更新最後活動時間
        session.lastActivity = now.toISOString();
        userProperties.setProperty('CURRENT_SESSION', JSON.stringify(session));
        
        return session;
      }
      
      return null;
      
    } catch (error) {
      Logger.log('取得 session 失敗: ' + error.toString());
      return null;
    }
  }
  
  /**
   * 清除使用者 session（登出）
   */
  static clearSession() {
    try {
      const userProperties = PropertiesService.getUserProperties();
      userProperties.deleteProperty('CURRENT_SESSION');
      Logger.log('已清除使用者 session');
    } catch (error) {
      Logger.log('清除 session 失敗: ' + error.toString());
    }
  }
  
  /**
   * 驗證並取得使用者資訊（包含 session 管理）
   * @return {Object} 完整的使用者資訊
   */
  static authenticateAndGetUser() {
    try {
      // 檢查基本認證
      if (!this.isUserAuthenticated()) {
        throwAuthenticationError('使用者未登入');
      }
      
      const user = this.getCurrentUser();
      if (!user.isAuthenticated) {
        throwAuthenticationError('認證失敗: ' + user.error);
      }
      
      // 檢查或建立 session
      let session = this.getCurrentSession();
      if (!session) {
        session = this.createSession(user.email);
      }
      
      return {
        ...user,
        session: session,
        permissions: this.getRolePermissions(user.role)
      };
      
    } catch (error) {
      Logger.log('使用者認證失敗: ' + error.toString());
      throw error;
    }
  }
}

/**
 * 權限檢查中介軟體
 * @param {string} requiredPermission 需要的權限
 * @param {Function} callback 回調函數
 * @return {*} 回調函數的結果或錯誤
 */
function requirePermission(requiredPermission, callback) {
  try {
    const user = AuthManager.authenticateAndGetUser();
    
    if (!AuthManager.hasPermission(user.email, requiredPermission)) {
      const error = new LegacyPermissionError(
        `權限不足：您的角色 (${AuthManager.getRoleDisplayName(user.role)}) 無法執行此操作`,
        requiredPermission,
        user.role,
        user.email
      );
      throw error;
    }
    
    // 記錄權限檢查成功
    Logger.log(`權限檢查通過 - 使用者: ${user.email}, 角色: ${user.role}, 權限: ${requiredPermission}`);
    
    return callback(user);
    
  } catch (error) {
    if (error instanceof LegacyPermissionError) {
      Logger.log(`權限檢查失敗 - ${error.toString()}`);
      throw error;
    } else {
      Logger.log('權限檢查過程發生錯誤: ' + error.toString());
      throw new LegacyAuthenticationError('認證過程發生錯誤: ' + error.message);
    }
  }
}

/**
 * 角色檢查中介軟體
 * @param {string|Array} requiredRoles 需要的角色（單一角色或角色陣列）
 * @param {Function} callback 回調函數
 * @return {*} 回調函數的結果或錯誤
 */
function requireRole(requiredRoles, callback) {
  try {
    const user = AuthManager.authenticateAndGetUser();
    
    // 將單一角色轉換為陣列
    const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
    
    if (!roles.includes(user.role)) {
      const error = new LegacyPermissionError(
        `角色權限不足：需要角色 ${roles.map(r => AuthManager.getRoleDisplayName(r)).join(' 或 ')}，但您的角色是 ${AuthManager.getRoleDisplayName(user.role)}`,
        null,
        user.role,
        user.email
      );
      throw error;
    }
    
    // 記錄角色檢查成功
    Logger.log(`角色檢查通過 - 使用者: ${user.email}, 角色: ${user.role}, 需要角色: ${roles.join(',')}`);
    
    return callback(user);
    
  } catch (error) {
    if (error instanceof LegacyPermissionError) {
      Logger.log(`角色檢查失敗 - ${error.toString()}`);
      throw error;
    } else {
      Logger.log('角色檢查過程發生錯誤: ' + error.toString());
      throw new LegacyAuthenticationError('認證過程發生錯誤: ' + error.message);
    }
  }
}

/**
 * 資料存取權限檢查中介軟體
 * @param {string} requestId 需求ID
 * @param {string} accessType 存取類型 ('read', 'write', 'delete')
 * @param {Function} callback 回調函數
 * @return {*} 回調函數的結果或錯誤
 */
function requireDataAccess(requestId, accessType, callback) {
  try {
    const user = AuthManager.authenticateAndGetUser();
    
    if (!AuthManager.hasDataAccess(user.email, user.role, requestId, accessType)) {
      const error = new LegacyPermissionError(
        `資料存取權限不足：您無法對需求 ${requestId} 進行 ${accessType} 操作`,
        `data_${accessType}`,
        user.role,
        user.email
      );
      throw error;
    }
    
    // 記錄資料存取檢查成功
    Logger.log(`資料存取檢查通過 - 使用者: ${user.email}, 需求: ${requestId}, 操作: ${accessType}`);
    
    return callback(user);
    
  } catch (error) {
    if (error instanceof LegacyPermissionError) {
      Logger.log(`資料存取檢查失敗 - ${error.toString()}`);
      throw error;
    } else {
      Logger.log('資料存取檢查過程發生錯誤: ' + error.toString());
      throw new LegacyAuthenticationError('認證過程發生錯誤: ' + error.message);
    }
  }
}

/**
 * 登出函數（供前端呼叫）
 */
function logout() {
  try {
    AuthManager.clearSession();
    return {
      success: true,
      message: '已成功登出'
    };
  } catch (error) {
    Logger.log('登出失敗: ' + error.toString());
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * 取得使用者資訊（供前端呼叫）
 */
function getUserInfo() {
  try {
    return AuthManager.authenticateAndGetUser();
  } catch (error) {
    Logger.log('取得使用者資訊失敗: ' + error.toString());
    return {
      isAuthenticated: false,
      error: error.toString()
    };
  }
}

/**
 * 管理員功能：設定使用者角色（已棄用 - 請使用 Google Sheet 管理角色）
 * @param {string} email 使用者 email
 * @param {string} role 角色
 * @deprecated 此函數已棄用，請使用 Google Sheet (Role_Permissions 工作表) 來管理使用者角色
 */
function setUserRole(email, role) {
  return requirePermission('system_administration', function(currentUser) {
    Logger.log('警告：setUserRole 函數已棄用。請使用 Google Sheet 來管理使用者角色。');
    
    // 為了向後相容性，不實際執行設定，但返回提示訊息
    return {
      success: false,
      deprecated: true,
      message: `此函數已棄用。請在 Google Sheet (Role_Permissions 工作表) 中設定使用者 ${email} 的角色為 ${role}`,
      migrationNote: '請在 Script Properties 中設定 ROLE_SHEET_ID，並在對應的 Google Sheet 中建立 Role_Permissions 工作表。'
    };
  });
}

/**
 * 取得所有使用者角色設定（管理員功能）
 */
function getAllUserRoles() {
  return requirePermission('system_administration', function(currentUser) {
    try {
      // 從 Google Sheet 載入角色資料
      let rolesMap = AuthManager._loadRolesFromCache();
      
      if (!rolesMap) {
        Logger.log('快取中無角色資料，從 Google Sheet 載入');
        rolesMap = AuthManager._loadRolesFromSheet();
      }
      
      if (rolesMap) {
        // 將 Map 轉換為 Object 以便前端使用
        const rolesObject = Object.fromEntries(rolesMap);
        return {
          success: true,
          roles: rolesObject,
          source: 'google_sheet',
          totalUsers: rolesMap.size
        };
      }
      
      return {
        success: true,
        roles: {},
        source: 'empty',
        totalUsers: 0,
        message: '未找到角色資料，請檢查 Google Sheet 設定'
      };
      
    } catch (error) {
      throw new Error('取得使用者角色設定失敗: ' + error.toString());
    }
  });
}

/**
 * 錯誤處理工具函數
 */

/**
 * 處理認證和權限錯誤，返回標準化的錯誤回應
 * @param {Error} error 錯誤物件
 * @return {Object} 標準化的錯誤回應
 */
function handleAuthError(error) {
  const response = {
    success: false,
    timestamp: new Date().toISOString()
  };
  
  if (error instanceof LegacyPermissionError) {
    response.error = {
      type: 'PERMISSION_ERROR',
      message: error.getUserFriendlyMessage(),
      details: error.getDetails()
    };
  } else if (error instanceof LegacyAuthenticationError) {
    response.error = {
      type: 'AUTHENTICATION_ERROR',
      message: error.message,
      details: {
        type: error.type,
        timestamp: error.timestamp
      }
    };
  } else {
    response.error = {
      type: 'UNKNOWN_ERROR',
      message: '系統發生未知錯誤，請稍後再試',
      details: {
        originalMessage: error.message,
        stack: error.stack
      }
    };
  }
  
  // 記錄錯誤到日誌
  Logger.log(`錯誤處理: ${JSON.stringify(response.error)}`);
  
  return response;
}

/**
 * 安全執行函數，自動處理認證和權限錯誤
 * @param {Function} func 要執行的函數
 * @return {Object} 執行結果或錯誤回應
 */
function safeExecute(func) {
  try {
    const result = func();
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return handleAuthError(error);
  }
}

/**
 * 檢查使用者權限的工具函數（供前端呼叫）
 * @param {string} permission 權限名稱
 * @return {Object} 權限檢查結果
 */
function checkPermission(permission) {
  return safeExecute(function() {
    const user = AuthManager.authenticateAndGetUser();
    const hasPermission = AuthManager.hasPermission(user.email, permission);
    
    return {
      hasPermission: hasPermission,
      user: {
        email: user.email,
        role: user.role,
        roleName: AuthManager.getRoleDisplayName(user.role)
      },
      permission: permission
    };
  });
}

/**
 * 取得使用者角色資訊（供前端呼叫）
 * @return {Object} 角色資訊
 */
function getRoleInfo() {
  return safeExecute(function() {
    const user = AuthManager.authenticateAndGetUser();
    
    return {
      role: user.role,
      roleName: AuthManager.getRoleDisplayName(user.role),
      permissions: user.permissions,
      allRoles: AuthManager.getAllRoles()
    };
  });
}

/**
 * 初始化預設角色設定（已棄用 - 請使用 Google Sheet 管理角色）
 * @deprecated 此函數已棄用，請使用 Google Sheet (Role_Permissions 工作表) 來管理使用者角色
 */
function initializeDefaultRoles() {
  return safeExecute(function() {
    Logger.log('警告：initializeDefaultRoles 函數已棄用。請使用 Google Sheet 來管理使用者角色。');
    
    // 為了向後相容性，仍然返回成功訊息
    return {
      success: true,
      message: '此函數已棄用。請使用 Google Sheet (Role_Permissions 工作表) 來管理使用者角色。',
      deprecated: true,
      migrationNote: '請在 Script Properties 中設定 ROLE_SHEET_ID，並在對應的 Google Sheet 中建立 Role_Permissions 工作表。'
    };
  });
}