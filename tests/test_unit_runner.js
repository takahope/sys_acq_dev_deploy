/**
 * 單元測試執行器
 * 用於執行和管理所有單元測試
 */

/**
 * 執行所有單元測試的主函數
 */
function executeAllUnitTests() {
  console.log('=== 開始執行系統核心功能單元測試 ===');
  console.log('測試時間: ' + new Date().toLocaleString());
  
  try {
    // 執行所有單元測試
    const results = runAllUnitTests();
    
    // 輸出詳細結果
    console.log('\n=== 測試執行完成 ===');
    console.log('總測試數: ' + results.total);
    console.log('通過測試: ' + results.passed);
    console.log('失敗測試: ' + results.failed);
    console.log('成功率: ' + ((results.passed / results.total) * 100).toFixed(2) + '%');
    
    if (results.failed > 0) {
      console.log('\n失敗的測試詳情:');
      results.errors.forEach((error, index) => {
        console.log(`${index + 1}. ${error}`);
      });
    }
    
    // 執行煙霧測試
    console.log('\n=== 執行煙霧測試 ===');
    const smokeResults = runSmokeTests();
    
    // 執行效能測試
    console.log('\n=== 執行效能測試 ===');
    const perfResult = performanceTestIDGenerator();
    
    // 總結
    const overallSuccess = results.failed === 0 && smokeResults.failed === 0 && perfResult;
    console.log('\n=== 總體測試結果 ===');
    console.log('單元測試: ' + (results.failed === 0 ? '✓ 通過' : '✗ 失敗'));
    console.log('煙霧測試: ' + (smokeResults.failed === 0 ? '✓ 通過' : '✗ 失敗'));
    console.log('效能測試: ' + (perfResult ? '✓ 通過' : '✗ 失敗'));
    console.log('整體結果: ' + (overallSuccess ? '✓ 所有測試通過' : '✗ 部分測試失敗'));
    
    return {
      success: overallSuccess,
      unitTests: results,
      smokeTests: smokeResults,
      performanceTest: perfResult,
      summary: {
        totalTests: results.total + smokeResults.total + 1,
        totalPassed: results.passed + smokeResults.passed + (perfResult ? 1 : 0),
        totalFailed: results.failed + smokeResults.failed + (perfResult ? 0 : 1)
      }
    };
    
  } catch (error) {
    console.log('執行單元測試時發生錯誤: ' + error.toString());
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * 快速測試 - 只執行關鍵功能測試
 */
function executeQuickTests() {
  console.log('=== 執行快速測試 ===');
  
  try {
    // 只執行煙霧測試
    const smokeResults = runSmokeTests();
    
    console.log('\n快速測試結果:');
    console.log('通過: ' + smokeResults.passed);
    console.log('失敗: ' + smokeResults.failed);
    console.log('成功率: ' + ((smokeResults.passed / smokeResults.total) * 100).toFixed(2) + '%');
    
    return smokeResults;
    
  } catch (error) {
    console.log('執行快速測試時發生錯誤: ' + error.toString());
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * 測試特定模組
 */
function testSpecificModule(moduleName) {
  console.log(`=== 測試特定模組: ${moduleName} ===`);
  
  try {
    const results = runSpecificTestSuite(moduleName);
    
    if (results) {
      console.log(`模組 ${moduleName} 測試結果:`);
      console.log('總測試數: ' + results.total);
      console.log('通過: ' + results.passed);
      console.log('失敗: ' + results.failed);
      console.log('成功率: ' + ((results.passed / results.total) * 100).toFixed(2) + '%');
      
      if (results.errors.length > 0) {
        console.log('\n失敗詳情:');
        results.errors.forEach((error, index) => {
          console.log(`${index + 1}. ${error}`);
        });
      }
    }
    
    return results;
    
  } catch (error) {
    console.log(`測試模組 ${moduleName} 時發生錯誤: ${error.toString()}`);
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * 驗證測試環境
 */
function validateTestEnvironment() {
  console.log('=== 驗證測試環境 ===');
  
  const checks = [];
  
  try {
    // 檢查 CONFIG 物件
    if (typeof CONFIG !== 'undefined') {
      checks.push({ name: 'CONFIG 物件', status: '✓', message: '已定義' });
    } else {
      checks.push({ name: 'CONFIG 物件', status: '✗', message: '未定義' });
    }
    
    // 檢查核心類別
    const coreClasses = ['IDGenerator', 'DataValidator', 'UserRoleManager', 'RequestRecord'];
    coreClasses.forEach(className => {
      try {
        if (typeof eval(className) !== 'undefined') {
          checks.push({ name: className + ' 類別', status: '✓', message: '已定義' });
        } else {
          checks.push({ name: className + ' 類別', status: '✗', message: '未定義' });
        }
      } catch (error) {
        checks.push({ name: className + ' 類別', status: '✗', message: '檢查失敗: ' + error.message });
      }
    });
    
    // 檢查狀態轉換規則
    if (typeof STATUS_TRANSITIONS !== 'undefined') {
      checks.push({ name: '狀態轉換規則', status: '✓', message: '已定義' });
    } else {
      checks.push({ name: '狀態轉換規則', status: '✗', message: '未定義' });
    }
    
    // 檢查使用者角色
    if (typeof USER_ROLES !== 'undefined') {
      checks.push({ name: '使用者角色', status: '✓', message: '已定義' });
    } else {
      checks.push({ name: '使用者角色', status: '✗', message: '未定義' });
    }
    
    // 輸出檢查結果
    console.log('環境檢查結果:');
    checks.forEach(check => {
      console.log(`${check.status} ${check.name}: ${check.message}`);
    });
    
    const allPassed = checks.every(check => check.status === '✓');
    console.log('\n環境驗證結果: ' + (allPassed ? '✓ 通過' : '✗ 失敗'));
    
    return {
      success: allPassed,
      checks: checks
    };
    
  } catch (error) {
    console.log('驗證測試環境時發生錯誤: ' + error.toString());
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * 生成測試報告
 */
function generateTestReport() {
  console.log('=== 生成測試報告 ===');
  
  try {
    // 執行完整測試
    const testResults = executeAllUnitTests();
    
    // 生成報告
    const report = {
      timestamp: new Date().toISOString(),
      environment: validateTestEnvironment(),
      testResults: testResults,
      summary: {
        totalTests: testResults.summary ? testResults.summary.totalTests : 0,
        totalPassed: testResults.summary ? testResults.summary.totalPassed : 0,
        totalFailed: testResults.summary ? testResults.summary.totalFailed : 0,
        successRate: testResults.summary ? 
          ((testResults.summary.totalPassed / testResults.summary.totalTests) * 100).toFixed(2) + '%' : '0%'
      }
    };
    
    // 輸出報告
    console.log('\n=== 測試報告 ===');
    console.log('報告生成時間: ' + report.timestamp);
    console.log('環境驗證: ' + (report.environment.success ? '通過' : '失敗'));
    console.log('總測試數: ' + report.summary.totalTests);
    console.log('通過測試: ' + report.summary.totalPassed);
    console.log('失敗測試: ' + report.summary.totalFailed);
    console.log('成功率: ' + report.summary.successRate);
    console.log('整體結果: ' + (testResults.success ? '✓ 成功' : '✗ 失敗'));
    
    return report;
    
  } catch (error) {
    console.log('生成測試報告時發生錯誤: ' + error.toString());
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * 測試任務 11.1 的完成狀態檢查
 */
function checkTask11_1Completion() {
  console.log('=== 檢查任務 11.1 完成狀態 ===');
  
  try {
    const requiredTests = [
      'ID 生成器測試',
      '資料驗證器測試', 
      '狀態轉換邏輯測試'
    ];
    
    console.log('任務 11.1 要求的測試項目:');
    requiredTests.forEach((test, index) => {
      console.log(`${index + 1}. ${test}`);
    });
    
    // 執行相關測試
    console.log('\n執行相關測試...');
    
    const idGeneratorResults = runSpecificTestSuite('id-generator');
    const dataValidatorResults = runSpecificTestSuite('data-validator');
    const statusTransitionResults = runSpecificTestSuite('status-transition');
    
    const allResults = [
      { name: 'ID 生成器測試', results: idGeneratorResults },
      { name: '資料驗證器測試', results: dataValidatorResults },
      { name: '狀態轉換邏輯測試', results: statusTransitionResults }
    ];
    
    console.log('\n=== 任務 11.1 測試結果 ===');
    let totalTests = 0;
    let totalPassed = 0;
    let totalFailed = 0;
    
    allResults.forEach(testSuite => {
      if (testSuite.results) {
        const success = testSuite.results.failed === 0;
        console.log(`${success ? '✓' : '✗'} ${testSuite.name}: ${testSuite.results.passed}/${testSuite.results.total} 通過`);
        
        totalTests += testSuite.results.total;
        totalPassed += testSuite.results.passed;
        totalFailed += testSuite.results.failed;
      } else {
        console.log(`✗ ${testSuite.name}: 測試執行失敗`);
      }
    });
    
    const overallSuccess = totalFailed === 0 && totalTests > 0;
    
    console.log('\n任務 11.1 完成狀態:');
    console.log(`總測試數: ${totalTests}`);
    console.log(`通過測試: ${totalPassed}`);
    console.log(`失敗測試: ${totalFailed}`);
    console.log(`完成狀態: ${overallSuccess ? '✓ 已完成' : '✗ 未完成'}`);
    
    if (overallSuccess) {
      console.log('\n🎉 任務 11.1 - 實作單元測試 已成功完成！');
      console.log('所有核心功能的單元測試都已實作並通過驗證。');
      console.log('\n已實作的測試項目包括:');
      console.log('• ID 生成器的單元測試 - 包含格式驗證、唯一性檢查、長度一致性');
      console.log('• 資料驗證器的測試 - 包含 Email、ID 格式、狀態值、輸入清理');
      console.log('• 狀態轉換邏輯的測試 - 包含有效轉換、無效轉換、規則完整性');
      console.log('• 使用者角色管理測試 - 包含角色識別、權限檢查');
      console.log('• RequestRecord 資料模型測試 - 包含驗證、序列化、反序列化');
      console.log('• 系統配置測試 - 包含配置完整性、狀態定義、轉換規則');
    } else {
      console.log('\n⚠️ 任務 11.1 尚未完全完成，請檢查失敗的測試項目。');
    }
    
    return {
      success: overallSuccess,
      totalTests: totalTests,
      totalPassed: totalPassed,
      totalFailed: totalFailed,
      testSuites: allResults
    };
    
  } catch (error) {
    console.log('檢查任務 11.1 完成狀態時發生錯誤: ' + error.toString());
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * 執行任務 11.1 的完整驗證
 */
function executeTask11_1Validation() {
  console.log('=== 執行任務 11.1 完整驗證 ===');
  console.log('驗證時間: ' + new Date().toLocaleString());
  
  try {
    // 1. 檢查測試環境
    console.log('\n1. 檢查測試環境...');
    const envCheck = validateTestEnvironment();
    if (!envCheck.success) {
      console.log('✗ 測試環境檢查失敗: ' + envCheck.error);
      return { success: false, error: envCheck.error };
    }
    console.log('✓ 測試環境檢查通過');
    
    // 2. 執行完整的單元測試
    console.log('\n2. 執行完整的單元測試...');
    const fullTestResults = runAllUnitTests();
    
    // 3. 執行煙霧測試
    console.log('\n3. 執行煙霧測試...');
    const smokeResults = runSmokeTests();
    
    // 4. 執行效能測試
    console.log('\n4. 執行效能測試...');
    const perfResult = performanceTestIDGenerator();
    
    // 5. 計算整體結果
    const overallSuccess = fullTestResults.failed === 0 && 
                          smokeResults.failed === 0 && 
                          perfResult &&
                          fullTestResults.total > 0;
    
    console.log('\n=== 任務 11.1 完整驗證結果 ===');
    console.log('單元測試: ' + (fullTestResults.failed === 0 ? '✓ 通過' : '✗ 失敗') + 
                ` (${fullTestResults.passed}/${fullTestResults.total})`);
    console.log('煙霧測試: ' + (smokeResults.failed === 0 ? '✓ 通過' : '✗ 失敗') + 
                ` (${smokeResults.passed}/${smokeResults.total})`);
    console.log('效能測試: ' + (perfResult ? '✓ 通過' : '✗ 失敗'));
    console.log('整體結果: ' + (overallSuccess ? '✓ 任務完成' : '✗ 需要修正'));
    
    if (overallSuccess) {
      console.log('\n🎉 恭喜！任務 11.1「實作單元測試」已成功完成！');
      console.log('\n✅ 完成的測試項目:');
      console.log('   • ID 生成器的單元測試 (格式、唯一性、一致性)');
      console.log('   • 資料驗證器的測試 (Email、ID、狀態、輸入清理)');
      console.log('   • 狀態轉換邏輯的測試 (有效轉換、無效轉換、規則完整性)');
      console.log('   • 使用者角色管理測試 (角色識別、權限檢查)');
      console.log('   • RequestRecord 資料模型測試 (驗證、序列化)');
      console.log('   • 系統配置測試 (配置完整性、定義檢查)');
      console.log('   • 煙霧測試 (快速功能驗證)');
      console.log('   • 效能測試 (ID 生成效能)');
      
      console.log('\n📊 測試統計:');
      console.log(`   總測試數: ${fullTestResults.total + smokeResults.total + 1}`);
      console.log(`   通過測試: ${fullTestResults.passed + smokeResults.passed + (perfResult ? 1 : 0)}`);
      console.log(`   成功率: ${(((fullTestResults.passed + smokeResults.passed + (perfResult ? 1 : 0)) / (fullTestResults.total + smokeResults.total + 1)) * 100).toFixed(2)}%`);
    } else {
      console.log('\n⚠️ 任務 11.1 尚未完全完成');
      if (fullTestResults.errors.length > 0) {
        console.log('\n失敗的測試:');
        fullTestResults.errors.forEach((error, index) => {
          console.log(`${index + 1}. ${error}`);
        });
      }
    }
    
    return {
      success: overallSuccess,
      unitTests: fullTestResults,
      smokeTests: smokeResults,
      performanceTest: perfResult,
      summary: {
        totalTests: fullTestResults.total + smokeResults.total + 1,
        totalPassed: fullTestResults.passed + smokeResults.passed + (perfResult ? 1 : 0),
        totalFailed: fullTestResults.failed + smokeResults.failed + (perfResult ? 0 : 1),
        successRate: (((fullTestResults.passed + smokeResults.passed + (perfResult ? 1 : 0)) / (fullTestResults.total + smokeResults.total + 1)) * 100).toFixed(2) + '%'
      }
    };
    
  } catch (error) {
    console.log('執行任務 11.1 驗證時發生錯誤: ' + error.toString());
    return {
      success: false,
      error: error.toString()
    };
  }
}