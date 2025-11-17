/**
 * Google Sheet 角色讀取功能整合測試
 * 測試 AuthManager 從 Google Sheet 讀取角色資料的功能
 */

/**
 * 測試 _loadRolesFromSheet 方法
 */
function testLoadRolesFromSheet() {
  console.log('=== 測試 _loadRolesFromSheet 方法 ===');
  
  // 測試 1: ROLE_SHEET_ID 未設定的情況
  console.log('測試 1: ROLE_SHEET_ID 未設定');
  const originalSheetId = PropertiesService.getScriptProperties().getProperty('ROLE_SHEET_ID');
  PropertiesService.getScriptProperties().deleteProperty('ROLE_SHEET_ID');
  
  const result1 = AuthManager._loadRolesFromSheet();
  console.log('結果:', result1 === null ? '正確返回 null' : '錯誤：應該返回 null');
  
  // 恢復原始設定
  if (originalSheetId) {
    PropertiesService.getScriptProperties().setProperty('ROLE_SHEET_ID', originalSheetId);
  }
  
  // 測試 2: 無效的 Sheet ID 格式
  console.log('\n測試 2: 無效的 Sheet ID 格式');
  PropertiesService.getScriptProperties().setProperty('ROLE_SHEET_ID', 'invalid-id');
  
  const result2 = AuthManager._loadRolesFromSheet();
  console.log('結果:', result2 === null ? '正確返回 null' : '錯誤：應該返回 null');
  
  // 測試 3: 不存在的 Sheet ID
  console.log('\n測試 3: 不存在的 Sheet ID');
  PropertiesService.getScriptProperties().setProperty('ROLE_SHEET_ID', '1234567890abcdefghijklmnopqrstuvwxyz123456');
  
  const result3 = AuthManager._loadRolesFromSheet();
  console.log('結果:', result3 === null ? '正確返回 null' : '錯誤：應該返回 null');
  
  // 恢復原始設定
  if (originalSheetId) {
    PropertiesService.getScriptProperties().setProperty('ROLE_SHEET_ID', originalSheetId);
  } else {
    PropertiesService.getScriptProperties().deleteProperty('ROLE_SHEET_ID');
  }
  
  console.log('=== _loadRolesFromSheet 測試完成 ===\n');
}

/**
 * 測試 _parseSheetData 方法
 */
function testParseSheetData() {
  console.log('=== 測試 _parseSheetData 方法 ===');
  
  // 測試 1: 正常資料
  console.log('測試 1: 正常資料解析');
  const normalData = [
    ['Email', 'Role', 'Description'],
    ['user1@company.com', 'developer', '開發人員'],
    ['user2@company.com', 'operations', '維運人員'],
    ['user3@company.com', 'requester', '需求人員']
  ];
  
  const result1 = AuthManager._parseSheetData(normalData);
  console.log('解析結果大小:', result1.size);
  console.log('user1@company.com 角色:', result1.get('user1@company.com'));
  console.log('user2@company.com 角色:', result1.get('user2@company.com'));
  console.log('user3@company.com 角色:', result1.get('user3@company.com'));
  
  // 測試 2: 空資料
  console.log('\n測試 2: 空資料');
  const emptyData = [['Email', 'Role', 'Description']];
  const result2 = AuthManager._parseSheetData(emptyData);
  console.log('空資料解析結果大小:', result2.size);
  
  // 測試 3: 無效的 Email 格式
  console.log('\n測試 3: 包含無效 Email 的資料');
  const invalidEmailData = [
    ['Email', 'Role', 'Description'],
    ['valid@company.com', 'developer', '有效使用者'],
    ['invalid-email', 'operations', '無效 Email'],
    ['', 'requester', '空 Email'],
    ['another@valid.com', 'developer', '另一個有效使用者']
  ];
  
  const result3 = AuthManager._parseSheetData(invalidEmailData);
  console.log('包含無效 Email 的資料解析結果大小:', result3.size);
  console.log('應該只有 2 筆有效記錄');
  
  // 測試 4: 無效的角色
  console.log('\n測試 4: 包含無效角色的資料');
  const invalidRoleData = [
    ['Email', 'Role', 'Description'],
    ['user1@company.com', 'developer', '有效角色'],
    ['user2@company.com', 'invalid_role', '無效角色'],
    ['user3@company.com', 'admin', '不存在的角色'],
    ['user4@company.com', 'operations', '有效角色']
  ];
  
  const result4 = AuthManager._parseSheetData(invalidRoleData);
  console.log('包含無效角色的資料解析結果大小:', result4.size);
  console.log('應該只有 2 筆有效記錄');
  
  // 測試 5: 重複的 Email
  console.log('\n測試 5: 重複的 Email');
  const duplicateEmailData = [
    ['Email', 'Role', 'Description'],
    ['user@company.com', 'developer', '第一次設定'],
    ['user@company.com', 'operations', '第二次設定（應該覆蓋第一次）'],
    ['other@company.com', 'requester', '其他使用者']
  ];
  
  const result5 = AuthManager._parseSheetData(duplicateEmailData);
  console.log('重複 Email 資料解析結果大小:', result5.size);
  console.log('user@company.com 最終角色:', result5.get('user@company.com'));
  console.log('應該是 operations（最後一次設定）');
  
  // 測試 6: 缺少必要欄位
  console.log('\n測試 6: 缺少必要欄位');
  const missingColumnsData = [
    ['Name', 'Department', 'Description'],
    ['John Doe', 'IT', '員工']
  ];
  
  const result6 = AuthManager._parseSheetData(missingColumnsData);
  console.log('缺少必要欄位的資料解析結果大小:', result6.size);
  console.log('應該是 0（因為找不到 Email 和 Role 欄位）');
  
  console.log('=== _parseSheetData 測試完成 ===\n');
}

/**
 * 測試輔助方法
 */
function testHelperMethods() {
  console.log('=== 測試輔助方法 ===');
  
  // 測試 _isValidSheetId
  console.log('測試 _isValidSheetId:');
  console.log('有效 ID:', AuthManager._isValidSheetId('1234567890abcdefghijklmnopqrstuvwxyz123456'));
  console.log('無效 ID (太短):', AuthManager._isValidSheetId('123'));
  console.log('無效 ID (null):', AuthManager._isValidSheetId(null));
  console.log('無效 ID (空字串):', AuthManager._isValidSheetId(''));
  
  // 測試 _isValidEmail
  console.log('\n測試 _isValidEmail:');
  console.log('有效 Email:', AuthManager._isValidEmail('user@company.com'));
  console.log('無效 Email (無@):', AuthManager._isValidEmail('usercompany.com'));
  console.log('無效 Email (無域名):', AuthManager._isValidEmail('user@'));
  console.log('無效 Email (空字串):', AuthManager._isValidEmail(''));
  console.log('無效 Email (null):', AuthManager._isValidEmail(null));
  
  // 測試 _findColumnIndex
  console.log('\n測試 _findColumnIndex:');
  const headers = ['Name', 'Email', 'Role', 'Department'];
  console.log('尋找 Email 欄位:', AuthManager._findColumnIndex(headers, ['Email', 'email', 'EMAIL']));
  console.log('尋找 Role 欄位:', AuthManager._findColumnIndex(headers, ['Role', 'role', 'ROLE']));
  console.log('尋找不存在的欄位:', AuthManager._findColumnIndex(headers, ['NotFound']));
  
  console.log('=== 輔助方法測試完成 ===\n');
}

/**
 * 測試 getUserRole 方法的整合功能
 */
function testGetUserRoleIntegration() {
  console.log('=== 測試 getUserRole 整合功能 ===');
  
  // 清除快取以確保測試的準確性
  AuthManager._clearRolesCache();
  
  // 測試 1: 無效的 Email
  console.log('測試 1: 無效的 Email');
  const result1 = AuthManager.getUserRole('');
  console.log('空 Email 結果:', result1);
  
  const result2 = AuthManager.getUserRole('invalid-email');
  console.log('無效格式 Email 結果:', result2);
  
  const result3 = AuthManager.getUserRole(null);
  console.log('null Email 結果:', result3);
  
  // 測試 2: 不存在的使用者（應該返回預設角色）
  console.log('\n測試 2: 不存在的使用者');
  const result4 = AuthManager.getUserRole('nonexistent@company.com');
  console.log('不存在使用者的角色:', result4);
  console.log('應該是 requester（預設角色）');
  
  console.log('=== getUserRole 整合測試完成 ===\n');
}

/**
 * 測試錯誤處理機制
 */
function testErrorHandling() {
  console.log('=== 測試錯誤處理機制 ===');
  
  // 測試 _handleError 方法
  console.log('測試 _handleError 方法:');
  const testError = new Error('測試錯誤');
  AuthManager._handleError(testError, '測試上下文');
  console.log('錯誤已記錄到日誌');
  
  console.log('=== 錯誤處理測試完成 ===\n');
}

/**
 * 執行所有測試
 */
function runAllRoleSheetTests() {
  console.log('開始執行 Google Sheet 角色讀取功能測試...\n');
  
  try {
    testHelperMethods();
    testParseSheetData();
    testLoadRolesFromSheet();
    testGetUserRoleIntegration();
    testErrorHandling();
    
    console.log('✅ 所有測試執行完成');
    
  } catch (error) {
    console.log('❌ 測試執行過程中發生錯誤:', error.toString());
    console.log('錯誤堆疊:', error.stack);
  }
}

/**
 * 快速測試函數（供開發時使用）
 */
function quickTestRoleSheet() {
  console.log('=== 快速測試 Google Sheet 角色功能 ===');
  
  // 測試基本的解析功能
  const testData = [
    ['Email', 'Role', 'Description'],
    ['test@company.com', 'developer', '測試開發人員'],
    ['admin@company.com', 'operations', '測試管理員']
  ];
  
  const result = AuthManager._parseSheetData(testData);
  console.log('解析結果:', result);
  console.log('test@company.com 角色:', result.get('test@company.com'));
  console.log('admin@company.com 角色:', result.get('admin@company.com'));
  
  console.log('=== 快速測試完成 ===');
}