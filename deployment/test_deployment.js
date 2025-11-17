/**
 * 部署測試腳本
 * 用於驗證部署是否成功
 */

/**
 * 執行完整的部署測試
 */
function runDeploymentTests() {
  console.log('開始執行部署測試...');
  
  const testResults = [];
  
  // 測試 1: 設定管理器
  try {
    const config = CONFIG.getAppConfig();
    testResults.push({
      test: '設定管理器',
      status: 'PASS',
      details: `應用程式名稱: ${config.name}`
    });
  } catch (error) {
    testResults.push({
      test: '設定管理器',
      status: 'FAIL',
      error: error.message
    });
  }
  
  // 測試 2: 資料庫連線
  try {
    const dbConfig = CONFIG.getDatabaseConfig();
    if (dbConfig.spreadsheetId) {
      SpreadsheetApp.openById(dbConfig.spreadsheetId);
      testResults.push({
        test: '資料庫連線',
        status: 'PASS',
        details: `Spreadsheet ID: ${dbConfig.spreadsheetId}`
      });
    } else {
      testResults.push({
        test: '資料庫連線',
        status: 'FAIL',
        error: 'Spreadsheet ID 未設定'
      });
    }
  } catch (error) {
    testResults.push({
      test: '資料庫連線',
      status: 'FAIL',
      error: error.message
    });
  }
  
  // 測試 3: 核心函數存在性
  const coreFunctions = [
    'doGet',
    'doPost', 
    'initializeDatabase',
    'getDeploymentConfig',
    'setupEnvironmentVariables'
  ];
  
  coreFunctions.forEach(funcName => {
    try {
      if (typeof eval(funcName) === 'function') {
        testResults.push({
          test: `核心函數 ${funcName}`,
          status: 'PASS'
        });
      } else {
        testResults.push({
          test: `核心函數 ${funcName}`,
          status: 'FAIL',
          error: '函數不存在'
        });
      }
    } catch (error) {
      testResults.push({
        test: `核心函數 ${funcName}`,
        status: 'FAIL',
        error: error.message
      });
    }
  });
  
  // 測試 4: 資料庫結構驗證
  try {
    const dbValidation = validateDatabase();
    const failedValidations = dbValidation.filter(v => v.status !== 'OK');
    
    if (failedValidations.length === 0) {
      testResults.push({
        test: '資料庫結構',
        status: 'PASS',
        details: `${dbValidation.length} 個項目驗證通過`
      });
    } else {
      testResults.push({
        test: '資料庫結構',
        status: 'FAIL',
        error: `${failedValidations.length} 個項目驗證失敗`
      });
    }
  } catch (error) {
    testResults.push({
      test: '資料庫結構',
      status: 'FAIL',
      error: error.message
    });
  }
  
  // 測試 5: 環境變數完整性
  try {
    const configValidation = CONFIG.validateConfig();
    const missingConfigs = configValidation.filter(c => c.status === 'MISSING');
    
    if (missingConfigs.length === 0) {
      testResults.push({
        test: '環境變數',
        status: 'PASS',
        details: `${configValidation.length} 個設定項目完整`
      });
    } else {
      testResults.push({
        test: '環境變數',
        status: 'FAIL',
        error: `${missingConfigs.length} 個必要設定缺失`
      });
    }
  } catch (error) {
    testResults.push({
      test: '環境變數',
      status: 'FAIL',
      error: error.message
    });
  }
  
  // 輸出測試結果
  console.log('\n=== 部署測試結果 ===');
  testResults.forEach(result => {
    const status = result.status === 'PASS' ? '✅' : '❌';
    console.log(`${status} ${result.test}: ${result.status}`);
    
    if (result.details) {
      console.log(`   詳細: ${result.details}`);
    }
    
    if (result.error) {
      console.log(`   錯誤: ${result.error}`);
    }
  });
  
  const passedTests = testResults.filter(r => r.status === 'PASS').length;
  const totalTests = testResults.length;
  
  console.log(`\n測試完成: ${passedTests}/${totalTests} 通過`);
  
  if (passedTests === totalTests) {
    console.log('🎉 所有測試通過！部署成功！');
  } else {
    console.log('⚠️  部分測試失敗，請檢查並修正問題');
  }
  
  return testResults;
}

/**
 * 快速健康檢查
 */
function quickHealthCheck() {
  console.log('執行快速健康檢查...');
  
  const checks = [
    {
      name: '設定管理器',
      check: () => CONFIG.get('APP_NAME') !== null
    },
    {
      name: '資料庫連線',
      check: () => {
        const spreadsheetId = CONFIG.get('SPREADSHEET_ID');
        return spreadsheetId && SpreadsheetApp.openById(spreadsheetId);
      }
    },
    {
      name: '核心函數',
      check: () => typeof doGet === 'function' && typeof doPost === 'function'
    }
  ];
  
  checks.forEach(check => {
    try {
      const result = check.check();
      console.log(`✅ ${check.name}: OK`);
    } catch (error) {
      console.log(`❌ ${check.name}: ${error.message}`);
    }
  });
}

/**
 * 產生部署報告
 */
function generateDeploymentReport() {
  const testResults = runDeploymentTests();
  const config = CONFIG.getAll();
  const dbValidation = validateDatabase();
  
  const report = {
    timestamp: new Date(),
    environment: config.ENVIRONMENT || 'unknown',
    version: config.APP_VERSION || '1.0.0',
    testResults: testResults,
    configuration: config,
    databaseValidation: dbValidation,
    summary: {
      totalTests: testResults.length,
      passedTests: testResults.filter(r => r.status === 'PASS').length,
      failedTests: testResults.filter(r => r.status === 'FAIL').length
    }
  };
  
  console.log('部署報告已產生');
  return JSON.stringify(report, null, 2);
}