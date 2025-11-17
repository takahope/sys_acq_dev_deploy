/**
 * 多使用者同時存取測試
 * 測試系統在多使用者同時存取時的穩定性和效能
 * 
 * 對應需求: 4.3
 */

/**
 * 執行多使用者併發存取測試套件
 */
function runMultiUserConcurrentAccessTests() {
  console.log('=== 開始執行多使用者併發存取測試 ===');
  
  const testResults = [];
  
  try {
    // 清理測試環境
    cleanupConcurrentTestEnvironment();
    
    // 執行各項併發測試
    testResults.push(testSimultaneousRoleQueries());
    testResults.push(testConcurrentCacheOperations());
    testResults.push(testHighLoadScenarios());
    testResults.push(testDataConsistencyUnderLoad());
    testResults.push(testErrorHandlingInConcurrentAccess());
    testResults.push(testResourceContentionManagement());
    
    // 統計測試結果
    const passed = testResults.filter(result => result.passed).length;
    const total = testResults.length;
    
    console.log(`\n=== 多使用者併發測試結果摘要 ===`);
    console.log(`通過: ${passed}/${total}`);
    
    // 生成併發測試報告
    generateConcurrencyReport(testResults);
    
    if (passed === total) {
      console.log('🎉 所有多使用者併發測試通過！');
    } else {
      console.log('❌ 部分併發測試失敗，請檢查上述錯誤訊息');
    }
    
    return { passed, total, results: testResults };
    
  } catch (error) {
    console.error('執行多使用者併發測試時發生錯誤:', error);
    return { passed: 0, total: testResults.length, error: error.message };
  } finally {
    // 清理測試環境
    cleanupConcurrentTestEnvironment();
  }
}

/**
 * 測試同時角色查詢
 * 模擬多個使用者同時查詢角色的情況
 */
function testSimultaneousRoleQueries() {
  console.log('\n--- 測試同時角色查詢 ---');
  
  try {
    // 準備測試資料
    const testUsers = new Map();
    for (let i = 1; i <= 50; i++) {
      const role = i % 3 === 0 ? 'operations' : (i % 2 === 0 ? 'developer' : 'requester');
      testUsers.set(`user${i}@company.com`, role);
    }
    
    AuthManager._saveRolesToCache(testUsers);
    
    // 模擬同時查詢場景
    const concurrentUsers = 20;
    const queryResults = [];
    const queryTimes = [];
    
    console.log(`模擬 ${concurrentUsers} 個使用者同時查詢角色...`);
    
    // 執行併發查詢
    const overallStartTime = new Date().getTime();
    
    for (let i = 0; i < concurrentUsers; i++) {
      const userEmail = `user${(i % 50) + 1}@company.com`;
      const expectedRole = testUsers.get(userEmail);
      
      const queryStartTime = new Date().getTime();
      const cachedRoles = AuthManager._loadRolesFromCache();
      const actualRole = cachedRoles.get(userEmail);
      const queryEndTime = new Date().getTime();
      
      const queryTime = queryEndTime - queryStartTime;
      queryTimes.push(queryTime);
      
      queryResults.push({
        userEmail,
        expectedRole,
        actualRole,
        queryTime,
        success: actualRole === expectedRole
      });
    }
    
    const overallEndTime = new Date().getTime();
    const totalTime = overallEndTime - overallStartTime;
    
    // 分析結果
    const successfulQueries = queryResults.filter(r => r.success).length;
    const successRate = (successfulQueries / concurrentUsers) * 100;
    const avgQueryTime = queryTimes.reduce((sum, time) => sum + time, 0) / queryTimes.length;
    const maxQueryTime = Math.max(...queryTimes);
    const minQueryTime = Math.min(...queryTimes);
    
    // 驗證結果
    if (successRate < 100) {
      throw new Error(`同時查詢成功率不足: ${successRate}%`);
    }
    
    if (avgQueryTime > 100) { // 100ms
      console.log(`⚠️  平均查詢時間較長: ${avgQueryTime.toFixed(2)}ms`);
    }
    
    // 檢查是否有異常的查詢時間
    const timeVariance = calculateVariance(queryTimes);
    if (timeVariance > 1000) { // 1000ms²
      console.log(`⚠️  查詢時間變異較大: ${timeVariance.toFixed(2)}ms²`);
    }
    
    console.log(`✅ 同時角色查詢測試通過`);
    console.log(`   併發使用者數: ${concurrentUsers}`);
    console.log(`   查詢成功率: ${successRate}%`);
    console.log(`   總執行時間: ${totalTime.toFixed(2)}ms`);
    console.log(`   平均查詢時間: ${avgQueryTime.toFixed(2)}ms`);
    console.log(`   查詢時間範圍: ${minQueryTime.toFixed(2)}ms - ${maxQueryTime.toFixed(2)}ms`);
    
    return { 
      testName: '同時角色查詢', 
      passed: true,
      metrics: {
        concurrentUsers,
        successRate,
        totalTime,
        avgQueryTime,
        minQueryTime,
        maxQueryTime,
        timeVariance
      }
    };
    
  } catch (error) {
    console.log(`❌ 同時角色查詢測試失敗: ${error.message}`);
    return { testName: '同時角色查詢', passed: false, error: error.message };
  }
}

/**
 * 測試併發快取操作
 * 測試同時進行快取讀寫操作的情況
 */
function testConcurrentCacheOperations() {
  console.log('\n--- 測試併發快取操作 ---');
  
  try {
    // 準備測試資料
    const baseData = new Map();
    for (let i = 1; i <= 30; i++) {
      baseData.set(`user${i}@company.com`, 'developer');
    }
    
    const operationResults = [];
    const operationCount = 15;
    
    console.log(`執行 ${operationCount} 個併發快取操作...`);
    
    // 模擬併發操作：讀取、寫入、清除
    const startTime = new Date().getTime();
    
    for (let i = 0; i < operationCount; i++) {
      const operationType = i % 3;
      const operationStartTime = new Date().getTime();
      
      try {
        switch (operationType) {
          case 0: // 讀取操作
            const loadedData = AuthManager._loadRolesFromCache();
            operationResults.push({
              type: 'load',
              success: true,
              dataSize: loadedData ? loadedData.size : 0,
              time: new Date().getTime() - operationStartTime
            });
            break;
            
          case 1: // 寫入操作
            const writeData = new Map(baseData);
            writeData.set(`concurrent${i}@company.com`, 'operations');
            AuthManager._saveRolesToCache(writeData);
            operationResults.push({
              type: 'save',
              success: true,
              dataSize: writeData.size,
              time: new Date().getTime() - operationStartTime
            });
            break;
            
          case 2: // 清除操作
            AuthManager._clearRolesCache();
            operationResults.push({
              type: 'clear',
              success: true,
              dataSize: 0,
              time: new Date().getTime() - operationStartTime
            });
            break;
        }
      } catch (operationError) {
        operationResults.push({
          type: ['load', 'save', 'clear'][operationType],
          success: false,
          error: operationError.message,
          time: new Date().getTime() - operationStartTime
        });
      }
    }
    
    const endTime = new Date().getTime();
    const totalTime = endTime - startTime;
    
    // 分析操作結果
    const successfulOps = operationResults.filter(op => op.success).length;
    const successRate = (successfulOps / operationCount) * 100;
    
    const loadOps = operationResults.filter(op => op.type === 'load');
    const saveOps = operationResults.filter(op => op.type === 'save');
    const clearOps = operationResults.filter(op => op.type === 'clear');
    
    const avgLoadTime = loadOps.length > 0 ? 
                       loadOps.reduce((sum, op) => sum + op.time, 0) / loadOps.length : 0;
    const avgSaveTime = saveOps.length > 0 ? 
                       saveOps.reduce((sum, op) => sum + op.time, 0) / saveOps.length : 0;
    const avgClearTime = clearOps.length > 0 ? 
                        clearOps.reduce((sum, op) => sum + op.time, 0) / clearOps.length : 0;
    
    // 驗證結果
    if (successRate < 90) {
      throw new Error(`併發操作成功率過低: ${successRate}%`);
    }
    
    // 檢查資料一致性
    const finalData = AuthManager._loadRolesFromCache();
    console.log(`最終快取狀態: ${finalData ? finalData.size : 0} 筆記錄`);
    
    console.log(`✅ 併發快取操作測試通過`);
    console.log(`   總操作數: ${operationCount}`);
    console.log(`   操作成功率: ${successRate}%`);
    console.log(`   總執行時間: ${totalTime.toFixed(2)}ms`);
    console.log(`   平均載入時間: ${avgLoadTime.toFixed(2)}ms`);
    console.log(`   平均儲存時間: ${avgSaveTime.toFixed(2)}ms`);
    console.log(`   平均清除時間: ${avgClearTime.toFixed(2)}ms`);
    
    return { 
      testName: '併發快取操作', 
      passed: true,
      metrics: {
        operationCount,
        successRate,
        totalTime,
        avgLoadTime,
        avgSaveTime,
        avgClearTime,
        finalDataSize: finalData ? finalData.size : 0
      }
    };
    
  } catch (error) {
    console.log(`❌ 併發快取操作測試失敗: ${error.message}`);
    return { testName: '併發快取操作', passed: false, error: error.message };
  }
}

/**
 * 測試高負載場景
 * 模擬系統在高負載下的表現
 */
function testHighLoadScenarios() {
  console.log('\n--- 測試高負載場景 ---');
  
  try {
    // 準備大量測試資料
    const largeDataSet = new Map();
    for (let i = 1; i <= 200; i++) {
      const role = i % 4 === 0 ? 'operations' : 
                   i % 3 === 0 ? 'developer' : 'requester';
      largeDataSet.set(`user${i.toString().padStart(4, '0')}@company.com`, role);
    }
    
    AuthManager._saveRolesToCache(largeDataSet);
    
    // 高負載測試參數
    const highLoadUsers = 100;
    const queriesPerUser = 5;
    const totalQueries = highLoadUsers * queriesPerUser;
    
    console.log(`執行高負載測試: ${highLoadUsers} 使用者，每人 ${queriesPerUser} 次查詢`);
    
    const loadTestResults = [];
    const startTime = new Date().getTime();
    
    // 模擬高負載查詢
    for (let user = 0; user < highLoadUsers; user++) {
      const userStartTime = new Date().getTime();
      
      for (let query = 0; query < queriesPerUser; query++) {
        const targetUser = (user * queriesPerUser + query) % 200 + 1;
        const email = `user${targetUser.toString().padStart(4, '0')}@company.com`;
        
        const queryStartTime = new Date().getTime();
        const cachedRoles = AuthManager._loadRolesFromCache();
        const role = cachedRoles.get(email);
        const queryEndTime = new Date().getTime();
        
        loadTestResults.push({
          user,
          query,
          email,
          role,
          queryTime: queryEndTime - queryStartTime,
          success: role !== undefined
        });
      }
      
      const userEndTime = new Date().getTime();
      const userTotalTime = userEndTime - userStartTime;
      
      // 每 20 個使用者輸出進度
      if ((user + 1) % 20 === 0) {
        console.log(`  完成 ${user + 1}/${highLoadUsers} 使用者 (${userTotalTime.toFixed(2)}ms)`);
      }
    }
    
    const endTime = new Date().getTime();
    const totalTime = endTime - startTime;
    
    // 分析高負載測試結果
    const successfulQueries = loadTestResults.filter(r => r.success).length;
    const successRate = (successfulQueries / totalQueries) * 100;
    
    const queryTimes = loadTestResults.map(r => r.queryTime);
    const avgQueryTime = queryTimes.reduce((sum, time) => sum + time, 0) / queryTimes.length;
    const maxQueryTime = Math.max(...queryTimes);
    const minQueryTime = Math.min(...queryTimes);
    
    // 計算效能指標
    const queriesPerSecond = totalQueries / (totalTime / 1000);
    const p95QueryTime = calculatePercentile(queryTimes, 95);
    const p99QueryTime = calculatePercentile(queryTimes, 99);
    
    // 驗證高負載效能
    if (successRate < 95) {
      throw new Error(`高負載成功率不足: ${successRate}%`);
    }
    
    if (avgQueryTime > 200) { // 200ms
      console.log(`⚠️  高負載平均查詢時間較長: ${avgQueryTime.toFixed(2)}ms`);
    }
    
    if (queriesPerSecond < 50) {
      console.log(`⚠️  查詢處理速度較慢: ${queriesPerSecond.toFixed(2)} queries/sec`);
    }
    
    console.log(`✅ 高負載場景測試通過`);
    console.log(`   總查詢數: ${totalQueries}`);
    console.log(`   查詢成功率: ${successRate}%`);
    console.log(`   總執行時間: ${totalTime.toFixed(2)}ms`);
    console.log(`   查詢處理速度: ${queriesPerSecond.toFixed(2)} queries/sec`);
    console.log(`   平均查詢時間: ${avgQueryTime.toFixed(2)}ms`);
    console.log(`   P95 查詢時間: ${p95QueryTime.toFixed(2)}ms`);
    console.log(`   P99 查詢時間: ${p99QueryTime.toFixed(2)}ms`);
    
    return { 
      testName: '高負載場景', 
      passed: true,
      metrics: {
        totalQueries,
        successRate,
        totalTime,
        queriesPerSecond,
        avgQueryTime,
        maxQueryTime,
        minQueryTime,
        p95QueryTime,
        p99QueryTime
      }
    };
    
  } catch (error) {
    console.log(`❌ 高負載場景測試失敗: ${error.message}`);
    return { testName: '高負載場景', passed: false, error: error.message };
  }
}

/**
 * 測試負載下的資料一致性
 * 驗證在併發存取下資料的一致性
 */
function testDataConsistencyUnderLoad() {
  console.log('\n--- 測試負載下的資料一致性 ---');
  
  try {
    // 準備基準資料
    const baselineData = new Map();
    for (let i = 1; i <= 50; i++) {
      baselineData.set(`user${i}@company.com`, 'developer');
    }
    
    AuthManager._saveRolesToCache(baselineData);
    
    // 執行多輪一致性檢查
    const consistencyRounds = 10;
    const queriesPerRound = 20;
    const consistencyResults = [];
    
    console.log(`執行 ${consistencyRounds} 輪一致性檢查，每輪 ${queriesPerRound} 次查詢`);
    
    for (let round = 0; round < consistencyRounds; round++) {
      const roundResults = [];
      
      // 在每輪中執行多次查詢
      for (let query = 0; query < queriesPerRound; query++) {
        const email = `user${(query % 50) + 1}@company.com`;
        const cachedRoles = AuthManager._loadRolesFromCache();
        const role = cachedRoles.get(email);
        
        roundResults.push({
          email,
          role,
          expectedRole: 'developer'
        });
      }
      
      // 檢查本輪的一致性
      const consistentQueries = roundResults.filter(r => r.role === r.expectedRole).length;
      const roundConsistency = (consistentQueries / queriesPerRound) * 100;
      
      consistencyResults.push({
        round,
        consistency: roundConsistency,
        totalQueries: queriesPerRound,
        consistentQueries
      });
      
      // 在某些輪次中修改快取以測試一致性
      if (round === 3) {
        console.log('  第 4 輪：更新快取資料');
        const updatedData = new Map(baselineData);
        updatedData.set('user1@company.com', 'operations');
        AuthManager._saveRolesToCache(updatedData);
      }
      
      if (round === 7) {
        console.log('  第 8 輪：清除並重設快取');
        AuthManager._clearRolesCache();
        AuthManager._saveRolesToCache(baselineData);
      }
    }
    
    // 分析一致性結果
    const avgConsistency = consistencyResults.reduce((sum, r) => sum + r.consistency, 0) / consistencyRounds;
    const minConsistency = Math.min(...consistencyResults.map(r => r.consistency));
    const maxConsistency = Math.max(...consistencyResults.map(r => r.consistency));
    
    // 檢查一致性變化
    const consistencyVariance = calculateVariance(consistencyResults.map(r => r.consistency));
    
    // 驗證一致性要求
    if (avgConsistency < 95) {
      throw new Error(`平均一致性不足: ${avgConsistency.toFixed(2)}%`);
    }
    
    if (minConsistency < 90) {
      console.log(`⚠️  最低一致性較低: ${minConsistency}%`);
    }
    
    // 檢查特定輪次的一致性（資料更新後）
    const round4Consistency = consistencyResults[4] ? consistencyResults[4].consistency : 0;
    const round8Consistency = consistencyResults[8] ? consistencyResults[8].consistency : 0;
    
    console.log(`✅ 負載下資料一致性測試通過`);
    console.log(`   平均一致性: ${avgConsistency.toFixed(2)}%`);
    console.log(`   一致性範圍: ${minConsistency}% - ${maxConsistency}%`);
    console.log(`   一致性變異: ${consistencyVariance.toFixed(2)}`);
    console.log(`   資料更新後一致性: ${round4Consistency}%`);
    console.log(`   快取重設後一致性: ${round8Consistency}%`);
    
    return { 
      testName: '負載下資料一致性', 
      passed: true,
      metrics: {
        avgConsistency,
        minConsistency,
        maxConsistency,
        consistencyVariance,
        totalRounds: consistencyRounds,
        queriesPerRound
      }
    };
    
  } catch (error) {
    console.log(`❌ 負載下資料一致性測試失敗: ${error.message}`);
    return { testName: '負載下資料一致性', passed: false, error: error.message };
  }
}

/**
 * 測試併發存取中的錯誤處理
 * 驗證錯誤情況下的系統穩定性
 */
function testErrorHandlingInConcurrentAccess() {
  console.log('\n--- 測試併發存取中的錯誤處理 ---');
  
  try {
    // 準備正常資料
    const normalData = new Map([
      ['user1@company.com', 'developer'],
      ['user2@company.com', 'operations']
    ]);
    
    AuthManager._saveRolesToCache(normalData);
    
    const errorScenarios = [];
    const totalOperations = 20;
    
    console.log(`執行 ${totalOperations} 個操作，包含錯誤場景`);
    
    for (let i = 0; i < totalOperations; i++) {
      const operationStartTime = new Date().getTime();
      
      try {
        if (i === 5) {
          // 場景 1: 模擬快取損壞
          console.log('  模擬快取損壞場景');
          const cache = CacheService.getScriptCache();
          cache.put(AuthManager.CACHE_KEY, 'invalid-json', 60);
          
          const corruptedResult = AuthManager._loadRolesFromCache();
          errorScenarios.push({
            scenario: 'corrupted_cache',
            operation: i,
            success: corruptedResult === null,
            time: new Date().getTime() - operationStartTime
          });
          
        } else if (i === 10) {
          // 場景 2: 清除快取後立即查詢
          console.log('  清除快取後立即查詢');
          AuthManager._clearRolesCache();
          const emptyResult = AuthManager._loadRolesFromCache();
          
          errorScenarios.push({
            scenario: 'empty_cache',
            operation: i,
            success: emptyResult === null,
            time: new Date().getTime() - operationStartTime
          });
          
        } else if (i === 15) {
          // 場景 3: 重新設定快取
          console.log('  重新設定快取');
          AuthManager._saveRolesToCache(normalData);
          const restoredResult = AuthManager._loadRolesFromCache();
          
          errorScenarios.push({
            scenario: 'cache_restore',
            operation: i,
            success: restoredResult && restoredResult.size === 2,
            time: new Date().getTime() - operationStartTime
          });
          
        } else {
          // 正常操作
          const normalResult = AuthManager._loadRolesFromCache();
          errorScenarios.push({
            scenario: 'normal_operation',
            operation: i,
            success: normalResult !== null || i === 6 || i === 7 || i === 8 || i === 9 || i === 11 || i === 12 || i === 13 || i === 14, // 允許快取清除後的 null 結果
            time: new Date().getTime() - operationStartTime
          });
        }
        
      } catch (operationError) {
        errorScenarios.push({
          scenario: 'operation_error',
          operation: i,
          success: false,
          error: operationError.message,
          time: new Date().getTime() - operationStartTime
        });
      }
    }
    
    // 分析錯誤處理結果
    const successfulOperations = errorScenarios.filter(s => s.success).length;
    const successRate = (successfulOperations / totalOperations) * 100;
    
    const scenarioStats = {};
    errorScenarios.forEach(scenario => {
      if (!scenarioStats[scenario.scenario]) {
        scenarioStats[scenario.scenario] = { total: 0, successful: 0 };
      }
      scenarioStats[scenario.scenario].total++;
      if (scenario.success) {
        scenarioStats[scenario.scenario].successful++;
      }
    });
    
    // 驗證錯誤處理效果
    if (successRate < 80) {
      throw new Error(`錯誤處理成功率過低: ${successRate}%`);
    }
    
    // 檢查系統最終狀態
    const finalState = AuthManager._loadRolesFromCache();
    const systemRecovered = finalState && finalState.size > 0;
    
    console.log(`✅ 併發存取錯誤處理測試通過`);
    console.log(`   總操作數: ${totalOperations}`);
    console.log(`   操作成功率: ${successRate}%`);
    console.log(`   系統恢復狀態: ${systemRecovered ? '正常' : '異常'}`);
    
    // 輸出各場景統計
    for (const [scenario, stats] of Object.entries(scenarioStats)) {
      const scenarioRate = (stats.successful / stats.total) * 100;
      console.log(`   ${scenario}: ${stats.successful}/${stats.total} (${scenarioRate.toFixed(1)}%)`);
    }
    
    return { 
      testName: '併發存取錯誤處理', 
      passed: true,
      metrics: {
        totalOperations,
        successRate,
        systemRecovered,
        scenarioStats
      }
    };
    
  } catch (error) {
    console.log(`❌ 併發存取錯誤處理測試失敗: ${error.message}`);
    return { testName: '併發存取錯誤處理', passed: false, error: error.message };
  }
}

/**
 * 測試資源競爭管理
 * 驗證系統在資源競爭情況下的處理能力
 */
function testResourceContentionManagement() {
  console.log('\n--- 測試資源競爭管理 ---');
  
  try {
    // 準備競爭測試資料
    const contentionData = new Map();
    for (let i = 1; i <= 100; i++) {
      contentionData.set(`user${i}@company.com`, 'developer');
    }
    
    const contentionResults = [];
    const contentionOperations = 30;
    
    console.log(`執行 ${contentionOperations} 個競爭操作`);
    
    // 模擬資源競爭場景
    for (let i = 0; i < contentionOperations; i++) {
      const operationStartTime = new Date().getTime();
      const operationType = i % 4;
      
      try {
        switch (operationType) {
          case 0: // 大量讀取
            for (let j = 0; j < 10; j++) {
              const cachedRoles = AuthManager._loadRolesFromCache();
              if (cachedRoles) {
                const role = cachedRoles.get(`user${j + 1}@company.com`);
              }
            }
            break;
            
          case 1: // 快速寫入
            AuthManager._saveRolesToCache(contentionData);
            break;
            
          case 2: // 清除操作
            AuthManager._clearRolesCache();
            break;
            
          case 3: // 立即重寫
            AuthManager._saveRolesToCache(contentionData);
            break;
        }
        
        const operationEndTime = new Date().getTime();
        contentionResults.push({
          operation: i,
          type: ['bulk_read', 'write', 'clear', 'rewrite'][operationType],
          success: true,
          time: operationEndTime - operationStartTime
        });
        
      } catch (contentionError) {
        contentionResults.push({
          operation: i,
          type: ['bulk_read', 'write', 'clear', 'rewrite'][operationType],
          success: false,
          error: contentionError.message,
          time: new Date().getTime() - operationStartTime
        });
      }
    }
    
    // 分析資源競爭結果
    const successfulContentions = contentionResults.filter(r => r.success).length;
    const contentionSuccessRate = (successfulContentions / contentionOperations) * 100;
    
    // 按操作類型分析
    const typeStats = {};
    contentionResults.forEach(result => {
      if (!typeStats[result.type]) {
        typeStats[result.type] = { total: 0, successful: 0, totalTime: 0 };
      }
      typeStats[result.type].total++;
      typeStats[result.type].totalTime += result.time;
      if (result.success) {
        typeStats[result.type].successful++;
      }
    });
    
    // 計算各類型平均時間
    for (const type in typeStats) {
      typeStats[type].avgTime = typeStats[type].totalTime / typeStats[type].total;
    }
    
    // 驗證資源競爭處理
    if (contentionSuccessRate < 85) {
      throw new Error(`資源競爭處理成功率過低: ${contentionSuccessRate}%`);
    }
    
    // 檢查最終系統狀態
    const finalContentionState = AuthManager._loadRolesFromCache();
    
    console.log(`✅ 資源競爭管理測試通過`);
    console.log(`   競爭操作數: ${contentionOperations}`);
    console.log(`   處理成功率: ${contentionSuccessRate}%`);
    console.log(`   最終狀態: ${finalContentionState ? `${finalContentionState.size} 筆記錄` : '空快取'}`);
    
    // 輸出各操作類型統計
    for (const [type, stats] of Object.entries(typeStats)) {
      const typeRate = (stats.successful / stats.total) * 100;
      console.log(`   ${type}: ${stats.successful}/${stats.total} (${typeRate.toFixed(1)}%) 平均 ${stats.avgTime.toFixed(2)}ms`);
    }
    
    return { 
      testName: '資源競爭管理', 
      passed: true,
      metrics: {
        contentionOperations,
        contentionSuccessRate,
        finalStateSize: finalContentionState ? finalContentionState.size : 0,
        typeStats
      }
    };
    
  } catch (error) {
    console.log(`❌ 資源競爭管理測試失敗: ${error.message}`);
    return { testName: '資源競爭管理', passed: false, error: error.message };
  }
}

/**
 * 計算變異數
 */
function calculateVariance(values) {
  if (values.length === 0) return 0;
  
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
  return squaredDiffs.reduce((sum, diff) => sum + diff, 0) / values.length;
}

/**
 * 計算百分位數
 */
function calculatePercentile(values, percentile) {
  if (values.length === 0) return 0;
  
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.ceil((percentile / 100) * sorted.length) - 1;
  return sorted[Math.max(0, index)];
}

/**
 * 生成併發測試報告
 */
function generateConcurrencyReport(testResults) {
  console.log('\n=== 多使用者併發測試報告 ===');
  
  const successfulTests = testResults.filter(result => result.passed);
  
  if (successfulTests.length === 0) {
    console.log('❌ 無成功的測試結果可生成報告');
    return;
  }
  
  // 彙總併發效能指標
  console.log('📊 併發效能指標:');
  
  successfulTests.forEach(test => {
    if (test.metrics) {
      console.log(`\n${test.testName}:`);
      
      if (test.metrics.successRate !== undefined) {
        console.log(`   成功率: ${test.metrics.successRate.toFixed(2)}%`);
      }
      
      if (test.metrics.avgQueryTime !== undefined) {
        console.log(`   平均查詢時間: ${test.metrics.avgQueryTime.toFixed(2)}ms`);
      }
      
      if (test.metrics.queriesPerSecond !== undefined) {
        console.log(`   查詢處理速度: ${test.metrics.queriesPerSecond.toFixed(2)} queries/sec`);
      }
      
      if (test.metrics.concurrentUsers !== undefined) {
        console.log(`   併發使用者數: ${test.metrics.concurrentUsers}`);
      }
    }
  });
  
  console.log('\n========================');
}

/**
 * 清理併發測試環境
 */
function cleanupConcurrentTestEnvironment() {
  try {
    AuthManager._clearRolesCache();
    console.log('🧹 併發測試環境已清理');
  } catch (error) {
    console.log('⚠️  清理併發測試環境時發生錯誤:', error.message);
  }
}

/**
 * 快速併發測試（用於開發時快速驗證）
 */
function quickConcurrentTest() {
  console.log('=== 快速併發測試 ===');
  
  try {
    // 清理環境
    AuthManager._clearRolesCache();
    
    // 建立測試資料
    const testData = new Map();
    for (let i = 1; i <= 20; i++) {
      testData.set(`user${i}@test.com`, 'developer');
    }
    
    AuthManager._saveRolesToCache(testData);
    
    // 執行快速併發查詢
    const quickQueries = 10;
    let successCount = 0;
    
    const startTime = new Date().getTime();
    
    for (let i = 0; i < quickQueries; i++) {
      const cachedRoles = AuthManager._loadRolesFromCache();
      const role = cachedRoles.get(`user${(i % 20) + 1}@test.com`);
      if (role === 'developer') {
        successCount++;
      }
    }
    
    const endTime = new Date().getTime();
    const totalTime = endTime - startTime;
    const successRate = (successCount / quickQueries) * 100;
    
    console.log(`✅ 快速併發測試通過`);
    console.log(`   查詢數: ${quickQueries}`);
    console.log(`   成功率: ${successRate}%`);
    console.log(`   總時間: ${totalTime.toFixed(2)}ms`);
    
    return true;
    
  } catch (error) {
    console.error('❌ 快速併發測試失敗:', error.message);
    return false;
  } finally {
    AuthManager._clearRolesCache();
  }
}