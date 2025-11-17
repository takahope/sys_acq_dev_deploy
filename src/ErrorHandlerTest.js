/**
 * 錯誤處理機制測試函數
 * 用於驗證錯誤處理、記錄和重試機制是否正常工作
 */

/**
 * 測試基本錯誤處理功能
 */
function testBasicErrorHandling() {
  try {
    Logger.log('=== 開始測試基本錯誤處理功能 ===');
    
    // 測試 1: 驗證錯誤
    Logger.log('測試 1: 驗證錯誤處理');
    try {
      throwValidationError('測試驗證錯誤', 'testField', 'invalidValue');
    } catch (error) {
      const result = ErrorHandler.handleError(error, 'testBasicErrorHandling');
      Logger.log('驗證錯誤處理結果: ' + JSON.stringify(result));
    }
    
    // 測試 2: 認證錯誤
    Logger.log('測試 2: 認證錯誤處理');
    try {
      throwAuthenticationError('測試認證錯誤');
    } catch (error) {
      const result = ErrorHandler.handleError(error, 'testBasicErrorHandling');
      Logger.log('認證錯誤處理結果: ' + JSON.stringify(result));
    }
    
    // 測試 3: 授權錯誤
    Logger.log('測試 3: 授權錯誤處理');
    try {
      throwAuthorizationError('測試授權錯誤', 'test_permission');
    } catch (error) {
      const result = ErrorHandler.handleError(error, 'testBasicErrorHandling');
      Logger.log('授權錯誤處理結果: ' + JSON.stringify(result));
    }
    
    // 測試 4: 資料存取錯誤
    Logger.log('測試 4: 資料存取錯誤處理');
    try {
      throwDataAccessError('測試資料存取錯誤', 'testOperation', { testData: 'test' });
    } catch (error) {
      const result = ErrorHandler.handleError(error, 'testBasicErrorHandling');
      Logger.log('資料存取錯誤處理結果: ' + JSON.stringify(result));
    }
    
    // 測試 5: 業務邏輯錯誤
    Logger.log('測試 5: 業務邏輯錯誤處理');
    try {
      throwBusinessLogicError('測試業務邏輯錯誤', 'test_business_rule');
    } catch (error) {
      const result = ErrorHandler.handleError(error, 'testBasicErrorHandling');
      Logger.log('業務邏輯錯誤處理結果: ' + JSON.stringify(result));
    }
    
    Logger.log('=== 基本錯誤處理功能測試完成 ===');
    return true;
    
  } catch (error) {
    Logger.log('測試基本錯誤處理功能失敗: ' + error.toString());
    return false;
  }
}

/**
 * 測試重試機制
 */
function testRetryMechanism() {
  try {
    Logger.log('=== 開始測試重試機制 ===');
    
    let attemptCount = 0;
    const maxAttempts = 3;
    
    // 模擬會失敗幾次然後成功的操作
    const testOperation = () => {
      attemptCount++;
      Logger.log(`嘗試第 ${attemptCount} 次操作`);
      
      if (attemptCount < maxAttempts) {
        throw new Error('模擬暫時性錯誤');
      }
      
      return '操作成功';
    };
    
    // 測試重試機制
    const result = safeExecuteWithRetry(testOperation, 'testRetryMechanism', {
      maxRetries: 3,
      retryDelay: 100
    });
    
    Logger.log('重試機制測試結果: ' + JSON.stringify(result));
    
    if (result.success && result.data === '操作成功') {
      Logger.log('重試機制測試通過');
      return true;
    } else {
      Logger.log('重試機制測試失敗');
      return false;
    }
    
  } catch (error) {
    Logger.log('測試重試機制失敗: ' + error.toString());
    return false;
  }
}

/**
 * 測試錯誤記錄功能
 */
function testErrorLogging() {
  try {
    Logger.log('=== 開始測試錯誤記錄功能 ===');
    
    // 測試客戶端錯誤記錄
    const clientErrorInfo = {
      type: 'JavaScript Error',
      message: '測試客戶端錯誤',
      filename: 'test.js',
      line: 100,
      column: 50,
      stack: 'Error: 測試客戶端錯誤\n    at test.js:100:50',
      timestamp: new Date().toISOString()
    };
    
    const logResult = logClientError(clientErrorInfo);
    Logger.log('客戶端錯誤記錄結果: ' + JSON.stringify(logResult));
    
    if (logResult.success) {
      Logger.log('錯誤記錄功能測試通過');
      return true;
    } else {
      Logger.log('錯誤記錄功能測試失敗');
      return false;
    }
    
  } catch (error) {
    Logger.log('測試錯誤記錄功能失敗: ' + error.toString());
    return false;
  }
}

/**
 * 測試 SheetsWrapper 錯誤處理整合
 */
function testSheetsWrapperErrorHandling() {
  try {
    Logger.log('=== 開始測試 SheetsWrapper 錯誤處理整合 ===');
    
    const sheetsWrapper = getSheetsWrapper();
    
    // 測試 1: 嘗試取得不存在的記錄
    Logger.log('測試 1: 取得不存在的記錄');
    try {
      const result = sheetsWrapper.findByRequestId('NONEXISTENT-ID');
      Logger.log('查詢不存在記錄的結果: ' + (result ? '找到記錄' : '未找到記錄'));
    } catch (error) {
      Logger.log('查詢不存在記錄時發生錯誤: ' + error.toString());
    }
    
    // 測試 2: 嘗試更新不存在的記錄
    Logger.log('測試 2: 更新不存在的記錄');
    try {
      const result = sheetsWrapper.updateRequestRecord('NONEXISTENT-ID', { status: '測試' });
      Logger.log('更新不存在記錄的結果: ' + JSON.stringify(result));
    } catch (error) {
      Logger.log('更新不存在記錄時發生錯誤: ' + error.toString());
      // 這是預期的錯誤
    }
    
    // 測試 3: 健康檢查
    Logger.log('測試 3: 資料庫健康檢查');
    try {
      const healthResult = sheetsWrapper.healthCheck();
      Logger.log('健康檢查結果: ' + JSON.stringify(healthResult));
    } catch (error) {
      Logger.log('健康檢查時發生錯誤: ' + error.toString());
    }
    
    Logger.log('=== SheetsWrapper 錯誤處理整合測試完成 ===');
    return true;
    
  } catch (error) {
    Logger.log('測試 SheetsWrapper 錯誤處理整合失敗: ' + error.toString());
    return false;
  }
}

/**
 * 測試表單驗證錯誤處理
 */
function testFormValidationErrorHandling() {
  try {
    Logger.log('=== 開始測試表單驗證錯誤處理 ===');
    
    // 建立一個無效的 RequestRecord 來測試驗證
    const invalidRecord = new RequestRecord({
      // 故意留空必填欄位來觸發驗證錯誤
      requester_email: '', // 無效的 email
      requester_name: '', // 空的姓名
      request_title: '', // 空的標題
      request_description: '' // 空的描述
    });
    
    // 測試驗證
    const validationErrors = invalidRecord.validate();
    Logger.log('驗證錯誤數量: ' + validationErrors.length);
    Logger.log('驗證錯誤詳情: ' + JSON.stringify(validationErrors));
    
    if (validationErrors.length > 0) {
      Logger.log('表單驗證錯誤處理測試通過');
      return true;
    } else {
      Logger.log('表單驗證錯誤處理測試失敗 - 應該要有驗證錯誤');
      return false;
    }
    
  } catch (error) {
    Logger.log('測試表單驗證錯誤處理失敗: ' + error.toString());
    return false;
  }
}

/**
 * 執行所有錯誤處理測試
 */
function runAllErrorHandlingTests() {
  try {
    Logger.log('========================================');
    Logger.log('開始執行所有錯誤處理測試');
    Logger.log('========================================');
    
    const tests = [
      { name: '基本錯誤處理功能', func: testBasicErrorHandling },
      { name: '重試機制', func: testRetryMechanism },
      { name: '錯誤記錄功能', func: testErrorLogging },
      { name: 'SheetsWrapper 錯誤處理整合', func: testSheetsWrapperErrorHandling },
      { name: '表單驗證錯誤處理', func: testFormValidationErrorHandling }
    ];
    
    const results = [];
    let passedCount = 0;
    
    tests.forEach(test => {
      Logger.log(`\n執行測試: ${test.name}`);
      try {
        const result = test.func();
        results.push({ name: test.name, passed: result });
        if (result) {
          passedCount++;
          Logger.log(`✓ ${test.name} - 通過`);
        } else {
          Logger.log(`✗ ${test.name} - 失敗`);
        }
      } catch (error) {
        results.push({ name: test.name, passed: false, error: error.toString() });
        Logger.log(`✗ ${test.name} - 執行時發生錯誤: ${error.toString()}`);
      }
    });
    
    Logger.log('\n========================================');
    Logger.log('錯誤處理測試結果摘要');
    Logger.log('========================================');
    Logger.log(`總測試數: ${tests.length}`);
    Logger.log(`通過測試: ${passedCount}`);
    Logger.log(`失敗測試: ${tests.length - passedCount}`);
    Logger.log(`通過率: ${Math.round((passedCount / tests.length) * 100)}%`);
    
    results.forEach(result => {
      const status = result.passed ? '✓' : '✗';
      Logger.log(`${status} ${result.name}`);
      if (result.error) {
        Logger.log(`  錯誤: ${result.error}`);
      }
    });
    
    Logger.log('========================================');
    
    return {
      totalTests: tests.length,
      passedTests: passedCount,
      failedTests: tests.length - passedCount,
      passRate: Math.round((passedCount / tests.length) * 100),
      results: results
    };
    
  } catch (error) {
    Logger.log('執行錯誤處理測試時發生錯誤: ' + error.toString());
    return {
      totalTests: 0,
      passedTests: 0,
      failedTests: 1,
      passRate: 0,
      error: error.toString()
    };
  }
}

/**
 * 測試錯誤通知功能（需要設定管理員信箱）
 */
function testErrorNotification() {
  try {
    Logger.log('=== 開始測試錯誤通知功能 ===');
    
    // 檢查是否有設定管理員通知信箱
    const adminEmail = getSystemProperty('ADMIN_NOTIFICATION_EMAIL');
    if (!adminEmail) {
      Logger.log('未設定管理員通知信箱，跳過通知測試');
      return true;
    }
    
    // 建立一個高嚴重程度的錯誤來觸發通知
    const testError = new SystemError(
      '測試錯誤通知功能',
      ERROR_TYPES.SYSTEM,
      ERROR_SEVERITY.HIGH,
      { testData: 'notification test' }
    );
    
    // 處理錯誤（應該會觸發通知）
    const result = ErrorHandler.handleError(testError, 'testErrorNotification');
    
    Logger.log('錯誤通知測試結果: ' + JSON.stringify(result));
    Logger.log('請檢查管理員信箱是否收到通知郵件');
    
    return true;
    
  } catch (error) {
    Logger.log('測試錯誤通知功能失敗: ' + error.toString());
    return false;
  }
}

/**
 * 設定測試環境
 */
function setupTestEnvironment() {
  try {
    Logger.log('設定錯誤處理測試環境...');
    
    // 設定測試用的管理員通知信箱（可選）
    const currentUser = Session.getActiveUser().getEmail();
    setSystemProperty('ADMIN_NOTIFICATION_EMAIL', currentUser);
    
    Logger.log('測試環境設定完成');
    Logger.log('管理員通知信箱設定為: ' + currentUser);
    
    return true;
    
  } catch (error) {
    Logger.log('設定測試環境失敗: ' + error.toString());
    return false;
  }
}

/**
 * 清理測試環境
 */
function cleanupTestEnvironment() {
  try {
    Logger.log('清理錯誤處理測試環境...');
    
    // 可以在這裡清理測試過程中產生的資料
    // 例如刪除測試錯誤記錄等
    
    Logger.log('測試環境清理完成');
    return true;
    
  } catch (error) {
    Logger.log('清理測試環境失敗: ' + error.toString());
    return false;
  }
}