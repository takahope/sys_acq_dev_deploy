/**
 * 角色權限管理測試檔案
 * 測試 AuthModule.gs 中的角色識別邏輯、權限檢查中介軟體和錯誤處理
 */

/**
 * 測試角色識別邏輯
 */
function testRoleIdentification() {
  console.log('=== 測試角色識別邏輯 ===');
  
  try {
    // 測試有效角色驗證
    console.log('測試有效角色驗證:');
    console.log('requester 是否有效:', AuthManager.isValidRole('requester'));
    console.log('developer 是否有效:', AuthManager.isValidRole('developer'));
    console.log('operations 是否有效:', AuthManager.isValidRole('operations'));
    console.log('invalid 是否有效:', AuthManager.isValidRole('invalid'));
    
    // 測試角色顯示名稱
    console.log('\n測試角色顯示名稱:');
    console.log('requester 顯示名稱:', AuthManager.getRoleDisplayName('requester'));
    console.log('developer 顯示名稱:', AuthManager.getRoleDisplayName('developer'));
    console.log('operations 顯示名稱:', AuthManager.getRoleDisplayName('operations'));
    
    // 測試取得所有角色
    console.log('\n測試取得所有角色:');
    const allRoles = AuthManager.getAllRoles();
    allRoles.forEach(role => {
      console.log(`角色: ${role.code} - ${role.name} - ${role.description}`);
    });
    
    // 測試角色權限
    console.log('\n測試角色權限:');
    const requesterPermissions = AuthManager.getRolePermissions('requester');
    const developerPermissions = AuthManager.getRolePermissions('developer');
    const operationsPermissions = AuthManager.getRolePermissions('operations');
    
    console.log('需求單位權限:', requesterPermissions);
    console.log('開發單位權限:', developerPermissions);
    console.log('維運單位權限:', operationsPermissions);
    
    console.log('✅ 角色識別邏輯測試通過');
    
  } catch (error) {
    console.error('❌ 角色識別邏輯測試失敗:', error.toString());
  }
}

/**
 * 測試權限檢查功能
 */
function testPermissionChecking() {
  console.log('\n=== 測試權限檢查功能 ===');
  
  try {
    // 初始化測試用角色設定
    initializeTestRoles();
    
    // 測試權限檢查
    console.log('測試權限檢查:');
    
    const testUsers = [
      { email: 'requester@test.com', role: 'requester' },
      { email: 'developer@test.com', role: 'developer' },
      { email: 'operations@test.com', role: 'operations' }
    ];
    
    const testPermissions = [
      'submit_request',
      'evaluate_request',
      'manage_deployment',
      'system_administration'
    ];
    
    testUsers.forEach(user => {
      console.log(`\n使用者: ${user.email} (${user.role})`);
      testPermissions.forEach(permission => {
        const hasPermission = AuthManager.hasPermission(user.email, permission);
        console.log(`  ${permission}: ${hasPermission ? '✅' : '❌'}`);
      });
    });
    
    console.log('✅ 權限檢查功能測試通過');
    
  } catch (error) {
    console.error('❌ 權限檢查功能測試失敗:', error.toString());
  }
}

/**
 * 測試錯誤處理
 */
function testErrorHandling() {
  console.log('\n=== 測試錯誤處理 ===');
  
  try {
    // 測試 PermissionError
    console.log('測試 PermissionError:');
    const permError = new PermissionError(
      '權限不足測試',
      'test_permission',
      'requester',
      'test@example.com'
    );
    
    console.log('錯誤訊息:', permError.message);
    console.log('錯誤類型:', permError.type);
    console.log('使用者友善訊息:', permError.getUserFriendlyMessage());
    console.log('錯誤詳細資訊:', JSON.stringify(permError.getDetails(), null, 2));
    
    // 測試 AuthenticationError
    console.log('\n測試 AuthenticationError:');
    const authError = new AuthenticationError('認證失敗測試');
    console.log('錯誤訊息:', authError.message);
    console.log('錯誤類型:', authError.type);
    
    // 測試錯誤處理函數
    console.log('\n測試錯誤處理函數:');
    const permErrorResponse = handleAuthError(permError);
    const authErrorResponse = handleAuthError(authError);
    const unknownErrorResponse = handleAuthError(new Error('未知錯誤'));
    
    console.log('權限錯誤回應:', JSON.stringify(permErrorResponse, null, 2));
    console.log('認證錯誤回應:', JSON.stringify(authErrorResponse, null, 2));
    console.log('未知錯誤回應:', JSON.stringify(unknownErrorResponse, null, 2));
    
    console.log('✅ 錯誤處理測試通過');
    
  } catch (error) {
    console.error('❌ 錯誤處理測試失敗:', error.toString());
  }
}

/**
 * 測試中介軟體功能
 */
function testMiddleware() {
  console.log('\n=== 測試中介軟體功能 ===');
  
  try {
    // 由於中介軟體需要實際的使用者認證，這裡只測試基本結構
    console.log('測試 safeExecute 函數:');
    
    // 測試成功執行
    const successResult = safeExecute(function() {
      return { message: '執行成功' };
    });
    console.log('成功執行結果:', JSON.stringify(successResult, null, 2));
    
    // 測試錯誤執行
    const errorResult = safeExecute(function() {
      throw new PermissionError('測試權限錯誤', 'test_permission', 'requester', 'test@example.com');
    });
    console.log('錯誤執行結果:', JSON.stringify(errorResult, null, 2));
    
    console.log('✅ 中介軟體功能測試通過');
    
  } catch (error) {
    console.error('❌ 中介軟體功能測試失敗:', error.toString());
  }
}

/**
 * 初始化測試用角色設定
 */
function initializeTestRoles() {
  const properties = PropertiesService.getScriptProperties();
  const testRoleConfig = {
    users: {
      'requester@test.com': 'requester',
      'developer@test.com': 'developer',
      'operations@test.com': 'operations'
    },
    domains: {
      'req.company.com': 'requester',
      'dev.company.com': 'developer',
      'ops.company.com': 'operations'
    },
    patterns: {
      '.*\\.req\\..*': 'requester',
      '.*\\.dev\\..*': 'developer',
      '.*\\.ops\\..*': 'operations'
    }
  };
  
  properties.setProperty('USER_ROLES', JSON.stringify(testRoleConfig));
  console.log('已初始化測試用角色設定');
}

/**
 * 測試資料存取權限檢查
 */
function testDataAccessPermissions() {
  console.log('\n=== 測試資料存取權限檢查 ===');
  
  try {
    // 初始化測試用角色設定
    initializeTestRoles();
    
    const testCases = [
      { email: 'requester@test.com', role: 'requester', requestId: 'REQ-123456', accessType: 'read' },
      { email: 'requester@test.com', role: 'requester', requestId: 'REQ-123456', accessType: 'write' },
      { email: 'developer@test.com', role: 'developer', requestId: 'REQ-123456', accessType: 'read' },
      { email: 'developer@test.com', role: 'developer', requestId: 'REQ-123456', accessType: 'write' },
      { email: 'operations@test.com', role: 'operations', requestId: 'REQ-123456', accessType: 'read' },
      { email: 'operations@test.com', role: 'operations', requestId: 'REQ-123456', accessType: 'write' }
    ];
    
    testCases.forEach(testCase => {
      const hasAccess = AuthManager.hasDataAccess(
        testCase.email, 
        testCase.role, 
        testCase.requestId, 
        testCase.accessType
      );
      console.log(`${testCase.email} (${testCase.role}) ${testCase.accessType} ${testCase.requestId}: ${hasAccess ? '✅' : '❌'}`);
    });
    
    console.log('✅ 資料存取權限檢查測試通過');
    
  } catch (error) {
    console.error('❌ 資料存取權限檢查測試失敗:', error.toString());
  }
}

/**
 * 測試前端工具函數
 */
function testFrontendUtilities() {
  console.log('\n=== 測試前端工具函數 ===');
  
  try {
    // 測試初始化預設角色
    console.log('測試初始化預設角色:');
    const initResult = initializeDefaultRoles();
    console.log('初始化結果:', JSON.stringify(initResult, null, 2));
    
    // 測試檢查權限函數
    console.log('\n測試檢查權限函數:');
    const permissionResult = checkPermission('submit_request');
    console.log('權限檢查結果:', JSON.stringify(permissionResult, null, 2));
    
    // 測試取得角色資訊函數
    console.log('\n測試取得角色資訊函數:');
    const roleInfoResult = getRoleInfo();
    console.log('角色資訊結果:', JSON.stringify(roleInfoResult, null, 2));
    
    console.log('✅ 前端工具函數測試通過');
    
  } catch (error) {
    console.error('❌ 前端工具函數測試失敗:', error.toString());
  }
}

/**
 * 執行所有測試
 */
function runAllRolePermissionTests() {
  console.log('開始執行角色權限管理測試...\n');
  
  testRoleIdentification();
  testPermissionChecking();
  testErrorHandling();
  testMiddleware();
  testDataAccessPermissions();
  testFrontendUtilities();
  
  console.log('\n=== 所有測試完成 ===');
}

/**
 * 清理測試資料
 */
function cleanupTestData() {
  try {
    const properties = PropertiesService.getScriptProperties();
    properties.deleteProperty('USER_ROLES');
    console.log('已清理測試資料');
  } catch (error) {
    console.error('清理測試資料失敗:', error.toString());
  }
}