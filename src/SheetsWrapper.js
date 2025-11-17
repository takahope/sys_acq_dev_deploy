/**
 * Google Sheets API 包裝器
 * 提供資料存取的基礎功能
 */

class SheetsWrapper {
  constructor(spreadsheetId = null) {
    this.spreadsheetId = spreadsheetId || CONFIG.SPREADSHEET_ID;
    this.spreadsheet = null;
    this.maxRetries = CONFIG.SETTINGS?.MAX_RETRIES;
    this.retryDelay = CONFIG.SETTINGS?.RETRY_DELAY_MS || 1000;
    this.batchSize = CONFIG.SETTINGS?.BATCH_SIZE || 100;
  }

  /**
   * 取得 Spreadsheet 物件
   */
  getSpreadsheet() {
    if (!this.spreadsheet) {
      try {
        this.spreadsheet = SpreadsheetApp.openById(this.spreadsheetId);
      } catch (error) {
        Logger.log('無法開啟 Spreadsheet: ' + error.toString());
        throwDataAccessError('資料庫連接失敗', 'getSpreadsheet', { spreadsheetId: this.spreadsheetId });
      }
    }
    return this.spreadsheet;
  }

  /**
   * 取得指定工作表
   */
  getSheet(sheetName) {
    const spreadsheet = this.getSpreadsheet();
    let sheet = spreadsheet.getSheetByName(sheetName);
    
    if (!sheet) {
      // 如果工作表不存在，建立新的工作表
      sheet = this.createSheet(sheetName);
    }
    
    return sheet;
  }

  /**
   * 建立新工作表
   */
  createSheet(sheetName) {
    try {
      const spreadsheet = this.getSpreadsheet();
      const sheet = spreadsheet.insertSheet(sheetName);
      
      // 如果是需求總表，設定標題列
      if (sheetName === CONFIG.SHEET_NAMES.MASTER_REQUESTS) {
        this.setupMasterRequestsSheet(sheet);
      }
      
      return sheet;
    } catch (error) {
      Logger.log('建立工作表失敗: ' + error.toString());
      throwDataAccessError('建立工作表失敗', 'createSheet', { sheetName });
    }
  }

  /**
   * 設定需求總表的標題列和格式
   */
  setupMasterRequestsSheet(sheet) {
    const headers = [
      '需求ID',
      '開發ID', 
      '狀態',
      '申請人Email',
      '申請人姓名',
      '申請單位',
      '需求標題',
      '需求描述',
      '業務需求說明',
      '預期完成時間',
      '優先順序',
      '申請時間',
      '最後更新時間',
      '評估備註',
      '開發人員Email',
      '開發備註',
      'UAT備註',
      '部署備註',
      '完整表單資料'
    ];
    
    // 設定標題列
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setValues([headers]);
    
    // 格式化標題列
    headerRange.setBackground('#4285f4');
    headerRange.setFontColor('white');
    headerRange.setFontWeight('bold');
    
    // 設定欄寬
    sheet.setColumnWidth(1, 120); // 需求ID
    sheet.setColumnWidth(2, 120); // 開發ID
    sheet.setColumnWidth(3, 100); // 狀態
    sheet.setColumnWidth(4, 200); // 申請人Email
    sheet.setColumnWidth(5, 150); // 申請人姓名
    sheet.setColumnWidth(6, 150); // 申請單位
    sheet.setColumnWidth(7, 300); // 需求標題
    sheet.setColumnWidth(8, 400); // 需求描述
    sheet.setColumnWidth(9, 300); // 業務需求說明
    sheet.setColumnWidth(10, 120); // 預期完成時間
    sheet.setColumnWidth(11, 80);  // 優先順序
    sheet.setColumnWidth(12, 150); // 申請時間
    sheet.setColumnWidth(13, 150); // 最後更新時間
    
    // 凍結標題列
    sheet.setFrozenRows(1);
    
    // 設定資料驗證規則
    this.setupDataValidation(sheet);
  }

  /**
   * 設定資料驗證規則
   */
  setupDataValidation(sheet) {
    try {
      // 狀態欄位的下拉選單驗證 (C欄)
      const statusValues = Object.values(CONFIG.STATUS);
      const statusRange = sheet.getRange('C2:C1000');
      const statusValidation = SpreadsheetApp.newDataValidation()
        .requireValueInList(statusValues, true)
        .setAllowInvalid(false)
        .setHelpText('請選擇有效的狀態值')
        .build();
      statusRange.setDataValidation(statusValidation);
      
      // Email 格式驗證 (D欄 - 申請人Email)
      const emailRange = sheet.getRange('D2:D1000');
      const emailValidation = SpreadsheetApp.newDataValidation()
        .requireFormulaSatisfied('=ISEMAIL(D2)')
        .setAllowInvalid(false)
        .setHelpText('請輸入有效的 Email 格式')
        .build();
      emailRange.setDataValidation(emailValidation);
      
      // 開發人員Email格式驗證 (O欄)
      const devEmailRange = sheet.getRange('O2:O1000');
      devEmailRange.setDataValidation(emailValidation);
      
      // 優先順序下拉選單 (K欄)
      const priorityValues = ['高', '中', '低'];
      const priorityRange = sheet.getRange('K2:K1000');
      const priorityValidation = SpreadsheetApp.newDataValidation()
        .requireValueInList(priorityValues, true)
        .setAllowInvalid(false)
        .setHelpText('請選擇優先順序：高、中、低')
        .build();
      priorityRange.setDataValidation(priorityValidation);
      
      // 設定必填欄位的條件格式
      this.setupConditionalFormatting(sheet);
      
    } catch (error) {
      Logger.log('設定資料驗證規則時發生錯誤: ' + error.toString());
    }
  }

  /**
   * 設定條件格式 - 標示必填欄位
   */
  setupConditionalFormatting(sheet) {
    try {
      // 必填欄位：申請人Email (D欄)、申請人姓名 (E欄)、需求標題 (G欄)、需求描述 (H欄)
      const requiredColumns = ['D', 'E', 'G', 'H'];
      
      requiredColumns.forEach(column => {
        const range = sheet.getRange(`${column}2:${column}1000`);
        const rule = SpreadsheetApp.newConditionalFormatRule()
          .whenCellEmpty()
          .setBackground('#ffcccc') // 淺紅色背景
          .setRanges([range])
          .build();
        
        const rules = sheet.getConditionalFormatRules();
        rules.push(rule);
        sheet.setConditionalFormatRules(rules);
      });
      
    } catch (error) {
      Logger.log('設定條件格式時發生錯誤: ' + error.toString());
    }
  }

  /**
   * 執行帶重試機制的操作
   */
  executeWithRetry(operation, context = '') {
    return safeExecuteWithRetry(() => {
      return operation();
    }, context, {
      maxRetries: this.maxRetries,
      retryDelay: this.retryDelay,
      retryCondition: (error, attempt) => {
        return this.isRetryableError(error);
      },
      onRetry: (error, attempt) => {
        Logger.log(`${context} 第 ${attempt} 次重試: ${error.message}`);
      }
    });
  }

  /**
   * 判斷錯誤是否可重試
   */
  isRetryableError(error) {
    const retryableErrors = [
      'Service invoked too many times',
      'Lock wait timeout',
      'Internal error',
      'Backend Error',
      'Service temporarily unavailable'
    ];
    
    const errorMessage = error.toString().toLowerCase();
    return retryableErrors.some(retryableError => 
      errorMessage.includes(retryableError.toLowerCase())
    );
  }

  /**
   * 新增資料列
   */
  appendRow(sheetName, values) {
    return this.executeWithRetry(() => {
      const sheet = this.getSheet(sheetName);
      sheet.appendRow(values);
      return sheet.getLastRow();
    }, `新增資料到 ${sheetName}`);
  }

  /**
   * 更新指定列的資料
   */
  updateRow(sheetName, rowIndex, values) {
    return this.executeWithRetry(() => {
      const sheet = this.getSheet(sheetName);
      const range = sheet.getRange(rowIndex, 1, 1, values.length);
      range.setValues([values]);
    }, `更新 ${sheetName} 第 ${rowIndex} 列`);
  }

  /**
   * 取得所有資料
   */
  getAllData(sheetName) {
    return this.executeWithRetry(() => {
      const sheet = this.getSheet(sheetName);
      const lastRow = sheet.getLastRow();
      
      if (lastRow <= 1) {
        return []; // 只有標題列或空白工作表
      }
      
      const range = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn());
      return range.getValues();
    }, `讀取 ${sheetName} 所有資料`);
  }

  /**
   * 根據條件搜尋資料
   */
  findRows(sheetName, columnIndex, searchValue) {
    return this.executeWithRetry(() => {
      const allData = this.getAllData(sheetName);
      const matchingRows = [];
      
      allData.forEach((row, index) => {
        if (row[columnIndex - 1] === searchValue) {
          matchingRows.push({
            rowIndex: index + 2, // +2 因為陣列從0開始，且要跳過標題列
            data: row
          });
        }
      });
      
      return matchingRows;
    }, `搜尋 ${sheetName} 資料`);
  }

  /**
   * 根據需求ID搜尋記錄
   */
  findByRequestId(requestId) {
    const results = this.findRows(CONFIG.SHEET_NAMES.MASTER_REQUESTS, 1, requestId);
    return results.length > 0 ? results[0] : null;
  }

  /**
   * 根據需求ID取得記錄（別名方法，與 findByRequestId 相同）
   */
  getRequestById(requestId) {
    return this.findByRequestId(requestId);
  }

  /**
   * 根據申請人Email搜尋記錄
   */
  findByRequesterEmail(email) {
    return this.findRows(CONFIG.SHEET_NAMES.MASTER_REQUESTS, 4, email);
  }

  /**
   * 根據狀態搜尋記錄
   */
  findByStatus(status) {
    return this.findRows(CONFIG.SHEET_NAMES.MASTER_REQUESTS, 3, status);
  }

  /**
   * 更新記錄的最後更新時間
   */
  updateLastModified(sheetName, rowIndex) {
    return this.executeWithRetry(() => {
      const sheet = this.getSheet(sheetName);
      const timestampColumn = 13; // 最後更新時間欄位
      sheet.getRange(rowIndex, timestampColumn).setValue(new Date());
    }, `更新 ${sheetName} 第 ${rowIndex} 列的時間戳記`);
  }

 // 新增一筆需求紀錄到 Google Sheet
 //@param {RequestRecord} record - RequestRecord 物件
 //@returns {Object} 執行結果，包含 success 狀態和資料或錯誤訊息
addRequestRecord(record) {
  // 使用 executeWithRetry 來包裝寫入操作，確保錯誤處理和重試機制
  const result = this.executeWithRetry(() => {
    // 取得主要的需求總表
    const sheet = this.getSheet(CONFIG.SHEET_NAMES.MASTER_REQUESTS);
    
    // 將 RequestRecord 物件轉換為陣列格式以便寫入
    const rowData = record.toRowArray();
    
    // 執行寫入操作
    sheet.appendRow(rowData);
    
    // 在 executeWithRetry 的內部函式中，回傳成功的資料
    // 這些資料會被包裝在最終回傳物件的 "data" 屬性中
    return {
      requestId: record.getData().request_id,
      message: '紀錄已成功新增'
    };
  }, 'addRequestRecord');
  
  // 直接回傳 executeWithRetry 的完整結果物件。
  // 該物件會是 { success: true, data: { requestId: '...', message: '...' } } 的形式
  // 或是 { success: false, error: '...' } 的形式。
  // 這樣一來，呼叫此函式的地方就能透過檢查 result.success 來判斷結果。
  return result;
}
  /**
   * 更新需求記錄
   */
  updateRequestRecord(requestId, updateData) {
    const result = this.executeWithRetry(() => {
      // 找到要更新的記錄
      const existingRecord = this.findByRequestId(requestId);
      if (!existingRecord) {
        throwDataAccessError('找不到需求記錄: ' + requestId, 'updateRequestRecord', { requestId });
      }
      
      // 建立更新後的記錄
      const currentRecord = RequestRecord.fromArray(existingRecord.data);
      
      // 更新指定欄位
      Object.keys(updateData).forEach(key => {
        if (currentRecord.hasOwnProperty(key)) {
          currentRecord[key] = updateData[key];
        }
      });
      
      // 更新最後修改時間
      currentRecord.last_updated = new Date();
      
      // 驗證更新後的資料
      const validationErrors = currentRecord.validate();
      if (validationErrors.length > 0) {
        throwValidationError('資料驗證失敗: ' + validationErrors.join(', '), 'updateData', updateData);
      }
      
      // 更新工作表
      this.updateRow(CONFIG.SHEET_NAMES.MASTER_REQUESTS, existingRecord.rowIndex, currentRecord.toArray());
      
      return {
        success: true,
        requestId: requestId,
        updatedRecord: currentRecord
      };
    }, `更新需求記錄 ${requestId}`);
    
    if (result.success) {
      return result.data;
    } else {
      throw new Error(result.error.message);
    }
  }

  /**
   * 更新需求狀態
   */
  updateRequestStatus(requestId, newStatus, updateData = {}) {
    const result = this.executeWithRetry(() => {
      // 找到現有記錄
      const existingRecord = this.findByRequestId(requestId);
      if (!existingRecord) {
        throwDataAccessError('找不到需求記錄: ' + requestId, 'updateRequestStatus', { requestId });
      }
      
      const currentRecord = RequestRecord.fromArray(existingRecord.data);
      
      // 驗證狀態轉換
      if (!isValidStatusTransition(currentRecord.status, newStatus)) {
        throwBusinessLogicError(
          `無效的狀態轉換: ${currentRecord.status} -> ${newStatus}`, 
          'status_transition'
        );
      }
      
      // 準備更新資料
      const updatePayload = {
        status: newStatus,
        ...updateData
      };
      
      // 如果狀態變更為開發中，生成開發 ID
      if (newStatus === CONFIG.STATUS.IN_DEVELOPMENT && !currentRecord.dev_id) {
        updatePayload.dev_id = IDGenerator.generateDevelopmentId();
      }
      
      return this.updateRequestRecord(requestId, updatePayload);
    }, `更新需求狀態 ${requestId} -> ${newStatus}`);
    
    if (result.success) {
      return result.data;
    } else {
      throw new Error(result.error.message);
    }
  }

  /**
   * 取得使用者的需求記錄
   */
  getUserRequests(userEmail) {
    return this.executeWithRetry(() => {
      const results = this.findByRequesterEmail(userEmail);
      return results.map(result => ({
        ...result,
        record: RequestRecord.fromArray(result.data)
      }));
    }, `取得使用者需求記錄 ${userEmail}`);
  }

  /**
   * 取得特定狀態的需求記錄
   */
  getRequestsByStatus(status) {
    return this.executeWithRetry(() => {
      const results = this.findByStatus(status);
      return results.map(result => ({
        ...result,
        record: RequestRecord.fromArray(result.data)
      }));
    }, `取得狀態為 ${status} 的需求記錄`);
  }

  /**
   * 驗證工作表結構
   */
  validateSheetStructure(sheetName) {
    return this.executeWithRetry(() => {
      const sheet = this.getSheet(sheetName);
      
      if (sheetName === CONFIG.SHEET_NAMES.MASTER_REQUESTS) {
        // 檢查標題列
        const headerRange = sheet.getRange(1, 1, 1, 19);
        const headers = headerRange.getValues()[0];
        
        const expectedHeaders = [
          '需求ID', '開發ID', '狀態', '申請人Email', '申請人姓名', '申請單位',
          '需求標題', '需求描述', '業務需求說明', '預期完成時間', '優先順序',
          '申請時間', '最後更新時間', '評估備註', '開發人員Email', '開發備註',
          'UAT備註', '部署備註', '完整表單資料'
        ];
        
        const isValid = expectedHeaders.every((expected, index) => 
          headers[index] === expected
        );
        
        if (!isValid) {
          Logger.log('工作表結構不正確，重新設定...');
          this.setupMasterRequestsSheet(sheet);
        }
        
        return isValid;
      }
      
      return true;
    }, `驗證工作表結構 ${sheetName}`);
  }

  /**
   * 刪除記錄（軟刪除 - 標記為已刪除）
   */
  deleteRequestRecord(requestId, deleteReason = '') {
    return this.executeWithRetry(() => {
      const existingRecord = this.findByRequestId(requestId);
      if (!existingRecord) {
        throw new Error('找不到需求記錄: ' + requestId);
      }
      
      // 軟刪除：更新狀態為已刪除並記錄原因
      const updateData = {
        status: '已刪除',
        evaluation_notes: (existingRecord.data[13] || '') + 
                         `\n[${new Date().toLocaleString()}] 刪除原因: ${deleteReason}`
      };
      
      return this.updateRequestRecord(requestId, updateData);
    }, `刪除需求記錄 ${requestId}`);
  }

  /**
   * 批次更新記錄
   */
  batchUpdateRecords(updates) {
    return this.executeWithRetry(() => {
      const results = [];
      const errors = [];
      
      updates.forEach((update, index) => {
        try {
          const result = this.updateRequestRecord(update.requestId, update.data);
          results.push(result);
        } catch (error) {
          errors.push({
            index: index,
            requestId: update.requestId,
            error: error.toString()
          });
        }
      });
      
      return {
        success: errors.length === 0,
        results: results,
        errors: errors,
        totalProcessed: updates.length,
        successCount: results.length,
        errorCount: errors.length
      };
    }, '批次更新記錄');
  }

  /**
   * 取得統計資料
   */
  getStatistics() {
    return this.executeWithRetry(() => {
      const allData = this.getAllData(CONFIG.SHEET_NAMES.MASTER_REQUESTS);
      
      const stats = {
        total: allData.length,
        byStatus: {},
        byPriority: {},
        recentRequests: 0,
        averageProcessingTime: 0
      };
      
      // 統計各狀態數量
      Object.values(CONFIG.STATUS).forEach(status => {
        stats.byStatus[status] = 0;
      });
      
      // 統計各優先順序數量
      ['高', '中', '低'].forEach(priority => {
        stats.byPriority[priority] = 0;
      });
      
      let totalProcessingTime = 0;
      let completedRequests = 0;
      const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      
      allData.forEach(row => {
        const status = row[2];
        const priority = row[10];
        const requestTime = new Date(row[11]);
        const lastUpdated = new Date(row[12]);
        
        // 統計狀態
        if (stats.byStatus.hasOwnProperty(status)) {
          stats.byStatus[status]++;
        }
        
        // 統計優先順序
        if (stats.byPriority.hasOwnProperty(priority)) {
          stats.byPriority[priority]++;
        }
        
        // 統計最近一週的需求
        if (requestTime >= oneWeekAgo) {
          stats.recentRequests++;
        }
        
        // 計算平均處理時間（已完成的需求）
        if (status === CONFIG.STATUS.COMPLETE) {
          totalProcessingTime += (lastUpdated - requestTime);
          completedRequests++;
        }
      });
      
      // 計算平均處理時間（天數）
      if (completedRequests > 0) {
        stats.averageProcessingTime = Math.round(
          (totalProcessingTime / completedRequests) / (1000 * 60 * 60 * 24)
        );
      }
      
      return stats;
    }, '取得統計資料');
  }

  /**
   * 搜尋記錄（支援多條件搜尋）
   */
  searchRecords(searchCriteria) {
    return this.executeWithRetry(() => {
      const allData = this.getAllData(CONFIG.SHEET_NAMES.MASTER_REQUESTS);
      const results = [];
      
      allData.forEach((row, index) => {
        let matches = true;
        
        // 檢查各個搜尋條件
        if (searchCriteria.requestId && !row[0].includes(searchCriteria.requestId)) {
          matches = false;
        }
        
        if (searchCriteria.status && row[2] !== searchCriteria.status) {
          matches = false;
        }
        
        if (searchCriteria.requesterEmail && !row[3].includes(searchCriteria.requesterEmail)) {
          matches = false;
        }
        
        if (searchCriteria.title && !row[6].toLowerCase().includes(searchCriteria.title.toLowerCase())) {
          matches = false;
        }
        
        if (searchCriteria.priority && row[10] !== searchCriteria.priority) {
          matches = false;
        }
        
        if (searchCriteria.dateFrom) {
          const requestDate = new Date(row[11]);
          if (requestDate < new Date(searchCriteria.dateFrom)) {
            matches = false;
          }
        }
        
        if (searchCriteria.dateTo) {
          const requestDate = new Date(row[11]);
          if (requestDate > new Date(searchCriteria.dateTo)) {
            matches = false;
          }
        }
        
        if (matches) {
          results.push({
            rowIndex: index + 2,
            data: row,
            record: RequestRecord.fromArray(row)
          });
        }
      });
      
      return results;
    }, '搜尋記錄');
  }

  /**
   * 備份資料
   */
  backupData() {
    return this.executeWithRetry(() => {
      const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd_HHmmss');
      const backupSheetName = `備份_${timestamp}`;
      
      const sourceSheet = this.getSheet(CONFIG.SHEET_NAMES.MASTER_REQUESTS);
      const spreadsheet = this.getSpreadsheet();
      
      // 複製工作表
      const backupSheet = sourceSheet.copyTo(spreadsheet);
      backupSheet.setName(backupSheetName);
      
      // 移動到最後
      spreadsheet.moveActiveSheet(spreadsheet.getNumSheets());
      
      return {
        success: true,
        backupSheetName: backupSheetName,
        timestamp: timestamp,
        recordCount: backupSheet.getLastRow() - 1
      };
    }, '備份資料');
  }

  /**
   * 清理舊備份（保留最近 10 個備份）
   */
  cleanupOldBackups() {
    return this.executeWithRetry(() => {
      const spreadsheet = this.getSpreadsheet();
      const sheets = spreadsheet.getSheets();
      
      // 找出所有備份工作表
      const backupSheets = sheets.filter(sheet => 
        sheet.getName().startsWith('備份_')
      ).sort((a, b) => b.getName().localeCompare(a.getName())); // 按時間倒序
      
      // 刪除超過 10 個的舊備份
      const sheetsToDelete = backupSheets.slice(10);
      let deletedCount = 0;
      
      sheetsToDelete.forEach(sheet => {
        try {
          spreadsheet.deleteSheet(sheet);
          deletedCount++;
        } catch (error) {
          Logger.log(`刪除備份工作表失敗: ${sheet.getName()}, 錯誤: ${error.toString()}`);
        }
      });
      
      return {
        success: true,
        totalBackups: backupSheets.length,
        deletedCount: deletedCount,
        remainingBackups: backupSheets.length - deletedCount
      };
    }, '清理舊備份');
  }
  /**
   * 資料庫健康檢查
   */
  healthCheck() {
    const healthStatus = {
      timestamp: new Date(),
      status: 'healthy',
      checks: {},
      errors: []
    };
    
    try {
      // 檢查 Spreadsheet 連接
      healthStatus.checks.spreadsheetConnection = this.executeWithRetry(() => {
        const spreadsheet = this.getSpreadsheet();
        return {
          status: 'ok',
          spreadsheetId: this.spreadsheetId,
          name: spreadsheet.getName()
        };
      }, '健康檢查 - Spreadsheet 連接');
      
      // 檢查工作表結構
      healthStatus.checks.sheetStructure = this.executeWithRetry(() => {
        const isValid = this.validateSheetStructure(CONFIG.SHEET_NAMES.MASTER_REQUESTS);
        return {
          status: isValid ? 'ok' : 'warning',
          message: isValid ? '工作表結構正常' : '工作表結構需要修復'
        };
      }, '健康檢查 - 工作表結構');
      
      // 檢查資料讀取
      healthStatus.checks.dataAccess = this.executeWithRetry(() => {
        const data = this.getAllData(CONFIG.SHEET_NAMES.MASTER_REQUESTS);
        return {
          status: 'ok',
          recordCount: data.length,
          message: `成功讀取 ${data.length} 筆記錄`
        };
      }, '健康檢查 - 資料讀取');
      
      // 檢查寫入權限
      healthStatus.checks.writePermission = this.executeWithRetry(() => {
        const sheet = this.getSheet(CONFIG.SHEET_NAMES.MASTER_REQUESTS);
        const testCell = sheet.getRange('Z1');
        const originalValue = testCell.getValue();
        const testValue = 'health_check_' + Date.now();
        
        testCell.setValue(testValue);
        const readValue = testCell.getValue();
        testCell.setValue(originalValue); // 恢復原值
        
        return {
          status: readValue === testValue ? 'ok' : 'error',
          message: readValue === testValue ? '寫入權限正常' : '寫入權限異常'
        };
      }, '健康檢查 - 寫入權限');
      
    } catch (error) {
      healthStatus.status = 'error';
      healthStatus.errors.push(error.toString());
    }
    
    // 判斷整體健康狀態
    const hasErrors = Object.values(healthStatus.checks).some(check => 
      check.status === 'error'
    );
    const hasWarnings = Object.values(healthStatus.checks).some(check => 
      check.status === 'warning'
    );
    
    if (hasErrors) {
      healthStatus.status = 'error';
    } else if (hasWarnings) {
      healthStatus.status = 'warning';
    }
    
    return healthStatus;
  }

  /**
   * 取得資料庫資訊
   */
  getDatabaseInfo() {
    return this.executeWithRetry(() => {
      const spreadsheet = this.getSpreadsheet();
      const sheet = this.getSheet(CONFIG.SHEET_NAMES.MASTER_REQUESTS);
      
      return {
        spreadsheetId: this.spreadsheetId,
        spreadsheetName: spreadsheet.getName(),
        spreadsheetUrl: spreadsheet.getUrl(),
        sheetName: CONFIG.SHEET_NAMES.MASTER_REQUESTS,
        lastRow: sheet.getLastRow(),
        lastColumn: sheet.getLastColumn(),
        recordCount: Math.max(0, sheet.getLastRow() - 1),
        created: spreadsheet.getDateCreated(),
        lastModified: new Date(spreadsheet.getLastUpdated()),
        owner: spreadsheet.getOwner().getEmail()
      };
    }, '取得資料庫資訊');
  }

  /**
   * 建立帶標題的工作表
   * @param {string} sheetName 工作表名稱
   * @param {Array} headers 標題陣列
   * @returns {Object} 工作表物件
   */
  createSheetWithHeaders(sheetName, headers) {
    try {
      const spreadsheet = this.getSpreadsheet();
      const sheet = spreadsheet.insertSheet(sheetName);
      
      // 設定標題列
      const headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setValues([headers]);
      
      // 格式化標題列
      headerRange.setBackground('#28a745');
      headerRange.setFontColor('white');
      headerRange.setFontWeight('bold');
      
      // 自動調整欄寬
      headers.forEach((header, index) => {
        const columnWidth = Math.max(100, Math.min(300, header.length * 8 + 50));
        sheet.setColumnWidth(index + 1, columnWidth);
      });
      
      // 凍結標題列
      sheet.setFrozenRows(1);
      
      return sheet;
    } catch (error) {
      Logger.log('建立工作表失敗: ' + error.toString());
      throw error;
    }
  }

  /**
   * 測試連線
   * @returns {Object} 測試結果
   */
  testConnection() {
    const startTime = Date.now();
    try {
      const spreadsheet = this.getSpreadsheet();
      const endTime = Date.now();
      
      return {
        success: true,
        responseTime: endTime - startTime,
        spreadsheetName: spreadsheet.getName()
      };
    } catch (error) {
      const endTime = Date.now();
      return {
        success: false,
        responseTime: endTime - startTime,
        error: error.message
      };
    }
  }
}

/**
 * 取得全域 SheetsWrapper 實例
 */
function getSheetsWrapper() {
  return new SheetsWrapper();
}

/**
 * 資料庫健康檢查的全域函數
 */
function performHealthCheck() {
  const sheetsWrapper = getSheetsWrapper();
  return sheetsWrapper.healthCheck();
}

/**
 * 取得資料庫資訊的全域函數
 */
function getDatabaseInfo() {
  const sheetsWrapper = getSheetsWrapper();
  return sheetsWrapper.getDatabaseInfo();
}
/*
*
 * 建立錯誤日誌工作表
 */
SheetsWrapper.prototype.createErrorLogSheet = function(sheetName) {
  try {
    const spreadsheet = this.getSpreadsheet();
    const sheet = spreadsheet.insertSheet(sheetName);
    
    // 設定錯誤日誌標題列
    const headers = [
      '錯誤ID',
      '時間戳記',
      '錯誤類型',
      '嚴重程度',
      '錯誤訊息',
      '發生位置',
      '使用者Email',
      '額外資訊',
      '錯誤堆疊',
      '使用者代理',
      '會話資訊'
    ];
    
    // 設定標題列
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setValues([headers]);
    
    // 格式化標題列
    headerRange.setBackground('#dc3545');
    headerRange.setFontColor('white');
    headerRange.setFontWeight('bold');
    
    // 設定欄寬
    sheet.setColumnWidth(1, 150); // 錯誤ID
    sheet.setColumnWidth(2, 150); // 時間戳記
    sheet.setColumnWidth(3, 120); // 錯誤類型
    sheet.setColumnWidth(4, 100); // 嚴重程度
    sheet.setColumnWidth(5, 300); // 錯誤訊息
    sheet.setColumnWidth(6, 200); // 發生位置
    sheet.setColumnWidth(7, 200); // 使用者Email
    sheet.setColumnWidth(8, 300); // 額外資訊
    sheet.setColumnWidth(9, 400); // 錯誤堆疊
    sheet.setColumnWidth(10, 200); // 使用者代理
    sheet.setColumnWidth(11, 200); // 會話資訊
    
    // 凍結標題列
    sheet.setFrozenRows(1);
    
    return sheet;
  } catch (error) {
    Logger.log('建立錯誤日誌工作表失敗: ' + error.toString());
    throw error;
  }
};

/**
 * 記錄客戶端錯誤到伺服器
 * @param {Object} errorInfo 錯誤資訊
 */
function logClientError(errorInfo) {
  try {
    const errorRecord = {
      id: 'CLIENT_ERR_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      type: errorInfo.type || 'CLIENT_ERROR',
      severity: 'MEDIUM',
      message: errorInfo.message || '客戶端錯誤',
      context: errorInfo.context || 'Frontend',
      userEmail: Session.getActiveUser().getEmail(),
      additionalInfo: JSON.stringify(errorInfo),
      stack: errorInfo.stack || '',
      userAgent: errorInfo.userAgent || 'Unknown',
      sessionInfo: JSON.stringify({
        timezone: Session.getScriptTimeZone(),
      })
    };
    
    // 記錄到 Google Apps Script 日誌
    Logger.log(`[CLIENT_ERROR] ${JSON.stringify(errorRecord)}`);
    
    // 嘗試記錄到錯誤工作表
    try {
      const sheetsWrapper = getSheetsWrapper();
      const errorSheetName = '錯誤日誌';
      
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
        errorRecord.additionalInfo,
        errorRecord.stack,
        errorRecord.userAgent,
        errorRecord.sessionInfo
      ];
      
      // 寫入資料
      errorSheet.appendRow(rowData);
      
    } catch (sheetError) {
      Logger.log('記錄客戶端錯誤到工作表失敗: ' + sheetError.toString());
    }
    
    return {
      success: true,
      errorId: errorRecord.id
    };
    
  } catch (error) {
    Logger.log('記錄客戶端錯誤失敗: ' + error.toString());
    return {
      success: false,
      error: error.toString()
    };
  }
}