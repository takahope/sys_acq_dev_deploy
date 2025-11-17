/**
 * 環境變數和設定管理模組
 */

/**
 * 設定管理器
 */
class ConfigManager {
  
  /**
   * 初始化設定管理器
   */
  constructor() {
    this.scriptProperties = PropertiesService.getScriptProperties();
    this.userProperties = PropertiesService.getUserProperties();
  }
  
  /**
   * 設定環境變數
   * @param {Object} config - 設定物件
   */
  setEnvironmentVariables(config) {
    const properties = {};
    
    // 系統設定
    properties.SPREADSHEET_ID = config.spreadsheetId;
    properties.WEB_APP_URL = config.webAppUrl;
    properties.LOG_LEVEL = config.logLevel;
    properties.ENABLE_TEST_MODE = config.enableTestMode.toString();
    
    // 應用程式設定
    properties.APP_NAME = '系統開發流程電子化';
    properties.APP_VERSION = '1.0.0';
    properties.TIMEZONE = 'Asia/Taipei';
    
    // 資料庫設定
    properties.MASTER_SHEET_NAME = '需求總表';
    properties.LOG_SHEET_NAME = '系統日誌';
    properties.BACKUP_SHEET_NAME = '資料備份';
    
    // ID 生成設定
    properties.REQUEST_ID_PREFIX = 'REQ-';
    properties.DEV_ID_PREFIX = 'DEV-';
    properties.ID_LENGTH = '6';
    
    // 通知設定
    properties.ENABLE_EMAIL_NOTIFICATIONS = 'true';
    properties.ADMIN_EMAIL = 'admin@example.com';
    
    this.scriptProperties.setProperties(properties);
    console.log('環境變數設定完成');
  }
  
  /**
   * 取得設定值
   * @param {string} key - 設定鍵值
   * @param {string} defaultValue - 預設值
   * @returns {string} 設定值
   */
  get(key, defaultValue = null) {
    return this.scriptProperties.getProperty(key) || defaultValue;
  }
  
  /**
   * 設定單一設定值
   * @param {string} key - 設定鍵值
   * @param {string} value - 設定值
   */
  set(key, value) {
    this.scriptProperties.setProperty(key, value.toString());
  }
  
  /**
   * 取得所有設定
   * @returns {Object} 所有設定
   */
  getAll() {
    return this.scriptProperties.getProperties();
  }
  
  /**
   * 刪除設定
   * @param {string} key - 設定鍵值
   */
  delete(key) {
    this.scriptProperties.deleteProperty(key);
  }
  
  /**
   * 清除所有設定
   */
  clear() {
    const properties = this.scriptProperties.getProperties();
    const keys = Object.keys(properties);
    keys.forEach(key => this.scriptProperties.deleteProperty(key));
  }
  
  /**
   * 取得資料庫設定
   * @returns {Object} 資料庫設定
   */
  getDatabaseConfig() {
    return {
      spreadsheetId: this.get('SPREADSHEET_ID'),
      masterSheetName: this.get('MASTER_SHEET_NAME', '需求總表'),
      logSheetName: this.get('LOG_SHEET_NAME', '系統日誌'),
      backupSheetName: this.get('BACKUP_SHEET_NAME', '資料備份')
    };
  }
  
  /**
   * 取得應用程式設定
   * @returns {Object} 應用程式設定
   */
  getAppConfig() {
    return {
      name: this.get('APP_NAME', '系統開發流程電子化'),
      version: this.get('APP_VERSION', '1.0.0'),
      timezone: this.get('TIMEZONE', 'Asia/Taipei'),
      logLevel: this.get('LOG_LEVEL', 'INFO'),
      enableTestMode: this.get('ENABLE_TEST_MODE', 'false') === 'true'
    };
  }
  
  /**
   * 取得 ID 生成設定
   * @returns {Object} ID 生成設定
   */
  getIdConfig() {
    return {
      requestIdPrefix: this.get('REQUEST_ID_PREFIX', 'REQ-'),
      devIdPrefix: this.get('DEV_ID_PREFIX', 'DEV-'),
      idLength: parseInt(this.get('ID_LENGTH', '6'))
    };
  }
  
  /**
   * 取得通知設定
   * @returns {Object} 通知設定
   */
  getNotificationConfig() {
    return {
      enableEmailNotifications: this.get('ENABLE_EMAIL_NOTIFICATIONS', 'true') === 'true',
      adminEmail: this.get('ADMIN_EMAIL', 'admin@example.com')
    };
  }
  
  /**
   * 驗證設定完整性
   * @returns {Array} 驗證結果
   */
  validateConfig() {
    const results = [];
    const requiredKeys = [
      'SPREADSHEET_ID',
      'WEB_APP_URL',
      'LOG_LEVEL',
      'MASTER_SHEET_NAME'
    ];
    
    requiredKeys.forEach(key => {
      const value = this.get(key);
      if (!value) {
        results.push({
          key: key,
          status: 'MISSING',
          message: `必要設定 ${key} 未設定`
        });
      } else {
        results.push({
          key: key,
          status: 'OK',
          value: value
        });
      }
    });
    
    return results;
  }
}

/**
 * 全域設定管理器實例
 */
const CONFIG = new ConfigManager();

/**
 * 設定環境變數的便利函數
 */
function setupEnvironmentVariables() {
  const environment = PropertiesService.getScriptProperties().getProperty('ENVIRONMENT') || 'development';
  const deploymentConfig = getDeploymentConfig();
  
  CONFIG.setEnvironmentVariables(deploymentConfig);
  
  console.log(`環境變數已設定完成 (環境: ${environment})`);
}

/**
 * 匯出設定到 JSON
 * @returns {string} JSON 格式的設定
 */
function exportConfig() {
  const config = CONFIG.getAll();
  return JSON.stringify(config, null, 2);
}

/**
 * 從 JSON 匯入設定
 * @param {string} jsonConfig - JSON 格式的設定
 */
function importConfig(jsonConfig) {
  try {
    const config = JSON.parse(jsonConfig);
    Object.keys(config).forEach(key => {
      CONFIG.set(key, config[key]);
    });
    console.log('設定匯入完成');
  } catch (error) {
    console.error('設定匯入失敗:', error.message);
    throw error;
  }
}