/**
 * 任務 11.1 完成狀態驗證腳本
 * 
 * 此腳本專門用於驗證任務 11.1「實作單元測試」的完成狀態
 * 包含以下測試項目：
 * - ID 生成器的單元測試
 * - 資料驗證器的測試
 * - 狀態轉換邏輯的測試
 */

/**
 * 主要驗證函數 - 檢查任務 11.1 是否完成
 */
function validateTask11_1Completion() {
  console.log('=== 任務 11.1 完成狀態驗證 ===');
  console.log('驗證時間: ' + new Date().toLocaleString());
  console.log('');
  
  const validationResults = {
    taskId: '11.1',
    taskName: '實作單元測試',
    timestamp: new Date().toISOString(),
    overallStatus: 'UNKNOWN',
    totalTests: 0,
    passedTests: 0,
    failedTests: 0,
    testSuites: [],
    issues: [],
    recommendations: []
  };
  
  try {
    // 1. 檢查測試環境
    console.log('1. 檢查測試環境...');
    const envCheck = validateTestEnvironment();
    if (!envCheck.success) {
      validationResults.issues.push('測試環境檢查失敗: ' + envCheck.error);
      validationResults.overallStatus = 'FAILED';
      return validationResults;
    }
    console.log('   ✓ 測試環境檢查通過');
    
    // 2. 執行 ID 生成器測試
    console.log('\n2. 執行 ID 生成器測試...');
    const idGeneratorResults = executeIDGeneratorTests();
    validationResults.testSuites.push({
      name: 'ID 生成器測試',
      results: idGeneratorResults
    });
    validationResults.totalTests += idGeneratorResults.total;
    validationResults.passedTests += idGeneratorResults.passed;
    validationResults.failedTests += idGeneratorResults.failed;
    
    if (idGeneratorResults.failed > 0) {
      validationResults.issues.push('ID 生成器測試有失敗項目');
    } else {
      console.log('   ✓ ID 生成器測試全部通過');
    }
    
    // 3. 執行資料驗證器測試
    console.log('\n3. 執行資料驗證器測試...');
    const dataValidatorResults = executeDataValidatorTests();
    validationResults.testSuites.push({
      name: '資料驗證器測試',
      results: dataValidatorResults
    });
    validationResults.totalTests += dataValidatorResults.total;
    validationResults.passedTests += dataValidatorResults.passed;
    validationResults.failedTests += dataValidatorResults.failed;
    
    if (dataValidatorResults.failed > 0) {
      validationResults.issues.push('資料驗證器測試有失敗項目');
    } else {
      console.log('   ✓ 資料驗證器測試全部通過');
    }
    
    // 4. 執行狀態轉換邏輯測試
    console.log('\n4. 執行狀態轉換邏輯測試...');
    const statusTransitionResults = executeStatusTransitionTests();
    validationResults.testSuites.push({
      name: '狀態轉換邏輯測試',
      results: statusTransitionResults
    });
    validationResults.totalTests += statusTransitionResults.total;
    validationResults.passedTests += statusTransitionResults.passed;
    validationResults.failedTests += statusTransitionResults.failed;
    
    if (statusTransitionResults.failed > 0) {
      validationResults.issues.push('狀態轉換邏輯測試有失敗項目');
    } else {
      console.log('   ✓ 狀態轉換邏輯測試全部通過');
    }
    
    // 5. 執行額外的核心功能測試
    console.log('\n5. 執行額外的核心功能測試...');
    const additionalResults = executeAdditionalCoreTests();
    validationResults.testSuites.push({
      name: '額外核心功能測試',
      results: additionalResults
    });
    validationResults.totalTests += additionalResults.total;
    validationResults.passedTests += additionalResults.passed;
    validationResults.failedTests += additionalResults.failed;
    
    if (additionalResults.failed > 0) {
      validationResults.issues.push('額外核心功能測試有失敗項目');
    } else {
      console.log('   ✓ 額外核心功能測試全部通過');
    }
    
    // 6. 計算整體狀態
    if (validationResults.failedTests === 0 && validationResults.totalTests > 0) {
      validationResults.overallStatus = 'COMPLETED';
    } else if (validationResults.passedTests > 0) {
      validationResults.overallStatus = 'PARTIAL';
    } else {
      validationResults.overallStatus = 'FAILED';
    }
    
    // 7. 生成建議
    generateRecommendations(validationResults);
    
    // 8. 輸出結果摘要
    console.log('\n=== 任務 11.1 驗證結果摘要 ===');
    console.log('整體狀態: ' + getStatusDisplayName(validationResults.overallStatus));
    console.log('總測試數: ' + validationResults.totalTests);
    console.log('通過測試: ' + validationResults.passedTests);
    console.log('失敗測試: ' + validationResults.failedTests);
    console.log('成功率: ' + ((validationResults.passedTests / validationResults.totalTests) * 100).toFixed(2) + '%');
    
    if (validationResults.issues.length > 0) {
      console.log('\n發現的問題:');
      validationResults.issues.forEach((issue, index) => {
        console.log(`${index + 1}. ${issue}`);
      });
    }
    
    if (validationResults.recommendations.length > 0) {
      console.log('\n建議:');
      validationResults.recommendations.forEach((rec, index) => {
        console.log(`${index + 1}. ${rec}`);
      });
    }
    
    // 9. 最終結論
    console.log('\n=== 最終結論 ===');
    if (validationResults.overallStatus === 'COMPLETED') {
      console.log('🎉 任務 11.1「實作單元測試」已成功完成！');
      console.log('所有必要的單元測試都已實作並通過驗證。');
    } else if (validationResults.overallStatus === 'PARTIAL') {
      console.log('⚠️ 任務 11.1 部分完成，但仍有一些測試需要修正。');
    } else {
      console.log('❌ 任務 11.1 尚未完成，請檢查並修正失敗的測試項目。');
    }
    
    return validationResults;
    
  } catch (error) {
    console.log('驗證過程中發生錯誤: ' + error.toString());
    validationResults.overallStatus = 'ERROR';
    validationResults.issues.push('驗證過程錯誤: ' + error.toString());
    return validationResults;
  }
}

/**
 * 執行 ID 生成器專項測試
 */
function executeIDGeneratorTests() {
  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    errors: [],
    details: []
  };
  
  // 測試 1: 需求 ID 生成格式
  results.total++;
  try {
    const requestId = IDGenerator.generateRequestId();
    const isValid = /^REQ-[A-Z0-9]{6}$/.test(requestId);
    
    if (isValid) {
      results.passed++;
      results.details.push(`✓ 需求 ID 格式測試通過: ${requestId}`);
    } else {
      results.failed++;
      results.errors.push(`需求 ID 格式不正確: ${requestId}`);
      results.details.push(`✗ 需求 ID 格式測試失敗: ${requestId}`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`需求 ID 生成錯誤: ${error.toString()}`);
    results.details.push(`✗ 需求 ID 生成錯誤: ${error.toString()}`);
  }
  
  // 測試 2: 開發 ID 生成格式
  results.total++;
  try {
    const devId = IDGenerator.generateDevelopmentId();
    const isValid = /^DEV-[A-Z0-9]{6}$/.test(devId);
    
    if (isValid) {
      results.passed++;
      results.details.push(`✓ 開發 ID 格式測試通過: ${devId}`);
    } else {
      results.failed++;
      results.errors.push(`開發 ID 格式不正確: ${devId}`);
      results.details.push(`✗ 開發 ID 格式測試失敗: ${devId}`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`開發 ID 生成錯誤: ${error.toString()}`);
    results.details.push(`✗ 開發 ID 生成錯誤: ${error.toString()}`);
  }
  
  // 測試 3: ID 唯一性測試
  results.total++;
  try {
    const ids = new Set();
    let duplicateFound = false;
    
    for (let i = 0; i < 20; i++) {
      const id = IDGenerator.generateRequestId();
      if (ids.has(id)) {
        duplicateFound = true;
        break;
      }
      ids.add(id);
    }
    
    if (!duplicateFound) {
      results.passed++;
      results.details.push(`✓ ID 唯一性測試通過 (生成 20 個 ID)`);
    } else {
      results.failed++;
      results.errors.push('發現重複的 ID');
      results.details.push(`✗ ID 唯一性測試失敗: 發現重複的 ID`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`ID 唯一性測試錯誤: ${error.toString()}`);
    results.details.push(`✗ ID 唯一性測試錯誤: ${error.toString()}`);
  }
  
  // 測試 4: ID 長度一致性
  results.total++;
  try {
    const requestIds = [];
    const devIds = [];
    
    for (let i = 0; i < 5; i++) {
      requestIds.push(IDGenerator.generateRequestId());
      devIds.push(IDGenerator.generateDevelopmentId());
    }
    
    const requestLengthConsistent = requestIds.every(id => id.length === requestIds[0].length);
    const devLengthConsistent = devIds.every(id => id.length === devIds[0].length);
    
    if (requestLengthConsistent && devLengthConsistent) {
      results.passed++;
      results.details.push(`✓ ID 長度一致性測試通過 (REQ: ${requestIds[0].length}, DEV: ${devIds[0].length})`);
    } else {
      results.failed++;
      results.errors.push('ID 長度不一致');
      results.details.push(`✗ ID 長度一致性測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`ID 長度測試錯誤: ${error.toString()}`);
    results.details.push(`✗ ID 長度測試錯誤: ${error.toString()}`);
  }
  
  return results;
}

/**
 * 執行資料驗證器專項測試
 */
function executeDataValidatorTests() {
  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    errors: [],
    details: []
  };
  
  // 測試 1: Email 格式驗證
  results.total++;
  try {
    const validEmails = ['user@example.com', 'test.user@company.org', 'admin+test@domain.co.uk'];
    const invalidEmails = ['invalid-email', '@domain.com', 'user@', 'user..name@domain.com', ''];
    
    let allValidPassed = validEmails.every(email => DataValidator.isValidEmail(email));
    let allInvalidFailed = invalidEmails.every(email => !DataValidator.isValidEmail(email));
    
    if (allValidPassed && allInvalidFailed) {
      results.passed++;
      results.details.push(`✓ Email 格式驗證測試通過 (${validEmails.length} 有效, ${invalidEmails.length} 無效)`);
    } else {
      results.failed++;
      results.errors.push('Email 格式驗證測試失敗');
      results.details.push(`✗ Email 格式驗證測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`Email 驗證測試錯誤: ${error.toString()}`);
    results.details.push(`✗ Email 驗證測試錯誤: ${error.toString()}`);
  }
  
  // 測試 2: 需求 ID 格式驗證
  results.total++;
  try {
    const validIds = ['REQ-ABC123', 'REQ-123456', 'REQ-XYZ789'];
    const invalidIds = ['REQ-12345', 'REQ-1234567', 'DEV-123456', 'REQ-abc123', 'REQ-12345@'];
    
    let allValidPassed = validIds.every(id => DataValidator.isValidRequestId(id));
    let allInvalidFailed = invalidIds.every(id => !DataValidator.isValidRequestId(id));
    
    if (allValidPassed && allInvalidFailed) {
      results.passed++;
      results.details.push(`✓ 需求 ID 格式驗證測試通過 (${validIds.length} 有效, ${invalidIds.length} 無效)`);
    } else {
      results.failed++;
      results.errors.push('需求 ID 格式驗證測試失敗');
      results.details.push(`✗ 需求 ID 格式驗證測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`需求 ID 驗證測試錯誤: ${error.toString()}`);
    results.details.push(`✗ 需求 ID 驗證測試錯誤: ${error.toString()}`);
  }
  
  // 測試 3: 開發 ID 格式驗證
  results.total++;
  try {
    const validIds = ['DEV-ABC123', 'DEV-123456', 'DEV-XYZ789'];
    const invalidIds = ['DEV-12345', 'DEV-1234567', 'REQ-123456', 'DEV-abc123', 'DEV-12345@'];
    
    let allValidPassed = validIds.every(id => DataValidator.isValidDevelopmentId(id));
    let allInvalidFailed = invalidIds.every(id => !DataValidator.isValidDevelopmentId(id));
    
    if (allValidPassed && allInvalidFailed) {
      results.passed++;
      results.details.push(`✓ 開發 ID 格式驗證測試通過 (${validIds.length} 有效, ${invalidIds.length} 無效)`);
    } else {
      results.failed++;
      results.errors.push('開發 ID 格式驗證測試失敗');
      results.details.push(`✗ 開發 ID 格式驗證測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`開發 ID 驗證測試錯誤: ${error.toString()}`);
    results.details.push(`✗ 開發 ID 驗證測試錯誤: ${error.toString()}`);
  }
  
  // 測試 4: 狀態值驗證
  results.total++;
  try {
    const validStatuses = Object.values(CONFIG.STATUS);
    const invalidStatuses = ['無效狀態', 'INVALID_STATUS', '', null, undefined];
    
    let allValidPassed = validStatuses.every(status => DataValidator.isValidStatus(status));
    let allInvalidFailed = invalidStatuses.every(status => !DataValidator.isValidStatus(status));
    
    if (allValidPassed && allInvalidFailed) {
      results.passed++;
      results.details.push(`✓ 狀態值驗證測試通過 (${validStatuses.length} 有效, ${invalidStatuses.length} 無效)`);
    } else {
      results.failed++;
      results.errors.push('狀態值驗證測試失敗');
      results.details.push(`✗ 狀態值驗證測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`狀態值驗證測試錯誤: ${error.toString()}`);
    results.details.push(`✗ 狀態值驗證測試錯誤: ${error.toString()}`);
  }
  
  // 測試 5: 輸入清理功能
  results.total++;
  try {
    const testCases = [
      { input: '  test  ', expected: 'test' },
      { input: '<script>alert("xss")</script>hello', expected: 'hello' },
      { input: 'normal text', expected: 'normal text' },
      { input: '', expected: '' }
    ];
    
    let allPassed = testCases.every(test => {
      const result = DataValidator.sanitizeInput(test.input);
      return result === test.expected;
    });
    
    if (allPassed) {
      results.passed++;
      results.details.push(`✓ 輸入清理功能測試通過 (${testCases.length} 個測試案例)`);
    } else {
      results.failed++;
      results.errors.push('輸入清理功能測試失敗');
      results.details.push(`✗ 輸入清理功能測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`輸入清理測試錯誤: ${error.toString()}`);
    results.details.push(`✗ 輸入清理測試錯誤: ${error.toString()}`);
  }
  
  return results;
}

/**
 * 執行狀態轉換邏輯專項測試
 */
function executeStatusTransitionTests() {
  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    errors: [],
    details: []
  };
  
  // 測試 1: 有效的狀態轉換
  results.total++;
  try {
    const validTransitions = [
      { from: CONFIG.STATUS.UNDER_EVALUATION, to: CONFIG.STATUS.REJECTED },
      { from: CONFIG.STATUS.UNDER_EVALUATION, to: CONFIG.STATUS.IN_DEVELOPMENT },
      { from: CONFIG.STATUS.IN_DEVELOPMENT, to: CONFIG.STATUS.DEV_TESTING_COMPLETE },
      { from: CONFIG.STATUS.DEV_TESTING_COMPLETE, to: CONFIG.STATUS.UAT_COMPLETE },
      { from: CONFIG.STATUS.DEV_TESTING_COMPLETE, to: CONFIG.STATUS.TESTING_FAILED },
      { from: CONFIG.STATUS.TESTING_FAILED, to: CONFIG.STATUS.IN_DEVELOPMENT },
      { from: CONFIG.STATUS.UAT_COMPLETE, to: CONFIG.STATUS.DEPLOYED },
      { from: CONFIG.STATUS.DEPLOYED, to: CONFIG.STATUS.COMPLETE }
    ];
    
    let allValidPassed = validTransitions.every(transition => 
      isValidStatusTransition(transition.from, transition.to)
    );
    
    if (allValidPassed) {
      results.passed++;
      results.details.push(`✓ 有效狀態轉換測試通過 (${validTransitions.length} 個轉換)`);
    } else {
      results.failed++;
      results.errors.push('有效狀態轉換測試失敗');
      results.details.push(`✗ 有效狀態轉換測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`有效狀態轉換測試錯誤: ${error.toString()}`);
    results.details.push(`✗ 有效狀態轉換測試錯誤: ${error.toString()}`);
  }
  
  // 測試 2: 無效的狀態轉換
  results.total++;
  try {
    const invalidTransitions = [
      { from: CONFIG.STATUS.REJECTED, to: CONFIG.STATUS.IN_DEVELOPMENT },
      { from: CONFIG.STATUS.COMPLETE, to: CONFIG.STATUS.DEPLOYED },
      { from: CONFIG.STATUS.UAT_COMPLETE, to: CONFIG.STATUS.UNDER_EVALUATION },
      { from: CONFIG.STATUS.IN_DEVELOPMENT, to: CONFIG.STATUS.UAT_COMPLETE },
      { from: CONFIG.STATUS.DEPLOYED, to: CONFIG.STATUS.TESTING_FAILED }
    ];
    
    let allInvalidFailed = invalidTransitions.every(transition => 
      !isValidStatusTransition(transition.from, transition.to)
    );
    
    if (allInvalidFailed) {
      results.passed++;
      results.details.push(`✓ 無效狀態轉換測試通過 (${invalidTransitions.length} 個轉換被正確拒絕)`);
    } else {
      results.failed++;
      results.errors.push('無效狀態轉換測試失敗');
      results.details.push(`✗ 無效狀態轉換測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`無效狀態轉換測試錯誤: ${error.toString()}`);
    results.details.push(`✗ 無效狀態轉換測試錯誤: ${error.toString()}`);
  }
  
  // 測試 3: 狀態轉換規則完整性
  results.total++;
  try {
    const allStatuses = Object.values(CONFIG.STATUS);
    const terminalStatuses = [CONFIG.STATUS.REJECTED, CONFIG.STATUS.COMPLETE];
    let rulesComplete = true;
    
    allStatuses.forEach(status => {
      if (!terminalStatuses.includes(status)) {
        const hasTransitions = STATUS_TRANSITIONS.hasOwnProperty(status) && 
                              STATUS_TRANSITIONS[status].length > 0;
        if (!hasTransitions) {
          rulesComplete = false;
        }
      }
    });
    
    if (rulesComplete) {
      results.passed++;
      results.details.push(`✓ 狀態轉換規則完整性測試通過`);
    } else {
      results.failed++;
      results.errors.push('狀態轉換規則不完整');
      results.details.push(`✗ 狀態轉換規則完整性測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`狀態轉換規則完整性測試錯誤: ${error.toString()}`);
    results.details.push(`✗ 狀態轉換規則完整性測試錯誤: ${error.toString()}`);
  }
  
  return results;
}

/**
 * 執行額外的核心功能測試
 */
function executeAdditionalCoreTests() {
  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    errors: [],
    details: []
  };
  
  // 測試 1: 使用者角色管理
  results.total++;
  try {
    const roleTests = [
      { email: 'dev.user@company.com', expectedRole: USER_ROLES.DEVELOPER },
      { email: 'ops.admin@company.com', expectedRole: USER_ROLES.OPERATIONS },
      { email: 'user@company.com', expectedRole: USER_ROLES.REQUESTER }
    ];
    
    let allCorrect = roleTests.every(test => 
      UserRoleManager.getUserRole(test.email) === test.expectedRole
    );
    
    if (allCorrect) {
      results.passed++;
      results.details.push(`✓ 使用者角色管理測試通過 (${roleTests.length} 個測試案例)`);
    } else {
      results.failed++;
      results.errors.push('使用者角色管理測試失敗');
      results.details.push(`✗ 使用者角色管理測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`使用者角色管理測試錯誤: ${error.toString()}`);
    results.details.push(`✗ 使用者角色管理測試錯誤: ${error.toString()}`);
  }
  
  // 測試 2: RequestRecord 資料模型
  results.total++;
  try {
    const testData = {
      requester_email: 'test@example.com',
      requester_name: '測試使用者',
      request_title: '測試需求',
      request_description: '測試描述'
    };
    
    const record = new RequestRecord(testData);
    const validationErrors = record.validate();
    const array = record.toArray();
    const reconstructed = RequestRecord.fromArray(array);
    
    const isValid = validationErrors.length === 0 &&
                   record.requester_email === testData.requester_email &&
                   reconstructed.requester_email === testData.requester_email;
    
    if (isValid) {
      results.passed++;
      results.details.push(`✓ RequestRecord 資料模型測試通過`);
    } else {
      results.failed++;
      results.errors.push('RequestRecord 資料模型測試失敗');
      results.details.push(`✗ RequestRecord 資料模型測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`RequestRecord 測試錯誤: ${error.toString()}`);
    results.details.push(`✗ RequestRecord 測試錯誤: ${error.toString()}`);
  }
  
  // 測試 3: 系統配置完整性
  results.total++;
  try {
    const configValid = typeof CONFIG !== 'undefined' &&
                       typeof CONFIG.STATUS !== 'undefined' &&
                       typeof CONFIG.ID_PREFIX !== 'undefined' &&
                       typeof USER_ROLES !== 'undefined' &&
                       typeof STATUS_TRANSITIONS !== 'undefined';
    
    if (configValid) {
      results.passed++;
      results.details.push(`✓ 系統配置完整性測試通過`);
    } else {
      results.failed++;
      results.errors.push('系統配置不完整');
      results.details.push(`✗ 系統配置完整性測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`系統配置測試錯誤: ${error.toString()}`);
    results.details.push(`✗ 系統配置測試錯誤: ${error.toString()}`);
  }
  
  return results;
}

/**
 * 驗證測試環境
 */
function validateTestEnvironment() {
  try {
    // 檢查必要的全域物件和函數
    const requiredGlobals = [
      'CONFIG',
      'USER_ROLES', 
      'STATUS_TRANSITIONS',
      'IDGenerator',
      'DataValidator',
      'UserRoleManager',
      'RequestRecord',
      'isValidStatusTransition'
    ];
    
    const missingGlobals = [];
    
    requiredGlobals.forEach(globalName => {
      try {
        if (typeof eval(globalName) === 'undefined') {
          missingGlobals.push(globalName);
        }
      } catch (error) {
        missingGlobals.push(globalName + ' (檢查失敗)');
      }
    });
    
    if (missingGlobals.length > 0) {
      return {
        success: false,
        error: '缺少必要的全域物件或函數: ' + missingGlobals.join(', ')
      };
    }
    
    return { success: true };
    
  } catch (error) {
    return {
      success: false,
      error: '測試環境驗證失敗: ' + error.toString()
    };
  }
}

/**
 * 生成建議
 */
function generateRecommendations(validationResults) {
  if (validationResults.overallStatus === 'COMPLETED') {
    validationResults.recommendations.push('所有測試都已通過，可以將任務標記為完成');
    validationResults.recommendations.push('建議定期執行這些測試以確保程式碼品質');
  } else if (validationResults.overallStatus === 'PARTIAL') {
    validationResults.recommendations.push('修正失敗的測試項目');
    validationResults.recommendations.push('檢查測試失敗的根本原因');
    validationResults.recommendations.push('考慮增加更多的邊界條件測試');
  } else {
    validationResults.recommendations.push('檢查測試環境設定');
    validationResults.recommendations.push('確認所有必要的模組都已正確載入');
    validationResults.recommendations.push('逐一修正每個失敗的測試項目');
  }
  
  // 根據測試覆蓋率給出建議
  if (validationResults.totalTests < 15) {
    validationResults.recommendations.push('考慮增加更多的測試案例以提高測試覆蓋率');
  }
  
  // 根據成功率給出建議
  const successRate = (validationResults.passedTests / validationResults.totalTests) * 100;
  if (successRate < 80) {
    validationResults.recommendations.push('測試成功率偏低，建議優先修正核心功能的測試');
  }
}

/**
 * 取得狀態顯示名稱
 */
function getStatusDisplayName(status) {
  const statusNames = {
    'COMPLETED': '✅ 已完成',
    'PARTIAL': '⚠️ 部分完成', 
    'FAILED': '❌ 失敗',
    'ERROR': '💥 錯誤',
    'UNKNOWN': '❓ 未知'
  };
  
  return statusNames[status] || status;
}

/**
 * 快速驗證函數 - 只檢查關鍵測試
 */
function quickValidateTask11_1() {
  console.log('=== 任務 11.1 快速驗證 ===');
  
  const quickTests = [
    {
      name: 'ID 生成器基本功能',
      test: () => {
        const reqId = IDGenerator.generateRequestId();
        const devId = IDGenerator.generateDevelopmentId();
        return /^REQ-[A-Z0-9]{6}$/.test(reqId) && /^DEV-[A-Z0-9]{6}$/.test(devId);
      }
    },
    {
      name: '資料驗證器基本功能',
      test: () => {
        return DataValidator.isValidEmail('test@example.com') && 
               !DataValidator.isValidEmail('invalid-email') &&
               DataValidator.isValidRequestId('REQ-ABC123') &&
               DataValidator.isValidDevelopmentId('DEV-XYZ789');
      }
    },
    {
      name: '狀態轉換基本功能',
      test: () => {
        return isValidStatusTransition(CONFIG.STATUS.UNDER_EVALUATION, CONFIG.STATUS.IN_DEVELOPMENT) &&
               !isValidStatusTransition(CONFIG.STATUS.COMPLETE, CONFIG.STATUS.UNDER_EVALUATION);
      }
    }
  ];
  
  let passed = 0;
  let failed = 0;
  
  quickTests.forEach(test => {
    try {
      const result = test.test();
      if (result) {
        console.log(`✓ ${test.name}`);
        passed++;
      } else {
        console.log(`✗ ${test.name}`);
        failed++;
      }
    } catch (error) {
      console.log(`✗ ${test.name} (錯誤: ${error.toString()})`);
      failed++;
    }
  });
  
  console.log(`\n快速驗證結果: ${passed} 通過, ${failed} 失敗`);
  
  if (failed === 0) {
    console.log('🎉 任務 11.1 核心功能驗證通過！');
  } else {
    console.log('⚠️ 任務 11.1 仍有問題需要修正');
  }
  
  return { passed, failed, total: quickTests.length };
}