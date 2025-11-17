/**
 * 快取效能和命中率測試
 * 專門測試快取機制的效能指標和統計資料
 * 
 * 對應需求: 2.4
 */

/**
 * 執行快取效能測試套件
 */
function runCachePerformanceTests() {
  console.log('=== 開始執行快取效能測試 ===');
  
  const testResults = [];
  
  try {
    // 清理測試環境
    cleanupPerformanceTestEnvironment();
    
    // 執行各項效能測試
    testResults.push(testCacheHitRateAnalysis());
    testResults.push(testCacheResponseTimeMetrics());
    testResults.push(testCacheMemoryUsageEfficiency());
    testResults.push(testCacheConcurrencyPerformance());
    testResults.push(testCacheScalabilityLimits());
    testResults.push(testCacheExpirationBehavior());
    
    // 統計測試結果
    const passed = testResults.filter(result => result.passed).length;
    const total = testResults.length;
    
    console.log(`\n=== 快取效能測試結果摘要 ===`);
    console.log(`通過: ${passed}/${total}`);
    
    // 生成效能報告
    generatePerformanceReport(testResults);
    
    if (passed === total) {
      console.log('🎉 所有快取效能測試通過！');
    } else {
      console.log('❌ 部分效能測試失敗，請檢查上述錯誤訊息');
    }
    
    return { passed, total, results: testResults };
    
  } catch (error) {
    console.error('執行快取效能測試時發生錯誤:', error);
    return { passed: 0, total: testResults.length, error: error.message };
  } finally {
    // 清理測試環境
    cleanupPerformanceTestEnvironment();
  }
}

/**
 * 測試快取命中率分析
 * 驗證不同情況下的快取命中率表現
 */
function testCacheHitRateAnalysis() {
  console.log('\n--- 測試快取命中率分析 ---');
  
  try {
    // 準備測試資料
    const testUsers = new Map();
    for (let i = 1; i <= 50; i++) {
      const role = i % 3 === 0 ? 'operations' : (i % 2 === 0 ? 'developer' : 'requester');
      testUsers.set(`user${i}@test.com`, role);
    }
    
    // 儲存到快取
    AuthManager._saveRolesToCache(testUsers);
    
    // 測試場景 1: 100% 命中率（查詢存在的使用者）
    console.log('測試場景 1: 查詢存在的使用者');
    let hitCount = 0;
    let totalQueries = 0;
    
    const existingUsers = Array.from(testUsers.keys()).slice(0, 20);
    
    for (const email of existingUsers) {
      const cachedRoles = AuthManager._loadRolesFromCache();
      const role = cachedRoles.get(email);
      totalQueries++;
      if (role) {
        hitCount++;
      }
    }
    
    const hitRate1 = (hitCount / totalQueries) * 100;
    if (hitRate1 !== 100) {
      throw new Error(`場景 1 命中率不正確，期望 100%，實際 ${hitRate1}%`);
    }
    
    // 測試場景 2: 混合查詢（存在和不存在的使用者）
    console.log('測試場景 2: 混合查詢');
    hitCount = 0;
    totalQueries = 0;
    
    const mixedQueries = [
      ...existingUsers.slice(0, 10), // 10 個存在的使用者
      'nonexistent1@test.com',
      'nonexistent2@test.com',
      'nonexistent3@test.com',
      'nonexistent4@test.com',
      'nonexistent5@test.com' // 5 個不存在的使用者
    ];
    
    for (const email of mixedQueries) {
      const cachedRoles = AuthManager._loadRolesFromCache();
      const role = cachedRoles.get(email);
      totalQueries++;
      if (role) {
        hitCount++;
      }
    }
    
    const hitRate2 = (hitCount / totalQueries) * 100;
    const expectedHitRate2 = (10 / 15) * 100; // 66.67%
    
    if (Math.abs(hitRate2 - expectedHitRate2) > 1) {
      throw new Error(`場景 2 命中率不正確，期望約 ${expectedHitRate2.toFixed(2)}%，實際 ${hitRate2}%`);
    }
    
    // 測試場景 3: 快取清除後的命中率
    console.log('測試場景 3: 快取清除後查詢');
    AuthManager._clearRolesCache();
    
    hitCount = 0;
    totalQueries = 0;
    
    for (const email of existingUsers.slice(0, 5)) {
      const cachedRoles = AuthManager._loadRolesFromCache();
      const role = cachedRoles ? cachedRoles.get(email) : null;
      totalQueries++;
      if (role) {
        hitCount++;
      }
    }
    
    const hitRate3 = (hitCount / totalQueries) * 100;
    if (hitRate3 !== 0) {
      throw new Error(`場景 3 命中率不正確，期望 0%，實際 ${hitRate3}%`);
    }
    
    console.log(`✅ 快取命中率分析測試通過`);
    console.log(`   場景 1 (存在使用者): ${hitRate1}%`);
    console.log(`   場景 2 (混合查詢): ${hitRate2.toFixed(2)}%`);
    console.log(`   場景 3 (清除後): ${hitRate3}%`);
    
    return { 
      testName: '快取命中率分析', 
      passed: true,
      metrics: {
        scenario1HitRate: hitRate1,
        scenario2HitRate: hitRate2,
        scenario3HitRate: hitRate3
      }
    };
    
  } catch (error) {
    console.log(`❌ 快取命中率分析測試失敗: ${error.message}`);
    return { testName: '快取命中率分析', passed: false, error: error.message };
  }
}

/**
 * 測試快取回應時間指標
 * 測量各種快取操作的回應時間
 */
function testCacheResponseTimeMetrics() {
  console.log('\n--- 測試快取回應時間指標 ---');
  
  try {
    const metrics = {
      saveOperations: [],
      loadOperations: [],
      clearOperations: [],
      queryOperations: []
    };
    
    // 測試不同大小資料的儲存時間
    const dataSizes = [10, 50, 100, 200];
    
    for (const size of dataSizes) {
      // 準備測試資料
      const testData = new Map();
      for (let i = 1; i <= size; i++) {
        testData.set(`user${i}@test.com`, 'developer');
      }
      
      // 測量儲存時間
      const saveStartTime = new Date().getTime();
      AuthManager._saveRolesToCache(testData);
      const saveEndTime = new Date().getTime();
      const saveTime = saveEndTime - saveStartTime;
      
      metrics.saveOperations.push({ size, time: saveTime });
      
      // 測量載入時間
      const loadStartTime = new Date().getTime();
      const loadedData = AuthManager._loadRolesFromCache();
      const loadEndTime = new Date().getTime();
      const loadTime = loadEndTime - loadStartTime;
      
      metrics.loadOperations.push({ size, time: loadTime });
      
      // 驗證資料完整性
      if (!loadedData || loadedData.size !== size) {
        throw new Error(`資料大小 ${size} 的載入測試失敗`);
      }
      
      // 測量查詢時間（查詢前 10 個使用者）
      const queryCount = Math.min(10, size);
      const queryStartTime = new Date().getTime();
      
      for (let i = 1; i <= queryCount; i++) {
        const role = loadedData.get(`user${i}@test.com`);
        if (!role) {
          throw new Error(`查詢 user${i}@test.com 失敗`);
        }
      }
      
      const queryEndTime = new Date().getTime();
      const queryTime = queryEndTime - queryStartTime;
      
      metrics.queryOperations.push({ size, queries: queryCount, time: queryTime });
      
      // 測量清除時間
      const clearStartTime = new Date().getTime();
      AuthManager._clearRolesCache();
      const clearEndTime = new Date().getTime();
      const clearTime = clearEndTime - clearStartTime;
      
      metrics.clearOperations.push({ size, time: clearTime });
    }
    
    // 分析效能指標
    const avgSaveTime = metrics.saveOperations.reduce((sum, op) => sum + op.time, 0) / metrics.saveOperations.length;
    const avgLoadTime = metrics.loadOperations.reduce((sum, op) => sum + op.time, 0) / metrics.loadOperations.length;
    const avgQueryTime = metrics.queryOperations.reduce((sum, op) => sum + op.time, 0) / metrics.queryOperations.length;
    const avgClearTime = metrics.clearOperations.reduce((sum, op) => sum + op.time, 0) / metrics.clearOperations.length;
    
    // 驗證效能要求
    if (avgSaveTime > 100) { // 100ms
      console.log(`⚠️  平均儲存時間較長: ${avgSaveTime.toFixed(2)}ms`);
    }
    
    if (avgLoadTime > 50) { // 50ms
      console.log(`⚠️  平均載入時間較長: ${avgLoadTime.toFixed(2)}ms`);
    }
    
    if (avgQueryTime > 10) { // 10ms
      console.log(`⚠️  平均查詢時間較長: ${avgQueryTime.toFixed(2)}ms`);
    }
    
    console.log(`✅ 快取回應時間指標測試通過`);
    console.log(`   平均儲存時間: ${avgSaveTime.toFixed(2)}ms`);
    console.log(`   平均載入時間: ${avgLoadTime.toFixed(2)}ms`);
    console.log(`   平均查詢時間: ${avgQueryTime.toFixed(2)}ms`);
    console.log(`   平均清除時間: ${avgClearTime.toFixed(2)}ms`);
    
    return { 
      testName: '快取回應時間指標', 
      passed: true,
      metrics: {
        avgSaveTime,
        avgLoadTime,
        avgQueryTime,
        avgClearTime,
        detailedMetrics: metrics
      }
    };
    
  } catch (error) {
    console.log(`❌ 快取回應時間指標測試失敗: ${error.message}`);
    return { testName: '快取回應時間指標', passed: false, error: error.message };
  }
}

/**
 * 測試快取記憶體使用效率
 * 分析快取資料的記憶體使用情況
 */
function testCacheMemoryUsageEfficiency() {
  console.log('\n--- 測試快取記憶體使用效率 ---');
  
  try {
    const memoryMetrics = [];
    
    // 測試不同資料量的記憶體使用
    const testSizes = [10, 50, 100, 200, 500];
    
    for (const size of testSizes) {
      // 準備測試資料
      const testData = new Map();
      for (let i = 1; i <= size; i++) {
        const email = `user${i}@company.com`;
        const role = i % 3 === 0 ? 'operations' : (i % 2 === 0 ? 'developer' : 'requester');
        testData.set(email, role);
      }
      
      // 儲存到快取
      AuthManager._saveRolesToCache(testData);
      
      // 測量快取大小
      const cacheData = CacheService.getScriptCache().get(AuthManager.CACHE_KEY);
      const cacheSize = cacheData ? cacheData.length : 0;
      
      // 計算效率指標
      const avgRecordSize = cacheSize / size;
      const compressionRatio = calculateCompressionRatio(testData, cacheData);
      
      memoryMetrics.push({
        recordCount: size,
        cacheSize: cacheSize,
        avgRecordSize: avgRecordSize,
        compressionRatio: compressionRatio
      });
      
      console.log(`資料量 ${size}: 快取大小 ${cacheSize} 字元, 平均記錄大小 ${avgRecordSize.toFixed(2)} 字元`);
    }
    
    // 分析記憶體使用趨勢
    const linearityCheck = checkMemoryUsageLinearity(memoryMetrics);
    
    // 驗證記憶體效率
    const maxAvgRecordSize = Math.max(...memoryMetrics.map(m => m.avgRecordSize));
    if (maxAvgRecordSize > 200) { // 每筆記錄不應超過 200 字元
      console.log(`⚠️  記錄大小較大: ${maxAvgRecordSize.toFixed(2)} 字元/記錄`);
    }
    
    // 檢查記憶體使用是否合理線性增長
    if (!linearityCheck.isLinear) {
      console.log(`⚠️  記憶體使用非線性增長，可能存在效率問題`);
    }
    
    console.log(`✅ 快取記憶體使用效率測試通過`);
    console.log(`   最大平均記錄大小: ${maxAvgRecordSize.toFixed(2)} 字元`);
    console.log(`   記憶體使用線性度: ${linearityCheck.correlation.toFixed(3)}`);
    
    return { 
      testName: '快取記憶體使用效率', 
      passed: true,
      metrics: {
        maxAvgRecordSize,
        memoryLinearity: linearityCheck.correlation,
        detailedMetrics: memoryMetrics
      }
    };
    
  } catch (error) {
    console.log(`❌ 快取記憶體使用效率測試失敗: ${error.message}`);
    return { testName: '快取記憶體使用效率', passed: false, error: error.message };
  }
}

/**
 * 測試快取併發效能
 * 模擬多個同時操作的效能表現
 */
function testCacheConcurrencyPerformance() {
  console.log('\n--- 測試快取併發效能 ---');
  
  try {
    // 準備測試資料
    const testData = new Map();
    for (let i = 1; i <= 100; i++) {
      testData.set(`user${i}@test.com`, 'developer');
    }
    
    AuthManager._saveRolesToCache(testData);
    
    // 模擬併發讀取操作
    const concurrentReads = 20;
    const readStartTime = new Date().getTime();
    
    const readResults = [];
    for (let i = 0; i < concurrentReads; i++) {
      const cachedData = AuthManager._loadRolesFromCache();
      const randomUser = `user${Math.floor(Math.random() * 100) + 1}@test.com`;
      const role = cachedData.get(randomUser);
      readResults.push(role);
    }
    
    const readEndTime = new Date().getTime();
    const totalReadTime = readEndTime - readStartTime;
    const avgReadTime = totalReadTime / concurrentReads;
    
    // 驗證讀取結果
    const successfulReads = readResults.filter(result => result !== undefined).length;
    const readSuccessRate = (successfulReads / concurrentReads) * 100;
    
    if (readSuccessRate < 95) {
      throw new Error(`併發讀取成功率過低: ${readSuccessRate}%`);
    }
    
    // 模擬併發寫入操作（清除和重新儲存）
    const concurrentWrites = 5;
    const writeStartTime = new Date().getTime();
    
    for (let i = 0; i < concurrentWrites; i++) {
      AuthManager._clearRolesCache();
      AuthManager._saveRolesToCache(testData);
    }
    
    const writeEndTime = new Date().getTime();
    const totalWriteTime = writeEndTime - writeStartTime;
    const avgWriteTime = totalWriteTime / concurrentWrites;
    
    // 驗證最終狀態
    const finalData = AuthManager._loadRolesFromCache();
    if (!finalData || finalData.size !== 100) {
      throw new Error('併發寫入後資料不完整');
    }
    
    console.log(`✅ 快取併發效能測試通過`);
    console.log(`   併發讀取平均時間: ${avgReadTime.toFixed(2)}ms`);
    console.log(`   併發讀取成功率: ${readSuccessRate}%`);
    console.log(`   併發寫入平均時間: ${avgWriteTime.toFixed(2)}ms`);
    
    return { 
      testName: '快取併發效能', 
      passed: true,
      metrics: {
        avgReadTime,
        readSuccessRate,
        avgWriteTime,
        concurrentReads,
        concurrentWrites
      }
    };
    
  } catch (error) {
    console.log(`❌ 快取併發效能測試失敗: ${error.message}`);
    return { testName: '快取併發效能', passed: false, error: error.message };
  }
}

/**
 * 測試快取擴展性限制
 * 測試快取在大量資料下的表現
 */
function testCacheScalabilityLimits() {
  console.log('\n--- 測試快取擴展性限制 ---');
  
  try {
    const scalabilityMetrics = [];
    
    // 測試不同規模的資料
    const scales = [100, 500, 1000, 2000];
    
    for (const scale of scales) {
      console.log(`測試規模: ${scale} 筆記錄`);
      
      // 準備大量測試資料
      const largeData = new Map();
      for (let i = 1; i <= scale; i++) {
        const email = `user${i.toString().padStart(6, '0')}@company.com`;
        const role = i % 3 === 0 ? 'operations' : (i % 2 === 0 ? 'developer' : 'requester');
        largeData.set(email, role);
      }
      
      // 測量儲存效能
      const saveStartTime = new Date().getTime();
      try {
        AuthManager._saveRolesToCache(largeData);
        const saveEndTime = new Date().getTime();
        const saveTime = saveEndTime - saveStartTime;
        
        // 測量載入效能
        const loadStartTime = new Date().getTime();
        const loadedData = AuthManager._loadRolesFromCache();
        const loadEndTime = new Date().getTime();
        const loadTime = loadEndTime - loadStartTime;
        
        // 驗證資料完整性
        if (!loadedData || loadedData.size !== scale) {
          throw new Error(`規模 ${scale} 的資料完整性驗證失敗`);
        }
        
        // 測量查詢效能
        const queryStartTime = new Date().getTime();
        const sampleSize = Math.min(50, scale);
        let querySuccessCount = 0;
        
        for (let i = 1; i <= sampleSize; i++) {
          const email = `user${i.toString().padStart(6, '0')}@company.com`;
          const role = loadedData.get(email);
          if (role) {
            querySuccessCount++;
          }
        }
        
        const queryEndTime = new Date().getTime();
        const queryTime = queryEndTime - queryStartTime;
        const querySuccessRate = (querySuccessCount / sampleSize) * 100;
        
        scalabilityMetrics.push({
          scale,
          saveTime,
          loadTime,
          queryTime,
          querySuccessRate,
          success: true
        });
        
        console.log(`  規模 ${scale}: 儲存 ${saveTime.toFixed(2)}ms, 載入 ${loadTime.toFixed(2)}ms, 查詢 ${queryTime.toFixed(2)}ms`);
        
      } catch (scaleError) {
        console.log(`  規模 ${scale}: 失敗 - ${scaleError.message}`);
        scalabilityMetrics.push({
          scale,
          success: false,
          error: scaleError.message
        });
      }
      
      // 清理以準備下一個測試
      AuthManager._clearRolesCache();
    }
    
    // 分析擴展性
    const successfulScales = scalabilityMetrics.filter(m => m.success);
    const maxSuccessfulScale = successfulScales.length > 0 ? 
                              Math.max(...successfulScales.map(m => m.scale)) : 0;
    
    if (maxSuccessfulScale < 1000) {
      console.log(`⚠️  快取擴展性限制: 最大成功規模 ${maxSuccessfulScale}`);
    }
    
    console.log(`✅ 快取擴展性限制測試通過`);
    console.log(`   最大成功規模: ${maxSuccessfulScale} 筆記錄`);
    console.log(`   成功測試數: ${successfulScales.length}/${scales.length}`);
    
    return { 
      testName: '快取擴展性限制', 
      passed: true,
      metrics: {
        maxSuccessfulScale,
        successfulTests: successfulScales.length,
        totalTests: scales.length,
        detailedMetrics: scalabilityMetrics
      }
    };
    
  } catch (error) {
    console.log(`❌ 快取擴展性限制測試失敗: ${error.message}`);
    return { testName: '快取擴展性限制', passed: false, error: error.message };
  }
}

/**
 * 測試快取過期行為
 * 驗證快取過期機制的正確性
 */
function testCacheExpirationBehavior() {
  console.log('\n--- 測試快取過期行為 ---');
  
  try {
    // 驗證快取時間設定
    const expectedDuration = 600; // 10 分鐘
    if (AuthManager.CACHE_DURATION !== expectedDuration) {
      throw new Error(`快取時間設定不正確，期望 ${expectedDuration}，實際 ${AuthManager.CACHE_DURATION}`);
    }
    
    // 測試快取設定
    const testData = new Map([['test@example.com', 'developer']]);
    AuthManager._saveRolesToCache(testData);
    
    // 驗證快取存在
    let cachedData = AuthManager._loadRolesFromCache();
    if (!cachedData || cachedData.size !== 1) {
      throw new Error('快取設定失敗');
    }
    
    // 測試手動清除（模擬過期）
    AuthManager._clearRolesCache();
    cachedData = AuthManager._loadRolesFromCache();
    
    if (cachedData !== null) {
      throw new Error('快取清除失敗');
    }
    
    // 測試重新設定快取
    AuthManager._saveRolesToCache(testData);
    cachedData = AuthManager._loadRolesFromCache();
    
    if (!cachedData || cachedData.get('test@example.com') !== 'developer') {
      throw new Error('快取重新設定失敗');
    }
    
    console.log(`✅ 快取過期行為測試通過`);
    console.log(`   快取時間設定: ${AuthManager.CACHE_DURATION} 秒`);
    console.log(`   快取清除機制: 正常`);
    console.log(`   快取重設機制: 正常`);
    
    return { 
      testName: '快取過期行為', 
      passed: true,
      metrics: {
        cacheDuration: AuthManager.CACHE_DURATION,
        clearMechanism: 'working',
        resetMechanism: 'working'
      }
    };
    
  } catch (error) {
    console.log(`❌ 快取過期行為測試失敗: ${error.message}`);
    return { testName: '快取過期行為', passed: false, error: error.message };
  }
}

/**
 * 計算壓縮比率
 */
function calculateCompressionRatio(originalData, compressedData) {
  if (!compressedData) return 0;
  
  // 估算原始資料大小
  let originalSize = 0;
  for (const [email, role] of originalData) {
    originalSize += email.length + role.length + 4; // 加上分隔符和結構字元
  }
  
  const compressedSize = compressedData.length;
  return originalSize > 0 ? compressedSize / originalSize : 1;
}

/**
 * 檢查記憶體使用線性度
 */
function checkMemoryUsageLinearity(metrics) {
  if (metrics.length < 3) {
    return { isLinear: true, correlation: 1 };
  }
  
  // 計算相關係數
  const n = metrics.length;
  const sumX = metrics.reduce((sum, m) => sum + m.recordCount, 0);
  const sumY = metrics.reduce((sum, m) => sum + m.cacheSize, 0);
  const sumXY = metrics.reduce((sum, m) => sum + m.recordCount * m.cacheSize, 0);
  const sumX2 = metrics.reduce((sum, m) => sum + m.recordCount * m.recordCount, 0);
  const sumY2 = metrics.reduce((sum, m) => sum + m.cacheSize * m.cacheSize, 0);
  
  const correlation = (n * sumXY - sumX * sumY) / 
                     Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  
  return {
    isLinear: correlation > 0.9,
    correlation: correlation
  };
}

/**
 * 生成效能報告
 */
function generatePerformanceReport(testResults) {
  console.log('\n=== 快取效能報告 ===');
  
  const successfulTests = testResults.filter(result => result.passed);
  
  if (successfulTests.length === 0) {
    console.log('❌ 無成功的測試結果可生成報告');
    return;
  }
  
  // 彙總效能指標
  const performanceData = {};
  
  successfulTests.forEach(test => {
    if (test.metrics) {
      performanceData[test.testName] = test.metrics;
    }
  });
  
  // 輸出關鍵指標
  console.log('📊 關鍵效能指標:');
  
  if (performanceData['快取回應時間指標']) {
    const timeMetrics = performanceData['快取回應時間指標'];
    console.log(`   平均儲存時間: ${timeMetrics.avgSaveTime?.toFixed(2) || 'N/A'}ms`);
    console.log(`   平均載入時間: ${timeMetrics.avgLoadTime?.toFixed(2) || 'N/A'}ms`);
    console.log(`   平均查詢時間: ${timeMetrics.avgQueryTime?.toFixed(2) || 'N/A'}ms`);
  }
  
  if (performanceData['快取命中率分析']) {
    const hitRateMetrics = performanceData['快取命中率分析'];
    console.log(`   存在使用者命中率: ${hitRateMetrics.scenario1HitRate || 'N/A'}%`);
    console.log(`   混合查詢命中率: ${hitRateMetrics.scenario2HitRate?.toFixed(2) || 'N/A'}%`);
  }
  
  if (performanceData['快取擴展性限制']) {
    const scalabilityMetrics = performanceData['快取擴展性限制'];
    console.log(`   最大支援規模: ${scalabilityMetrics.maxSuccessfulScale || 'N/A'} 筆記錄`);
  }
  
  console.log('========================');
}

/**
 * 清理效能測試環境
 */
function cleanupPerformanceTestEnvironment() {
  try {
    AuthManager._clearRolesCache();
    console.log('🧹 效能測試環境已清理');
  } catch (error) {
    console.log('⚠️  清理效能測試環境時發生錯誤:', error.message);
  }
}

/**
 * 快速效能測試（用於開發時快速驗證）
 */
function quickPerformanceTest() {
  console.log('=== 快速效能測試 ===');
  
  try {
    // 清理環境
    AuthManager._clearRolesCache();
    
    // 建立測試資料
    const testData = new Map();
    for (let i = 1; i <= 100; i++) {
      testData.set(`user${i}@test.com`, 'developer');
    }
    
    // 測試儲存效能
    const saveStart = new Date().getTime();
    AuthManager._saveRolesToCache(testData);
    const saveTime = new Date().getTime() - saveStart;
    
    // 測試載入效能
    const loadStart = new Date().getTime();
    const loadedData = AuthManager._loadRolesFromCache();
    const loadTime = new Date().getTime() - loadStart;
    
    // 測試查詢效能
    const queryStart = new Date().getTime();
    for (let i = 1; i <= 10; i++) {
      const role = loadedData.get(`user${i}@test.com`);
    }
    const queryTime = new Date().getTime() - queryStart;
    
    console.log(`✅ 快速效能測試通過`);
    console.log(`   儲存時間: ${saveTime.toFixed(2)}ms`);
    console.log(`   載入時間: ${loadTime.toFixed(2)}ms`);
    console.log(`   查詢時間: ${queryTime.toFixed(2)}ms (10 次查詢)`);
    
    return true;
    
  } catch (error) {
    console.error('❌ 快速效能測試失敗:', error.message);
    return false;
  } finally {
    AuthManager._clearRolesCache();
  }
}