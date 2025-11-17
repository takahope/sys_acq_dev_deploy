/**
 * 簡化的資料驗證測試
 * 直接在 Google Apps Script 環境中執行
 */

function testDataValidationFeatures() {
  console.log('=== 開始測試資料驗證功能 ===');
  
  let passedTests = 0;
  let totalTests = 0;
  
  // 測試 1: Email 格式驗證
  totalTests++;
  try {
    // 測試有效 Email
    if (!AuthManager._isValidEmail('user@example.com')) {
      throw new Error('有效 Email 被拒絕');
    }
    
    // 測試無效 Email
    if (AuthManager._isValidEmail('invalid-email')) {
      throw new Error('無效 Email 被接受');
    }
    
    if (AuthManager._isValidEmail('user@')) {
      throw new Error('不完整 Email 被接受');
    }
    
    console.log('✓ Email 格式驗證測試通過');
    passedTests++;
  } catch (error) {
    console.log('✗ Email 格式驗證測試失敗:', error.message);
  }
  
  // 測試 2: 角色驗證
  totalTests++;
  try {
    // 測試有效角色
    if (!AuthManager.isValidRole('developer')) {
      throw new Error('有效角色被拒絕');
    }
    
    if (!AuthManager.isValidRole('OPERATIONS')) {
      throw new Error('大寫角色被拒絕');
    }
    
    // 測試無效角色
    if (AuthManager.isValidRole('admin')) {
      throw new Error('無效角色被接受');
    }
    
    if (AuthManager.isValidRole('')) {
      throw new Error('空角色被接受');
    }
    
    console.log('✓ 角色驗證測試通過');
    passedTests++;
  } catch (error) {
    console.log('✗ 角色驗證測試失敗:', error.message);
  }
  
  // 測試 3: 角色正規化
  totalTests++;
  try {
    if (AuthManager.normalizeRole('DEVELOPER') !== 'developer') {
      throw new Error('大寫角色正規化失敗');
    }
    
    if (AuthManager.normalizeRole('dev') !== 'developer') {
      throw new Error('縮寫角色正規化失敗');
    }
    
    if (AuthManager.normalizeRole('開發單位') !== 'developer') {
      throw new Error('中文角色正規化失敗');
    }
    
    if (AuthManager.normalizeRole('invalid') !== null) {
      throw new Error('無效角色應該返回 null');
    }
    
    console.log('✓ 角色正規化測試通過');
    passedTests++;
  } catch (error) {
    console.log('✗ 角色正規化測試失敗:', error.message);
  }
  
  // 測試 4: 角色驗證和正規化
  totalTests++;
  try {
    const result1 = AuthManager.validateAndNormalizeRole('DEVELOPER');
    if (!result1.isValid || result1.normalizedRole !== 'developer') {
      throw new Error('有效角色驗證失敗');
    }
    
    const result2 = AuthManager.validateAndNormalizeRole('invalid');
    if (result2.isValid || !result2.error) {
      throw new Error('無效角色應該返回錯誤');
    }
    
    console.log('✓ 角色驗證和正規化測試通過');
    passedTests++;
  } catch (error) {
    console.log('✗ 角色驗證和正規化測試失敗:', error.message);
  }
  
  // 測試 5: 工作表結構驗證
  totalTests++;
  try {
    const validStructure = [
      ['Email', 'Role', 'Description'],
      ['user@example.com', 'developer', '開發人員']
    ];
    
    const result1 = AuthManager.validateSheetStructure(validStructure);
    if (!result1.isValid) {
      throw new Error('有效結構被拒絕');
    }
    
    const invalidStructure = [['Name', 'Age']];
    const result2 = AuthManager.validateSheetStructure(invalidStructure);
    if (result2.isValid) {
      throw new Error('無效結構被接受');
    }
    
    console.log('✓ 工作表結構驗證測試通過');
    passedTests++;
  } catch (error) {
    console.log('✗ 工作表結構驗證測試失敗:', error.message);
  }
  
  // 測試 6: 資料行驗證
  totalTests++;
  try {
    const validRow = ['user@example.com', 'developer', '開發人員'];
    const result1 = AuthManager._validateDataRow(validRow, 2, 0, 1, 2);
    if (result1.shouldSkip) {
      throw new Error('有效資料行被跳過');
    }
    
    const invalidRow = ['invalid-email', 'developer', ''];
    const result2 = AuthManager._validateDataRow(invalidRow, 2, 0, 1, 2);
    if (!result2.shouldSkip) {
      throw new Error('無效資料行沒有被跳過');
    }
    
    console.log('✓ 資料行驗證測試通過');
    passedTests++;
  } catch (error) {
    console.log('✗ 資料行驗證測試失敗:', error.message);
  }
  
  // 測試 7: 安全性驗證
  totalTests++;
  try {
    const normalResult = AuthManager._performSecurityValidation('user@example.com', 'developer', 1);
    if (!normalResult.isValid) {
      throw new Error('正常資料被拒絕');
    }
    
    const suspiciousResult = AuthManager._performSecurityValidation('user<script>@example.com', 'developer', 1);
    if (suspiciousResult.isValid) {
      throw new Error('可疑資料沒有被拒絕');
    }
    
    console.log('✓ 安全性驗證測試通過');
    passedTests++;
  } catch (error) {
    console.log('✗ 安全性驗證測試失敗:', error.message);
  }
  
  // 測試 8: 工作表資料解析
  totalTests++;
  try {
    const sheetData = [
      ['Email', 'Role', 'Description'],
      ['user1@example.com', 'developer', '開發人員'],
      ['user2@example.com', 'OPERATIONS', '維運人員'],
      ['', '', ''], // 空行
      ['invalid-email', 'developer', ''], // 無效 Email
      ['user3@example.com', 'invalid-role', ''] // 無效角色
    ];
    
    const result = AuthManager._parseSheetData(sheetData);
    
    if (!(result instanceof Map)) {
      throw new Error('解析結果不是 Map');
    }
    
    if (result.size !== 2) {
      throw new Error(`期望 2 筆有效記錄，實際 ${result.size} 筆`);
    }
    
    if (result.get('user2@example.com') !== 'operations') {
      throw new Error('角色正規化失敗');
    }
    
    console.log('✓ 工作表資料解析測試通過');
    passedTests++;
  } catch (error) {
    console.log('✗ 工作表資料解析測試失敗:', error.message);
  }
  
  // 測試結果摘要
  console.log('\n=== 測試結果摘要 ===');
  console.log(`總測試數: ${totalTests}`);
  console.log(`通過: ${passedTests}`);
  console.log(`失敗: ${totalTests - passedTests}`);
  console.log(`成功率: ${((passedTests / totalTests) * 100).toFixed(2)}%`);
  
  if (passedTests === totalTests) {
    console.log('🎉 所有資料驗證功能測試通過！');
  } else {
    console.log('⚠️ 部分測試失敗，請檢查實作');
  }
  
  return {
    totalTests,
    passedTests,
    failedTests: totalTests - passedTests,
    successRate: (passedTests / totalTests) * 100
  };
}

/**
 * 測試特定的驗證功能
 */
function testSpecificValidation() {
  console.log('=== 測試特定驗證功能 ===');
  
  // 測試 Email 本地部分驗證
  console.log('\n測試 Email 本地部分驗證:');
  const localParts = ['user', 'test.email', '.invalid', 'user.', 'user..name'];
  localParts.forEach(part => {
    const isValid = AuthManager._isValidEmailLocalPart(part);
    console.log(`  ${part}: ${isValid ? '有效' : '無效'}`);
  });
  
  // 測試 Email 域名部分驗證
  console.log('\n測試 Email 域名部分驗證:');
  const domainParts = ['example.com', 'test-domain.org', '.invalid.com', 'domain.c', 'sub.domain.co.uk'];
  domainParts.forEach(part => {
    const isValid = AuthManager._isValidEmailDomainPart(part);
    console.log(`  ${part}: ${isValid ? '有效' : '無效'}`);
  });
  
  // 測試域名標籤驗證
  console.log('\n測試域名標籤驗證:');
  const labels = ['example', 'test-domain', '-invalid', 'valid123', 'a'.repeat(64)];
  labels.forEach(label => {
    const isValid = AuthManager._isValidDomainLabel(label);
    console.log(`  ${label.length > 20 ? label.substring(0, 20) + '...' : label}: ${isValid ? '有效' : '無效'}`);
  });
}

/**
 * 展示驗證統計功能
 */
function demonstrateValidationStatistics() {
  console.log('=== 展示驗證統計功能 ===');
  
  // 建立測試資料
  const rolesMap = new Map([
    ['user1@example.com', 'developer'],
    ['user2@example.com', 'developer'],
    ['user3@company.org', 'operations'],
    ['user4@company.org', 'requester'],
    ['admin@example.com', 'operations']
  ]);
  
  const stats = AuthManager.getValidationStatistics(rolesMap);
  
  console.log('統計結果:');
  console.log(`  總使用者數: ${stats.totalUsers}`);
  console.log('  角色分布:');
  Object.entries(stats.roleDistribution).forEach(([role, count]) => {
    console.log(`    ${AuthManager.getRoleDisplayName(role)}: ${count}`);
  });
  console.log('  域名分布:');
  Object.entries(stats.domainDistribution).forEach(([domain, count]) => {
    console.log(`    ${domain}: ${count}`);
  });
  console.log(`  摘要: ${stats.validationSummary}`);
}

/**
 * 展示驗證報告功能
 */
function demonstrateValidationReport() {
  console.log('=== 展示驗證報告功能 ===');
  
  const sheetData = [
    ['Email', 'Role', 'Description'],
    ['user1@example.com', 'developer', '開發人員'],
    ['user2@company.org', 'operations', '維運人員']
  ];
  
  const rolesMap = new Map([
    ['user1@example.com', 'developer'],
    ['user2@company.org', 'operations']
  ]);
  
  const report = AuthManager.generateValidationReport(sheetData, rolesMap);
  
  console.log('驗證報告:');
  console.log(`  時間戳記: ${report.timestamp}`);
  console.log(`  工作表結構有效: ${report.sheetStructure.isValid}`);
  console.log(`  總使用者數: ${report.statistics.totalUsers}`);
  console.log('  建議:');
  report.recommendations.forEach((rec, index) => {
    console.log(`    ${index + 1}. ${rec}`);
  });
}