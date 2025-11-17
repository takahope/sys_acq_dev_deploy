/**
 * 資料庫初始化腳本
 * 用於建立和設定 Google Sheets 資料庫結構
 */

/**
 * 資料庫初始化器
 */
class DatabaseInitializer {
  
  constructor() {
    this.config = CONFIG.getDatabaseConfig();
  }
  
  /**
   * 初始化資料庫
   */
  initializeDatabase() {
    console.log('開始初始化資料庫...');
    
    try {
      // 取得或建立 Spreadsheet
      const spreadsheet = this.getOrCreateSpreadsheet();
      
      // 建立主要工作表
      this.createMasterSheet(spreadsheet);
      
      // 建立系統日誌工作表
      this.createLogSheet(spreadsheet);
      
      // 建立資料備份工作表
      this.createBackupSheet(spreadsheet);
      
      // 設定資料驗證規則
      this.setupDataValidation(spreadsheet);
      
      // 建立初始資料
      this.createInitialData(spreadsheet);
      
      console.log('資料庫初始化完成');
      
    } catch (error) {
      console.error('資料庫初始化失敗:', error.message);
      throw error;
    }
  }
  
  /**
   * 取得或建立 Spreadsheet
   */
  getOrCreateSpreadsheet() {
    let spreadsheet;
    
    if (this.config.spreadsheetId) {
      try {
        spreadsheet = SpreadsheetApp.openById(this.config.spreadsheetId);
        console.log('使用現有的 Spreadsheet:', this.config.spreadsheetId);
      } catch (error) {
        console.log('無法開啟指定的 Spreadsheet，將建立新的');
        spreadsheet = this.createNewSpreadsheet();
      }
    } else {
      spreadsheet = this.createNewSpreadsheet();
    }
    
    return spreadsheet;
  }
  
  /**
   * 建立新的 Spreadsheet
   */
  createNewSpreadsheet() {
    const spreadsheet = SpreadsheetApp.create('系統開發流程電子化資料庫');
    const spreadsheetId = spreadsheet.getId();
    
    // 更新設定中的 Spreadsheet ID
    CONFIG.set('SPREADSHEET_ID', spreadsheetId);
    
    console.log('建立新的 Spreadsheet:', spreadsheetId);
    return spreadsheet;
  }
  
  /**
   * 建立需求總表工作表
   */
  createMasterSheet(spreadsheet) {
    const sheetName = this.config.masterSheetName;
    let sheet = spreadsheet.getSheetByName(sheetName);
    
    if (!sheet) {
      sheet = spreadsheet.insertSheet(sheetName);
      console.log(`建立工作表: ${sheetName}`);
    }
    
    // 設定標題列
    const headers = [
      'request_id',           // A: 需求ID
      'dev_id',              // B: 開發ID  
      'status',              // C: 狀態
      'requester_email',     // D: 申請人Email
      'requester_name',      // E: 申請人姓名
      'requester_unit',      // F: 申請單位
      'request_title',       // G: 需求標題
      'request_description', // H: 需求描述
      'business_impact',     // I: 業務影響
      'urgency_level',       // J: 緊急程度
      'expected_completion', // K: 預期完成日期
      'request_timestamp',   // L: 申請時間
      'evaluation_notes',    // M: 評估備註
      'evaluation_timestamp',// N: 評估時間
      'evaluator_email',     // O: 評估人員
      'dev_start_date',      // P: 開發開始日期
      'dev_completion_date', // Q: 開發完成日期
      'developer_email',     // R: 開發人員
      'test_notes',          // S: 測試備註
      'uat_result',          // T: UAT結果
      'uat_notes',           // U: UAT備註
      'uat_timestamp',       // V: UAT時間
      'deployment_date',     // W: 上線日期
      'deployment_notes',    // X: 上線備註
      'operator_email',      // Y: 維運人員
      'final_confirmation_date', // Z: 最終確認日期
      'last_updated'         // AA: 最後更新時間
    ];
    
    // 設定標題列
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setValues([headers]);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#E8F0FE');
    
    // 凍結標題列
    sheet.setFrozenRows(1);
    
    // 設定欄寬
    sheet.setColumnWidth(1, 120); // request_id
    sheet.setColumnWidth(2, 120); // dev_id
    sheet.setColumnWidth(3, 100); // status
    sheet.setColumnWidth(4, 200); // requester_email
    sheet.setColumnWidth(7, 250); // request_title
    sheet.setColumnWidth(8, 300); // request_description
    
    console.log('需求總表結構建立完成');
  }
  
  /**
   * 建立系統日誌工作表
   */
  createLogSheet(spreadsheet) {
    const sheetName = this.config.logSheetName;
    let sheet = spreadsheet.getSheetByName(sheetName);
    
    if (!sheet) {
      sheet = spreadsheet.insertSheet(sheetName);
      console.log(`建立工作表: ${sheetName}`);
    }
    
    // 設定日誌標題列
    const logHeaders = [
      'timestamp',      // A: 時間戳記
      'level',          // B: 日誌等級
      'user_email',     // C: 使用者Email
      'action',         // D: 操作動作
      'request_id',     // E: 相關需求ID
      'details',        // F: 詳細資訊
      'ip_address',     // G: IP位址
      'user_agent'      // H: 使用者代理
    ];
    
    const headerRange = sheet.getRange(1, 1, 1, logHeaders.length);
    headerRange.setValues([logHeaders]);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#FFF3E0');
    
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 150); // timestamp
    sheet.setColumnWidth(4, 200); // action
    sheet.setColumnWidth(6, 300); // details
    
    console.log('系統日誌表結構建立完成');
  }
  
  /**
   * 建立資料備份工作表
   */
  createBackupSheet(spreadsheet) {
    const sheetName = this.config.backupSheetName;
    let sheet = spreadsheet.getSheetByName(sheetName);
    
    if (!sheet) {
      sheet = spreadsheet.insertSheet(sheetName);
      console.log(`建立工作表: ${sheetName}`);
    }
    
    // 設定備份資訊標題列
    const backupHeaders = [
      'backup_id',        // A: 備份ID
      'backup_timestamp', // B: 備份時間
      'backup_type',      // C: 備份類型
      'record_count',     // D: 記錄數量
      'file_size',        // E: 檔案大小
      'status',           // F: 備份狀態
      'notes'             // G: 備註
    ];
    
    const headerRange = sheet.getRange(1, 1, 1, backupHeaders.length);
    headerRange.setValues([backupHeaders]);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#E8F5E8');
    
    sheet.setFrozenRows(1);
    
    console.log('資料備份表結構建立完成');
  }
  
  /**
   * 設定資料驗證規則
   */
  setupDataValidation(spreadsheet) {
    const masterSheet = spreadsheet.getSheetByName(this.config.masterSheetName);
    
    // 狀態欄位的資料驗證
    const statusValues = [
      '評估中',
      '已退回', 
      '開發中',
      '開發測試完成',
      '測試失敗',
      'UAT完成',
      '已上線',
      '開發完成以上線'
    ];
    
    const statusValidation = SpreadsheetApp.newDataValidation()
      .requireValueInList(statusValues)
      .setAllowInvalid(false)
      .setHelpText('請選擇有效的狀態值')
      .build();
    
    // 套用到狀態欄 (C欄)
    const statusRange = masterSheet.getRange('C:C');
    statusRange.setDataValidation(statusValidation);
    
    // 緊急程度的資料驗證
    const urgencyValues = ['低', '中', '高', '緊急'];
    const urgencyValidation = SpreadsheetApp.newDataValidation()
      .requireValueInList(urgencyValues)
      .setAllowInvalid(false)
      .setHelpText('請選擇緊急程度')
      .build();
    
    // 套用到緊急程度欄 (J欄)
    const urgencyRange = masterSheet.getRange('J:J');
    urgencyRange.setDataValidation(urgencyValidation);
    
    console.log('資料驗證規則設定完成');
  }
  
  /**
   * 建立初始資料
   */
  createInitialData(spreadsheet) {
    // 建立系統管理員記錄
    const logSheet = spreadsheet.getSheetByName(this.config.logSheetName);
    const initLogData = [
      new Date(),
      'INFO',
      'system',
      'DATABASE_INIT',
      '',
      '資料庫初始化完成',
      '',
      'System'
    ];
    
    logSheet.getRange(2, 1, 1, initLogData.length).setValues([initLogData]);
    
    console.log('初始資料建立完成');
  }
  
  /**
   * 驗證資料庫結構
   */
  validateDatabaseStructure() {
    const results = [];
    
    try {
      const spreadsheet = SpreadsheetApp.openById(this.config.spreadsheetId);
      
      // 檢查必要工作表是否存在
      const requiredSheets = [
        this.config.masterSheetName,
        this.config.logSheetName,
        this.config.backupSheetName
      ];
      
      requiredSheets.forEach(sheetName => {
        const sheet = spreadsheet.getSheetByName(sheetName);
        if (sheet) {
          results.push({
            type: 'SHEET',
            name: sheetName,
            status: 'OK'
          });
        } else {
          results.push({
            type: 'SHEET',
            name: sheetName,
            status: 'MISSING'
          });
        }
      });
      
    } catch (error) {
      results.push({
        type: 'SPREADSHEET',
        name: 'Database Connection',
        status: 'ERROR',
        error: error.message
      });
    }
    
    return results;
  }
}

/**
 * 初始化資料庫的便利函數
 */
function initializeDatabase() {
  const initializer = new DatabaseInitializer();
  initializer.initializeDatabase();
}

/**
 * 驗證資料庫結構的便利函數
 */
function validateDatabase() {
  const initializer = new DatabaseInitializer();
  return initializer.validateDatabaseStructure();
}