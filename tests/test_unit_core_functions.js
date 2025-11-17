/**
 * 核心功能單元測試
 * 任務 11.1 - 實作單元測試
 * 
 * 測試範圍：
 * - ID 生成器的單元測試
 * - 資料驗證器的測試
 * - 狀態轉換邏輯的測試
 */

/**
 * 執行所有核心功能單元測試
 */
function runAllUnitTests() {
  console.log('=== 開始執行核心功能單元測試 ===');
  
  const testResults = {
    total: 0,
    passed: 0,
    failed: 0,
    errors: []
  };
  
  try {
    // 1. ID 生成器測試
    console.log('\n1. 執行 ID 生成器測試...');
    const idGeneratorResults = testIDGenerator();
    mergeTestResults(testResults, idGeneratorResults);
    
    // 2. 資料驗證器測試
    console.log('\n2. 執行資料驗證器測試...');
    const dataValidatorResults = testDataValidator();
    mergeTestResults(testResults, dataValidatorResults);
    
    // 3. 狀態轉換邏輯測試
    console.log('\n3. 執行狀態轉換邏輯測試...');
    const statusTransitionResults = testStatusTransitionLogic();
    mergeTestResults(testResults, statusTransitionResults);
    
    // 4. 使用者角色管理測試
    console.log('\n4. 執行使用者角色管理測試...');
    const userRoleResults = testUserRoleManager();
    mergeTestResults(testResults, userRoleResults);
    
    // 5. RequestRecord 資料模型測試
    console.log('\n5. 執行 RequestRecord 資料模型測試...');
    const requestRecordResults = testRequestRecordModel();
    mergeTestResults(testResults, requestRecordResults);
    
    // 6. 系統配置測試
    console.log('\n6. 執行系統配置測試...');
    const configResults = testSystemConfiguration();
    mergeTestResults(testResults, configResults);
    
    // 輸出測試結果摘要
    console.log('\n=== 單元測試結果摘要 ===');
    console.log(`總測試數: ${testResults.total}`);
    console.log(`通過: ${testResults.passed}`);
    console.log(`失敗: ${testResults.failed}`);
    console.log(`成功率: ${((testResults.passed / testResults.total) * 100).toFixed(2)}%`);
    
    if (testResults.errors.length > 0) {
      console.log('\n失敗的測試:');
      testResults.errors.forEach(error => {
        console.log(`  - ${error}`);
      });
    }
    
    return testResults;
    
  } catch (error) {
    console.log('執行單元測試時發生錯誤: ' + error.toString());
    testResults.errors.push('測試執行錯誤: ' + error.toString());
    return testResults;
  }
}

/**
 * 測試 ID 生成器功能
 */
function testIDGenerator() {
  console.log('  開始測試 ID 生成器...');
  
  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    errors: []
  };
  
  // 測試 1: 需求 ID 生成格式
  results.total++;
  try {
    const requestId = IDGenerator.generateRequestId();
    const isValidFormat = /^REQ-[A-Z0-9]{6}$/.test(requestId);
    
    if (isValidFormat) {
      results.passed++;
      console.log(`    ✓ 需求 ID 格式測試通過: ${requestId}`);
    } else {
      results.failed++;
      results.errors.push(`需求 ID 格式不正確: ${requestId}`);
      console.log(`    ✗ 需求 ID 格式測試失敗: ${requestId}`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`需求 ID 生成錯誤: ${error.toString()}`);
    console.log(`    ✗ 需求 ID 生成錯誤: ${error.toString()}`);
  }
  
  // 測試 2: 開發 ID 生成格式
  results.total++;
  try {
    const devId = IDGenerator.generateDevelopmentId();
    const isValidFormat = /^DEV-[A-Z0-9]{6}$/.test(devId);
    
    if (isValidFormat) {
      results.passed++;
      console.log(`    ✓ 開發 ID 格式測試通過: ${devId}`);
    } else {
      results.failed++;
      results.errors.push(`開發 ID 格式不正確: ${devId}`);
      console.log(`    ✗ 開發 ID 格式測試失敗: ${devId}`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`開發 ID 生成錯誤: ${error.toString()}`);
    console.log(`    ✗ 開發 ID 生成錯誤: ${error.toString()}`);
  }
  
  // 測試 3: ID 唯一性測試
  results.total++;
  try {
    const ids = new Set();
    let duplicateFound = false;
    
    // 生成 10 個 ID 檢查唯一性
    for (let i = 0; i < 10; i++) {
      const id = IDGenerator.generateRequestId();
      if (ids.has(id)) {
        duplicateFound = true;
        break;
      }
      ids.add(id);
    }
    
    if (!duplicateFound) {
      results.passed++;
      console.log(`    ✓ ID 唯一性測試通過`);
    } else {
      results.failed++;
      results.errors.push('發現重複的 ID');
      console.log(`    ✗ ID 唯一性測試失敗: 發現重複的 ID`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`ID 唯一性測試錯誤: ${error.toString()}`);
    console.log(`    ✗ ID 唯一性測試錯誤: ${error.toString()}`);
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
    
    const requestIdLengths = requestIds.map(id => id.length);
    const devIdLengths = devIds.map(id => id.length);
    
    const requestLengthConsistent = requestIdLengths.every(length => length === requestIdLengths[0]);
    const devLengthConsistent = devIdLengths.every(length => length === devIdLengths[0]);
    
    if (requestLengthConsistent && devLengthConsistent) {
      results.passed++;
      console.log(`    ✓ ID 長度一致性測試通過 (REQ: ${requestIdLengths[0]}, DEV: ${devIdLengths[0]})`);
    } else {
      results.failed++;
      results.errors.push('ID 長度不一致');
      console.log(`    ✗ ID 長度一致性測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`ID 長度測試錯誤: ${error.toString()}`);
    console.log(`    ✗ ID 長度測試錯誤: ${error.toString()}`);
  }
  
  return results;
}

/**
 * 測試資料驗證器功能
 */
function testDataValidator() {
  console.log('  開始測試資料驗證器...');
  
  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    errors: []
  };
  
  // 測試 1: Email 格式驗證
  results.total++;
  try {
    const validEmails = [
      'user@example.com',
      'test.user@company.org',
      'admin+test@domain.co.uk'
    ];
    
    const invalidEmails = [
      'invalid-email',
      '@domain.com',
      'user@',
      'user..name@domain.com',
      ''
    ];
    
    let allValidPassed = true;
    let allInvalidFailed = true;
    
    // 測試有效 Email
    validEmails.forEach(email => {
      if (!DataValidator.isValidEmail(email)) {
        allValidPassed = false;
        console.log(`    有效 Email 驗證失敗: ${email}`);
      }
    });
    
    // 測試無效 Email
    invalidEmails.forEach(email => {
      if (DataValidator.isValidEmail(email)) {
        allInvalidFailed = false;
        console.log(`    無效 Email 驗證失敗: ${email}`);
      }
    });
    
    if (allValidPassed && allInvalidFailed) {
      results.passed++;
      console.log(`    ✓ Email 格式驗證測試通過`);
    } else {
      results.failed++;
      results.errors.push('Email 格式驗證測試失敗');
      console.log(`    ✗ Email 格式驗證測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`Email 驗證測試錯誤: ${error.toString()}`);
    console.log(`    ✗ Email 驗證測試錯誤: ${error.toString()}`);
  }
  
  // 測試 2: 需求 ID 格式驗證
  results.total++;
  try {
    const validRequestIds = [
      'REQ-ABC123',
      'REQ-123456',
      'REQ-XYZ789'
    ];
    
    const invalidRequestIds = [
      'REQ-12345',   // 太短
      'REQ-1234567', // 太長
      'DEV-123456',  // 錯誤前綴
      'REQ-abc123',  // 小寫字母
      'REQ-12345@'   // 特殊字符
    ];
    
    let allValidPassed = true;
    let allInvalidFailed = true;
    
    validRequestIds.forEach(id => {
      if (!DataValidator.isValidRequestId(id)) {
        allValidPassed = false;
        console.log(`    有效需求 ID 驗證失敗: ${id}`);
      }
    });
    
    invalidRequestIds.forEach(id => {
      if (DataValidator.isValidRequestId(id)) {
        allInvalidFailed = false;
        console.log(`    無效需求 ID 驗證失敗: ${id}`);
      }
    });
    
    if (allValidPassed && allInvalidFailed) {
      results.passed++;
      console.log(`    ✓ 需求 ID 格式驗證測試通過`);
    } else {
      results.failed++;
      results.errors.push('需求 ID 格式驗證測試失敗');
      console.log(`    ✗ 需求 ID 格式驗證測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`需求 ID 驗證測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 需求 ID 驗證測試錯誤: ${error.toString()}`);
  }
  
  // 測試 3: 開發 ID 格式驗證
  results.total++;
  try {
    const validDevIds = [
      'DEV-ABC123',
      'DEV-123456',
      'DEV-XYZ789'
    ];
    
    const invalidDevIds = [
      'DEV-12345',   // 太短
      'DEV-1234567', // 太長
      'REQ-123456',  // 錯誤前綴
      'DEV-abc123',  // 小寫字母
      'DEV-12345@'   // 特殊字符
    ];
    
    let allValidPassed = true;
    let allInvalidFailed = true;
    
    validDevIds.forEach(id => {
      if (!DataValidator.isValidDevelopmentId(id)) {
        allValidPassed = false;
        console.log(`    有效開發 ID 驗證失敗: ${id}`);
      }
    });
    
    invalidDevIds.forEach(id => {
      if (DataValidator.isValidDevelopmentId(id)) {
        allInvalidFailed = false;
        console.log(`    無效開發 ID 驗證失敗: ${id}`);
      }
    });
    
    if (allValidPassed && allInvalidFailed) {
      results.passed++;
      console.log(`    ✓ 開發 ID 格式驗證測試通過`);
    } else {
      results.failed++;
      results.errors.push('開發 ID 格式驗證測試失敗');
      console.log(`    ✗ 開發 ID 格式驗證測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`開發 ID 驗證測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 開發 ID 驗證測試錯誤: ${error.toString()}`);
  }
  
  // 測試 4: 狀態值驗證
  results.total++;
  try {
    const validStatuses = Object.values(CONFIG.STATUS);
    const invalidStatuses = [
      '無效狀態',
      'INVALID_STATUS',
      '',
      null,
      undefined
    ];
    
    let allValidPassed = true;
    let allInvalidFailed = true;
    
    validStatuses.forEach(status => {
      if (!DataValidator.isValidStatus(status)) {
        allValidPassed = false;
        console.log(`    有效狀態驗證失敗: ${status}`);
      }
    });
    
    invalidStatuses.forEach(status => {
      if (DataValidator.isValidStatus(status)) {
        allInvalidFailed = false;
        console.log(`    無效狀態驗證失敗: ${status}`);
      }
    });
    
    if (allValidPassed && allInvalidFailed) {
      results.passed++;
      console.log(`    ✓ 狀態值驗證測試通過`);
    } else {
      results.failed++;
      results.errors.push('狀態值驗證測試失敗');
      console.log(`    ✗ 狀態值驗證測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`狀態值驗證測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 狀態值驗證測試錯誤: ${error.toString()}`);
  }
  
  // 測試 5: 輸入清理功能
  results.total++;
  try {
    const testInputs = [
      { input: '  test  ', expected: 'test' },
      { input: '<script>alert("xss")</script>hello', expected: 'hello' },
      { input: 'normal text', expected: 'normal text' },
      { input: '', expected: '' }
    ];
    
    let allPassed = true;
    
    testInputs.forEach(test => {
      const result = DataValidator.sanitizeInput(test.input);
      if (result !== test.expected) {
        allPassed = false;
        console.log(`    輸入清理測試失敗: "${test.input}" -> "${result}" (期望: "${test.expected}")`);
      }
    });
    
    if (allPassed) {
      results.passed++;
      console.log(`    ✓ 輸入清理功能測試通過`);
    } else {
      results.failed++;
      results.errors.push('輸入清理功能測試失敗');
      console.log(`    ✗ 輸入清理功能測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`輸入清理測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 輸入清理測試錯誤: ${error.toString()}`);
  }
  
  return results;
}

/**
 * 測試狀態轉換邏輯功能
 */
function testStatusTransitionLogic() {
  console.log('  開始測試狀態轉換邏輯...');
  
  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    errors: []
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
    
    let allValidPassed = true;
    
    validTransitions.forEach(transition => {
      const isValid = isValidStatusTransition(transition.from, transition.to);
      if (!isValid) {
        allValidPassed = false;
        console.log(`    有效狀態轉換失敗: ${transition.from} -> ${transition.to}`);
      }
    });
    
    if (allValidPassed) {
      results.passed++;
      console.log(`    ✓ 有效狀態轉換測試通過 (${validTransitions.length} 個轉換)`);
    } else {
      results.failed++;
      results.errors.push('有效狀態轉換測試失敗');
      console.log(`    ✗ 有效狀態轉換測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`有效狀態轉換測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 有效狀態轉換測試錯誤: ${error.toString()}`);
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
    
    let allInvalidFailed = true;
    
    invalidTransitions.forEach(transition => {
      const isValid = isValidStatusTransition(transition.from, transition.to);
      if (isValid) {
        allInvalidFailed = false;
        console.log(`    無效狀態轉換被允許: ${transition.from} -> ${transition.to}`);
      }
    });
    
    if (allInvalidFailed) {
      results.passed++;
      console.log(`    ✓ 無效狀態轉換測試通過 (${invalidTransitions.length} 個轉換被正確拒絕)`);
    } else {
      results.failed++;
      results.errors.push('無效狀態轉換測試失敗');
      console.log(`    ✗ 無效狀態轉換測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`無效狀態轉換測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 無效狀態轉換測試錯誤: ${error.toString()}`);
  }
  
  // 測試 3: 狀態轉換規則完整性
  results.total++;
  try {
    const allStatuses = Object.values(CONFIG.STATUS);
    let rulesComplete = true;
    
    // 檢查每個狀態是否都有定義轉換規則（除了終止狀態）
    const terminalStatuses = [CONFIG.STATUS.REJECTED, CONFIG.STATUS.COMPLETE];
    
    allStatuses.forEach(status => {
      if (!terminalStatuses.includes(status)) {
        const hasTransitions = STATUS_TRANSITIONS.hasOwnProperty(status) && 
                              STATUS_TRANSITIONS[status].length > 0;
        if (!hasTransitions) {
          rulesComplete = false;
          console.log(`    狀態缺少轉換規則: ${status}`);
        }
      }
    });
    
    if (rulesComplete) {
      results.passed++;
      console.log(`    ✓ 狀態轉換規則完整性測試通過`);
    } else {
      results.failed++;
      results.errors.push('狀態轉換規則不完整');
      console.log(`    ✗ 狀態轉換規則完整性測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`狀態轉換規則完整性測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 狀態轉換規則完整性測試錯誤: ${error.toString()}`);
  }
  
  // 測試 4: 循環轉換檢測
  results.total++;
  try {
    // 檢查是否存在不當的循環轉換（除了合法的重新開發流程）
    const allowedCycles = [
      { from: CONFIG.STATUS.TESTING_FAILED, to: CONFIG.STATUS.IN_DEVELOPMENT }
    ];
    
    let hasUnwantedCycles = false;
    
    // 這裡可以實作更複雜的循環檢測邏輯
    // 目前簡單檢查是否有狀態指向自己
    Object.keys(STATUS_TRANSITIONS).forEach(fromStatus => {
      const transitions = STATUS_TRANSITIONS[fromStatus];
      if (transitions.includes(fromStatus)) {
        hasUnwantedCycles = true;
        console.log(`    發現自循環: ${fromStatus} -> ${fromStatus}`);
      }
    });
    
    if (!hasUnwantedCycles) {
      results.passed++;
      console.log(`    ✓ 循環轉換檢測測試通過`);
    } else {
      results.failed++;
      results.errors.push('發現不當的循環轉換');
      console.log(`    ✗ 循環轉換檢測測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`循環轉換檢測測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 循環轉換檢測測試錯誤: ${error.toString()}`);
  }
  
  return results;
}

/**
 * 測試使用者角色管理功能
 */
function testUserRoleManager() {
  console.log('  開始測試使用者角色管理...');
  
  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    errors: []
  };
  
  // 測試 1: 角色識別邏輯
  results.total++;
  try {
    const testCases = [
      { email: 'dev.user@company.com', expectedRole: USER_ROLES.DEVELOPER },
      { email: 'developer@company.com', expectedRole: USER_ROLES.DEVELOPER },
      { email: 'ops.admin@company.com', expectedRole: USER_ROLES.OPERATIONS },
      { email: 'operations@company.com', expectedRole: USER_ROLES.OPERATIONS },
      { email: 'user@company.com', expectedRole: USER_ROLES.REQUESTER },
      { email: 'normal.user@company.com', expectedRole: USER_ROLES.REQUESTER }
    ];
    
    let allCorrect = true;
    
    testCases.forEach(testCase => {
      const actualRole = UserRoleManager.getUserRole(testCase.email);
      if (actualRole !== testCase.expectedRole) {
        allCorrect = false;
        console.log(`    角色識別錯誤: ${testCase.email} -> ${actualRole} (期望: ${testCase.expectedRole})`);
      }
    });
    
    if (allCorrect) {
      results.passed++;
      console.log(`    ✓ 角色識別邏輯測試通過 (${testCases.length} 個測試案例)`);
    } else {
      results.failed++;
      results.errors.push('角色識別邏輯測試失敗');
      console.log(`    ✗ 角色識別邏輯測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`角色識別測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 角色識別測試錯誤: ${error.toString()}`);
  }
  
  // 測試 2: 權限檢查邏輯
  results.total++;
  try {
    const permissionTests = [
      { 
        email: 'user@company.com', 
        operation: 'create_request', 
        expected: true 
      },
      { 
        email: 'dev.user@company.com', 
        operation: 'create_request', 
        expected: false 
      },
      { 
        email: 'dev.user@company.com', 
        operation: 'evaluate_request', 
        expected: true 
      },
      { 
        email: 'ops.admin@company.com', 
        operation: 'deploy_system', 
        expected: true 
      },
      { 
        email: 'user@company.com', 
        operation: 'deploy_system', 
        expected: false 
      }
    ];
    
    let allCorrect = true;
    
    permissionTests.forEach(test => {
      const hasPermission = UserRoleManager.hasPermission(test.email, test.operation);
      if (hasPermission !== test.expected) {
        allCorrect = false;
        console.log(`    權限檢查錯誤: ${test.email} ${test.operation} -> ${hasPermission} (期望: ${test.expected})`);
      }
    });
    
    if (allCorrect) {
      results.passed++;
      console.log(`    ✓ 權限檢查邏輯測試通過 (${permissionTests.length} 個測試案例)`);
    } else {
      results.failed++;
      results.errors.push('權限檢查邏輯測試失敗');
      console.log(`    ✗ 權限檢查邏輯測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`權限檢查測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 權限檢查測試錯誤: ${error.toString()}`);
  }
  
  // 測試 3: UAT 權限檢查（需要原申請人）
  results.total++;
  try {
    const testRequestData = {
      requester_email: 'original.user@company.com'
    };
    
    const uatTests = [
      { 
        email: 'original.user@company.com', 
        operation: 'uat_testing', 
        requestData: testRequestData,
        expected: true 
      },
      { 
        email: 'other.user@company.com', 
        operation: 'uat_testing', 
        requestData: testRequestData,
        expected: false 
      },
      { 
        email: 'dev.user@company.com', 
        operation: 'uat_testing', 
        requestData: testRequestData,
        expected: false 
      }
    ];
    
    let allCorrect = true;
    
    uatTests.forEach(test => {
      const hasPermission = UserRoleManager.hasPermission(
        test.email, 
        test.operation, 
        test.requestData
      );
      if (hasPermission !== test.expected) {
        allCorrect = false;
        console.log(`    UAT 權限檢查錯誤: ${test.email} -> ${hasPermission} (期望: ${test.expected})`);
      }
    });
    
    if (allCorrect) {
      results.passed++;
      console.log(`    ✓ UAT 權限檢查測試通過 (${uatTests.length} 個測試案例)`);
    } else {
      results.failed++;
      results.errors.push('UAT 權限檢查測試失敗');
      console.log(`    ✗ UAT 權限檢查測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`UAT 權限檢查測試錯誤: ${error.toString()}`);
    console.log(`    ✗ UAT 權限檢查測試錯誤: ${error.toString()}`);
  }
  
  // 測試 4: 角色權限對應關係
  results.total++;
  try {
    const rolePermissionTests = [
      { role: USER_ROLES.REQUESTER, permissions: ['create_request', 'uat_testing', 'final_confirmation'] },
      { role: USER_ROLES.DEVELOPER, permissions: ['evaluate_request'] },
      { role: USER_ROLES.OPERATIONS, permissions: ['deploy_system'] }
    ];
    
    let allCorrect = true;
    
    rolePermissionTests.forEach(test => {
      test.permissions.forEach(permission => {
        // 建立測試用的 email
        let testEmail = 'test@company.com';
        if (test.role === USER_ROLES.DEVELOPER) {
          testEmail = 'dev.test@company.com';
        } else if (test.role === USER_ROLES.OPERATIONS) {
          testEmail = 'ops.test@company.com';
        }
        
        const hasPermission = UserRoleManager.hasPermission(testEmail, permission);
        const shouldHave = test.permissions.includes(permission);
        
        if (hasPermission !== shouldHave) {
          allCorrect = false;
          console.log(`    角色權限對應錯誤: ${test.role} 對 ${permission} -> ${hasPermission} (期望: ${shouldHave})`);
        }
      });
    });
    
    if (allCorrect) {
      results.passed++;
      console.log(`    ✓ 角色權限對應關係測試通過`);
    } else {
      results.failed++;
      results.errors.push('角色權限對應關係測試失敗');
      console.log(`    ✗ 角色權限對應關係測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`角色權限對應關係測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 角色權限對應關係測試錯誤: ${error.toString()}`);
  }
  
  return results;
}

/**
 * 測試 RequestRecord 資料模型
 */
function testRequestRecordModel() {
  console.log('  開始測試 RequestRecord 資料模型...');
  
  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    errors: []
  };
  
  // 測試 1: 建立有效的 RequestRecord
  results.total++;
  try {
    const validData = {
      requester_email: 'user@company.com',
      requester_name: '測試使用者',
      request_title: '測試需求',
      request_description: '這是一個測試需求描述'
    };
    
    const record = new RequestRecord(validData);
    const validationErrors = record.validate();
    
    if (validationErrors.length === 0) {
      results.passed++;
      console.log(`    ✓ 有效 RequestRecord 建立測試通過`);
    } else {
      results.failed++;
      results.errors.push(`有效資料驗證失敗: ${validationErrors.join(', ')}`);
      console.log(`    ✗ 有效 RequestRecord 建立測試失敗: ${validationErrors.join(', ')}`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`RequestRecord 建立測試錯誤: ${error.toString()}`);
    console.log(`    ✗ RequestRecord 建立測試錯誤: ${error.toString()}`);
  }
  
  // 測試 2: 必填欄位驗證
  results.total++;
  try {
    const incompleteData = {
      requester_email: 'user@company.com'
      // 缺少其他必填欄位
    };
    
    const record = new RequestRecord(incompleteData);
    const validationErrors = record.validate();
    
    if (validationErrors.length > 0) {
      results.passed++;
      console.log(`    ✓ 必填欄位驗證測試通過 (發現 ${validationErrors.length} 個錯誤)`);
    } else {
      results.failed++;
      results.errors.push('必填欄位驗證未正確檢測缺失欄位');
      console.log(`    ✗ 必填欄位驗證測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`必填欄位驗證測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 必填欄位驗證測試錯誤: ${error.toString()}`);
  }
  
  // 測試 3: 陣列轉換功能
  results.total++;
  try {
    const testData = {
      request_id: 'REQ-TEST01',
      requester_email: 'user@company.com',
      requester_name: '測試使用者',
      request_title: '測試需求',
      request_description: '測試描述'
    };
    
    const record = new RequestRecord(testData);
    const array = record.toArray();
    const reconstructed = RequestRecord.fromArray(array);
    
    // 檢查關鍵欄位是否正確轉換
    const keyFieldsMatch = 
      reconstructed.request_id === testData.request_id &&
      reconstructed.requester_email === testData.requester_email &&
      reconstructed.requester_name === testData.requester_name &&
      reconstructed.request_title === testData.request_title &&
      reconstructed.request_description === testData.request_description;
    
    if (keyFieldsMatch) {
      results.passed++;
      console.log(`    ✓ 陣列轉換功能測試通過`);
    } else {
      results.failed++;
      results.errors.push('陣列轉換後資料不一致');
      console.log(`    ✗ 陣列轉換功能測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`陣列轉換測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 陣列轉換測試錯誤: ${error.toString()}`);
  }
  
  return results;
}

/**
 * 合併測試結果
 */
function mergeTestResults(mainResults, subResults) {
  mainResults.total += subResults.total;
  mainResults.passed += subResults.passed;
  mainResults.failed += subResults.failed;
  mainResults.errors = mainResults.errors.concat(subResults.errors);
}

/**
 * 執行特定的測試套件
 */
function runSpecificTestSuite(suiteName) {
  console.log(`=== 執行特定測試套件: ${suiteName} ===`);
  
  let results;
  
  switch (suiteName) {
    case 'id-generator':
      results = testIDGenerator();
      break;
    case 'data-validator':
      results = testDataValidator();
      break;
    case 'status-transition':
      results = testStatusTransitionLogic();
      break;
    case 'user-role':
      results = testUserRoleManager();
      break;
    case 'request-record':
      results = testRequestRecordModel();
      break;
    default:
      console.log(`未知的測試套件: ${suiteName}`);
      return null;
  }
  
  console.log(`\n測試套件 ${suiteName} 結果:`);
  console.log(`總測試數: ${results.total}`);
  console.log(`通過: ${results.passed}`);
  console.log(`失敗: ${results.failed}`);
  console.log(`成功率: ${((results.passed / results.total) * 100).toFixed(2)}%`);
  
  if (results.errors.length > 0) {
    console.log('\n失敗的測試:');
    results.errors.forEach(error => {
      console.log(`  - ${error}`);
    });
  }
  
  return results;
}

/**
 * 測試系統配置
 */
function testSystemConfiguration() {
  console.log('  開始測試系統配置...');
  
  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    errors: []
  };
  
  // 測試 1: CONFIG 物件完整性
  results.total++;
  try {
    const requiredConfigKeys = [
      'STATUS',
      'ID_PREFIX', 
      'SHEET_NAMES',
      'SETTINGS',
      'NOTIFICATIONS',
      'MONITORING'
    ];
    
    let allKeysPresent = true;
    const missingKeys = [];
    
    requiredConfigKeys.forEach(key => {
      if (!CONFIG.hasOwnProperty(key)) {
        allKeysPresent = false;
        missingKeys.push(key);
      }
    });
    
    if (allKeysPresent) {
      results.passed++;
      console.log(`    ✓ CONFIG 物件完整性測試通過`);
    } else {
      results.failed++;
      results.errors.push(`CONFIG 物件缺少必要鍵值: ${missingKeys.join(', ')}`);
      console.log(`    ✗ CONFIG 物件完整性測試失敗: 缺少 ${missingKeys.join(', ')}`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`CONFIG 物件測試錯誤: ${error.toString()}`);
    console.log(`    ✗ CONFIG 物件測試錯誤: ${error.toString()}`);
  }
  
  // 測試 2: 狀態值完整性
  results.total++;
  try {
    const requiredStatuses = [
      'UNDER_EVALUATION',
      'REJECTED',
      'IN_DEVELOPMENT',
      'DEV_TESTING_COMPLETE',
      'TESTING_FAILED',
      'UAT_COMPLETE',
      'DEPLOYED',
      'COMPLETE'
    ];
    
    let allStatusesPresent = true;
    const missingStatuses = [];
    
    requiredStatuses.forEach(status => {
      if (!CONFIG.STATUS.hasOwnProperty(status)) {
        allStatusesPresent = false;
        missingStatuses.push(status);
      }
    });
    
    if (allStatusesPresent) {
      results.passed++;
      console.log(`    ✓ 狀態值完整性測試通過 (${requiredStatuses.length} 個狀態)`);
    } else {
      results.failed++;
      results.errors.push(`缺少必要狀態值: ${missingStatuses.join(', ')}`);
      console.log(`    ✗ 狀態值完整性測試失敗: 缺少 ${missingStatuses.join(', ')}`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`狀態值測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 狀態值測試錯誤: ${error.toString()}`);
  }
  
  // 測試 3: ID 前綴設定
  results.total++;
  try {
    const expectedPrefixes = {
      REQUEST: 'REQ-',
      DEVELOPMENT: 'DEV-'
    };
    
    let allPrefixesCorrect = true;
    
    Object.keys(expectedPrefixes).forEach(key => {
      if (CONFIG.ID_PREFIX[key] !== expectedPrefixes[key]) {
        allPrefixesCorrect = false;
        console.log(`    ID 前綴錯誤: ${key} -> ${CONFIG.ID_PREFIX[key]} (期望: ${expectedPrefixes[key]})`);
      }
    });
    
    if (allPrefixesCorrect) {
      results.passed++;
      console.log(`    ✓ ID 前綴設定測試通過`);
    } else {
      results.failed++;
      results.errors.push('ID 前綴設定不正確');
      console.log(`    ✗ ID 前綴設定測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`ID 前綴測試錯誤: ${error.toString()}`);
    console.log(`    ✗ ID 前綴測試錯誤: ${error.toString()}`);
  }
  
  // 測試 4: 使用者角色定義
  results.total++;
  try {
    const requiredRoles = ['REQUESTER', 'DEVELOPER', 'OPERATIONS'];
    let allRolesPresent = true;
    const missingRoles = [];
    
    requiredRoles.forEach(role => {
      if (!USER_ROLES.hasOwnProperty(role)) {
        allRolesPresent = false;
        missingRoles.push(role);
      }
    });
    
    if (allRolesPresent) {
      results.passed++;
      console.log(`    ✓ 使用者角色定義測試通過 (${requiredRoles.length} 個角色)`);
    } else {
      results.failed++;
      results.errors.push(`缺少必要使用者角色: ${missingRoles.join(', ')}`);
      console.log(`    ✗ 使用者角色定義測試失敗: 缺少 ${missingRoles.join(', ')}`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`使用者角色定義測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 使用者角色定義測試錯誤: ${error.toString()}`);
  }
  
  // 測試 5: 狀態轉換規則定義
  results.total++;
  try {
    const allStatuses = Object.values(CONFIG.STATUS);
    const terminalStatuses = [CONFIG.STATUS.REJECTED, CONFIG.STATUS.COMPLETE];
    let rulesValid = true;
    
    // 檢查每個非終止狀態都有轉換規則
    allStatuses.forEach(status => {
      if (!terminalStatuses.includes(status)) {
        if (!STATUS_TRANSITIONS.hasOwnProperty(status) || 
            !Array.isArray(STATUS_TRANSITIONS[status]) ||
            STATUS_TRANSITIONS[status].length === 0) {
          rulesValid = false;
          console.log(`    狀態轉換規則缺失: ${status}`);
        }
      }
    });
    
    // 檢查轉換規則中的目標狀態是否都是有效狀態
    Object.keys(STATUS_TRANSITIONS).forEach(fromStatus => {
      STATUS_TRANSITIONS[fromStatus].forEach(toStatus => {
        if (!allStatuses.includes(toStatus)) {
          rulesValid = false;
          console.log(`    無效的目標狀態: ${fromStatus} -> ${toStatus}`);
        }
      });
    });
    
    if (rulesValid) {
      results.passed++;
      console.log(`    ✓ 狀態轉換規則定義測試通過`);
    } else {
      results.failed++;
      results.errors.push('狀態轉換規則定義有問題');
      console.log(`    ✗ 狀態轉換規則定義測試失敗`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`狀態轉換規則測試錯誤: ${error.toString()}`);
    console.log(`    ✗ 狀態轉換規則測試錯誤: ${error.toString()}`);
  }
  
  return results;
}

/**
 * 執行快速煙霧測試
 */
function runSmokeTests() {
  console.log('=== 執行快速煙霧測試 ===');
  
  const smokeTests = [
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
    },
    {
      name: '使用者角色管理基本功能',
      test: () => {
        return UserRoleManager.getUserRole('dev.user@company.com') === USER_ROLES.DEVELOPER &&
               UserRoleManager.getUserRole('user@company.com') === USER_ROLES.REQUESTER;
      }
    },
    {
      name: 'RequestRecord 資料模型基本功能',
      test: () => {
        const testData = {
          requester_email: 'test@example.com',
          requester_name: '測試使用者',
          request_title: '測試需求',
          request_description: '測試描述'
        };
        const record = new RequestRecord(testData);
        const errors = record.validate();
        return errors.length === 0 && record.requester_email === testData.requester_email;
      }
    },
    {
      name: '系統配置基本檢查',
      test: () => {
        return typeof CONFIG !== 'undefined' &&
               typeof CONFIG.STATUS !== 'undefined' &&
               typeof CONFIG.ID_PREFIX !== 'undefined' &&
               typeof USER_ROLES !== 'undefined' &&
               typeof STATUS_TRANSITIONS !== 'undefined';
      }
    }
  ];
  
  let passed = 0;
  let failed = 0;
  
  smokeTests.forEach(smokeTest => {
    try {
      const result = smokeTest.test();
      if (result) {
        console.log(`  ✓ ${smokeTest.name}`);
        passed++;
      } else {
        console.log(`  ✗ ${smokeTest.name}`);
        failed++;
      }
    } catch (error) {
      console.log(`  ✗ ${smokeTest.name} (錯誤: ${error.toString()})`);
      failed++;
    }
  });
  
  console.log(`\n煙霧測試結果: ${passed} 通過, ${failed} 失敗`);
  return { passed, failed, total: smokeTests.length };
}

/**
 * 效能測試 - 測試 ID 生成器效能
 */
function performanceTestIDGenerator() {
  console.log('=== ID 生成器效能測試 ===');
  
  const iterations = 100;
  const startTime = Date.now();
  
  try {
    for (let i = 0; i < iterations; i++) {
      IDGenerator.generateRequestId();
      IDGenerator.generateDevelopmentId();
    }
    
    const endTime = Date.now();
    const totalTime = endTime - startTime;
    const avgTime = totalTime / (iterations * 2);
    
    console.log(`生成 ${iterations * 2} 個 ID 耗時: ${totalTime}ms`);
    console.log(`平均每個 ID 生成時間: ${avgTime.toFixed(2)}ms`);
    
    // 效能基準：每個 ID 生成應該在 10ms 內完成
    if (avgTime < 10) {
      console.log('✓ 效能測試通過');
      return true;
    } else {
      console.log('✗ 效能測試失敗 - ID 生成速度過慢');
      return false;
    }
    
  } catch (error) {
    console.log(`效能測試錯誤: ${error.toString()}`);
    return false;
  }
}