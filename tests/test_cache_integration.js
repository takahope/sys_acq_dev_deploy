/**
 * 快取機制整合測試
 * 驗證快取功能與 AuthModule 的整合
 */

/**
 * 執行快取整合測試
 */
function runCacheIntegrationTest() {
  console.log('=== 快取機制整合測試 ===');
  
  try {
    // 清理測試環境
    AuthManager._clearRolesCache();
    
    // 測試 1: 驗證快取為空時的行為
    console.log('\n--- 測試 1: 空快取狀態 ---');
    const emptyCache = AuthManager._loadRolesFromCache();
    if (emptyCache !== null) {
      throw new Error('空快取應該返回 null');
    }
    console.log('✅ 空快取測試通過');
    
    // 測試 2: 驗證快取儲存和讀取
    console.log('\n--- 測試 2: 快取儲存和讀取 ---');
    const testRoles = new Map([
      ['developer@test.com', 'developer'],
      ['operations@test.com', 'operations'],
      ['requester@test.com', 'requester']
    ]);
    
    AuthManager._saveRolesToCache(testRoles);
    const loadedRoles = AuthManager._loadRolesFromCache();
    
    if (!loadedRoles || loadedRoles.size !== 3) {
      throw new Error('快取資料載入失敗');
    }
    
    // 驗證每筆資料
    for (const [email, role] of testRoles) {
      if (loadedRoles.get(email) !== role) {
        throw new Error(`資料不一致: ${email}`);
      }
    }
    console.log('✅ 快取儲存和讀取測試通過');
    
    // 測試 3: 驗證快取清除
    console.log('\n--- 測試 3: 快取清除 ---');
    AuthManager._clearRolesCache();
    const clearedCache = AuthManager._loadRolesFromCache();
    
    if (clearedCache !== null) {
      throw new Error('快取未成功清除');
    }
    console.log('✅ 快取清除測試通過');
    
    // 測試 4: 驗證快取常數
    console.log('\n--- 測試 4: 快取常數驗證 ---');
    if (AuthManager.CACHE_KEY !== 'user_roles_map') {
      throw new Error('CACHE_KEY 常數不正確');
    }
    
    if (AuthManager.CACHE_DURATION !== 600) {
      throw new Error('CACHE_DURATION 常數不正確');
    }
    
    if (AuthManager.ROLE_SHEET_PROPERTY !== 'ROLE_SHEET_ID') {
      throw new Error('ROLE_SHEET_PROPERTY 常數不正確');
    }
    console.log('✅ 快取常數驗證通過');
    
    console.log('\n🎉 所有整合測試通過！');
    return { success: true, message: '快取機制整合測試成功' };
    
  } catch (error) {
    console.error(`❌ 整合測試失敗: ${error.message}`);
    return { success: false, error: error.message };
  } finally {
    // 清理測試環境
    AuthManager._clearRolesCache();
  }
}

/**
 * 驗證快取機制是否符合設計規格
 */
function validateCacheDesignCompliance() {
  console.log('=== 驗證快取機制設計規格符合性 ===');
  
  const validationResults = [];
  
  try {
    // 檢查 1: 快取鍵值是否正確
    const expectedCacheKey = 'user_roles_map';
    if (AuthManager.CACHE_KEY === expectedCacheKey) {
      validationResults.push({ check: '快取鍵值', passed: true });
    } else {
      validationResults.push({ 
        check: '快取鍵值', 
        passed: false, 
        expected: expectedCacheKey, 
        actual: AuthManager.CACHE_KEY 
      });
    }
    
    // 檢查 2: 快取時間是否為 10 分鐘
    const expectedDuration = 600;
    if (AuthManager.CACHE_DURATION === expectedDuration) {
      validationResults.push({ check: '快取時間', passed: true });
    } else {
      validationResults.push({ 
        check: '快取時間', 
        passed: false, 
        expected: expectedDuration, 
        actual: AuthManager.CACHE_DURATION 
      });
    }
    
    // 檢查 3: 是否使用 CacheService.getScriptCache()
    const authModuleSource = AuthManager._loadRolesFromCache.toString();
    if (authModuleSource.includes('CacheService.getScriptCache()')) {
      validationResults.push({ check: 'CacheService 使用', passed: true });
    } else {
      validationResults.push({ check: 'CacheService 使用', passed: false });
    }
    
    // 檢查 4: 是否正確處理 Map 物件
    const testMap = new Map([['test@example.com', 'developer']]);
    AuthManager._saveRolesToCache(testMap);
    const loadedMap = AuthManager._loadRolesFromCache();
    
    if (loadedMap instanceof Map && loadedMap.get('test@example.com') === 'developer') {
      validationResults.push({ check: 'Map 物件處理', passed: true });
    } else {
      validationResults.push({ check: 'Map 物件處理', passed: false });
    }
    
    // 統計結果
    const passedChecks = validationResults.filter(r => r.passed).length;
    const totalChecks = validationResults.length;
    
    console.log('\n--- 驗證結果 ---');
    validationResults.forEach(result => {
      const status = result.passed ? '✅' : '❌';
      console.log(`${status} ${result.check}`);
      if (!result.passed && result.expected) {
        console.log(`   期望: ${result.expected}, 實際: ${result.actual}`);
      }
    });
    
    console.log(`\n總結: ${passedChecks}/${totalChecks} 項檢查通過`);
    
    return {
      success: passedChecks === totalChecks,
      passed: passedChecks,
      total: totalChecks,
      results: validationResults
    };
    
  } catch (error) {
    console.error('驗證過程發生錯誤:', error);
    return { success: false, error: error.message };
  } finally {
    AuthManager._clearRolesCache();
  }
}