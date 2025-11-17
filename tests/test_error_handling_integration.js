/**
 * 錯誤處理機制整合測試
 * 測試 AuthManager 錯誤處理在各種情況下的表現
 */

/**
 * 測試錯誤處理機制的整合功能
 */
function testErrorHandlingIntegration() {
  console.log('=== 錯誤處理機制整合測試 ===');
  
  let testResults = [];
  
  // 測試 1: 測試 getUserRole 在各種錯誤情況下都返回 'requester'
  console.log('\n1. 測試 getUserRole 錯誤處理...');
  
  try {
    // 測試空 email
    const result1 = AuthManager.getUserRole('');
    if (result1 === 'requester') {
      console.log('✓ 空 email 正確返回 requester');
      testResults.push(true);
    } else {
      console.log(`✗ 空 email 應返回 requester，但返回 ${result1}`);
      testResults.push(false);
    }
  } catch (error) {
    console.log('✗ 空 email 測試拋出異常:', error.toString());
    testResults.push(false);
  }
  
  try {
    // 測試 null email
    const result2 = AuthManager.getUserRole(null);
    if (result2 === 'requester') {
      console.log('✓ null email 正確返回 requester');
      testResults.push(true);
    } else {
      console.log(`✗ null email 應返回 requester，但返回 ${result2}`);
      testResults.push(false);
    }
  } catch (error) {
    console.log('✗ null email 測試拋出異常:', error.toString());
    testResults.push(false);
  }
  
  try {
    // 測試無效 email 格式
    const result3 = AuthManager.getUserRole('invalid-email-format');
    if (result3 === 'requester') {
      console.log('✓ 無效 email 格式正確返回 requester');
      testResults.push(true);
    } else {
      console.log(`✗ 無效 email 格式應返回 requester，但返回 ${result3}`);
      testResults.push(false);
    }
  } catch (error) {
    console.log('✗ 無效 email 格式測試拋出異常:', error.toString());
    testResults.push(false);
  }
  
  // 測試 2: 測試 _loadRolesFromSheet 錯誤處理
  console.log('\n2. 測試 _loadRolesFromSheet 錯誤處理...');
  
  try {
    // 備份原始設定
    const properties = PropertiesService.getScriptProperties();
    const originalSheetId = properties.getProperty('ROLE_SHEET_ID');
    
    // 測試未設定 ROLE_SHEET_ID
    properties.deleteProperty('ROLE_SHEET_ID');
    const result4 = AuthManager._loadRolesFromSheet();
    
    if (result4 === null) {
      console.log('✓ 未設定 ROLE_SHEET_ID 正確返回 null');
      testResults.push(true);
    } else {
      console.log(`✗ 未設定 ROLE_SHEET_ID 應返回 null，但返回 ${result4}`);
      testResults.push(false);
    }
    
    // 測試無效 ROLE_SHEET_ID
    properties.setProperty('ROLE_SHEET_ID', 'invalid_id');
    const result5 = AuthManager._loadRolesFromSheet();
    
    if (result5 === null) {
      console.log('✓ 無效 ROLE_SHEET_ID 正確返回 null');
      testResults.push(true);
    } else {
      console.log(`✗ 無效 ROLE_SHEET_ID 應返回 null，但返回 ${result5}`);
      testResults.push(false);
    }
    
    // 恢復原始設定
    if (originalSheetId) {
      properties.setProperty('ROLE_SHEET_ID', originalSheetId);
    } else {
      properties.deleteProperty('ROLE_SHEET_ID');
    }
    
  } catch (error) {
    console.log('✗ _loadRolesFromSheet 測試拋出異常:', error.toString());
    testResults.push(false);
  }
  
  // 測試 3: 測試錯誤統計功能
  console.log('\n3. 測試錯誤統計功能...');
  
  try {
    // 清除現有統計
    const properties = PropertiesService.getScriptProperties();
    properties.deleteProperty('AUTH_ERROR_STATS');
    
    // 觸發一些錯誤來測試統計
    AuthManager.getUserRole(''); // 這會觸發錯誤
    AuthManager.getUserRole(null); // 這會觸發錯誤
    
    // 檢查統計
    const stats = AuthManager.getErrorStatistics();
    
    if (stats && stats.total && Object.keys(stats.total).length > 0) {
      console.log('✓ 錯誤統計功能正常工作');
      console.log(`  統計資料: ${JSON.stringify(stats.total)}`);
      testResults.push(true);
    } else {
      console.log('✗ 錯誤統計功能未正常工作');
      testResults.push(false);
    }
    
  } catch (error) {
    console.log('✗ 錯誤統計測試拋出異常:', error.toString());
    testResults.push(false);
  }
  
  // 測試 4: 測試錯誤分類功能
  console.log('\n4. 測試錯誤分類功能...');
  
  try {
    const testCases = [
      {
        error: new Error('ROLE_SHEET_ID not configured'),
        context: 'ROLE_SHEET_ID 未設定',
        expectedType: 'ROLE_SHEET_ID_NOT_CONFIGURED'
      },
      {
        error: new Error('Invalid email format'),
        context: 'Email 格式驗證失敗',
        expectedType: 'VALIDATION_ERROR'
      }
    ];
    
    let categoryTestsPassed = 0;
    
    for (const testCase of testCases) {
      const actualType = AuthManager._categorizeError(testCase.error, testCase.context);
      if (actualType === testCase.expectedType) {
        console.log(`✓ 錯誤分類正確: ${testCase.context} -> ${actualType}`);
        categoryTestsPassed++;
      } else {
        console.log(`✗ 錯誤分類錯誤: ${testCase.context} -> 預期 ${testCase.expectedType}, 實際 ${actualType}`);
      }
    }
    
    testResults.push(categoryTestsPassed === testCases.length);
    
  } catch (error) {
    console.log('✗ 錯誤分類測試拋出異常:', error.toString());
    testResults.push(false);
  }
  
  // 測試 5: 測試錯誤代碼生成
  console.log('\n5. 測試錯誤代碼生成...');
  
  try {
    const testCodes = [
      { type: 'ROLE_SHEET_ID_NOT_CONFIGURED', expectedCode: 'AUTH001' },
      { type: 'VALIDATION_ERROR', expectedCode: 'AUTH009' },
      { type: 'GENERAL_ERROR', expectedCode: 'AUTH999' }
    ];
    
    let codeTestsPassed = 0;
    
    for (const testCode of testCodes) {
      const actualCode = AuthManager._getErrorCode(testCode.type);
      if (actualCode === testCode.expectedCode) {
        console.log(`✓ 錯誤代碼正確: ${testCode.type} -> ${actualCode}`);
        codeTestsPassed++;
      } else {
        console.log(`✗ 錯誤代碼錯誤: ${testCode.type} -> 預期 ${testCode.expectedCode}, 實際 ${actualCode}`);
      }
    }
    
    testResults.push(codeTestsPassed === testCodes.length);
    
  } catch (error) {
    console.log('✗ 錯誤代碼測試拋出異常:', error.toString());
    testResults.push(false);
  }
  
  // 計算總體結果
  const passedTests = testResults.filter(result => result === true).length;
  const totalTests = testResults.length;
  
  console.log('\n=== 測試結果摘要 ===');
  console.log(`通過測試: ${passedTests}/${totalTests}`);
  
  if (passedTests === totalTests) {
    console.log('🎉 所有錯誤處理整合測試都通過了！');
    return true;
  } else {
    console.log('⚠️  部分測試未通過，請檢查上述錯誤訊息');
    return false;
  }
}

/**
 * 測試錯誤處理的穩定性
 */
function testErrorHandlingStability() {
  console.log('=== 錯誤處理穩定性測試 ===');
  
  try {
    // 連續觸發多個錯誤，確保系統穩定
    for (let i = 0; i < 10; i++) {
      AuthManager.getUserRole(''); // 觸發錯誤
      AuthManager.getUserRole(`invalid-email-${i}`); // 觸發錯誤
    }
    
    // 檢查系統是否仍然正常運作
    const stats = AuthManager.getErrorStatistics();
    
    if (stats && stats.total) {
      console.log('✓ 系統在多次錯誤後仍然穩定運作');
      console.log(`  總錯誤數: ${Object.values(stats.total).reduce((sum, count) => sum + count, 0)}`);
      return true;
    } else {
      console.log('✗ 系統在多次錯誤後可能不穩定');
      return false;
    }
    
  } catch (error) {
    console.log('✗ 穩定性測試失敗:', error.toString());
    return false;
  }
}

/**
 * 執行所有錯誤處理整合測試
 */
function runErrorHandlingIntegrationTests() {
  console.log('開始執行錯誤處理機制整合測試...\n');
  
  const tests = [
    { name: '錯誤處理整合測試', func: testErrorHandlingIntegration },
    { name: '錯誤處理穩定性測試', func: testErrorHandlingStability }
  ];
  
  let passedTests = 0;
  
  for (const test of tests) {
    console.log(`\n執行 ${test.name}...`);
    try {
      const result = test.func();
      if (result) {
        console.log(`✓ ${test.name} 通過`);
        passedTests++;
      } else {
        console.log(`✗ ${test.name} 失敗`);
      }
    } catch (error) {
      console.log(`✗ ${test.name} 執行異常:`, error.toString());
    }
  }
  
  console.log(`\n總計: ${passedTests}/${tests.length} 測試通過`);
  
  if (passedTests === tests.length) {
    console.log('🎉 所有錯誤處理整合測試都通過了！');
  } else {
    console.log('⚠️  部分測試未通過，請檢查實作');
  }
  
  return passedTests === tests.length;
}