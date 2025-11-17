/**
 * 測試任務 7.3 - UAT 結果處理功能
 * 
 * 測試項目：
 * 1. 測試失敗的處理邏輯和通知機制
 * 2. 測試通過的狀態更新
 * 3. 重新開發流程的觸發
 */

/**
 * 主測試函數
 */
function testTask7_3_UATResultHandling() {
  console.log('=== 開始測試任務 7.3 - UAT 結果處理功能 ===');
  
  const testResults = {
    uatFailureHandling: false,
    uatPassHandling: false,
    restartDevelopment: false,
    notifications: false,
    statusTransitions: false
  };
  
  try {
    // 1. 測試 UAT 失敗處理
    console.log('\n1. 測試 UAT 失敗處理...');
    testResults.uatFailureHandling = testUATFailureHandling();
    
    // 2. 測試 UAT 通過處理
    console.log('\n2. 測試 UAT 通過處理...');
    testResults.uatPassHandling = testUATPassHandling();
    
    // 3. 測試重新開發流程
    console.log('\n3. 測試重新開發流程...');
    testResults.restartDevelopment = testRestartDevelopmentFlow();
    
    // 4. 測試狀態轉換
    console.log('\n4. 測試狀態轉換...');
    testResults.statusTransitions = testStatusTransitions();
    
    // 5. 測試通知機制
    console.log('\n5. 測試通知機制...');
    testResults.notifications = testNotificationMechanism();
    
  } catch (error) {
    console.error('測試過程中發生錯誤:', error.toString());
  }
  
  // 輸出測試結果
  console.log('\n=== 測試結果摘要 ===');
  console.log('UAT 失敗處理:', testResults.uatFailureHandling ? '通過' : '失敗');
  console.log('UAT 通過處理:', testResults.uatPassHandling ? '通過' : '失敗');
  console.log('重新開發流程:', testResults.restartDevelopment ? '通過' : '失敗');
  console.log('狀態轉換:', testResults.statusTransitions ? '通過' : '失敗');
  console.log('通知機制:', testResults.notifications ? '通過' : '失敗');
  
  const allPassed = Object.values(testResults).every(result => result === true);
  console.log('整體結果:', allPassed ? '全部通過' : '有測試失敗');
  
  return allPassed;
}

/**
 * 測試 UAT 失敗處理
 */
function testUATFailureHandling() {
  try {
    console.log('  測試 UAT 失敗處理邏輯...');
    
    // 建立測試需求
    const testRequestId = createTestRequest();
    
    // 將需求狀態設為開發測試完成
    const sheetsWrapper = getSheetsWrapper();
    const updateResult = sheetsWrapper.updateRequestStatus(
      testRequestId, 
      CONFIG.STATUS.DEV_TESTING_COMPLETE,
      { development_notes: '開發測試已完成' }
    );
    
    if (!updateResult.success) {
      throw new Error('無法設定測試需求狀態');
    }
    
    // 準備 UAT 失敗資料
    const uatFailureData = {
      requestId: testRequestId,
      testEnvironment: '測試環境',
      testScenarios: '測試情境說明',
      testResults: '測試結果說明',
      issuesFound: '發現的問題',
      recommendations: '建議事項',
      testConclusion: '不通過',
      failureReason: '功能不符合需求，需要重新開發'
    };
    
    // 提交 UAT 失敗結果
    const result = submitUATResult(uatFailureData);
    
    if (!result.success) {
      throw new Error('UAT 失敗結果提交失敗: ' + result.message);
    }
    
    // 驗證狀態是否正確更新為測試失敗
    const updatedRequest = sheetsWrapper.getRequestById(testRequestId);
    if (!updatedRequest) {
      throw new Error('無法取得更新後的需求記錄');
    }
    
    const record = RequestRecord.fromArray(updatedRequest.data);
    if (record.status !== CONFIG.STATUS.TESTING_FAILED) {
      throw new Error('UAT 失敗後狀態未正確更新為測試失敗');
    }
    
    // 驗證 UAT 備註是否已記錄
    if (!record.uat_notes || !record.uat_notes.includes('不通過')) {
      throw new Error('UAT 備註未正確記錄');
    }
    
    console.log('  ✅ UAT 失敗處理測試通過');
    return true;
    
  } catch (error) {
    console.error('  ❌ UAT 失敗處理測試失敗:', error.toString());
    return false;
  }
}

/**
 * 測試 UAT 通過處理
 */
function testUATPassHandling() {
  try {
    console.log('  測試 UAT 通過處理邏輯...');
    
    // 建立測試需求
    const testRequestId = createTestRequest();
    
    // 將需求狀態設為開發測試完成
    const sheetsWrapper = getSheetsWrapper();
    const updateResult = sheetsWrapper.updateRequestStatus(
      testRequestId, 
      CONFIG.STATUS.DEV_TESTING_COMPLETE,
      { development_notes: '開發測試已完成' }
    );
    
    if (!updateResult.success) {
      throw new Error('無法設定測試需求狀態');
    }
    
    // 準備 UAT 通過資料
    const uatPassData = {
      requestId: testRequestId,
      testEnvironment: '測試環境',
      testScenarios: '測試情境說明',
      testResults: '測試結果說明',
      issuesFound: '',
      recommendations: '建議事項',
      testConclusion: '通過',
      failureReason: ''
    };
    
    // 提交 UAT 通過結果
    const result = submitUATResult(uatPassData);
    
    if (!result.success) {
      throw new Error('UAT 通過結果提交失敗: ' + result.message);
    }
    
    // 驗證狀態是否正確更新為 UAT 完成
    const updatedRequest = sheetsWrapper.getRequestById(testRequestId);
    if (!updatedRequest) {
      throw new Error('無法取得更新後的需求記錄');
    }
    
    const record = RequestRecord.fromArray(updatedRequest.data);
    if (record.status !== CONFIG.STATUS.UAT_COMPLETE) {
      throw new Error('UAT 通過後狀態未正確更新為 UAT 完成');
    }
    
    // 驗證 UAT 備註是否已記錄
    if (!record.uat_notes || !record.uat_notes.includes('通過')) {
      throw new Error('UAT 備註未正確記錄');
    }
    
    console.log('  ✅ UAT 通過處理測試通過');
    return true;
    
  } catch (error) {
    console.error('  ❌ UAT 通過處理測試失敗:', error.toString());
    return false;
  }
}

/**
 * 測試重新開發流程
 */
function testRestartDevelopmentFlow() {
  try {
    console.log('  測試重新開發流程...');
    
    // 建立測試失敗狀態的需求
    const testRequestId = createTestFailedRequest();
    
    // 準備重新開發資料
    const restartData = {
      requestId: testRequestId,
      developerEmail: 'test-developer@example.com',
      developmentPlan: '根據 UAT 測試結果重新設計和開發'
    };
    
    // 執行重新開發
    const result = restartDevelopment(restartData);
    
    if (!result.success) {
      throw new Error('重新開發啟動失敗: ' + result.message);
    }
    
    // 驗證狀態是否正確更新為開發中
    const sheetsWrapper = getSheetsWrapper();
    const updatedRequest = sheetsWrapper.getRequestById(testRequestId);
    if (!updatedRequest) {
      throw new Error('無法取得更新後的需求記錄');
    }
    
    const record = RequestRecord.fromArray(updatedRequest.data);
    if (record.status !== CONFIG.STATUS.IN_DEVELOPMENT) {
      throw new Error('重新開發後狀態未正確更新為開發中');
    }
    
    // 驗證是否生成了新的開發ID
    if (!result.newDevId || result.newDevId === result.oldDevId) {
      throw new Error('未生成新的開發ID');
    }
    
    // 驗證開發備註是否包含重新開發記錄
    if (!record.development_notes || !record.development_notes.includes('重新開發記錄')) {
      throw new Error('開發備註未包含重新開發記錄');
    }
    
    console.log('  ✅ 重新開發流程測試通過');
    return true;
    
  } catch (error) {
    console.error('  ❌ 重新開發流程測試失敗:', error.toString());
    return false;
  }
}

/**
 * 測試狀態轉換
 */
function testStatusTransitions() {
  try {
    console.log('  測試狀態轉換邏輯...');
    
    // 測試有效的狀態轉換
    const validTransitions = [
      [CONFIG.STATUS.DEV_TESTING_COMPLETE, CONFIG.STATUS.UAT_COMPLETE],
      [CONFIG.STATUS.DEV_TESTING_COMPLETE, CONFIG.STATUS.TESTING_FAILED],
      [CONFIG.STATUS.TESTING_FAILED, CONFIG.STATUS.IN_DEVELOPMENT]
    ];
    
    validTransitions.forEach(([fromStatus, toStatus]) => {
      const isValid = isValidStatusTransition(fromStatus, toStatus);
      if (!isValid) {
        throw new Error(`有效的狀態轉換被拒絕: ${fromStatus} -> ${toStatus}`);
      }
    });
    
    // 測試無效的狀態轉換
    const invalidTransitions = [
      [CONFIG.STATUS.UNDER_EVALUATION, CONFIG.STATUS.TESTING_FAILED],
      [CONFIG.STATUS.UAT_COMPLETE, CONFIG.STATUS.TESTING_FAILED],
      [CONFIG.STATUS.DEPLOYED, CONFIG.STATUS.IN_DEVELOPMENT]
    ];
    
    invalidTransitions.forEach(([fromStatus, toStatus]) => {
      const isValid = isValidStatusTransition(fromStatus, toStatus);
      if (isValid) {
        throw new Error(`無效的狀態轉換被允許: ${fromStatus} -> ${toStatus}`);
      }
    });
    
    console.log('  ✅ 狀態轉換測試通過');
    return true;
    
  } catch (error) {
    console.error('  ❌ 狀態轉換測試失敗:', error.toString());
    return false;
  }
}

/**
 * 測試通知機制
 */
function testNotificationMechanism() {
  try {
    console.log('  測試通知機制...');
    
    // 這裡主要測試通知函數是否能正常執行，不實際發送郵件
    // 因為在測試環境中發送郵件可能會造成問題
    
    // 測試 UAT 結果通知函數是否存在且可執行
    if (typeof sendUATResultNotification !== 'function') {
      throw new Error('sendUATResultNotification 函數不存在');
    }
    
    // 測試重新開發通知函數是否存在且可執行
    if (typeof sendRestartDevelopmentNotification !== 'function') {
      throw new Error('sendRestartDevelopmentNotification 函數不存在');
    }
    
    console.log('  ✅ 通知機制測試通過（函數存在性檢查）');
    return true;
    
  } catch (error) {
    console.error('  ❌ 通知機制測試失敗:', error.toString());
    return false;
  }
}

/**
 * 建立測試需求
 */
function createTestRequest() {
  const testRequestId = 'REQ-TEST' + Date.now().toString().slice(-6);
  
  const testRecord = new RequestRecord({
    request_id: testRequestId,
    status: CONFIG.STATUS.UNDER_EVALUATION,
    requester_email: Session.getActiveUser().getEmail(),
    requester_name: '測試使用者',
    requester_unit: '測試單位',
    request_title: '測試需求 - UAT 結果處理',
    request_description: '這是一個用於測試 UAT 結果處理的需求',
    business_justification: '測試業務需求',
    expected_completion: '2024-12-31',
    priority: '中'
  });
  
  const sheetsWrapper = getSheetsWrapper();
  const result = sheetsWrapper.addRequestRecord(testRecord);
  
  if (!result.success) {
    throw new Error('建立測試需求失敗');
  }
  
  return testRequestId;
}

/**
 * 建立測試失敗狀態的需求
 */
function createTestFailedRequest() {
  const testRequestId = createTestRequest();
  
  const sheetsWrapper = getSheetsWrapper();
  
  // 先設為開發測試完成
  sheetsWrapper.updateRequestStatus(
    testRequestId, 
    CONFIG.STATUS.DEV_TESTING_COMPLETE,
    { 
      dev_id: 'DEV-TEST' + Date.now().toString().slice(-6),
      development_notes: '開發測試已完成' 
    }
  );
  
  // 再設為測試失敗
  sheetsWrapper.updateRequestStatus(
    testRequestId, 
    CONFIG.STATUS.TESTING_FAILED,
    { 
      uat_notes: '=== UAT 測試記錄 ===\n測試結論：不通過\n不通過原因：功能不符合需求' 
    }
  );
  
  return testRequestId;
}

/**
 * 清理測試資料
 */
function cleanupTestData() {
  try {
    console.log('清理測試資料...');
    
    const sheetsWrapper = getSheetsWrapper();
    const allData = sheetsWrapper.getAllData(CONFIG.SHEET_NAMES.MASTER_REQUESTS);
    
    // 找出測試資料並刪除
    allData.forEach((row, index) => {
      const requestId = row[0];
      if (requestId && requestId.includes('TEST')) {
        try {
          sheetsWrapper.deleteRequestRecord(requestId, '測試完成，清理資料');
          console.log('已清理測試資料:', requestId);
        } catch (error) {
          console.log('清理測試資料失敗:', requestId, error.toString());
        }
      }
    });
    
    console.log('測試資料清理完成');
    
  } catch (error) {
    console.error('清理測試資料失敗:', error.toString());
  }
}

/**
 * 執行完整測試（包含清理）
 */
function runTask7_3FullTest() {
  try {
    const result = testTask7_3_UATResultHandling();
    
    // 清理測試資料
    cleanupTestData();
    
    return result;
    
  } catch (error) {
    console.error('完整測試執行失敗:', error.toString());
    
    // 即使測試失敗也要清理資料
    try {
      cleanupTestData();
    } catch (cleanupError) {
      console.error('清理失敗:', cleanupError.toString());
    }
    
    return false;
  }
}