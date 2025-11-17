/**
 * 認證模組測試腳本
 * 用於測試 Google OAuth 認證和使用者管理功能
 */

/**
 * 測試基本認證功能
 */
function testBasicAuth() {
  console.log('=== 測試基本認證功能 ===');
  
  try {
    // 測試使用者認證狀態
    const isAuthenticated = AuthManager.isUserAuthenticated();
    console.log('使用者認證狀態:', isAuthenticated);
    
    if (isAuthenticated) {
      // 測試取得使用者資訊
      const user = AuthManager.getCurrentUser();
      console.log('使用者資訊:', user);
      
      // 測試完整認證流程
      const fullUserInfo = AuthManager.authenticateAndGetUser();
      console.log('完整使用者資訊:', fullUserInfo);
      
    } else {
      console.log('使用者未登入，無法進行進一步測試');
    }
    
  } catch (error) {
    console.error('基本認證測試失敗:', error.toString());
  }
}

/**
 * 測試角色管理功能
 */
function testRoleManagement() {
  console.log('=== 測試角色管理功能 ===');
  
  try {
    const user = AuthManager.getCurrentUser();
    if (!user.isAuthenticated) {
      console.log('使用者未登入，跳過角色測試');
      return;
    }
    
    const email = user.email;
    console.log('測試使用者:', email);
    
    // 測試預設角色
    const defaultRole = AuthManager.getUserRole(email);
    console.log('預設角色:', defaultRole);
    
    // 測試設定角色
    const testRoles = ['requester', 'developer', 'operations'];
    
    for (const role of testRoles) {
      console.log(`\n測試角色: ${role}`);
      
      // 設定角色
      AuthManager.setUserRole(email, role);
      
      // 驗證角色
      const currentRole = AuthManager.getUserRole(email);
      console.log('目前角色:', currentRole);
      
      // 測試權限
      const permissions = AuthManager.getRolePermissions(role);
      console.log('角色權限:', permissions);
      
      // 測試權限檢查
      for (const permission of permissions) {
        const hasPermission = AuthManager.hasPermission(email, permission);
        console.log(`權限 ${permission}:`, hasPermission);
      }
    }
    
    // 恢復預設角色
    AuthManager.setUserRole(email, defaultRole);
    console.log('已恢復預設角色:', defaultRole);
    
  } catch (error) {
    console.error('角色管理測試失敗:', error.toString());
  }
}

/**
 * 測試 Session 管理功能
 */
function testSessionManagement() {
  console.log('=== 測試 Session 管理功能 ===');
  
  try {
    const user = AuthManager.getCurrentUser();
    if (!user.isAuthenticated) {
      console.log('使用者未登入，跳過 Session 測試');
      return;
    }
    
    const email = user.email;
    console.log('測試使用者:', email);
    
    // 清除現有 session
    AuthManager.clearSession();
    console.log('已清除現有 session');
    
    // 檢查 session 狀態
    let session = AuthManager.getCurrentSession();
    console.log('清除後的 session:', session);
    
    // 建立新 session
    session = AuthManager.createSession(email);
    console.log('新建立的 session:', session);
    
    // 取得 session
    const retrievedSession = AuthManager.getCurrentSession();
    console.log('取得的 session:', retrievedSession);
    
    // 測試 session 更新
    Utilities.sleep(1000); // 等待 1 秒
    const updatedSession = AuthManager.getCurrentSession();
    console.log('更新後的 session:', updatedSession);
    
  } catch (error) {
    console.error('Session 管理測試失敗:', error.toString());
  }
}

/**
 * 測試權限中介軟體
 */
function testPermissionMiddleware() {
  console.log('=== 測試權限中介軟體 ===');
  
  try {
    const user = AuthManager.getCurrentUser();
    if (!user.isAuthenticated) {
      console.log('使用者未登入，跳過權限中介軟體測試');
      return;
    }
    
    const email = user.email;
    
    // 測試有權限的操作
    console.log('\n測試有權限的操作:');
    const result1 = requirePermission('submit_request', function(user) {
      console.log('執行需要 submit_request 權限的操作');
      return { success: true, message: '操作成功' };
    });
    console.log('結果:', result1);
    
    // 測試沒有權限的操作
    console.log('\n測試沒有權限的操作:');
    try {
      const result2 = requirePermission('system_administration', function(user) {
        console.log('執行需要 system_administration 權限的操作');
        return { success: true, message: '操作成功' };
      });
      console.log('結果:', result2);
    } catch (error) {
      console.log('預期的權限錯誤:', error.toString());
    }
    
  } catch (error) {
    console.error('權限中介軟體測試失敗:', error.toString());
  }
}

/**
 * 測試前端呼叫的函數
 */
function testFrontendFunctions() {
  console.log('=== 測試前端呼叫函數 ===');
  
  try {
    // 測試 getUserInfo
    console.log('\n測試 getUserInfo:');
    const userInfo = getUserInfo();
    console.log('使用者資訊:', userInfo);
    
    // 測試 logout
    console.log('\n測試 logout:');
    const logoutResult = logout();
    console.log('登出結果:', logoutResult);
    
    // 重新建立 session（因為剛才登出了）
    if (AuthManager.isUserAuthenticated()) {
      const user = AuthManager.getCurrentUser();
      AuthManager.createSession(user.email);
      console.log('已重新建立 session');
    }
    
  } catch (error) {
    console.error('前端函數測試失敗:', error.toString());
  }
}

/**
 * 執行所有測試
 */
function runAllAuthTests() {
  console.log('開始執行認證模組完整測試...\n');
  
  testBasicAuth();
  console.log('\n');
  
  testRoleManagement();
  console.log('\n');
  
  testSessionManagement();
  console.log('\n');
  
  testPermissionMiddleware();
  console.log('\n');
  
  testFrontendFunctions();
  
  console.log('\n認證模組測試完成！');
}

/**
 * 初始化測試環境
 */
function initializeTestEnvironment() {
  console.log('=== 初始化測試環境 ===');
  
  try {
    // 清除所有 session
    AuthManager.clearSession();
    
    // 清除角色設定（可選）
    const properties = PropertiesService.getScriptProperties();
    properties.deleteProperty('USER_ROLES');
    
    console.log('測試環境初始化完成');
    
  } catch (error) {
    console.error('初始化測試環境失敗:', error.toString());
  }
}

/**
 * 設定測試使用者角色
 */
function setupTestUserRoles() {
  console.log('=== 設定測試使用者角色 ===');
  
  try {
    const user = AuthManager.getCurrentUser();
    if (!user.isAuthenticated) {
      console.log('使用者未登入，無法設定測試角色');
      return;
    }
    
    const email = user.email;
    
    // 設定為開發單位（用於測試）
    AuthManager.setUserRole(email, 'developer');
    console.log(`已設定 ${email} 為開發單位角色`);
    
    // 驗證設定
    const role = AuthManager.getUserRole(email);
    console.log('驗證角色:', role);
    
  } catch (error) {
    console.error('設定測試使用者角色失敗:', error.toString());
  }
}