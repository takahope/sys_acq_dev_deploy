/**
 * AuthModule 快取機制單元測試
 * 測試角色權限快取的儲存、讀取和過期機制
 */

/**
 * 執行所有快取相關測試
 */
function runAllCacheTests() {
  console.log('=== 開始執行 AuthModule 快取機制測試 ===');
  
  const testResults = [];
  
  try {
    // 清理測試環境
    cleanupCacheTestEnvironment();
    
    // 執行各項測試
    testResults.push(testCacheConstants());
    testResults.push(testSaveRolesToCache());
    testResults.push(testLoadRolesFromCache());
    testResults.push(testCacheSerializationDeserialization());
    testResults.push(testCacheClearFunction());
    testResults.push(testCacheExpiration());
    
    // 統計測試結果
    const passed = testResults.filter(result => result.passed).length;
    const total = testResults.length;
    
    console.log(`\n=== 測試結果摘要 ===`);
    console.log(`通過: ${passed}/${total}`);
    
    if (passed === total) {
      console.log('🎉 所有快取測試通過！');
    } else {
      console.log('❌ 部分測試失敗，請檢查上述錯誤訊息');
    }
    
    return { passed, total, results: testResults };
    
  } catch (error) {
    console.error('執行快取測試時發生錯誤:', error);
    return { passed: 0, total: testResults.length, error: error.message };
  } finally {
    // 清理測試環境
    cleanupCacheTestEnvironment();
  }
}

/**
 * 測試快取相關常數定義
 */
function testCacheConstants() {
  console.log('\n--- 測試快取常數定義 ---');
  
  try {
    // 檢查常數是否正確定義
    const cacheKey = AuthManager.CACHE_KEY;
    const cacheDuration = AuthManager.CACHE_DURATION;
    const roleSheetProperty = AuthManager.ROLE_SHEET_PROPERTY;
    
    // 驗證常數值
    if (cacheKey !== 'user_roles_map') {
      throw new Error(`CACHE_KEY 值不正確，期望: 'user_roles_map'，實際: '${cacheKey}'`);
    }
    
    if (cacheDuration !== 600) {
      throw new Error(`CACHE_DURATION 值不正確，期望: 600，實際: ${cacheDuration}`);
    }
    
    if (roleSheetProperty !== 'ROLE_SHEET_ID') {
      throw new Error(`ROLE_SHEET_PROPERTY 值不正確，期望: 'ROLE_SHEET_ID'，實際: '${roleSheetProperty}'`);
    }
    
    console.log('✅ 快取常數定義正確');
    return { testName: '快取常數定義', passed: true };
    
  } catch (error) {
    console.log(`❌ 快取常數定義測試失敗: ${error.message}`);
    return { testName: '快取常數定義', passed: false, error: error.message };
  }
}

/**
 * 測試儲存角色到快取功能
 */
function testSaveRolesToCache() {
  console.log('\n--- 測試儲存角色到快取 ---');
  
  try {
    // 建立測試資料
    const testRolesMap = new Map([
      ['user1@test.com', 'developer'],
      ['user2@test.com', 'operations'],
      ['user3@test.com', 'requester']
    ]);
    
    // 執行儲存操作
    AuthManager._saveRolesToCache(testRolesMap);
    
    // 驗證快取是否成功儲存
    const cache = CacheService.getScriptCache();
    const cachedData = cache.get(AuthManager.CACHE_KEY);
    
    if (!cachedData) {
      throw new Error('快取資料未成功儲存');
    }
    
    // 驗證儲存的資料格式
    const parsedData = JSON.parse(cachedData);
    
    if (Object.keys(parsedData).length !== 3) {
      throw new Error(`快取資料筆數不正確，期望: 3，實際: ${Object.keys(parsedData).length}`);
    }
    
    if (parsedData['user1@test.com'] !== 'developer') {
      throw new Error('快取資料內容不正確');
    }
    
    console.log('✅ 儲存角色到快取功能正常');
    return { testName: '儲存角色到快取', passed: true };
    
  } catch (error) {
    console.log(`❌ 儲存角色到快取測試失敗: ${error.message}`);
    return { testName: '儲存角色到快取', passed: false, error: error.message };
  }
}

/**
 * 測試從快取載入角色功能
 */
function testLoadRolesFromCache() {
  console.log('\n--- 測試從快取載入角色 ---');
  
  try {
    // 先清除快取
    AuthManager._clearRolesCache();
    
    // 測試空快取情況
    let rolesMap = AuthManager._loadRolesFromCache();
    if (rolesMap !== null) {
      throw new Error('空快取應該返回 null');
    }
    
    // 手動設定快取資料
    const testData = {
      'user1@test.com': 'developer',
      'user2@test.com': 'operations'
    };
    
    const cache = CacheService.getScriptCache();
    cache.put(AuthManager.CACHE_KEY, JSON.stringify(testData), AuthManager.CACHE_DURATION);
    
    // 測試載入快取
    rolesMap = AuthManager._loadRolesFromCache();
    
    if (!rolesMap || !(rolesMap instanceof Map)) {
      throw new Error('載入的快取資料格式不正確，應該是 Map 物件');
    }
    
    if (rolesMap.size !== 2) {
      throw new Error(`載入的快取資料筆數不正確，期望: 2，實際: ${rolesMap.size}`);
    }
    
    if (rolesMap.get('user1@test.com') !== 'developer') {
      throw new Error('載入的快取資料內容不正確');
    }
    
    console.log('✅ 從快取載入角色功能正常');
    return { testName: '從快取載入角色', passed: true };
    
  } catch (error) {
    console.log(`❌ 從快取載入角色測試失敗: ${error.message}`);
    return { testName: '從快取載入角色', passed: false, error: error.message };
  }
}

/**
 * 測試快取資料序列化和反序列化
 */
function testCacheSerializationDeserialization() {
  console.log('\n--- 測試快取序列化和反序列化 ---');
  
  try {
    // 建立複雜的測試資料
    const originalMap = new Map([
      ['user1@test.com', 'developer'],
      ['user2@test.com', 'operations'],
      ['user3@test.com', 'requester'],
      ['admin@test.com', 'operations'],
      ['test.user@example.org', 'developer']
    ]);
    
    // 執行完整的儲存和載入流程
    AuthManager._saveRolesToCache(originalMap);
    const loadedMap = AuthManager._loadRolesFromCache();
    
    // 驗證資料完整性
    if (!loadedMap || loadedMap.size !== originalMap.size) {
      throw new Error('序列化/反序列化後資料筆數不一致');
    }
    
    // 逐一比較每筆資料
    for (const [email, role] of originalMap) {
      if (loadedMap.get(email) !== role) {
        throw new Error(`資料不一致: ${email} 期望 ${role}，實際 ${loadedMap.get(email)}`);
      }
    }
    
    // 測試特殊字元處理
    const specialMap = new Map([
      ['user+tag@test.com', 'developer'],
      ['user.name@sub.domain.com', 'operations']
    ]);
    
    AuthManager._saveRolesToCache(specialMap);
    const loadedSpecialMap = AuthManager._loadRolesFromCache();
    
    if (loadedSpecialMap.get('user+tag@test.com') !== 'developer') {
      throw new Error('特殊字元處理失敗');
    }
    
    console.log('✅ 快取序列化和反序列化功能正常');
    return { testName: '快取序列化和反序列化', passed: true };
    
  } catch (error) {
    console.log(`❌ 快取序列化和反序列化測試失敗: ${error.message}`);
    return { testName: '快取序列化和反序列化', passed: false, error: error.message };
  }
}

/**
 * 測試清除快取功能
 */
function testCacheClearFunction() {
  console.log('\n--- 測試清除快取功能 ---');
  
  try {
    // 先設定一些快取資料
    const testMap = new Map([['test@test.com', 'developer']]);
    AuthManager._saveRolesToCache(testMap);
    
    // 驗證快取存在
    let cachedData = AuthManager._loadRolesFromCache();
    if (!cachedData || cachedData.size === 0) {
      throw new Error('測試資料未成功設定到快取');
    }
    
    // 執行清除操作
    AuthManager._clearRolesCache();
    
    // 驗證快取已清除
    cachedData = AuthManager._loadRolesFromCache();
    if (cachedData !== null) {
      throw new Error('快取未成功清除');
    }
    
    console.log('✅ 清除快取功能正常');
    return { testName: '清除快取功能', passed: true };
    
  } catch (error) {
    console.log(`❌ 清除快取功能測試失敗: ${error.message}`);
    return { testName: '清除快取功能', passed: false, error: error.message };
  }
}

/**
 * 測試快取過期機制
 * 注意：由於 Google Apps Script 的限制，無法直接測試時間過期
 * 這裡主要測試快取設定的時間參數
 */
function testCacheExpiration() {
  console.log('\n--- 測試快取過期設定 ---');
  
  try {
    // 驗證快取時間設定
    const expectedDuration = 600; // 10 分鐘
    
    if (AuthManager.CACHE_DURATION !== expectedDuration) {
      throw new Error(`快取時間設定不正確，期望: ${expectedDuration}，實際: ${AuthManager.CACHE_DURATION}`);
    }
    
    // 測試快取設定時是否使用正確的時間參數
    const testMap = new Map([['expire-test@test.com', 'developer']]);
    
    // 手動驗證 CacheService.put 的呼叫
    // 由於無法直接測試過期，我們驗證設定過程不會出錯
    AuthManager._saveRolesToCache(testMap);
    
    const loadedMap = AuthManager._loadRolesFromCache();
    if (!loadedMap || loadedMap.get('expire-test@test.com') !== 'developer') {
      throw new Error('快取過期設定可能影響了正常功能');
    }
    
    console.log('✅ 快取過期設定正常');
    console.log('ℹ️  注意：實際過期測試需要等待 10 分鐘，此處僅測試設定');
    
    return { testName: '快取過期設定', passed: true };
    
  } catch (error) {
    console.log(`❌ 快取過期設定測試失敗: ${error.message}`);
    return { testName: '快取過期設定', passed: false, error: error.message };
  }
}

/**
 * 清理測試環境
 */
function cleanupCacheTestEnvironment() {
  try {
    AuthManager._clearRolesCache();
    console.log('🧹 測試環境已清理');
  } catch (error) {
    console.log('⚠️  清理測試環境時發生錯誤:', error.message);
  }
}

/**
 * 快速測試快取基本功能（用於開發時快速驗證）
 */
function quickCacheTest() {
  console.log('=== 快速快取功能測試 ===');
  
  try {
    // 清理環境
    AuthManager._clearRolesCache();
    
    // 建立測試資料
    const testMap = new Map([
      ['dev@test.com', 'developer'],
      ['ops@test.com', 'operations']
    ]);
    
    // 測試儲存
    AuthManager._saveRolesToCache(testMap);
    console.log('✅ 快取儲存成功');
    
    // 測試載入
    const loadedMap = AuthManager._loadRolesFromCache();
    if (loadedMap && loadedMap.size === 2) {
      console.log('✅ 快取載入成功');
      console.log(`📊 載入資料: ${Array.from(loadedMap.entries()).map(([k,v]) => `${k}=${v}`).join(', ')}`);
    } else {
      throw new Error('快取載入失敗');
    }
    
    // 測試清除
    AuthManager._clearRolesCache();
    const clearedMap = AuthManager._loadRolesFromCache();
    if (clearedMap === null) {
      console.log('✅ 快取清除成功');
    } else {
      throw new Error('快取清除失敗');
    }
    
    console.log('🎉 快速測試通過！');
    return true;
    
  } catch (error) {
    console.error('❌ 快速測試失敗:', error.message);
    return false;
  }
}