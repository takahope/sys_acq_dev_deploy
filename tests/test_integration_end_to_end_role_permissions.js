/**
 * 端到端權限驗證整合測試
 * 測試完整的權限驗證流程，從 Google Sheet 讀取到角色分配
 * 
 * 對應需求: 1.4, 2.4, 4.3
 */

/**
 * 執行所有端到端整合測試
 */
function runEndToEndRolePermissionTests() {
  console.log('=== 開始執行端到端權限驗證整合測試 ===');
  
  const testResults = [];
  
  try {
    // 清理測試環境
    cleanupEndToEndTestEnvironment();
    
    // 執行各項測試
    testResults.push(testCompleteRoleVerificationFlow());
    testResults.push(testRoleChangeAfterCacheExpiry());
    testResults.push(testMultiUserConcurrentAccess());
    testResults.push(testCachePerformanceAndHitRate());
    testResults.push(testErrorRecoveryScenarios());
    testResults.push(testDataValidationInRealScenarios());
    
    // 統計測試結果
    const passed = testResults.filter(result => result.passed).length;
    const total = testResults.length;
    
    console.log(`\n=== 端到端測試結果摘要 ===`);
    console.log(`通過: ${passed}/${total}`);
    
    if (passed === total) {
      console.log('🎉 所有端到端測試通過！');
    } else {
      console.log('❌ 部分測試失敗，請檢查上述錯誤訊息');
    }
    
    return { passed, total, results: testResults };
    
  } catch (error) {
    console.error('執行端到端測試時發生錯誤:', error);
    return { passed: 0, total: testResults.length, error: error.message };
  } finally {
    // 清理測試環境
    cleanupEndToEndTestEnvironment();
  }
}

/**
 * 測試完整的角色驗證流程
 * 驗證從 Google Sheet 讀取到最終角色分配的完整流程
 */
function testCompleteRoleVerificationFlow() {
  console.log('\n--- 測試完整角色驗證流程 ---');
  
  try {
    // 清除快取確保從 Sheet 讀取
    AuthManager._clearRolesCache();
    
    // 模擬 Google Sheet 資料
    const mockSheetData = [
      ['Email', 'Role', 'Description'],
      ['developer@test.com', 'developer', '開發人員'],
      ['operations@test.com', 'operations', '維運人員'],
      ['requester@test.com', 'requester', '需求人員'],
      ['admin@test.com', 'operations', '系統管理員']
    ];
    
    // 測試資料解析
    const rolesMap = AuthManager._parseSheetData(mockSheetData);
    
    if (!rolesMap || rolesMap.size !== 4) {
      throw new Error(`資料解析失敗，期望 4 筆記錄，實際 ${rolesMap ? rolesMap.size : 0} 筆`);
    }
    
    // 驗證每個角色的正確性
    const expectedRoles = {
      'developer@test.com': 'developer',
      'operations@test.com': 'operations',
      'requester@test.com': 'requester',
      'admin@test.com': 'operations'
    };
    
    for (const [email, expectedRole] of Object.entries(expectedRoles)) {
      const actualRole = rolesMap.get(email);
      if (actualRole !== expectedRole) {
        throw new Error(`角色不符：${email} 期望 ${expectedRole}，實際 ${actualRole}`);
      }
    }
    
    // 測試快取儲存
    AuthManager._saveRolesToCache(rolesMap);
    
    // 驗證快取載入
    const cachedRoles = AuthManager._loadRolesFromCache();
    if (!cachedRoles || cachedRoles.size !== 4) {
      throw new Error('快取儲存或載入失敗');
    }
    
    // 驗證快取資料正確性
    for (const [email, expectedRole] of Object.entries(expectedRoles)) {
      const cachedRole = cachedRoles.get(email);
      if (cachedRole !== expectedRole) {
        throw new Error(`快取資料不符：${email} 期望 ${expectedRole}，實際 ${cachedRole}`);
      }
    }
    
    console.log('✅ 完整角色驗證流程測試通過');
    return { testName: '完整角色驗證流程', passed: true };
    
  } catch (error) {
    console.log(`❌ 完整角色驗證流程測試失敗: ${error.message}`);
    return { testName: '完整角色驗證流程', passed: false, error: error.message };
  }
}

/**
 * 測試權限變更在快取過期後的生效情況
 * 模擬 Google Sheet 資料變更後快取更新的情況
 */
function testRoleChangeAfterCacheExpiry() {
  console.log('\n--- 測試權限變更在快取過期後的生效 ---');
  
  try {
    // 初始資料
    const initialData = [
      ['Email', 'Role', 'Description'],
      ['user@test.com', 'requester', '初始角色']
    ];
    
    const initialRoles = AuthManager._parseSheetData(initialData);
    AuthManager._saveRolesToCache(initialRoles);
    
    // 驗證初始角色
    let cachedRoles = AuthManager._loadRolesFromCache();
    if (cachedRoles.get('user@test.com') !== 'requester') {
      throw new Error('初始角色設定失敗');
    }
    
    // 模擬 Google Sheet 資料變更
    const updatedData = [
      ['Email', 'Role', 'Description'],
      ['user@test.com', 'developer', '更新後角色']
    ];
    
    const updatedRoles = AuthManager._parseSheetData(updatedData);
    
    // 清除快取模擬過期
    AuthManager._clearRolesCache();
    
    // 儲存新資料到快取
    AuthManager._saveRolesToCache(updatedRoles);
    
    // 驗證角色已更新
    cachedRoles = AuthManager._loadRolesFromCache();
    if (cachedRoles.get('user@test.com') !== 'developer') {
      throw new Error('角色更新失敗');
    }
    
    // 測試新增使用者的情況
    const expandedData = [
      ['Email', 'Role', 'Description'],
      ['user@test.com', 'developer', '現有使用者'],
      ['newuser@test.com', 'operations', '新增使用者']
    ];
    
    const expandedRoles = AuthManager._parseSheetData(expandedData);
    AuthManager._clearRolesCache();
    AuthManager._saveRolesToCache(expandedRoles);
    
    cachedRoles = AuthManager._loadRolesFromCache();
    if (cachedRoles.size !== 2) {
      throw new Error('新增使用者後資料筆數不正確');
    }
    
    if (cachedRoles.get('newuser@test.com') !== 'operations') {
      throw new Error('新增使用者角色不正確');
    }
    
    console.log('✅ 權限變更在快取過期後生效測試通過');
    return { testName: '權限變更快取過期生效', passed: true };
    
  } catch (error) {
    console.log(`❌ 權限變更快取過期生效測試失敗: ${error.message}`);
    return { testName: '權限變更快取過期生效', passed: false, error: error.message };
  }
}

/**
 * 測試多使用者同時存取的情況
 * 模擬多個使用者同時查詢角色的併發情況
 */
function testMultiUserConcurrentAccess() {
  console.log('\n--- 測試多使用者同時存取 ---');
  
  try {
    // 準備測試資料
    const testUsers = [
      ['Email', 'Role', 'Description'],
      ['user1@test.com', 'developer', '使用者1'],
      ['user2@test.com', 'operations', '使用者2'],
      ['user3@test.com', 'requester', '使用者3'],
      ['user4@test.com', 'developer', '使用者4'],
      ['user5@test.com', 'operations', '使用者5']
    ];
    
    const rolesMap = AuthManager._parseSheetData(testUsers);
    AuthManager._saveRolesToCache(rolesMap);
    
    // 模擬多使用者同時查詢
    const concurrentQueries = [
      'user1@test.com',
      'user2@test.com',
      'user3@test.com',
      'user4@test.com',
      'user5@test.com',
      'nonexistent@test.com' // 不存在的使用者
    ];
    
    const expectedResults = {
      'user1@test.com': 'developer',
      'user2@test.com': 'operations',
      'user3@test.com': 'requester',
      'user4@test.com': 'developer',
      'user5@test.com': 'operations',
      'nonexistent@test.com': 'requester' // 預設角色
    };
    
    // 執行併發查詢（模擬同時存取）
    const queryResults = {};
    const startTime = new Date().getTime();
    
    for (const email of concurrentQueries) {
      const cachedRoles = AuthManager._loadRolesFromCache();
      queryResults[email] = cachedRoles.get(email) || 'requester';
    }
    
    const endTime = new Date().getTime();
    const queryTime = endTime - startTime;
    
    // 驗證查詢結果
    for (const [email, expectedRole] of Object.entries(expectedResults)) {
      const actualRole = queryResults[email];
      if (actualRole !== expectedRole) {
        throw new Error(`併發查詢結果不正確：${email} 期望 ${expectedRole}，實際 ${actualRole}`);
      }
    }
    
    // 驗證效能（所有查詢應該在合理時間內完成）
    if (queryTime > 1000) { // 1 秒
      console.log(`⚠️  併發查詢時間較長: ${queryTime}ms`);
    }
    
    // 測試快取一致性（多次查詢應該返回相同結果）
    for (let i = 0; i < 3; i++) {
      const cachedRoles = AuthManager._loadRolesFromCache();
      for (const email of concurrentQueries.slice(0, 3)) {
        const role = cachedRoles.get(email) || 'requester';
        if (role !== queryResults[email]) {
          throw new Error(`快取一致性測試失敗：${email} 在第 ${i+1} 次查詢時結果不一致`);
        }
      }
    }
    
    console.log(`✅ 多使用者同時存取測試通過 (查詢時間: ${queryTime}ms)`);
    return { 
      testName: '多使用者同時存取', 
      passed: true, 
      metrics: { queryTime, userCount: concurrentQueries.length }
    };
    
  } catch (error) {
    console.log(`❌ 多使用者同時存取測試失敗: ${error.message}`);
    return { testName: '多使用者同時存取', passed: false, error: error.message };
  }
}

/**
 * 測試快取效能和命中率
 * 驗證快取機制的效能表現和命中率統計
 */
function testCachePerformanceAndHitRate() {
  console.log('\n--- 測試快取效能和命中率 ---');
  
  try {
    // 準備測試資料
    const testData = [
      ['Email', 'Role', 'Description']
    ];
    
    // 生成大量測試使用者
    for (let i = 1; i <= 100; i++) {
      const role = i % 3 === 0 ? 'operations' : (i % 2 === 0 ? 'developer' : 'requester');
      testData.push([`user${i}@test.com`, role, `測試使用者${i}`]);
    }
    
    const rolesMap = AuthManager._parseSheetData(testData);
    
    // 測試快取儲存效能
    const saveStartTime = new Date().getTime();
    AuthManager._saveRolesToCache(rolesMap);
    const saveEndTime = new Date().getTime();
    const saveTime = saveEndTime - saveStartTime;
    
    // 測試快取載入效能
    const loadStartTime = new Date().getTime();
    const loadedRoles = AuthManager._loadRolesFromCache();
    const loadEndTime = new Date().getTime();
    const loadTime = loadEndTime - loadStartTime;
    
    // 驗證資料完整性
    if (!loadedRoles || loadedRoles.size !== 100) {
      throw new Error(`快取資料不完整，期望 100 筆，實際 ${loadedRoles ? loadedRoles.size : 0} 筆`);
    }
    
    // 測試查詢效能（模擬快取命中）
    const queryEmails = [];
    for (let i = 1; i <= 50; i++) {
      queryEmails.push(`user${i}@test.com`);
    }
    
    const queryStartTime = new Date().getTime();
    let hitCount = 0;
    
    for (const email of queryEmails) {
      const role = loadedRoles.get(email);
      if (role) {
        hitCount++;
      }
    }
    
    const queryEndTime = new Date().getTime();
    const queryTime = queryEndTime - queryStartTime;
    
    // 計算命中率
    const hitRate = (hitCount / queryEmails.length) * 100;
    
    // 驗證效能指標
    if (saveTime > 500) { // 500ms
      console.log(`⚠️  快取儲存時間較長: ${saveTime}ms`);
    }
    
    if (loadTime > 100) { // 100ms
      console.log(`⚠️  快取載入時間較長: ${loadTime}ms`);
    }
    
    if (queryTime > 50) { // 50ms
      console.log(`⚠️  查詢時間較長: ${queryTime}ms`);
    }
    
    // 驗證命中率
    if (hitRate < 95) {
      throw new Error(`快取命中率過低: ${hitRate}%`);
    }
    
    // 測試記憶體使用效率
    const cacheData = CacheService.getScriptCache().get(AuthManager.CACHE_KEY);
    const cacheSize = cacheData ? cacheData.length : 0;
    const avgRecordSize = cacheSize / 100;
    
    console.log(`✅ 快取效能測試通過`);
    console.log(`   儲存時間: ${saveTime}ms`);
    console.log(`   載入時間: ${loadTime}ms`);
    console.log(`   查詢時間: ${queryTime}ms (50 次查詢)`);
    console.log(`   命中率: ${hitRate}%`);
    console.log(`   快取大小: ${cacheSize} 字元`);
    console.log(`   平均記錄大小: ${avgRecordSize.toFixed(2)} 字元/記錄`);
    
    return { 
      testName: '快取效能和命中率', 
      passed: true,
      metrics: {
        saveTime,
        loadTime,
        queryTime,
        hitRate,
        cacheSize,
        recordCount: 100
      }
    };
    
  } catch (error) {
    console.log(`❌ 快取效能和命中率測試失敗: ${error.message}`);
    return { testName: '快取效能和命中率', passed: false, error: error.message };
  }
}

/**
 * 測試錯誤恢復場景
 * 驗證各種錯誤情況下系統的恢復能力
 */
function testErrorRecoveryScenarios() {
  console.log('\n--- 測試錯誤恢復場景 ---');
  
  try {
    // 場景 1: 快取損壞後的恢復
    console.log('測試快取損壞恢復...');
    
    // 設定正常快取
    const normalData = new Map([['user@test.com', 'developer']]);
    AuthManager._saveRolesToCache(normalData);
    
    // 模擬快取損壞（設定無效的 JSON）
    const cache = CacheService.getScriptCache();
    cache.put(AuthManager.CACHE_KEY, 'invalid-json-data', 60);
    
    // 嘗試載入損壞的快取
    const corruptedCache = AuthManager._loadRolesFromCache();
    if (corruptedCache !== null) {
      throw new Error('損壞的快取應該返回 null');
    }
    
    // 場景 2: 空快取的處理
    console.log('測試空快取處理...');
    AuthManager._clearRolesCache();
    
    const emptyCache = AuthManager._loadRolesFromCache();
    if (emptyCache !== null) {
      throw new Error('空快取應該返回 null');
    }
    
    // 場景 3: 大量資料的處理
    console.log('測試大量資料處理...');
    
    const largeDataMap = new Map();
    for (let i = 1; i <= 1000; i++) {
      largeDataMap.set(`user${i}@test.com`, 'developer');
    }
    
    AuthManager._saveRolesToCache(largeDataMap);
    const loadedLargeData = AuthManager._loadRolesFromCache();
    
    if (!loadedLargeData || loadedLargeData.size !== 1000) {
      throw new Error('大量資料處理失敗');
    }
    
    console.log('✅ 錯誤恢復場景測試通過');
    return { testName: '錯誤恢復場景', passed: true };
    
  } catch (error) {
    console.log(`❌ 錯誤恢復場景測試失敗: ${error.message}`);
    return { testName: '錯誤恢復場景', passed: false, error: error.message };
  }
}

/**
 * 測試真實場景下的資料驗證
 * 驗證各種真實可能出現的資料格式和邊界情況
 */
function testDataValidationInRealScenarios() {
  console.log('\n--- 測試真實場景資料驗證 ---');
  
  try {
    // 場景 1: 混合格式的真實資料
    const realWorldData = [
      ['Email', 'Role', 'Description'],
      ['john.doe@company.com', 'developer', '資深開發工程師'],
      ['Jane.Smith@Company.COM', 'OPERATIONS', '系統管理員'], // 大小寫混合
      ['user+tag@subdomain.company.com', 'requester', '帶標籤的 Email'],
      ['', 'developer', ''], // 空 Email（應該被過濾）
      ['invalid-email', 'operations', '無效格式'], // 無效 Email
      ['valid@company.com', '', ''], // 空角色（應該被過濾）
      ['another@company.com', 'invalid_role', '無效角色'], // 無效角色
      ['test@company.com', 'developer', '正常使用者'],
      ['  spaced@company.com  ', '  operations  ', '  有空格的資料  '] // 前後有空格
    ];
    
    const parsedData = AuthManager._parseSheetData(realWorldData);
    
    // 驗證有效記錄數量（應該只有有效的記錄被保留）
    const expectedValidRecords = 4; // john.doe, Jane.Smith, user+tag, test, spaced
    if (parsedData.size !== expectedValidRecords) {
      console.log('實際解析結果:');
      for (const [email, role] of parsedData) {
        console.log(`  ${email} -> ${role}`);
      }
      throw new Error(`有效記錄數量不正確，期望 ${expectedValidRecords}，實際 ${parsedData.size}`);
    }
    
    // 驗證大小寫正規化
    if (!parsedData.has('jane.smith@company.com')) {
      throw new Error('Email 大小寫正規化失敗');
    }
    
    // 驗證角色正規化
    if (parsedData.get('jane.smith@company.com') !== 'operations') {
      throw new Error('角色大小寫正規化失敗');
    }
    
    // 驗證特殊字元處理
    if (parsedData.get('user+tag@subdomain.company.com') !== 'requester') {
      throw new Error('特殊字元 Email 處理失敗');
    }
    
    // 驗證空格處理
    if (parsedData.get('spaced@company.com') !== 'operations') {
      throw new Error('空格處理失敗');
    }
    
    // 場景 2: 邊界情況測試
    const boundaryData = [
      ['Email', 'Role', 'Description'],
      ['a@b.co', 'developer', '最短有效 Email'],
      ['very.long.email.address.that.might.cause.issues@very.long.domain.name.company.com', 'operations', '很長的 Email'],
      ['user@company.com', 'requester', '中文描述：測試使用者']
    ];
    
    const boundaryParsed = AuthManager._parseSheetData(boundaryData);
    if (boundaryParsed.size !== 3) {
      throw new Error('邊界情況測試失敗');
    }
    
    console.log('✅ 真實場景資料驗證測試通過');
    return { testName: '真實場景資料驗證', passed: true };
    
  } catch (error) {
    console.log(`❌ 真實場景資料驗證測試失敗: ${error.message}`);
    return { testName: '真實場景資料驗證', passed: false, error: error.message };
  }
}

/**
 * 清理測試環境
 */
function cleanupEndToEndTestEnvironment() {
  try {
    AuthManager._clearRolesCache();
    console.log('🧹 端到端測試環境已清理');
  } catch (error) {
    console.log('⚠️  清理端到端測試環境時發生錯誤:', error.message);
  }
}

/**
 * 快速端到端測試（用於開發時快速驗證）
 */
function quickEndToEndTest() {
  console.log('=== 快速端到端測試 ===');
  
  try {
    // 清理環境
    AuthManager._clearRolesCache();
    
    // 建立測試資料
    const testData = [
      ['Email', 'Role', 'Description'],
      ['dev@test.com', 'developer', '開發人員'],
      ['ops@test.com', 'operations', '維運人員']
    ];
    
    // 測試完整流程
    const rolesMap = AuthManager._parseSheetData(testData);
    AuthManager._saveRolesToCache(rolesMap);
    const loadedRoles = AuthManager._loadRolesFromCache();
    
    if (loadedRoles && loadedRoles.size === 2) {
      console.log('✅ 快速端到端測試通過');
      console.log(`📊 測試結果: ${Array.from(loadedRoles.entries()).map(([k,v]) => `${k}=${v}`).join(', ')}`);
      return true;
    } else {
      throw new Error('快速測試失敗');
    }
    
  } catch (error) {
    console.error('❌ 快速端到端測試失敗:', error.message);
    return false;
  } finally {
    AuthManager._clearRolesCache();
  }
}