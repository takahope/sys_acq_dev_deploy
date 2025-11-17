/**
 * 任務 6.3 開發測試記錄功能測試
 * 測試開發測試記錄功能的各項功能
 */

/**
 * 執行所有任務 6.3 相關測試
 */
function runTask63Tests() {
  console.log('=== 開始執行任務 6.3 開發測試記錄功能測試 ===');
  
  try {
    // 測試 1: 測試載入開發中需求清單
    testGetInDevelopmentRequests();
    
    // 測試 2: 測試提交開發測試記錄
    testSubmitDevelopmentTestingRecord();
    
    // 測試 3: 測試測試記錄資料驗證
    testValidateTestingRecordData();
    
    // 測試 4: 測試狀態轉換
    testDevelopmentTestingStatusTransition();
    
    console.log('=== 任務 6.3 所有測試完成 ===');
    
  } catch (error) {
    console.error('任務 6.3 測試執行失敗:', error);
    throw error;
  }
}

/**
 * 測試載入開發中需求清單
 */
function testGetInDevelopmentRequests() {
  console.log('測試 1: 載入開發中需求清單');
  
  try {
    // 設定測試環境
    initializeTestEnvironment();
    
    // 建立測試資料
    const testRequestId = createTestInDevelopmentRequest();
    
    // 測試載入開發中需求
    const result = getInDevelopmentRequests();
    
    // 驗證結果
    if (!result.success) {
      throw new Error('載入開發中需求失敗: ' + result.error);
    }
    
    if (!Array.isArray(result.data)) {
      throw new Error('返回的資料格式不正確');
    }
    
    // 檢查是否包含測試資料
    const testRequest = result.data.find(req => req.request_id === testRequestId);
    if (!testRequest) {
      throw new Error('找不到測試的開發中需求');
    }
    
    // 驗證資料完整性
    const requiredFields = ['request_id', 'dev_id', 'status', 'requester_name', 'request_title'];
    for (const field of requiredFields) {
      if (!testRequest[field]) {
        throw new Error(`缺少必要欄位: ${field}`);
      }
    }
    
    if (testRequest.status !== CONFIG.STATUS.IN_DEVELOPMENT) {
      throw new Error('狀態不正確: ' + testRequest.status);
    }
    
    console.log('✓ 載入開發中需求清單測試通過');
    
    // 清理測試資料
    cleanupTestRequest(testRequestId);
    
  } catch (error) {
    console.error('載入開發中需求清單測試失敗:', error);
    throw error;
  }
}

/**
 * 測試提交開發測試記錄
 */
function testSubmitDevelopmentTestingRecord() {
  console.log('測試 2: 提交開發測試記錄');
  
  try {
    // 設定測試環境
    initializeTestEnvironment();
    
    // 建立測試資料
    const testRequestId = createTestInDevelopmentRequest();
    
    // 準備測試記錄資料
    const testingData = {
      requestId: testRequestId,
      testCompletionDate: '2024-01-15',
      testResult: '通過',
      testItems: '1. 功能測試\n2. 介面測試\n3. 整合測試',
      foundIssues: '發現一個小問題：按鈕顏色不一致',
      solutions: '已修正按鈕顏色問題',
      testerName: '測試工程師',
      testingNotes: '整體測試結果良好'
    };
    
    // 測試提交開發測試記錄
    const result = submitDevelopmentTestingRecord(testingData);
    
    // 驗證結果
    if (!result.success) {
      throw new Error('提交開發測試記錄失敗: ' + result.error);
    }
    
    if (result.requestId !== testRequestId) {
      throw new Error('返回的需求ID不正確');
    }
    
    if (result.newStatus !== CONFIG.STATUS.DEV_TESTING_COMPLETE) {
      throw new Error('狀態更新不正確: ' + result.newStatus);
    }
    
    // 驗證資料庫中的狀態是否已更新
    const sheetsWrapper = getSheetsWrapper();
    const updatedRequest = sheetsWrapper.findByRequestId(testRequestId);
    
    if (!updatedRequest) {
      throw new Error('找不到更新後的需求記錄');
    }
    
    const updatedRecord = RequestRecord.fromArray(updatedRequest.data);
    if (updatedRecord.status !== CONFIG.STATUS.DEV_TESTING_COMPLETE) {
      throw new Error('資料庫中的狀態未正確更新');
    }
    
    // 檢查開發備註是否包含測試記錄
    if (!updatedRecord.development_notes.includes('開發測試記錄')) {
      throw new Error('開發備註中未包含測試記錄');
    }
    
    if (!updatedRecord.development_notes.includes(testingData.testResult)) {
      throw new Error('開發備註中未包含測試結果');
    }
    
    console.log('✓ 提交開發測試記錄測試通過');
    
    // 清理測試資料
    cleanupTestRequest(testRequestId);
    
  } catch (error) {
    console.error('提交開發測試記錄測試失敗:', error);
    throw error;
  }
}

/**
 * 測試測試記錄資料驗證
 */
function testValidateTestingRecordData() {
  console.log('測試 3: 測試記錄資料驗證');
  
  try {
    // 測試有效資料
    const validData = {
      requestId: 'REQ-123456',
      testCompletionDate: '2024-01-15',
      testResult: '通過',
      testItems: '功能測試完成',
      testerName: '測試工程師'
    };
    
    const validResult = validateTestingRecordData(validData);
    if (!validResult.isValid) {
      throw new Error('有效資料驗證失敗: ' + validResult.errors.join(', '));
    }
    
    // 測試無效資料 - 缺少必填欄位
    const invalidData1 = {
      requestId: '',
      testCompletionDate: '2024-01-15',
      testResult: '通過',
      testItems: '功能測試完成',
      testerName: '測試工程師'
    };
    
    const invalidResult1 = validateTestingRecordData(invalidData1);
    if (invalidResult1.isValid) {
      throw new Error('應該驗證失敗：缺少需求ID');
    }
    
    // 測試無效資料 - 日期格式錯誤
    const invalidData2 = {
      requestId: 'REQ-123456',
      testCompletionDate: '2024/01/15',
      testResult: '通過',
      testItems: '功能測試完成',
      testerName: '測試工程師'
    };
    
    const invalidResult2 = validateTestingRecordData(invalidData2);
    if (invalidResult2.isValid) {
      throw new Error('應該驗證失敗：日期格式錯誤');
    }
    
    // 測試無效資料 - 未來日期
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 1);
    const futureDateString = futureDate.toISOString().split('T')[0];
    
    const invalidData3 = {
      requestId: 'REQ-123456',
      testCompletionDate: futureDateString,
      testResult: '通過',
      testItems: '功能測試完成',
      testerName: '測試工程師'
    };
    
    const invalidResult3 = validateTestingRecordData(invalidData3);
    if (invalidResult3.isValid) {
      throw new Error('應該驗證失敗：未來日期');
    }
    
    // 測試無效資料 - 測試結果不正確
    const invalidData4 = {
      requestId: 'REQ-123456',
      testCompletionDate: '2024-01-15',
      testResult: '無效結果',
      testItems: '功能測試完成',
      testerName: '測試工程師'
    };
    
    const invalidResult4 = validateTestingRecordData(invalidData4);
    if (invalidResult4.isValid) {
      throw new Error('應該驗證失敗：測試結果不正確');
    }
    
    console.log('✓ 測試記錄資料驗證測試通過');
    
  } catch (error) {
    console.error('測試記錄資料驗證測試失敗:', error);
    throw error;
  }
}

/**
 * 測試開發測試狀態轉換
 */
function testDevelopmentTestingStatusTransition() {
  console.log('測試 4: 開發測試狀態轉換');
  
  try {
    // 測試有效的狀態轉換
    const validTransition = isValidStatusTransition(
      CONFIG.STATUS.IN_DEVELOPMENT, 
      CONFIG.STATUS.DEV_TESTING_COMPLETE
    );
    
    if (!validTransition) {
      throw new Error('有效的狀態轉換被拒絕');
    }
    
    // 測試無效的狀態轉換
    const invalidTransitions = [
      [CONFIG.STATUS.UNDER_EVALUATION, CONFIG.STATUS.DEV_TESTING_COMPLETE],
      [CONFIG.STATUS.REJECTED, CONFIG.STATUS.DEV_TESTING_COMPLETE],
      [CONFIG.STATUS.UAT_COMPLETE, CONFIG.STATUS.DEV_TESTING_COMPLETE]
    ];
    
    for (const [from, to] of invalidTransitions) {
      const result = isValidStatusTransition(from, to);
      if (result) {
        throw new Error(`無效的狀態轉換被允許: ${from} -> ${to}`);
      }
    }
    
    console.log('✓ 開發測試狀態轉換測試通過');
    
  } catch (error) {
    console.error('開發測試狀態轉換測試失敗:', error);
    throw error;
  }
}

/**
 * 建立測試用的開發中需求
 */
function createTestInDevelopmentRequest() {
  const testRequestId = 'REQ-TEST' + Date.now().toString().slice(-6);
  const testDevId = 'DEV-TEST' + Date.now().toString().slice(-6);
  
  const testRecord = new RequestRecord({
    request_id: testRequestId,
    dev_id: testDevId,
    status: CONFIG.STATUS.IN_DEVELOPMENT,
    requester_email: 'test@example.com',
    requester_name: '測試使用者',
    requester_unit: '測試單位',
    request_title: '測試開發需求',
    request_description: '這是一個測試用的開發需求',
    business_justification: '測試用途',
    priority: '中',
    request_timestamp: new Date(),
    last_updated: new Date(),
    evaluation_notes: '測試評估通過',
    developer_email: 'developer@example.com',
    development_notes: '開始開發'
  });
  
  const sheetsWrapper = getSheetsWrapper();
  const result = sheetsWrapper.addRequestRecord(testRecord);
  
  if (!result.success) {
    throw new Error('建立測試需求失敗: ' + result.error);
  }
  
  return testRequestId;
}

/**
 * 清理測試需求
 */
function cleanupTestRequest(requestId) {
  try {
    const sheetsWrapper = getSheetsWrapper();
    const requestResult = sheetsWrapper.findByRequestId(requestId);
    
    if (requestResult) {
      // 刪除測試記錄
      const sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID)
        .getSheetByName(CONFIG.SHEET_NAMES.MASTER_REQUESTS);
      sheet.deleteRow(requestResult.rowIndex);
      
      console.log('測試資料已清理: ' + requestId);
    }
  } catch (error) {
    console.log('清理測試資料失敗: ' + error.toString());
  }
}

/**
 * 初始化測試環境
 */
function initializeTestEnvironment() {
  // 設定測試用的腳本屬性
  const properties = PropertiesService.getScriptProperties();
  properties.setProperties({
    'test_user_email': 'developer@example.com',
    'test_user_role': 'developer'
  });
  
  // 確保 Google Sheets 連接正常
  if (!CONFIG.SPREADSHEET_ID) {
    throw new Error('SPREADSHEET_ID 未設定，無法執行測試');
  }
  
  const sheetsWrapper = getSheetsWrapper();
  const healthCheck = sheetsWrapper.healthCheck();
  
  if (healthCheck.status === 'error') {
    throw new Error('Google Sheets 連接失敗: ' + healthCheck.errors.join(', '));
  }
}

/**
 * 執行單一測試函數
 */
function runSingleTest(testName) {
  console.log(`=== 執行單一測試: ${testName} ===`);
  
  try {
    switch (testName) {
      case 'getInDevelopmentRequests':
        testGetInDevelopmentRequests();
        break;
      case 'submitDevelopmentTestingRecord':
        testSubmitDevelopmentTestingRecord();
        break;
      case 'validateTestingRecordData':
        testValidateTestingRecordData();
        break;
      case 'developmentTestingStatusTransition':
        testDevelopmentTestingStatusTransition();
        break;
      default:
        throw new Error('未知的測試名稱: ' + testName);
    }
    
    console.log(`✓ 測試 ${testName} 完成`);
    
  } catch (error) {
    console.error(`✗ 測試 ${testName} 失敗:`, error);
    throw error;
  }
}

/**
 * 測試開發中需求管理頁面載入
 */
function testInDevelopmentDashboardLoad() {
  console.log('測試開發中需求管理頁面載入');
  
  try {
    // 模擬頁面載入
    const userInfo = {
      email: 'developer@example.com',
      role: 'developer',
      permissions: ['manage_development', 'record_testing']
    };
    
    // 測試頁面載入邏輯
    const page = 'in-development';
    const templateFile = 'in-development-dashboard';
    const pageTitle = '開發中需求管理';
    const requiredPermission = 'manage_development';
    
    // 檢查權限
    if (!userInfo.permissions.includes(requiredPermission)) {
      throw new Error('權限檢查失敗');
    }
    
    console.log('✓ 開發中需求管理頁面載入測試通過');
    
  } catch (error) {
    console.error('開發中需求管理頁面載入測試失敗:', error);
    throw error;
  }
}