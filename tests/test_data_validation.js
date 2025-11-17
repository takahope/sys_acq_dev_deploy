/**
 * 資料驗證功能單元測試
 * 測試 AuthManager 中的資料驗證和安全性檢查功能
 */

/**
 * 執行所有資料驗證測試
 */
function runDataValidationTests() {
  console.log('=== 開始執行資料驗證測試 ===');
  
  const testResults = [];
  
  // Email 格式驗證測試
  testResults.push(testEmailValidation());
  testResults.push(testEmailLocalPartValidation());
  testResults.push(testEmailDomainPartValidation());
  testResults.push(testDomainLabelValidation());
  
  // Role 驗證測試
  testResults.push(testRoleValidation());
  testResults.push(testRoleNormalization());
  testResults.push(testRoleValidationAndNormalization());
  
  // 工作表資料解析測試
  testResults.push(testSheetDataParsing());
  testResults.push(testDataRowValidation());
  testResults.push(testSecurityValidation());
  
  // 工作表結構驗證測試
  testResults.push(testSheetStructureValidation());
  testResults.push(testValidationStatistics());
  testResults.push(testValidationReport());
  
  // 統計測試結果
  const totalTests = testResults.length;
  const passedTests = testResults.filter(result => result.passed).length;
  const failedTests = totalTests - passedTests;
  
  console.log(`\n=== 資料驗證測試結果 ===`);
  console.log(`總測試數: ${totalTests}`);
  console.log(`通過: ${passedTests}`);
  console.log(`失敗: ${failedTests}`);
  console.log(`成功率: ${((passedTests / totalTests) * 100).toFixed(2)}%`);
  
  if (failedTests > 0) {
    console.log('\n失敗的測試:');
    testResults.filter(result => !result.passed).forEach(result => {
      console.log(`- ${result.testName}: ${result.error}`);
    });
  }
  
  return {
    totalTests,
    passedTests,
    failedTests,
    successRate: (passedTests / totalTests) * 100,
    results: testResults
  };
}

/**
 * 測試 Email 格式驗證
 */
function testEmailValidation() {
  const testName = 'Email 格式驗證測試';
  
  try {
    // 有效的 Email 地址
    const validEmails = [
      'user@example.com',
      'test.email@domain.org',
      'user+tag@example.co.uk',
      'firstname.lastname@company.com',
      'user123@test-domain.com',
      'a@b.co'
    ];
    
    // 無效的 Email 地址
    const invalidEmails = [
      '',
      null,
      undefined,
      'invalid-email',
      '@domain.com',
      'user@',
      'user@@domain.com',
      'user@domain',
      '.user@domain.com',
      'user.@domain.com',
      'user..name@domain.com',
      'user@domain..com',
      'user@-domain.com',
      'user@domain-.com',
      'user@domain.c',
      'user@domain.123',
      'a'.repeat(65) + '@domain.com', // 本地部分過長
      'user@' + 'a'.repeat(250) + '.com' // 域名部分過長
    ];
    
    // 測試有效 Email
    for (const email of validEmails) {
      if (!AuthManager._isValidEmail(email)) {
        throw new Error(`有效 Email 被錯誤拒絕: ${email}`);
      }
    }
    
    // 測試無效 Email
    for (const email of invalidEmails) {
      if (AuthManager._isValidEmail(email)) {
        throw new Error(`無效 Email 被錯誤接受: ${email}`);
      }
    }
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試 Email 本地部分驗證
 */
function testEmailLocalPartValidation() {
  const testName = 'Email 本地部分驗證測試';
  
  try {
    // 有效的本地部分
    const validLocalParts = [
      'user',
      'test.email',
      'user+tag',
      'firstname.lastname',
      'user123',
      'a'
    ];
    
    // 無效的本地部分
    const invalidLocalParts = [
      '',
      null,
      undefined,
      '.user',
      'user.',
      'user..name',
      'a'.repeat(65) // 超過 64 字元限制
    ];
    
    // 測試有效本地部分
    for (const localPart of validLocalParts) {
      if (!AuthManager._isValidEmailLocalPart(localPart)) {
        throw new Error(`有效本地部分被錯誤拒絕: ${localPart}`);
      }
    }
    
    // 測試無效本地部分
    for (const localPart of invalidLocalParts) {
      if (AuthManager._isValidEmailLocalPart(localPart)) {
        throw new Error(`無效本地部分被錯誤接受: ${localPart}`);
      }
    }
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試 Email 域名部分驗證
 */
function testEmailDomainPartValidation() {
  const testName = 'Email 域名部分驗證測試';
  
  try {
    // 有效的域名部分
    const validDomainParts = [
      'example.com',
      'test-domain.org',
      'sub.domain.co.uk',
      'a.b.co',
      'company-name.com'
    ];
    
    // 無效的域名部分
    const invalidDomainParts = [
      '',
      null,
      undefined,
      'domain',
      '.domain.com',
      'domain.com.',
      '-domain.com',
      'domain-.com',
      'domain..com',
      'domain.c',
      'domain.123',
      'a'.repeat(250) + '.com' // 超過 253 字元限制
    ];
    
    // 測試有效域名部分
    for (const domainPart of validDomainParts) {
      if (!AuthManager._isValidEmailDomainPart(domainPart)) {
        throw new Error(`有效域名部分被錯誤拒絕: ${domainPart}`);
      }
    }
    
    // 測試無效域名部分
    for (const domainPart of invalidDomainParts) {
      if (AuthManager._isValidEmailDomainPart(domainPart)) {
        throw new Error(`無效域名部分被錯誤接受: ${domainPart}`);
      }
    }
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試域名標籤驗證
 */
function testDomainLabelValidation() {
  const testName = '域名標籤驗證測試';
  
  try {
    // 有效的域名標籤
    const validLabels = [
      'example',
      'test-domain',
      'sub',
      'a',
      'company123'
    ];
    
    // 無效的域名標籤
    const invalidLabels = [
      '',
      null,
      undefined,
      '-example',
      'example-',
      'a'.repeat(64) // 超過 63 字元限制
    ];
    
    // 測試有效標籤
    for (const label of validLabels) {
      if (!AuthManager._isValidDomainLabel(label)) {
        throw new Error(`有效域名標籤被錯誤拒絕: ${label}`);
      }
    }
    
    // 測試無效標籤
    for (const label of invalidLabels) {
      if (AuthManager._isValidDomainLabel(label)) {
        throw new Error(`無效域名標籤被錯誤接受: ${label}`);
      }
    }
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試角色驗證
 */
function testRoleValidation() {
  const testName = '角色驗證測試';
  
  try {
    // 有效的角色
    const validRoles = [
      'requester',
      'developer',
      'operations',
      'REQUESTER',
      'Developer',
      'OPERATIONS'
    ];
    
    // 無效的角色
    const invalidRoles = [
      '',
      null,
      undefined,
      'admin',
      'user',
      'manager',
      'invalid-role',
      123,
      []
    ];
    
    // 測試有效角色
    for (const role of validRoles) {
      if (!AuthManager.isValidRole(role)) {
        throw new Error(`有效角色被錯誤拒絕: ${role}`);
      }
    }
    
    // 測試無效角色
    for (const role of invalidRoles) {
      if (AuthManager.isValidRole(role)) {
        throw new Error(`無效角色被錯誤接受: ${role}`);
      }
    }
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試角色正規化
 */
function testRoleNormalization() {
  const testName = '角色正規化測試';
  
  try {
    const testCases = [
      { input: 'requester', expected: 'requester' },
      { input: 'REQUESTER', expected: 'requester' },
      { input: 'Request', expected: 'requester' },
      { input: '需求單位', expected: 'requester' },
      { input: 'developer', expected: 'developer' },
      { input: 'DEVELOPER', expected: 'developer' },
      { input: 'dev', expected: 'developer' },
      { input: '開發單位', expected: 'developer' },
      { input: 'operations', expected: 'operations' },
      { input: 'OPERATIONS', expected: 'operations' },
      { input: 'ops', expected: 'operations' },
      { input: '維運單位', expected: 'operations' },
      { input: 'invalid', expected: null },
      { input: '', expected: null },
      { input: null, expected: null }
    ];
    
    for (const testCase of testCases) {
      const result = AuthManager.normalizeRole(testCase.input);
      if (result !== testCase.expected) {
        throw new Error(`角色正規化失敗: 輸入 "${testCase.input}"，期望 "${testCase.expected}"，實際 "${result}"`);
      }
    }
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試角色驗證和正規化
 */
function testRoleValidationAndNormalization() {
  const testName = '角色驗證和正規化測試';
  
  try {
    // 測試有效角色
    const validTestCases = [
      { input: 'requester', expectedRole: 'requester' },
      { input: 'DEVELOPER', expectedRole: 'developer' },
      { input: 'ops', expectedRole: 'operations' }
    ];
    
    for (const testCase of validTestCases) {
      const result = AuthManager.validateAndNormalizeRole(testCase.input);
      if (!result.isValid || result.normalizedRole !== testCase.expectedRole) {
        throw new Error(`有效角色驗證失敗: 輸入 "${testCase.input}"`);
      }
    }
    
    // 測試無效角色
    const invalidTestCases = ['', null, undefined, 'invalid', 123];
    
    for (const testCase of invalidTestCases) {
      const result = AuthManager.validateAndNormalizeRole(testCase);
      if (result.isValid) {
        throw new Error(`無效角色被錯誤接受: ${testCase}`);
      }
      if (!result.error) {
        throw new Error(`無效角色沒有錯誤訊息: ${testCase}`);
      }
    }
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試工作表資料解析
 */
function testSheetDataParsing() {
  const testName = '工作表資料解析測試';
  
  try {
    // 測試有效的工作表資料
    const validSheetData = [
      ['Email', 'Role', 'Description'],
      ['user1@example.com', 'developer', '開發人員'],
      ['user2@example.com', 'operations', '維運人員'],
      ['user3@example.com', 'requester', '需求人員'],
      ['', '', ''], // 空行應該被跳過
      ['user4@example.com', 'DEVELOPER', ''] // 大寫角色應該被正規化
    ];
    
    const result = AuthManager._parseSheetData(validSheetData);
    
    if (!(result instanceof Map)) {
      throw new Error('解析結果不是 Map 物件');
    }
    
    if (result.size !== 4) {
      throw new Error(`期望 4 筆有效記錄，實際 ${result.size} 筆`);
    }
    
    if (result.get('user1@example.com') !== 'developer') {
      throw new Error('user1 角色不正確');
    }
    
    if (result.get('user4@example.com') !== 'developer') {
      throw new Error('user4 角色正規化失敗');
    }
    
    // 測試無效的工作表資料
    const invalidSheetData = [
      ['Email', 'Role'],
      ['invalid-email', 'developer'],
      ['user@example.com', 'invalid-role']
    ];
    
    const invalidResult = AuthManager._parseSheetData(invalidSheetData);
    if (invalidResult.size !== 0) {
      throw new Error('無效資料應該被過濾掉');
    }
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試資料行驗證
 */
function testDataRowValidation() {
  const testName = '資料行驗證測試';
  
  try {
    // 測試有效資料行
    const validRow = ['user@example.com', 'developer', '開發人員'];
    const validResult = AuthManager._validateDataRow(validRow, 2, 0, 1, 2);
    
    if (validResult.shouldSkip) {
      throw new Error('有效資料行被錯誤跳過');
    }
    
    if (validResult.email !== 'user@example.com') {
      throw new Error('Email 提取錯誤');
    }
    
    if (validResult.normalizedRole !== 'developer') {
      throw new Error('角色正規化錯誤');
    }
    
    // 測試無效資料行
    const invalidRows = [
      ['', 'developer', ''], // 空 Email
      ['user@example.com', '', ''], // 空角色
      ['invalid-email', 'developer', ''], // 無效 Email
      ['user@example.com', 'invalid-role', ''] // 無效角色
    ];
    
    for (const row of invalidRows) {
      const result = AuthManager._validateDataRow(row, 2, 0, 1, 2);
      if (!result.shouldSkip) {
        throw new Error(`無效資料行沒有被跳過: ${JSON.stringify(row)}`);
      }
    }
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試安全性驗證
 */
function testSecurityValidation() {
  const testName = '安全性驗證測試';
  
  try {
    // 測試正常資料
    const normalResult = AuthManager._performSecurityValidation('user@example.com', 'developer', 1);
    if (!normalResult.isValid) {
      throw new Error('正常資料被錯誤拒絕');
    }
    
    // 測試可疑字元
    const suspiciousEmails = [
      'user<script>@example.com',
      'user@example.com\'',
      'user"@example.com',
      'javascript:alert()@example.com'
    ];
    
    for (const email of suspiciousEmails) {
      const result = AuthManager._performSecurityValidation(email, 'developer', 1);
      if (result.isValid) {
        throw new Error(`可疑 Email 沒有被拒絕: ${email}`);
      }
    }
    
    // 測試過長的 Email
    const longEmail = 'a'.repeat(250) + '@example.com';
    const longResult = AuthManager._performSecurityValidation(longEmail, 'developer', 1);
    if (longResult.isValid) {
      throw new Error('過長的 Email 沒有被拒絕');
    }
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試工作表結構驗證
 */
function testSheetStructureValidation() {
  const testName = '工作表結構驗證測試';
  
  try {
    // 測試有效結構
    const validStructure = [
      ['Email', 'Role', 'Description'],
      ['user@example.com', 'developer', '開發人員']
    ];
    
    const validResult = AuthManager.validateSheetStructure(validStructure);
    if (!validResult.isValid) {
      throw new Error('有效結構被錯誤拒絕');
    }
    
    // 測試無效結構
    const invalidStructures = [
      null, // null 資料
      [], // 空陣列
      [['Email']], // 只有標題行
      [['Name', 'Age']], // 缺少必要欄位
      [['Email'], ['user@example.com']] // 缺少 Role 欄位
    ];
    
    for (const structure of invalidStructures) {
      const result = AuthManager.validateSheetStructure(structure);
      if (result.isValid) {
        throw new Error(`無效結構被錯誤接受: ${JSON.stringify(structure)}`);
      }
    }
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試驗證統計
 */
function testValidationStatistics() {
  const testName = '驗證統計測試';
  
  try {
    // 建立測試資料
    const rolesMap = new Map([
      ['user1@example.com', 'developer'],
      ['user2@example.com', 'developer'],
      ['user3@example.com', 'operations'],
      ['user4@company.org', 'requester']
    ]);
    
    const stats = AuthManager.getValidationStatistics(rolesMap);
    
    if (stats.totalUsers !== 4) {
      throw new Error(`總使用者數錯誤: 期望 4，實際 ${stats.totalUsers}`);
    }
    
    if (stats.roleDistribution.developer !== 2) {
      throw new Error(`開發人員數量錯誤: 期望 2，實際 ${stats.roleDistribution.developer}`);
    }
    
    if (stats.domainDistribution['example.com'] !== 3) {
      throw new Error(`example.com 域名數量錯誤: 期望 3，實際 ${stats.domainDistribution['example.com']}`);
    }
    
    if (!stats.validationSummary.includes('4 位使用者')) {
      throw new Error('驗證摘要格式錯誤');
    }
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試驗證報告
 */
function testValidationReport() {
  const testName = '驗證報告測試';
  
  try {
    const sheetData = [
      ['Email', 'Role', 'Description'],
      ['user@example.com', 'developer', '開發人員']
    ];
    
    const rolesMap = new Map([['user@example.com', 'developer']]);
    
    const report = AuthManager.generateValidationReport(sheetData, rolesMap);
    
    if (!report.timestamp) {
      throw new Error('報告缺少時間戳記');
    }
    
    if (!report.sheetStructure) {
      throw new Error('報告缺少工作表結構資訊');
    }
    
    if (!report.statistics) {
      throw new Error('報告缺少統計資訊');
    }
    
    if (!Array.isArray(report.recommendations)) {
      throw new Error('報告缺少建議清單');
    }
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 執行單一測試的輔助函數
 */
function runSingleDataValidationTest(testName) {
  const testFunctions = {
    'email': testEmailValidation,
    'emailLocal': testEmailLocalPartValidation,
    'emailDomain': testEmailDomainPartValidation,
    'domainLabel': testDomainLabelValidation,
    'role': testRoleValidation,
    'roleNormalization': testRoleNormalization,
    'roleValidationAndNormalization': testRoleValidationAndNormalization,
    'sheetParsing': testSheetDataParsing,
    'dataRowValidation': testDataRowValidation,
    'securityValidation': testSecurityValidation,
    'sheetStructure': testSheetStructureValidation,
    'validationStatistics': testValidationStatistics,
    'validationReport': testValidationReport
  };
  
  const testFunction = testFunctions[testName];
  if (!testFunction) {
    console.log(`找不到測試: ${testName}`);
    console.log(`可用的測試: ${Object.keys(testFunctions).join(', ')}`);
    return;
  }
  
  console.log(`執行測試: ${testName}`);
  const result = testFunction();
  console.log(`結果: ${result.passed ? '通過' : '失敗'}`);
  if (!result.passed) {
    console.log(`錯誤: ${result.error}`);
  }
  
  return result;
}