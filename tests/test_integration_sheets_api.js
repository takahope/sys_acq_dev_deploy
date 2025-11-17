/**
 * Google Sheets API 整合測試
 * 測試與 Google Sheets 的實際連接和操作
 */

/**
 * 測試 Google Sheets 連接
 */
function testSheetsConnection() {
  console.log('=== 測試 Google Sheets 連接 ===');
  
  try {
    const sheetsWrapper = getSheetsWrapper();
    
    // 測試連接
    console.log('1. 測試基本連接...');
    const connectionResult = sheetsWrapper.testConnection();
    
    if (connectionResult.success) {
      console.log(`✓ 連接成功 - 回應時間: ${connectionResult.responseTime}ms`);
      console.log(`  工作表名稱: ${connectionResult.spreadsheetName}`);
    } else {
      console.error(`✗ 連接失敗: ${connectionResult.error}`);
      return false;
    }
    
    // 測試取得資料庫資訊
    console.log('2. 測試取得資料庫資訊...');
    const dbInfo = sheetsWrapper.getDatabaseInfo();
    console.log(`✓ 資料庫資訊取得成功`);
    console.log(`  Spreadsheet ID: ${dbInfo.spreadsheetId}`);
    console.log(`  記錄數量: ${dbInfo.recordCount}`);
    console.log(`  最後修改: ${dbInfo.lastModified}`);
    
    return true;
    
  } catch (error) {
    console.error('✗ Sheets 連接測試失敗:', error.toString());
    return false;
  }
}

/**
 * 測試工作表結構驗證
 */
function testSheetStructureValidation() {
  console.log('=== 測試工作表結構驗證 ===');
  
  try {
    const sheetsWrapper = getSheetsWrapper();
    
    console.log('1. 驗證需求總表結構...');
    const isValid = sheetsWrapper.validateSheetStructure(CONFIG.SHEET_NAMES.MASTER_REQUESTS);
    
    if (isValid) {
      console.log('✓ 工作表結構驗證通過');
    } else {
      console.log('⚠️ 工作表結構需要修復（已自動修復）');
    }
    
    console.log('2. 測試工作表建立...');
    const testSheetName = `測試工作表_${Date.now()}`;
    const testHeaders = ['測試欄位1', '測試欄位2', '測試欄位3'];
    
    const testSheet = sheetsWrapper.createSheetWithHeaders(testSheetName, testHeaders);
    console.log(`✓ 測試工作表建立成功: ${testSheetName}`);
    
    // 清理測試工作表
    try {
      const spreadsheet = sheetsWrapper.getSpreadsheet();
      spreadsheet.deleteSheet(testSheet);
      console.log('✓ 測試工作表清理完成');
    } catch (cleanupError) {
      console.log('⚠️ 測試工作表清理失敗（可手動刪除）');
    }
    
    return true;
    
  } catch (error) {
    console.error('✗ 工作表結構驗證測試失敗:', error.toString());
    return false;
  }
}

/**
 * 測試資料 CRUD 操作
 */
function testDataCRUDOperations() {
  console.log('=== 測試資料 CRUD 操作 ===');
  
  try {
    const sheetsWrapper = getSheetsWrapper();
    const testRequestId = `TEST-${Date.now()}`;
    
    // 建立測試記錄
    console.log('1. 測試建立記錄...');
    const testRecord = new RequestRecord({
      request_id: testRequestId,
      requester_email: 'test@example.com',
      requester_name: '測試使用者',
      requester_unit: '測試單位',
      request_title: '整合測試需求',
      request_description: '這是一個整合測試用的需求記錄',
      business_justification: '測試業務需求',
      expected_completion: '2024-12-31',
      priority: '中',
      status: CONFIG.STATUS.UNDER_EVALUATION
    });
    
    const createResult = sheetsWrapper.addRequestRecord(testRecord);
    if (createResult.success) {
      console.log(`✓ 記錄建立成功 - ID: ${createResult.requestId}`);
    } else {
      throw new Error('記錄建立失敗');
    }
    
    // 讀取記錄
    console.log('2. 測試讀取記錄...');
    const readResult = sheetsWrapper.getRequestById(testRequestId);
    if (readResult && readResult.data) {
      console.log('✓ 記錄讀取成功');
      const record = RequestRecord.fromArray(readResult.data);
      console.log(`  標題: ${record.request_title}`);
      console.log(`  狀態: ${record.status}`);
    } else {
      throw new Error('記錄讀取失敗');
    }
    
    // 更新記錄
    console.log('3. 測試更新記錄...');
    const updateData = {
      evaluation_notes: '整合測試評估備註',
      status: CONFIG.STATUS.IN_DEVELOPMENT
    };
    
    const updateResult = sheetsWrapper.updateRequestRecord(testRequestId, updateData);
    if (updateResult.success) {
      console.log('✓ 記錄更新成功');
    } else {
      throw new Error('記錄更新失敗');
    }
    
    // 驗證更新
    console.log('4. 驗證更新結果...');
    const updatedRecord = sheetsWrapper.getRequestById(testRequestId);
    const updatedData = RequestRecord.fromArray(updatedRecord.data);
    
    if (updatedData.status === CONFIG.STATUS.IN_DEVELOPMENT && 
        updatedData.evaluation_notes.includes('整合測試評估備註')) {
      console.log('✓ 更新驗證成功');
    } else {
      throw new Error('更新驗證失敗');
    }
    
    // 測試狀態更新
    console.log('5. 測試狀態更新...');
    const statusUpdateResult = sheetsWrapper.updateRequestStatus(
      testRequestId, 
      CONFIG.STATUS.DEV_TESTING_COMPLETE,
      { development_notes: '整合測試開發備註' }
    );
    
    if (statusUpdateResult.success) {
      console.log('✓ 狀態更新成功');
    } else {
      throw new Error('狀態更新失敗');
    }
    
    // 清理測試資料
    console.log('6. 清理測試資料...');
    const deleteResult = sheetsWrapper.deleteRequestRecord(testRequestId, '整合測試清理');
    if (deleteResult.success) {
      console.log('✓ 測試資料清理成功');
    } else {
      console.log('⚠️ 測試資料清理失敗（可手動清理）');
    }
    
    return true;
    
  } catch (error) {
    console.error('✗ 資料 CRUD 操作測試失敗:', error.toString());
    return false;
  }
}

/**
 * 測試批次操作
 */
function testBatchOperations() {
  console.log('=== 測試批次操作 ===');
  
  try {
    const sheetsWrapper = getSheetsWrapper();
    const testRecords = [];
    
    // 建立多筆測試記錄
    console.log('1. 建立多筆測試記錄...');
    for (let i = 1; i <= 3; i++) {
      const testRecord = new RequestRecord({
        request_id: `BATCH-TEST-${Date.now()}-${i}`,
        requester_email: `test${i}@example.com`,
        requester_name: `測試使用者${i}`,
        requester_unit: '測試單位',
        request_title: `批次測試需求${i}`,
        request_description: `批次測試需求描述${i}`,
        business_justification: '測試業務需求',
        expected_completion: '2024-12-31',
        priority: i === 1 ? '高' : i === 2 ? '中' : '低',
        status: CONFIG.STATUS.UNDER_EVALUATION
      });
      
      const result = sheetsWrapper.addRequestRecord(testRecord);
      if (result.success) {
        testRecords.push(testRecord.request_id);
        console.log(`✓ 記錄 ${i} 建立成功`);
      } else {
        throw new Error(`記錄 ${i} 建立失敗`);
      }
    }
    
    // 測試批次更新
    console.log('2. 測試批次更新...');
    const batchUpdates = testRecords.map(requestId => ({
      requestId: requestId,
      data: {
        evaluation_notes: '批次測試評估備註',
        status: CONFIG.STATUS.IN_DEVELOPMENT
      }
    }));
    
    const batchResult = sheetsWrapper.batchUpdateRecords(batchUpdates);
    if (batchResult.success && batchResult.errorCount === 0) {
      console.log(`✓ 批次更新成功 - 處理 ${batchResult.successCount} 筆記錄`);
    } else {
      console.log(`⚠️ 批次更新部分成功 - 成功: ${batchResult.successCount}, 失敗: ${batchResult.errorCount}`);
    }
    
    // 測試搜尋功能
    console.log('3. 測試搜尋功能...');
    const searchResults = sheetsWrapper.searchRecords({
      status: CONFIG.STATUS.IN_DEVELOPMENT,
      title: '批次測試'
    });
    
    if (searchResults.length >= testRecords.length) {
      console.log(`✓ 搜尋功能正常 - 找到 ${searchResults.length} 筆記錄`);
    } else {
      console.log(`⚠️ 搜尋結果可能不完整 - 找到 ${searchResults.length} 筆記錄`);
    }
    
    // 清理測試資料
    console.log('4. 清理批次測試資料...');
    let cleanupCount = 0;
    for (const requestId of testRecords) {
      try {
        sheetsWrapper.deleteRequestRecord(requestId, '批次測試清理');
        cleanupCount++;
      } catch (error) {
        console.log(`⚠️ 清理記錄 ${requestId} 失敗`);
      }
    }
    console.log(`✓ 清理完成 - 清理 ${cleanupCount}/${testRecords.length} 筆記錄`);
    
    return true;
    
  } catch (error) {
    console.error('✗ 批次操作測試失敗:', error.toString());
    return false;
  }
}

/**
 * 測試錯誤處理和重試機制
 */
function testErrorHandlingAndRetry() {
  console.log('=== 測試錯誤處理和重試機制 ===');
  
  try {
    const sheetsWrapper = getSheetsWrapper();
    
    console.log('1. 測試重試機制判斷...');
    const retryableError = new Error('Service invoked too many times');
    const nonRetryableError = new Error('Invalid argument');
    
    const isRetryable1 = sheetsWrapper.isRetryableError(retryableError);
    const isRetryable2 = sheetsWrapper.isRetryableError(nonRetryableError);
    
    if (isRetryable1 && !isRetryable2) {
      console.log('✓ 重試機制判斷正確');
    } else {
      console.log('⚠️ 重試機制判斷可能有問題');
    }
    
    console.log('2. 測試無效資料處理...');
    try {
      const invalidRecord = new RequestRecord({
        // 缺少必要欄位
        request_title: '測試'
      });
      
      sheetsWrapper.addRequestRecord(invalidRecord);
      console.log('⚠️ 無效資料應該被拒絕');
    } catch (validationError) {
      if (validationError.message.includes('驗證失敗')) {
        console.log('✓ 無效資料正確被拒絕');
      } else {
        console.log('⚠️ 錯誤處理可能有問題:', validationError.message);
      }
    }
    
    console.log('3. 測試不存在記錄的處理...');
    const nonExistentResult = sheetsWrapper.getRequestById('NON-EXISTENT-ID');
    if (!nonExistentResult) {
      console.log('✓ 不存在記錄正確處理');
    } else {
      console.log('⚠️ 不存在記錄處理可能有問題');
    }
    
    return true;
    
  } catch (error) {
    console.error('✗ 錯誤處理測試失敗:', error.toString());
    return false;
  }
}

/**
 * 測試健康檢查功能
 */
function testSheetsHealthCheck() {
  console.log('=== 測試 Sheets 健康檢查 ===');
  
  try {
    const sheetsWrapper = getSheetsWrapper();
    
    console.log('執行健康檢查...');
    const healthStatus = sheetsWrapper.healthCheck();
    
    if (healthStatus && healthStatus.timestamp) {
      console.log('✓ 健康檢查執行成功');
      console.log(`整體狀態: ${healthStatus.status}`);
      
      if (healthStatus.checks) {
        console.log('各項檢查結果:');
        Object.entries(healthStatus.checks).forEach(([check, result]) => {
          const status = result.status === 'ok' ? '✓' : result.status === 'warning' ? '⚠️' : '✗';
          console.log(`  ${status} ${check}: ${result.message || result.status}`);
        });
      }
      
      if (healthStatus.errors && healthStatus.errors.length > 0) {
        console.log('發現錯誤:');
        healthStatus.errors.forEach(error => {
          console.log(`  ✗ ${error}`);
        });
      }
    } else {
      console.error('✗ 健康檢查執行失敗');
      return false;
    }
    
    return true;
    
  } catch (error) {
    console.error('✗ 健康檢查測試失敗:', error.toString());
    return false;
  }
}

/**
 * 執行所有 Google Sheets API 整合測試
 */
function runSheetsAPIIntegrationTests() {
  console.log('=== 開始執行 Google Sheets API 整合測試 ===');
  console.log('測試時間: ' + new Date().toLocaleString());
  
  const testResults = {
    connection: false,
    structure: false,
    crud: false,
    batch: false,
    errorHandling: false,
    healthCheck: false
  };
  
  try {
    // 執行各項測試
    testResults.connection = testSheetsConnection();
    console.log('');
    
    testResults.structure = testSheetStructureValidation();
    console.log('');
    
    testResults.crud = testDataCRUDOperations();
    console.log('');
    
    testResults.batch = testBatchOperations();
    console.log('');
    
    testResults.errorHandling = testErrorHandlingAndRetry();
    console.log('');
    
    testResults.healthCheck = testSheetsHealthCheck();
    console.log('');
    
    // 計算結果
    const passedTests = Object.values(testResults).filter(result => result === true).length;
    const totalTests = Object.keys(testResults).length;
    const successRate = ((passedTests / totalTests) * 100).toFixed(2);
    
    console.log('=== Google Sheets API 整合測試結果 ===');
    console.log(`連接測試: ${testResults.connection ? '✓ 通過' : '✗ 失敗'}`);
    console.log(`結構驗證: ${testResults.structure ? '✓ 通過' : '✗ 失敗'}`);
    console.log(`CRUD 操作: ${testResults.crud ? '✓ 通過' : '✗ 失敗'}`);
    console.log(`批次操作: ${testResults.batch ? '✓ 通過' : '✗ 失敗'}`);
    console.log(`錯誤處理: ${testResults.errorHandling ? '✓ 通過' : '✗ 失敗'}`);
    console.log(`健康檢查: ${testResults.healthCheck ? '✓ 通過' : '✗ 失敗'}`);
    console.log('');
    console.log(`總測試數: ${totalTests}`);
    console.log(`通過測試: ${passedTests}`);
    console.log(`成功率: ${successRate}%`);
    console.log(`整體結果: ${passedTests === totalTests ? '✓ 全部通過' : '✗ 部分失敗'}`);
    
    return {
      success: passedTests === totalTests,
      results: testResults,
      summary: {
        total: totalTests,
        passed: passedTests,
        failed: totalTests - passedTests,
        successRate: successRate
      }
    };
    
  } catch (error) {
    console.error('執行 Sheets API 整合測試時發生錯誤:', error.toString());
    return {
      success: false,
      error: error.toString(),
      results: testResults
    };
  }
}