/**
 * 綜合整合測試套件
 * 整合所有測試模組，提供完整的測試執行和報告功能
 * 
 * 對應需求: 1.4, 2.4, 4.3
 */

/**
 * 執行完整的整合測試套件
 */
function runComprehensiveIntegrationTests() {
  console.log('=== 開始執行綜合整合測試套件 ===');
  console.log(`測試開始時間: ${new Date().toISOString()}`);
  
  const testSuiteResults = {
    startTime: new Date(),
    endTime: null,
    totalDuration: 0,
    suites: [],
    overallSummary: {
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      successRate: 0
    }
  };
  
  try {
    // 清理測試環境
    console.log('\n🧹 清理測試環境...');
    cleanupAllTestEnvironments();
    
    // 執行各個測試套件
    console.log('\n📋 執行測試套件...');
    
    // 1. 端到端權限驗證測試
    console.log('\n1️⃣ 執行端到端權限驗證測試');
    const endToEndResults = runEndToEndRolePermissionTests();
    testSuiteResults.suites.push({
      name: '端到端權限驗證',
      results: endToEndResults,
      category: 'integration'
    });
    
    // 2. 快取效能測試
    console.log('\n2️⃣ 執行快取效能測試');
    const performanceResults = runCachePerformanceTests();
    testSuiteResults.suites.push({
      name: '快取效能測試',
      results: performanceResults,
      category: 'performance'
    });
    
    // 3. 多使用者併發測試
    console.log('\n3️⃣ 執行多使用者併發測試');
    const concurrentResults = runMultiUserConcurrentAccessTests();
    testSuiteResults.suites.push({
      name: '多使用者併發測試',
      results: concurrentResults,
      category: 'concurrency'
    });
    
    // 4. 快取整合測試
    console.log('\n4️⃣ 執行快取整合測試');
    const cacheIntegrationResults = runCacheIntegrationTest();
    testSuiteResults.suites.push({
      name: '快取整合測試',
      results: { 
        passed: cacheIntegrationResults.success ? 1 : 0, 
        total: 1, 
        results: [cacheIntegrationResults] 
      },
      category: 'integration'
    });
    
    // 5. 設計規格符合性驗證
    console.log('\n5️⃣ 執行設計規格符合性驗證');
    const complianceResults = validateCacheDesignCompliance();
    testSuiteResults.suites.push({
      name: '設計規格符合性',
      results: { 
        passed: complianceResults.success ? complianceResults.passed : 0, 
        total: complianceResults.total || 1, 
        results: [complianceResults] 
      },
      category: 'compliance'
    });
    
    // 計算總體結果
    testSuiteResults.endTime = new Date();
    testSuiteResults.totalDuration = testSuiteResults.endTime - testSuiteResults.startTime;
    
    testSuiteResults.suites.forEach(suite => {
      testSuiteResults.overallSummary.totalTests += suite.results.total || 0;
      testSuiteResults.overallSummary.passedTests += suite.results.passed || 0;
    });
    
    testSuiteResults.overallSummary.failedTests = 
      testSuiteResults.overallSummary.totalTests - testSuiteResults.overallSummary.passedTests;
    
    testSuiteResults.overallSummary.successRate = 
      testSuiteResults.overallSummary.totalTests > 0 ? 
      (testSuiteResults.overallSummary.passedTests / testSuiteResults.overallSummary.totalTests) * 100 : 0;
    
    // 生成綜合報告
    generateComprehensiveReport(testSuiteResults);
    
    // 執行系統健康檢查
    performSystemHealthCheck();
    
    return testSuiteResults;
    
  } catch (error) {
    console.error('執行綜合整合測試時發生錯誤:', error);
    testSuiteResults.error = error.message;
    return testSuiteResults;
  } finally {
    // 最終清理
    console.log('\n🧹 執行最終清理...');
    cleanupAllTestEnvironments();
  }
}

/**
 * 生成綜合測試報告
 */
function generateComprehensiveReport(testSuiteResults) {
  console.log('\n' + '='.repeat(60));
  console.log('📊 綜合整合測試報告');
  console.log('='.repeat(60));
  
  // 基本資訊
  console.log(`\n📅 測試執行資訊:`);
  console.log(`   開始時間: ${testSuiteResults.startTime.toISOString()}`);
  console.log(`   結束時間: ${testSuiteResults.endTime.toISOString()}`);
  console.log(`   總執行時間: ${(testSuiteResults.totalDuration / 1000).toFixed(2)} 秒`);
  
  // 總體結果
  console.log(`\n🎯 總體測試結果:`);
  console.log(`   總測試數: ${testSuiteResults.overallSummary.totalTests}`);
  console.log(`   通過測試: ${testSuiteResults.overallSummary.passedTests}`);
  console.log(`   失敗測試: ${testSuiteResults.overallSummary.failedTests}`);
  console.log(`   成功率: ${testSuiteResults.overallSummary.successRate.toFixed(2)}%`);
  
  // 各套件詳細結果
  console.log(`\n📋 各測試套件結果:`);
  testSuiteResults.suites.forEach((suite, index) => {
    const status = suite.results.passed === suite.results.total ? '✅' : '❌';
    const successRate = suite.results.total > 0 ? 
                       (suite.results.passed / suite.results.total * 100).toFixed(1) : 0;
    
    console.log(`   ${index + 1}. ${status} ${suite.name}`);
    console.log(`      通過: ${suite.results.passed}/${suite.results.total} (${successRate}%)`);
    console.log(`      類別: ${suite.category}`);
    
    // 顯示失敗的測試
    if (suite.results.results && Array.isArray(suite.results.results)) {
      const failedTests = suite.results.results.filter(r => !r.passed);
      if (failedTests.length > 0) {
        console.log(`      失敗項目:`);
        failedTests.forEach(failed => {
          console.log(`        - ${failed.testName || failed.name || 'Unknown'}: ${failed.error || 'No error message'}`);
        });
      }
    }
  });
  
  // 效能指標摘要
  generatePerformanceSummary(testSuiteResults);
  
  // 建議和結論
  generateRecommendations(testSuiteResults);
  
  console.log('\n' + '='.repeat(60));
}

/**
 * 生成效能指標摘要
 */
function generatePerformanceSummary(testSuiteResults) {
  console.log(`\n⚡ 效能指標摘要:`);
  
  // 尋找效能相關的測試結果
  const performanceSuite = testSuiteResults.suites.find(s => s.category === 'performance');
  const concurrencySuite = testSuiteResults.suites.find(s => s.category === 'concurrency');
  
  if (performanceSuite && performanceSuite.results.results) {
    const performanceTests = performanceSuite.results.results.filter(r => r.passed && r.metrics);
    
    performanceTests.forEach(test => {
      if (test.testName === '快取回應時間指標' && test.metrics) {
        console.log(`   快取操作時間:`);
        console.log(`     平均儲存時間: ${test.metrics.avgSaveTime?.toFixed(2) || 'N/A'}ms`);
        console.log(`     平均載入時間: ${test.metrics.avgLoadTime?.toFixed(2) || 'N/A'}ms`);
        console.log(`     平均查詢時間: ${test.metrics.avgQueryTime?.toFixed(2) || 'N/A'}ms`);
      }
      
      if (test.testName === '快取命中率分析' && test.metrics) {
        console.log(`   快取命中率:`);
        console.log(`     存在使用者: ${test.metrics.scenario1HitRate || 'N/A'}%`);
        console.log(`     混合查詢: ${test.metrics.scenario2HitRate?.toFixed(2) || 'N/A'}%`);
      }
      
      if (test.testName === '快取擴展性限制' && test.metrics) {
        console.log(`   擴展性:`);
        console.log(`     最大支援規模: ${test.metrics.maxSuccessfulScale || 'N/A'} 筆記錄`);
      }
    });
  }
  
  if (concurrencySuite && concurrencySuite.results.results) {
    const concurrencyTests = concurrencySuite.results.results.filter(r => r.passed && r.metrics);
    
    concurrencyTests.forEach(test => {
      if (test.testName === '高負載場景' && test.metrics) {
        console.log(`   併發效能:`);
        console.log(`     查詢處理速度: ${test.metrics.queriesPerSecond?.toFixed(2) || 'N/A'} queries/sec`);
        console.log(`     P95 查詢時間: ${test.metrics.p95QueryTime?.toFixed(2) || 'N/A'}ms`);
      }
      
      if (test.testName === '同時角色查詢' && test.metrics) {
        console.log(`   併發查詢:`);
        console.log(`     併發使用者數: ${test.metrics.concurrentUsers || 'N/A'}`);
        console.log(`     查詢成功率: ${test.metrics.successRate?.toFixed(2) || 'N/A'}%`);
      }
    });
  }
}

/**
 * 生成建議和結論
 */
function generateRecommendations(testSuiteResults) {
  console.log(`\n💡 建議和結論:`);
  
  const overallSuccess = testSuiteResults.overallSummary.successRate;
  
  if (overallSuccess >= 95) {
    console.log(`   ✅ 系統整體表現優秀 (${overallSuccess.toFixed(2)}% 成功率)`);
    console.log(`   ✅ 角色權限系統已準備好投入生產環境`);
    console.log(`   ✅ 快取機制運作正常，效能符合預期`);
  } else if (overallSuccess >= 85) {
    console.log(`   ⚠️  系統表現良好但有改進空間 (${overallSuccess.toFixed(2)}% 成功率)`);
    console.log(`   ⚠️  建議檢查失敗的測試項目並進行優化`);
  } else {
    console.log(`   ❌ 系統存在重大問題 (${overallSuccess.toFixed(2)}% 成功率)`);
    console.log(`   ❌ 不建議部署到生產環境，需要進行修復`);
  }
  
  // 具體建議
  const failedSuites = testSuiteResults.suites.filter(s => s.results.passed < s.results.total);
  
  if (failedSuites.length > 0) {
    console.log(`\n🔧 具體改進建議:`);
    
    failedSuites.forEach(suite => {
      console.log(`   ${suite.name}:`);
      
      if (suite.category === 'performance') {
        console.log(`     - 檢查快取配置和效能調優`);
        console.log(`     - 考慮增加快取時間或優化資料結構`);
      } else if (suite.category === 'concurrency') {
        console.log(`     - 檢查併發控制機制`);
        console.log(`     - 考慮實作更好的資源管理策略`);
      } else if (suite.category === 'integration') {
        console.log(`     - 檢查各模組間的整合邏輯`);
        console.log(`     - 驗證資料流程和錯誤處理`);
      }
    });
  }
  
  // 效能建議
  console.log(`\n🚀 效能優化建議:`);
  console.log(`   - 定期監控快取命中率，目標維持在 95% 以上`);
  console.log(`   - 根據實際使用情況調整快取過期時間`);
  console.log(`   - 實作快取預熱機制以提升初始效能`);
  console.log(`   - 考慮實作快取分層策略處理大量資料`);
}

/**
 * 執行系統健康檢查
 */
function performSystemHealthCheck() {
  console.log('\n🏥 執行系統健康檢查...');
  
  const healthCheck = {
    cacheSystem: false,
    authModule: false,
    errorHandling: false,
    dataValidation: false,
    overallHealth: false
  };
  
  try {
    // 檢查快取系統
    console.log('   檢查快取系統...');
    AuthManager._clearRolesCache();
    const testData = new Map([['health@test.com', 'developer']]);
    AuthManager._saveRolesToCache(testData);
    const loadedData = AuthManager._loadRolesFromCache();
    healthCheck.cacheSystem = loadedData && loadedData.get('health@test.com') === 'developer';
    
    // 檢查 AuthModule 基本功能
    console.log('   檢查 AuthModule 基本功能...');
    const userRole = AuthManager.getUserRole('health@test.com');
    healthCheck.authModule = userRole === 'developer';
    
    // 檢查錯誤處理
    console.log('   檢查錯誤處理機制...');
    const invalidRole = AuthManager.getUserRole('');
    healthCheck.errorHandling = invalidRole === 'requester'; // 預設角色
    
    // 檢查資料驗證
    console.log('   檢查資料驗證功能...');
    const validationResult = AuthManager.validateAndNormalizeRole('DEVELOPER');
    healthCheck.dataValidation = validationResult.isValid && validationResult.normalizedRole === 'developer';
    
    // 計算整體健康狀態
    const healthyComponents = Object.values(healthCheck).filter(status => status === true).length;
    healthCheck.overallHealth = healthyComponents >= 3; // 至少 3 個組件正常
    
    // 輸出健康檢查結果
    console.log('\n📋 系統健康檢查結果:');
    console.log(`   快取系統: ${healthCheck.cacheSystem ? '✅ 正常' : '❌ 異常'}`);
    console.log(`   認證模組: ${healthCheck.authModule ? '✅ 正常' : '❌ 異常'}`);
    console.log(`   錯誤處理: ${healthCheck.errorHandling ? '✅ 正常' : '❌ 異常'}`);
    console.log(`   資料驗證: ${healthCheck.dataValidation ? '✅ 正常' : '❌ 異常'}`);
    console.log(`   整體狀態: ${healthCheck.overallHealth ? '✅ 健康' : '❌ 需要關注'}`);
    
    return healthCheck;
    
  } catch (error) {
    console.log(`❌ 系統健康檢查失敗: ${error.message}`);
    return healthCheck;
  } finally {
    AuthManager._clearRolesCache();
  }
}

/**
 * 清理所有測試環境
 */
function cleanupAllTestEnvironments() {
  try {
    // 清理快取
    AuthManager._clearRolesCache();
    
    // 清理可能的測試屬性
    const properties = PropertiesService.getScriptProperties();
    const allProperties = properties.getProperties();
    
    // 清理測試相關的屬性
    for (const key in allProperties) {
      if (key.startsWith('TEST_') || key.startsWith('TEMP_')) {
        properties.deleteProperty(key);
      }
    }
    
    console.log('✅ 所有測試環境已清理');
    
  } catch (error) {
    console.log(`⚠️  清理測試環境時發生錯誤: ${error.message}`);
  }
}

/**
 * 執行快速整合驗證
 * 用於快速檢查系統基本功能是否正常
 */
function runQuickIntegrationValidation() {
  console.log('=== 快速整合驗證 ===');
  
  const quickTests = [];
  
  try {
    // 清理環境
    AuthManager._clearRolesCache();
    
    // 測試 1: 基本快取功能
    console.log('1. 測試基本快取功能...');
    const testData = new Map([
      ['user1@test.com', 'developer'],
      ['user2@test.com', 'operations']
    ]);
    
    AuthManager._saveRolesToCache(testData);
    const loadedData = AuthManager._loadRolesFromCache();
    
    quickTests.push({
      name: '基本快取功能',
      passed: loadedData && loadedData.size === 2 && loadedData.get('user1@test.com') === 'developer'
    });
    
    // 測試 2: 角色查詢功能
    console.log('2. 測試角色查詢功能...');
    const role1 = AuthManager.getUserRole('user1@test.com');
    const role2 = AuthManager.getUserRole('nonexistent@test.com');
    
    quickTests.push({
      name: '角色查詢功能',
      passed: role1 === 'developer' && role2 === 'requester'
    });
    
    // 測試 3: 資料驗證功能
    console.log('3. 測試資料驗證功能...');
    const validEmail = AuthManager._isValidEmail('test@company.com');
    const invalidEmail = AuthManager._isValidEmail('invalid-email');
    const validRole = AuthManager.validateAndNormalizeRole('DEVELOPER');
    
    quickTests.push({
      name: '資料驗證功能',
      passed: validEmail && !invalidEmail && validRole.isValid && validRole.normalizedRole === 'developer'
    });
    
    // 測試 4: 錯誤處理功能
    console.log('4. 測試錯誤處理功能...');
    const errorRole = AuthManager.getUserRole('');
    const nullRole = AuthManager.getUserRole(null);
    
    quickTests.push({
      name: '錯誤處理功能',
      passed: errorRole === 'requester' && nullRole === 'requester'
    });
    
    // 統計結果
    const passedTests = quickTests.filter(test => test.passed).length;
    const totalTests = quickTests.length;
    const successRate = (passedTests / totalTests) * 100;
    
    console.log('\n📊 快速驗證結果:');
    quickTests.forEach(test => {
      const status = test.passed ? '✅' : '❌';
      console.log(`   ${status} ${test.name}`);
    });
    
    console.log(`\n總結: ${passedTests}/${totalTests} 通過 (${successRate.toFixed(1)}%)`);
    
    if (successRate === 100) {
      console.log('🎉 快速整合驗證全部通過！系統基本功能正常。');
    } else if (successRate >= 75) {
      console.log('⚠️  快速整合驗證大部分通過，但有部分問題需要關注。');
    } else {
      console.log('❌ 快速整合驗證失敗較多，系統可能存在重大問題。');
    }
    
    return {
      success: successRate === 100,
      passedTests,
      totalTests,
      successRate,
      tests: quickTests
    };
    
  } catch (error) {
    console.error('❌ 快速整合驗證失敗:', error.message);
    return {
      success: false,
      error: error.message,
      tests: quickTests
    };
  } finally {
    AuthManager._clearRolesCache();
  }
}

/**
 * 生成測試執行摘要
 * 用於生成簡潔的測試結果摘要
 */
function generateTestExecutionSummary() {
  console.log('=== 生成測試執行摘要 ===');
  
  try {
    // 執行快速驗證
    const quickValidation = runQuickIntegrationValidation();
    
    // 執行系統健康檢查
    const healthCheck = performSystemHealthCheck();
    
    // 生成摘要
    console.log('\n📋 測試執行摘要:');
    console.log(`   快速驗證: ${quickValidation.success ? '✅ 通過' : '❌ 失敗'} (${quickValidation.successRate?.toFixed(1) || 0}%)`);
    console.log(`   系統健康: ${healthCheck.overallHealth ? '✅ 健康' : '❌ 需要關注'}`);
    
    const overallStatus = quickValidation.success && healthCheck.overallHealth;
    console.log(`   整體狀態: ${overallStatus ? '✅ 良好' : '❌ 需要檢查'}`);
    
    if (overallStatus) {
      console.log('\n🎉 系統準備就緒，可以進行完整的整合測試或部署。');
    } else {
      console.log('\n⚠️  建議先解決發現的問題，然後重新執行測試。');
    }
    
    return {
      quickValidation,
      healthCheck,
      overallStatus
    };
    
  } catch (error) {
    console.error('生成測試執行摘要失敗:', error.message);
    return { error: error.message };
  }
}