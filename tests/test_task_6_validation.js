/**
 * 任務 6 - 資料驗證和安全性檢查 - 整合測試
 * 驗證所有新增的資料驗證功能是否正常運作
 */

/**
 * 執行任務 6 的完整測試
 */
function runTask6ValidationTests() {
  console.log('=== 任務 6 - 資料驗證和安全性檢查測試 ===');
  
  const testResults = [];
  
  // 1. Email 格式驗證測試
  testResults.push(testEnhancedEmailValidation());
  
  // 2. Role 值有效性檢查測試
  testResults.push(testEnhancedRoleValidation());
  
  // 3. 無效資料行過濾機制測試
  testResults.push(testInvalidDataRowFiltering());
  
  // 4. 安全性檢查測試
  testResults.push(testSecurityValidation());
  
  // 5. 工作表結構驗證測試
  testResults.push(testSheetStructureValidation());
  
  // 6. 統計和報告功能測試
  testResults.push(testStatisticsAndReporting());
  
  // 7. 整合測試
  testResults.push(testCompleteDataValidationFlow());
  
  // 統計結果
  const totalTests = testResults.length;
  const passedTests = testResults.filter(result => result.passed).length;
  const failedTests = totalTests - passedTests;
  
  console.log('\n=== 任務 6 測試結果摘要 ===');
  console.log(`總測試數: ${totalTests}`);
  console.log(`通過: ${passedTests}`);
  console.log(`失敗: ${failedTests}`);
  console.log(`成功率: ${((passedTests / totalTests) * 100).toFixed(2)}%`);
  
  if (failedTests > 0) {
    console.log('\n失敗的測試:');
    testResults.filter(result => !result.passed).forEach(result => {
      console.log(`- ${result.testName}: ${result.error}`);
    });
  } else {
    console.log('\n🎉 任務 6 所有測試通過！資料驗證和安全性檢查功能實作完成。');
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
 * 測試增強的 Email 格式驗證
 */
function testEnhancedEmailValidation() {
  const testName = '增強的 Email 格式驗證';
  
  try {
    console.log('\n--- 測試增強的 Email 格式驗證 ---');
    
    // 測試有效的 Email 地址
    const validEmails = [
      'user@example.com',
      'test.email@domain.org',
      'user+tag@example.co.uk',
      'firstname.lastname@company.com',
      'user123@test-domain.com',
      'a@b.co',
      'user.name+tag@example-domain.com'
    ];
    
    console.log('測試有效 Email:');
    for (const email of validEmails) {
      if (!AuthManager._isValidEmail(email)) {
        throw new Error(`有效 Email 被錯誤拒絕: ${email}`);
      }
      console.log(`  ✓ ${email}`);
    }
    
    // 測試無效的 Email 地址
    const invalidEmails = [
      '',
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
      'user<script>@domain.com',
      'a'.repeat(65) + '@domain.com', // 本地部分過長
      'user@' + 'a'.repeat(250) + '.com' // 域名部分過長
    ];
    
    console.log('測試無效 Email:');
    for (const email of invalidEmails) {
      if (AuthManager._isValidEmail(email)) {
        throw new Error(`無效 Email 被錯誤接受: ${email}`);
      }
      console.log(`  ✓ 正確拒絕: ${email.length > 30 ? email.substring(0, 30) + '...' : email}`);
    }
    
    // 測試 Email 組件驗證
    console.log('測試 Email 組件驗證:');
    
    // 本地部分測試
    if (!AuthManager._isValidEmailLocalPart('user.name')) {
      throw new Error('有效本地部分被拒絕');
    }
    if (AuthManager._isValidEmailLocalPart('.invalid')) {
      throw new Error('無效本地部分被接受');
    }
    console.log('  ✓ 本地部分驗證正常');
    
    // 域名部分測試
    if (!AuthManager._isValidEmailDomainPart('example.com')) {
      throw new Error('有效域名部分被拒絕');
    }
    if (AuthManager._isValidEmailDomainPart('invalid')) {
      throw new Error('無效域名部分被接受');
    }
    console.log('  ✓ 域名部分驗證正常');
    
    // 域名標籤測試
    if (!AuthManager._isValidDomainLabel('example')) {
      throw new Error('有效域名標籤被拒絕');
    }
    if (AuthManager._isValidDomainLabel('-invalid')) {
      throw new Error('無效域名標籤被接受');
    }
    console.log('  ✓ 域名標籤驗證正常');
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試增強的角色驗證
 */
function testEnhancedRoleValidation() {
  const testName = '增強的角色驗證';
  
  try {
    console.log('\n--- 測試增強的角色驗證 ---');
    
    // 測試基本角色驗證
    const validRoles = ['requester', 'developer', 'operations', 'REQUESTER', 'Developer', 'OPERATIONS'];
    const invalidRoles = ['', null, undefined, 'admin', 'user', 'manager', 123, []];
    
    console.log('測試基本角色驗證:');
    for (const role of validRoles) {
      if (!AuthManager.isValidRole(role)) {
        throw new Error(`有效角色被錯誤拒絕: ${role}`);
      }
      console.log(`  ✓ ${role}`);
    }
    
    for (const role of invalidRoles) {
      if (AuthManager.isValidRole(role)) {
        throw new Error(`無效角色被錯誤接受: ${role}`);
      }
    }
    console.log('  ✓ 無效角色正確被拒絕');
    
    // 測試角色正規化
    console.log('測試角色正規化:');
    const normalizationTests = [
      { input: 'DEVELOPER', expected: 'developer' },
      { input: 'dev', expected: 'developer' },
      { input: '開發單位', expected: 'developer' },
      { input: 'ops', expected: 'operations' },
      { input: '維運單位', expected: 'operations' },
      { input: 'req', expected: 'requester' },
      { input: '需求單位', expected: 'requester' },
      { input: 'invalid', expected: null }
    ];
    
    for (const test of normalizationTests) {
      const result = AuthManager.normalizeRole(test.input);
      if (result !== test.expected) {
        throw new Error(`角色正規化失敗: ${test.input} -> 期望 ${test.expected}, 實際 ${result}`);
      }
      console.log(`  ✓ ${test.input} -> ${result || 'null'}`);
    }
    
    // 測試角色驗證和正規化組合
    console.log('測試角色驗證和正規化組合:');
    const validationTests = [
      { input: 'DEVELOPER', shouldBeValid: true, expectedRole: 'developer' },
      { input: 'invalid', shouldBeValid: false, expectedRole: null }
    ];
    
    for (const test of validationTests) {
      const result = AuthManager.validateAndNormalizeRole(test.input);
      if (result.isValid !== test.shouldBeValid) {
        throw new Error(`驗證結果錯誤: ${test.input}`);
      }
      if (test.shouldBeValid && result.normalizedRole !== test.expectedRole) {
        throw new Error(`正規化結果錯誤: ${test.input}`);
      }
      console.log(`  ✓ ${test.input} -> ${result.isValid ? result.normalizedRole : 'invalid'}`);
    }
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試無效資料行過濾機制
 */
function testInvalidDataRowFiltering() {
  const testName = '無效資料行過濾機制';
  
  try {
    console.log('\n--- 測試無效資料行過濾機制 ---');
    
    // 建立包含各種情況的測試資料
    const testSheetData = [
      ['Email', 'Role', 'Description'],
      ['user1@example.com', 'developer', '有效的開發人員'], // 有效
      ['user2@example.com', 'OPERATIONS', '有效的維運人員'], // 有效，需要正規化
      ['', 'developer', '空 Email'], // 無效：空 Email
      ['user3@example.com', '', '空角色'], // 無效：空角色
      ['invalid-email', 'developer', '無效 Email'], // 無效：Email 格式錯誤
      ['user4@example.com', 'invalid-role', '無效角色'], // 無效：角色不存在
      ['', '', ''], // 空行，應該被跳過
      ['user5@example.com', 'requester', '有效的需求人員'], // 有效
      ['user<script>@example.com', 'developer', '可疑 Email'], // 無效：安全性問題
      ['user6@example.com', 'dev', '縮寫角色'] // 有效，需要正規化
    ];
    
    console.log('解析測試資料...');
    const result = AuthManager._parseSheetData(testSheetData);
    
    // 驗證結果
    if (!(result instanceof Map)) {
      throw new Error('解析結果不是 Map 物件');
    }
    
    // 應該有 4 筆有效記錄
    const expectedValidRecords = 4;
    if (result.size !== expectedValidRecords) {
      throw new Error(`期望 ${expectedValidRecords} 筆有效記錄，實際 ${result.size} 筆`);
    }
    
    // 驗證具體的記錄
    const expectedRecords = [
      ['user1@example.com', 'developer'],
      ['user2@example.com', 'operations'], // 正規化後
      ['user5@example.com', 'requester'],
      ['user6@example.com', 'developer'] // 正規化後
    ];
    
    console.log('驗證解析結果:');
    for (const [email, expectedRole] of expectedRecords) {
      if (!result.has(email)) {
        throw new Error(`缺少預期的記錄: ${email}`);
      }
      if (result.get(email) !== expectedRole) {
        throw new Error(`角色不正確: ${email} 期望 ${expectedRole}, 實際 ${result.get(email)}`);
      }
      console.log(`  ✓ ${email} -> ${result.get(email)}`);
    }
    
    // 驗證無效記錄被正確過濾
    const invalidEmails = ['', 'invalid-email', 'user<script>@example.com'];
    for (const email of invalidEmails) {
      if (email && result.has(email)) {
        throw new Error(`無效記錄沒有被過濾: ${email}`);
      }
    }
    console.log('  ✓ 無效記錄正確被過濾');
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試安全性檢查
 */
function testSecurityValidation() {
  const testName = '安全性檢查';
  
  try {
    console.log('\n--- 測試安全性檢查 ---');
    
    // 測試正常資料
    const normalResult = AuthManager._performSecurityValidation('user@example.com', 'developer', 1);
    if (!normalResult.isValid) {
      throw new Error('正常資料被錯誤拒絕');
    }
    console.log('  ✓ 正常資料通過安全性檢查');
    
    // 測試可疑字元
    const suspiciousTests = [
      'user<script>@example.com',
      'user@example.com\'',
      'user"@example.com',
      'javascript:alert()@example.com',
      'data:text/html@example.com',
      'vbscript:msgbox@example.com'
    ];
    
    console.log('測試可疑字元檢測:');
    for (const email of suspiciousTests) {
      const result = AuthManager._performSecurityValidation(email, 'developer', 1);
      if (result.isValid) {
        throw new Error(`可疑 Email 沒有被拒絕: ${email}`);
      }
      console.log(`  ✓ 正確拒絕: ${email}`);
    }
    
    // 測試長度限制
    const longEmail = 'a'.repeat(250) + '@example.com';
    const longResult = AuthManager._performSecurityValidation(longEmail, 'developer', 1);
    if (longResult.isValid) {
      throw new Error('過長的 Email 沒有被拒絕');
    }
    console.log('  ✓ 正確拒絕過長的 Email');
    
    // 測試測試 Email 模式檢測（應該記錄警告但不拒絕）
    const testEmails = ['test@example.com', 'example@test.com', 'noreply@example.com'];
    console.log('測試 Email 模式檢測:');
    for (const email of testEmails) {
      const result = AuthManager._performSecurityValidation(email, 'developer', 1);
      // 這些應該通過驗證但會記錄警告
      if (!result.isValid) {
        throw new Error(`測試 Email 被錯誤拒絕: ${email}`);
      }
      console.log(`  ✓ ${email} (會記錄警告但允許通過)`);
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
  const testName = '工作表結構驗證';
  
  try {
    console.log('\n--- 測試工作表結構驗證 ---');
    
    // 測試有效結構
    const validStructures = [
      [
        ['Email', 'Role', 'Description'],
        ['user@example.com', 'developer', '開發人員']
      ],
      [
        ['email', 'role'], // 小寫標題
        ['user@example.com', 'developer']
      ],
      [
        ['EMAIL', 'ROLE', 'DESC'], // 大寫標題
        ['user@example.com', 'developer', '說明']
      ]
    ];
    
    console.log('測試有效結構:');
    for (let i = 0; i < validStructures.length; i++) {
      const result = AuthManager.validateSheetStructure(validStructures[i]);
      if (!result.isValid) {
        throw new Error(`有效結構 ${i + 1} 被錯誤拒絕: ${result.errors.join(', ')}`);
      }
      console.log(`  ✓ 有效結構 ${i + 1}`);
    }
    
    // 測試無效結構
    const invalidStructures = [
      { data: null, desc: 'null 資料' },
      { data: [], desc: '空陣列' },
      { data: [['Email']], desc: '只有標題行' },
      { data: [['Name', 'Age'], ['John', '30']], desc: '缺少必要欄位' },
      { data: [['Email'], ['user@example.com']], desc: '缺少 Role 欄位' }
    ];
    
    console.log('測試無效結構:');
    for (const test of invalidStructures) {
      const result = AuthManager.validateSheetStructure(test.data);
      if (result.isValid) {
        throw new Error(`無效結構被錯誤接受: ${test.desc}`);
      }
      console.log(`  ✓ 正確拒絕: ${test.desc}`);
    }
    
    // 測試欄位對應
    const mappingTest = [
      ['Email', 'Role', 'Description'],
      ['user@example.com', 'developer', '開發人員']
    ];
    
    const mappingResult = AuthManager.validateSheetStructure(mappingTest);
    if (mappingResult.columnMapping.email !== 0 || mappingResult.columnMapping.role !== 1) {
      throw new Error('欄位對應錯誤');
    }
    console.log('  ✓ 欄位對應正確');
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試統計和報告功能
 */
function testStatisticsAndReporting() {
  const testName = '統計和報告功能';
  
  try {
    console.log('\n--- 測試統計和報告功能 ---');
    
    // 建立測試資料
    const rolesMap = new Map([
      ['user1@example.com', 'developer'],
      ['user2@example.com', 'developer'],
      ['user3@company.org', 'operations'],
      ['user4@company.org', 'requester'],
      ['admin@example.com', 'operations']
    ]);
    
    // 測試統計功能
    console.log('測試統計功能:');
    const stats = AuthManager.getValidationStatistics(rolesMap);
    
    if (stats.totalUsers !== 5) {
      throw new Error(`總使用者數錯誤: 期望 5, 實際 ${stats.totalUsers}`);
    }
    
    if (stats.roleDistribution.developer !== 2) {
      throw new Error(`開發人員數量錯誤: 期望 2, 實際 ${stats.roleDistribution.developer}`);
    }
    
    if (stats.domainDistribution['example.com'] !== 2) {
      throw new Error(`example.com 域名數量錯誤: 期望 2, 實際 ${stats.domainDistribution['example.com']}`);
    }
    
    console.log(`  ✓ 總使用者數: ${stats.totalUsers}`);
    console.log(`  ✓ 角色分布: ${JSON.stringify(stats.roleDistribution)}`);
    console.log(`  ✓ 域名分布: ${JSON.stringify(stats.domainDistribution)}`);
    console.log(`  ✓ 摘要: ${stats.validationSummary}`);
    
    // 測試報告功能
    console.log('測試報告功能:');
    const sheetData = [
      ['Email', 'Role', 'Description'],
      ['user1@example.com', 'developer', '開發人員'],
      ['user2@company.org', 'operations', '維運人員']
    ];
    
    const report = AuthManager.generateValidationReport(sheetData, rolesMap);
    
    if (!report.timestamp) {
      throw new Error('報告缺少時間戳記');
    }
    
    if (!report.sheetStructure || !report.statistics || !Array.isArray(report.recommendations)) {
      throw new Error('報告結構不完整');
    }
    
    console.log(`  ✓ 報告時間戳記: ${report.timestamp}`);
    console.log(`  ✓ 工作表結構有效: ${report.sheetStructure.isValid}`);
    console.log(`  ✓ 建議數量: ${report.recommendations.length}`);
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 測試完整的資料驗證流程
 */
function testCompleteDataValidationFlow() {
  const testName = '完整資料驗證流程';
  
  try {
    console.log('\n--- 測試完整資料驗證流程 ---');
    
    // 建立包含各種情況的完整測試資料
    const completeTestData = [
      ['Email', 'Role', 'Description'],
      ['admin@company.com', 'operations', '系統管理員'],
      ['dev1@company.com', 'DEVELOPER', '前端開發'],
      ['dev2@company.com', 'dev', '後端開發'],
      ['ops@company.com', '維運單位', '維運工程師'],
      ['user@company.com', 'requester', '業務需求'],
      ['', 'developer', ''], // 無效：空 Email
      ['invalid-email', 'developer', ''], // 無效：Email 格式
      ['test@company.com', 'invalid', ''], // 無效：角色不存在
      ['user<script>@company.com', 'developer', ''], // 無效：安全性問題
      ['', '', ''], // 空行
      ['duplicate@company.com', 'developer', '第一次'],
      ['duplicate@company.com', 'operations', '重複 Email，應使用最新的']
    ];
    
    console.log('執行完整驗證流程...');
    
    // 1. 工作表結構驗證
    const structureResult = AuthManager.validateSheetStructure(completeTestData);
    if (!structureResult.isValid) {
      throw new Error(`工作表結構驗證失敗: ${structureResult.errors.join(', ')}`);
    }
    console.log('  ✓ 工作表結構驗證通過');
    
    // 2. 資料解析和驗證
    const rolesMap = AuthManager._parseSheetData(completeTestData);
    
    // 驗證解析結果
    const expectedValidUsers = 6; // 包括重複的 duplicate@company.com（使用最新值）
    if (rolesMap.size !== expectedValidUsers) {
      throw new Error(`解析結果錯誤: 期望 ${expectedValidUsers} 筆，實際 ${rolesMap.size} 筆`);
    }
    console.log(`  ✓ 資料解析完成，有效記錄: ${rolesMap.size} 筆`);
    
    // 3. 驗證具體記錄
    const expectedMappings = [
      ['admin@company.com', 'operations'],
      ['dev1@company.com', 'developer'], // 正規化
      ['dev2@company.com', 'developer'], // 正規化
      ['ops@company.com', 'operations'], // 正規化
      ['user@company.com', 'requester'],
      ['duplicate@company.com', 'operations'] // 最新值
    ];
    
    console.log('驗證具體記錄:');
    for (const [email, expectedRole] of expectedMappings) {
      if (!rolesMap.has(email)) {
        throw new Error(`缺少記錄: ${email}`);
      }
      if (rolesMap.get(email) !== expectedRole) {
        throw new Error(`角色錯誤: ${email} 期望 ${expectedRole}, 實際 ${rolesMap.get(email)}`);
      }
      console.log(`    ✓ ${email} -> ${rolesMap.get(email)}`);
    }
    
    // 4. 生成統計和報告
    const stats = AuthManager.getValidationStatistics(rolesMap);
    const report = AuthManager.generateValidationReport(completeTestData, rolesMap);
    
    console.log('  ✓ 統計資訊生成完成');
    console.log(`    - 總使用者: ${stats.totalUsers}`);
    console.log(`    - 開發人員: ${stats.roleDistribution.developer || 0}`);
    console.log(`    - 維運人員: ${stats.roleDistribution.operations || 0}`);
    console.log(`    - 需求人員: ${stats.roleDistribution.requester || 0}`);
    
    console.log('  ✓ 驗證報告生成完成');
    console.log(`    - 建議數量: ${report.recommendations.length}`);
    
    return { testName, passed: true };
    
  } catch (error) {
    return { testName, passed: false, error: error.message };
  }
}

/**
 * 執行單一測試
 */
function runSingleTask6Test(testName) {
  const testFunctions = {
    'email': testEnhancedEmailValidation,
    'role': testEnhancedRoleValidation,
    'filtering': testInvalidDataRowFiltering,
    'security': testSecurityValidation,
    'structure': testSheetStructureValidation,
    'statistics': testStatisticsAndReporting,
    'complete': testCompleteDataValidationFlow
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

/**
 * 展示資料驗證功能
 */
function demonstrateDataValidationFeatures() {
  console.log('=== 資料驗證功能展示 ===');
  
  // 展示 Email 驗證
  console.log('\n1. Email 格式驗證:');
  const emails = ['user@example.com', 'invalid-email', 'user<script>@domain.com'];
  emails.forEach(email => {
    const isValid = AuthManager._isValidEmail(email);
    console.log(`  ${email}: ${isValid ? '✓ 有效' : '✗ 無效'}`);
  });
  
  // 展示角色驗證和正規化
  console.log('\n2. 角色驗證和正規化:');
  const roles = ['developer', 'OPERATIONS', 'dev', '開發單位', 'invalid'];
  roles.forEach(role => {
    const validation = AuthManager.validateAndNormalizeRole(role);
    console.log(`  ${role}: ${validation.isValid ? `✓ ${validation.normalizedRole}` : `✗ ${validation.error}`}`);
  });
  
  // 展示完整資料處理
  console.log('\n3. 完整資料處理:');
  const sampleData = [
    ['Email', 'Role', 'Description'],
    ['user1@example.com', 'developer', '開發人員'],
    ['user2@example.com', 'OPERATIONS', '維運人員'],
    ['invalid-email', 'developer', '無效資料'],
    ['user3@example.com', 'req', '需求人員']
  ];
  
  const result = AuthManager._parseSheetData(sampleData);
  console.log(`  解析結果: ${result.size} 筆有效記錄`);
  for (const [email, role] of result) {
    console.log(`    ${email} -> ${role}`);
  }
}