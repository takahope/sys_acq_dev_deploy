/**
 * 角色權限管理示範腳本
 * 展示如何使用 AuthModule.gs 中的角色權限管理功能
 */

/**
 * 示範基本角色管理功能
 */
function demoBasicRoleManagement() {
  console.log('=== 角色權限管理功能示範 ===\n');
  
  try {
    // 1. 初始化預設角色設定
    console.log('1. 初始化預設角色設定');
    const initResult = initializeDefaultRoles();
    console.log('初始化結果:', initResult.success ? '成功' : '失敗');
    
    // 2. 取得所有可用角色
    console.log('\n2. 系統支援的角色:');
    const allRoles = AuthManager.getAllRoles();
    allRoles.forEach(role => {
      console.log(`   - ${role.name} (${role.code}): ${role.description}`);
    });
    
    // 3. 示範角色權限
    console.log('\n3. 各角色權限清單:');
    allRoles.forEach(role => {
      const permissions = AuthManager.getRolePermissions(role.code);
      console.log(`   ${role.name}:`);
      permissions.forEach(permission => {
        console.log(`     - ${permission}`);
      });
    });
    
    console.log('\n✅ 基本角色管理功能示範完成');
    
  } catch (error) {
    console.error('❌ 基本角色管理功能示範失敗:', error.toString());
  }
}

/**
 * 示範權限檢查功能
 */
function demoPermissionChecking() {
  console.log('\n=== 權限檢查功能示範 ===\n');
  
  try {
    // 設定測試用使用者
    const testUsers = [
      { email: 'alice@company.com', role: 'requester' },
      { email: 'bob@company.com', role: 'developer' },
      { email: 'charlie@company.com', role: 'operations' }
    ];
    
    // 設定使用者角色
    console.log('1. 設定測試使用者角色:');
    testUsers.forEach(user => {
      AuthManager.setUserRole(user.email, user.role);
      console.log(`   已設定 ${user.email} 為 ${AuthManager.getRoleDisplayName(user.role)}`);
    });
    
    // 測試權限檢查
    console.log('\n2. 權限檢查結果:');
    const testPermissions = [
      'submit_request',
      'evaluate_request', 
      'manage_deployment',
      'system_administration'
    ];
    
    testUsers.forEach(user => {
      console.log(`\n   ${user.email} (${AuthManager.getRoleDisplayName(user.role)}):`);
      testPermissions.forEach(permission => {
        const hasPermission = AuthManager.hasPermission(user.email, permission);
        const status = hasPermission ? '✅ 有權限' : '❌ 無權限';
        console.log(`     ${permission}: ${status}`);
      });
    });
    
    console.log('\n✅ 權限檢查功能示範完成');
    
  } catch (error) {
    console.error('❌ 權限檢查功能示範失敗:', error.toString());
  }
}

/**
 * 示範錯誤處理功能
 */
function demoErrorHandling() {
  console.log('\n=== 錯誤處理功能示範 ===\n');
  
  try {
    console.log('1. 示範權限不足錯誤:');
    
    // 創建權限錯誤
    const permissionError = new PermissionError(
      '您沒有權限執行此操作',
      'system_administration',
      'requester',
      'user@company.com'
    );
    
    console.log('   錯誤類型:', permissionError.type);
    console.log('   錯誤訊息:', permissionError.getUserFriendlyMessage());
    console.log('   錯誤詳細資訊:', JSON.stringify(permissionError.getDetails(), null, 4));
    
    console.log('\n2. 示範錯誤處理函數:');
    const errorResponse = handleAuthError(permissionError);
    console.log('   處理後的回應:', JSON.stringify(errorResponse, null, 4));
    
    console.log('\n3. 示範安全執行函數:');
    
    // 成功執行的例子
    const successResult = safeExecute(() => {
      return { message: '操作成功執行', data: { id: 123, name: '測試資料' } };
    });
    console.log('   成功執行結果:', JSON.stringify(successResult, null, 4));
    
    // 失敗執行的例子
    const failureResult = safeExecute(() => {
      throw new PermissionError('權限不足', 'admin_access', 'user', 'test@example.com');
    });
    console.log('   失敗執行結果:', JSON.stringify(failureResult, null, 4));
    
    console.log('\n✅ 錯誤處理功能示範完成');
    
  } catch (error) {
    console.error('❌ 錯誤處理功能示範失敗:', error.toString());
  }
}

/**
 * 示範中介軟體使用方式
 */
function demoMiddlewareUsage() {
  console.log('\n=== 中介軟體使用示範 ===\n');
  
  try {
    console.log('1. 示範如何在業務邏輯中使用權限中介軟體:');
    
    // 示範需要特定權限的函數
    function submitNewRequest(requestData) {
      return requirePermission('submit_request', function(user) {
        console.log(`   使用者 ${user.email} 正在提交新需求`);
        return {
          success: true,
          requestId: 'REQ-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
          message: '需求提交成功'
        };
      });
    }
    
    function evaluateRequest(requestId) {
      return requireRole('developer', function(user) {
        console.log(`   開發人員 ${user.email} 正在評估需求 ${requestId}`);
        return {
          success: true,
          message: '需求評估完成'
        };
      });
    }
    
    function deploySystem(requestId) {
      return requireRole(['developer', 'operations'], function(user) {
        console.log(`   ${AuthManager.getRoleDisplayName(user.role)} ${user.email} 正在部署系統 ${requestId}`);
        return {
          success: true,
          message: '系統部署完成'
        };
      });
    }
    
    console.log('   定義了三個需要不同權限的函數:');
    console.log('   - submitNewRequest: 需要 submit_request 權限');
    console.log('   - evaluateRequest: 需要 developer 角色');
    console.log('   - deploySystem: 需要 developer 或 operations 角色');
    
    console.log('\n2. 這些函數會在實際使用時自動檢查權限');
    console.log('   如果權限不足，會拋出 PermissionError');
    console.log('   如果權限足夠，會執行相應的業務邏輯');
    
    console.log('\n✅ 中介軟體使用示範完成');
    
  } catch (error) {
    console.error('❌ 中介軟體使用示範失敗:', error.toString());
  }
}

/**
 * 執行完整示範
 */
function runCompleteDemo() {
  console.log('🚀 開始角色權限管理完整示範\n');
  
  demoBasicRoleManagement();
  demoPermissionChecking();
  demoErrorHandling();
  demoMiddlewareUsage();
  
  console.log('\n🎉 角色權限管理完整示範結束');
  console.log('\n📝 總結:');
  console.log('   ✅ 支援三種角色：需求單位、開發單位、維運單位');
  console.log('   ✅ 每個角色有不同的權限集合');
  console.log('   ✅ 提供權限檢查中介軟體');
  console.log('   ✅ 完整的錯誤處理機制');
  console.log('   ✅ 支援資料存取權限控制');
  console.log('   ✅ 提供前端呼叫的工具函數');
}

/**
 * 清理示範資料
 */
function cleanupDemoData() {
  try {
    const properties = PropertiesService.getScriptProperties();
    properties.deleteProperty('USER_ROLES');
    console.log('✅ 已清理示範資料');
  } catch (error) {
    console.error('❌ 清理示範資料失敗:', error.toString());
  }
}