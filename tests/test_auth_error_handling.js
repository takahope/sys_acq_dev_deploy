/**
 * AuthManager 錯誤處理機制單元測試
 * 測試統一的錯誤處理方法和相關功能
 */

/**
 * 測試 _handleError 方法的基本功能
 */
function testHandleErrorBasicFunctionality() {
  console.log('=== 測試 _handleError 基本功能 ===');
  
  try {
    // 建立測試錯誤
    const testError = new Error('測試錯誤訊息');
    const context = '測試上下文';
    const additionalContext = {
      testParam: 'testValue',
      userEmail: 'test@example.com'
    };
    
    // 呼叫 _handleError 方法
    AuthManager._handleError(testError, context, additionalContext);
    
    console.log('✓ _handleError 方法執行成功，沒有拋出異常');
    
    // 驗證錯誤統計是否更新
    const stats = AuthManager.getErrorStatistics();
    if (stats && stats.total && stats.total['GENERAL_ERROR'] > 0) {
      console.log('✓ 錯誤統計已正確更新');
    } else {
      console.log('⚠ 錯誤統計可能未正確更新');
    }
    
    return true;
    
  } catch (error) {
    console.log('✗ _handleError 基本功能測試失敗:', error.toString());
    return false;
  }
}

/**
 * 測試錯誤分類功能
 */
function testErrorCategorization() {
  console.log('=== 測試錯誤分類功能 ===');
  
  const testCases = [
    {
      error: new Error('ROLE_SHEET_ID not configured'),
      context: 'ROLE_SHEET_ID 未設定',
      expectedType: 'ROLE_SHEET_ID_NOT_CONFIGURED'
    },
    {
      error: new Error('Invalid ROLE_SHEET_ID format'),
      context: 'ROLE_SHEET_ID 格式不正確',
      expectedType: 'ROLE_SHEET_ID_INVALID'
    },
    {
      error: new Error('Spreadsheet not found'),
      context: '無法存取 Google Sheet',
      expectedType: 'SHEET_NOT_FOUND'
    },
    {
      error: new Error('Role_Permissions sheet not found'),
      context: '找不到 Role_Permissions 工作表',
      expectedType: 'WORKSHEET_NOT_FOUND'
    },
    {
      error: new Error('Network timeout'),
      context: '網路連線逾時',
      expectedType: 'NETWORK_ERROR'
    },
    {
      error: new Error('Invalid email format'),
      context: 'Email 格式驗證失敗',
      expectedType: 'VALIDATION_ERROR'
    }
  ];
  
  let passedTests = 0;
  
  for (const testCase of testCases) {
    try {
      const actualType = AuthManager._categorizeError(testCase.error, testCase.context);
      
      if (actualType === testCase.expectedType) {
        console.log(`✓ 錯誤分類正確: ${testCase.context} -> ${actualType}`);
        passedTests++;
      } else {
        console.log(`✗ 錯誤分類不正確: ${testCase.context} -> 預期: ${testCase.expectedType}, 實際: ${actualType}`);
      }
      
    } catch (error) {
      console.log(`✗ 錯誤分類測試失敗: ${testCase.context} - ${error.toString()}`);
    }
  }
  
  console.log(`錯誤分類測試結果: ${passedTests}/${testCases.length} 通過`);
  return passedTests === testCases.length;
}

/**
 * 測試錯誤代碼生成
 */
function testErrorCodeGeneration() {
  console.log('=== 測試錯誤代碼生成 ===');
  
  const testCases = [
    { errorType: 'ROLE_SHEET_ID_NOT_CONFIGURED', expectedCode: 'AUTH001' },
    { errorType: 'ROLE_SHEET_ID_INVALID', expectedCode: 'AUTH002' },
    { errorType: 'SHEET_NOT_FOUND', expectedCode: 'AUTH003' },
    { errorType: 'SHEET_ACCESS_DENIED', expectedCode: 'AUTH004' },
    { errorType: 'SHEET_ACCESS_ERROR', expectedCode: 'AUTH005' },
    { errorType: 'WORKSHEET_NOT_FOUND', expectedCode: 'AUTH006' },
    { errorType: 'NETWORK_ERROR', expectedCode: 'AUTH007' },
    { errorType: 'CACHE_ERROR', expectedCode: 'AUTH008' },
    { errorType: 'VALIDATION_ERROR', expectedCode: 'AUTH009' },
    { errorType: 'GENERAL_ERROR', expectedCode: 'AUTH999' },
    { errorType: 'UNKNOWN_TYPE', expectedCode: 'AUTH999' }
  ];
  
  let passedTests = 0;
  
  for (const testCase of testCases) {
    try {
      const actualCode = AuthManager._getErrorCode(testCase.errorType);
      
      if (actualCode === testCase.expectedCode) {
        console.log(`✓ 錯誤代碼正確: ${testCase.errorType} -> ${actualCode}`);
        passedTests++;
      } else {
        console.log(`✗ 錯誤代碼不正確: ${testCase.errorType} -> 預期: ${testCase.expectedCode}, 實際: ${actualCode}`);
      }
      
    } catch (error) {
      console.log(`✗ 錯誤代碼測試失敗: ${testCase.errorType} - ${error.toString()}`);
    }
  }
  
  console.log(`錯誤代碼測試結果: ${passedTests}/${testCases.length} 通過`);
  return passedTests === testCases.length;
}

/**
 * 測試錯誤統計功能
 */
function testErrorStatistics() {
  console.log('=== 測試錯誤統計功能 ===');
  
  try {
    // 清除現有統計
    const properties = PropertiesService.getScriptProperties();
    properties.deleteProperty('AUTH_ERROR_STATS');
    
    // 模擬幾個不同類型的錯誤
    const errorTypes = ['ROLE_SHEET_ID_NOT_CONFIGURED', 'SHEET_NOT_FOUND', 'VALIDATION_ERROR'];
    
    for (const errorType of errorTypes) {
      AuthManager._updateErrorStatistics(errorType);
    }
    
    // 再次記錄相同類型的錯誤
    AuthManager._updateErrorStatistics('ROLE_SHEET_ID_NOT_CONFIGURED');
    
    // 檢查統計結果
    const stats = AuthManager.getErrorStatistics();
    
    if (!stats) {
      console.log('✗ 無法取得錯誤統計');
      return false;
    }
    
    const today = new Date().toISOString().split('T')[0];
    
    // 驗證統計資料
    let allTestsPassed = true;
    
    if (stats.total['ROLE_SHEET_ID_NOT_CONFIGURED'] === 2) {
      console.log('✓ ROLE_SHEET_ID_NOT_CONFIGURED 總計統計正確: 2');
    } else {
      console.log(`✗ ROLE_SHEET_ID_NOT_CONFIGURED 總計統計不正確: ${stats.total['ROLE_SHEET_ID_NOT_CONFIGURED']}`);
      allTestsPassed = false;
    }
    
    if (stats.total['SHEET_NOT_FOUND'] === 1) {
      console.log('✓ SHEET_NOT_FOUND 總計統計正確: 1');
    } else {
      console.log(`✗ SHEET_NOT_FOUND 總計統計不正確: ${stats.total['SHEET_NOT_FOUND']}`);
      allTestsPassed = false;
    }
    
    if (stats.daily[today] && stats.daily[today]['VALIDATION_ERROR'] === 1) {
      console.log('✓ 每日統計正確');
    } else {
      console.log('✗ 每日統計不正確');
      allTestsPassed = false;
    }
    
    if (stats.lastUpdated) {
      console.log('✓ 最後更新時間已記錄');
    } else {
      console.log('✗ 最後更新時間未記錄');
      allTestsPassed = false;
    }
    
    return allTestsPassed;
    
  } catch (error) {
    console.log('✗ 錯誤統計測試失敗:', error.toString());
    return false;
  }
}

/**
 * 測試錯誤處理在實際場景中的應用
 */
function testErrorHandlingInRealScenarios() {
  console.log('=== 測試實際場景中的錯誤處理 ===');
  
  let passedTests = 0;
  const totalTests = 4;
  
  // 測試 1: ROLE_SHEET_ID 未設定的情況
  try {
    // 暫時清除 ROLE_SHEET_ID
    const properties = PropertiesService.getScriptProperties();
    const originalSheetId = properties.getProperty('ROLE_SHEET_ID');
    properties.deleteProperty('ROLE_SHEET_ID');
    
    const result = AuthManager._loadRolesFromSheet();
    
    if (result === null) {
      console.log('✓ ROLE_SHEET_ID 未設定時正確返回 null');
      passedTests++;
    } else {
      console.log('✗ ROLE_SHEET_ID 未設定時應該返回 null');
    }
    
    // 恢復原始設定
    if (originalSheetId) {
      properties.setProperty('ROLE_SHEET_ID', originalSheetId);
    }
    
  } catch (error) {
    console.log('✗ ROLE_SHEET_ID 未設定測試失敗:', error.toString());
  }
  
  // 測試 2: 無效的 Sheet ID 格式
  try {
    const properties = PropertiesService.getScriptProperties();
    const originalSheetId = properties.getProperty('ROLE_SHEET_ID');
    
    // 設定無效的 Sheet ID
    properties.setProperty('ROLE_SHEET_ID', 'invalid_sheet_id');
    
    const result = AuthManager._loadRolesFromSheet();
    
    if (result === null) {
      console.log('✓ 無效 Sheet ID 時正確返回 null');
      passedTests++;
    } else {
      console.log('✗ 無效 Sheet ID 時應該返回 null');
    }
    
    // 恢復原始設定
    if (originalSheetId) {
      properties.setProperty('ROLE_SHEET_ID', originalSheetId);
    } else {
      properties.deleteProperty('ROLE_SHEET_ID');
    }
    
  } catch (error) {
    console.log('✗ 無效 Sheet ID 測試失敗:', error.toString());
  }
  
  // 測試 3: 空的 Email 參數
  try {
    const result = AuthManager.getUserRole('');
    
    if (result === 'requester') {
      console.log('✓ 空 Email 時正確返回預設角色');
      passedTests++;
    } else {
      console.log(`✗ 空 Email 時應該返回 requester，但返回了 ${result}`);
    }
    
  } catch (error) {
    console.log('✗ 空 Email 測試失敗:', error.toString());
  }
  
  // 測試 4: 無效的 Email 格式
  try {
    const result = AuthManager.getUserRole('invalid-email');
    
    if (result === 'requester') {
      console.log('✓ 無效 Email 格式時正確返回預設角色');
      passedTests++;
    } else {
      console.log(`✗ 無效 Email 格式時應該返回 requester，但返回了 ${result}`);
    }
    
  } catch (error) {
    console.log('✗ 無效 Email 格式測試失敗:', error.toString());
  }
  
  console.log(`實際場景測試結果: ${passedTests}/${totalTests} 通過`);
  return passedTests === totalTests;
}

/**
 * 測試錯誤記錄清理功能
 */
function testErrorLogCleanup() {
  console.log('=== 測試錯誤記錄清理功能 ===');
  
  try {
    const properties = PropertiesService.getScriptProperties();
    
    // 建立超過 10 筆的測試錯誤記錄
    for (let i = 0; i < 15; i++) {
      const timestamp = Date.now() - (i * 1000); // 每筆記錄間隔 1 秒
      const errorKey = `AUTH_ERROR_${timestamp}`;
      const errorData = JSON.stringify({
        code: 'AUTH999',
        type: 'TEST_ERROR',
        message: `測試錯誤 ${i}`,
        timestamp: new Date(timestamp).toISOString()
      });
      properties.setProperty(errorKey, errorData);
    }
    
    // 執行清理
    AuthManager._cleanupOldErrorLogs();
    
    // 檢查剩餘的錯誤記錄數量
    const allProperties = properties.getProperties();
    let errorLogCount = 0;
    
    for (const key in allProperties) {
      if (key.startsWith('AUTH_ERROR_')) {
        errorLogCount++;
      }
    }
    
    if (errorLogCount <= 10) {
      console.log(`✓ 錯誤記錄清理成功，剩餘 ${errorLogCount} 筆記錄`);
      return true;
    } else {
      console.log(`✗ 錯誤記錄清理失敗，仍有 ${errorLogCount} 筆記錄（應該 ≤ 10）`);
      return false;
    }
    
  } catch (error) {
    console.log('✗ 錯誤記錄清理測試失敗:', error.toString());
    return false;
  }
}

/**
 * 執行所有錯誤處理測試
 */
function runAllErrorHandlingTests() {
  console.log('開始執行 AuthManager 錯誤處理機制測試...\n');
  
  const tests = [
    { name: '基本功能測試', func: testHandleErrorBasicFunctionality },
    { name: '錯誤分類測試', func: testErrorCategorization },
    { name: '錯誤代碼生成測試', func: testErrorCodeGeneration },
    { name: '錯誤統計測試', func: testErrorStatistics },
    { name: '實際場景測試', func: testErrorHandlingInRealScenarios },
    { name: '錯誤記錄清理測試', func: testErrorLogCleanup }
  ];
  
  let passedTests = 0;
  const results = [];
  
  for (const test of tests) {
    console.log(`\n執行 ${test.name}...`);
    try {
      const result = test.func();
      if (result) {
        passedTests++;
        results.push(`✓ ${test.name}`);
      } else {
        results.push(`✗ ${test.name}`);
      }
    } catch (error) {
      console.log(`${test.name} 執行時發生異常:`, error.toString());
      results.push(`✗ ${test.name} (異常)`);
    }
  }
  
  console.log('\n=== 測試結果摘要 ===');
  results.forEach(result => console.log(result));
  console.log(`\n總計: ${passedTests}/${tests.length} 測試通過`);
  
  if (passedTests === tests.length) {
    console.log('🎉 所有錯誤處理測試都通過了！');
  } else {
    console.log('⚠️  部分測試未通過，請檢查上述錯誤訊息');
  }
  
  return passedTests === tests.length;
}

/**
 * 快速測試錯誤處理功能
 */
function quickTestErrorHandling() {
  console.log('執行快速錯誤處理測試...');
  
  try {
    // 測試基本錯誤處理
    AuthManager._handleError(
      new Error('測試錯誤'),
      '快速測試',
      { testMode: true }
    );
    
    // 測試錯誤統計
    const stats = AuthManager.getErrorStatistics();
    console.log('錯誤統計:', JSON.stringify(stats, null, 2));
    
    console.log('✓ 快速錯誤處理測試完成');
    return true;
    
  } catch (error) {
    console.log('✗ 快速錯誤處理測試失敗:', error.toString());
    return false;
  }
}