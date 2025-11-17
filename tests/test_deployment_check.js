/**
 * 部署檢查測試函數
 */

/**
 * 簡單的測試函數來驗證部署是否成功
 */
function testDeployment() {
  console.log('部署測試成功！');
  return {
    success: true,
    message: '部署測試成功',
    timestamp: new Date().toISOString()
  };
}

/**
 * 執行任務 11.1 的核心功能測試
 */
function runTask11_1Tests() {
  console.log('=== 開始執行任務 11.1 核心功能測試 ===');
  
  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    errors: []
  };
  
  try {
    // 測試 1: ID 生成器基本功能
    console.log('測試 1: ID 生成器基本功能');
    results.total++;
    
    try {
      const reqId = IDGenerator.generateRequestId();
      const devId = IDGenerator.generateDevelopmentId();
      
      const reqIdValid = /^REQ-[A-Z0-9]{6}$/.test(reqId);
      const devIdValid = /^DEV-[A-Z0-9]{6}$/.test(devId);
      
      if (reqIdValid && devIdValid) {
        results.passed++;
        console.log('✓ ID 生成器測試通過');
        console.log('  需求 ID: ' + reqId);
        console.log('  開發 ID: ' + devId);
      } else {
        results.failed++;
        results.errors.push('ID 格式不正確');
        console.log('✗ ID 生成器測試失敗');
      }
    } catch (error) {
      results.failed++;
      results.errors.push('ID 生成器錯誤: ' + error.toString());
      console.log('✗ ID 生成器測試錯誤: ' + error.toString());
    }
    
    // 測試 2: 資料驗證器基本功能
    console.log('測試 2: 資料驗證器基本功能');
    results.total++;
    
    try {
      const emailValid = DataValidator.isValidEmail('test@example.com');
      const emailInvalid = !DataValidator.isValidEmail('invalid-email');
      const reqIdValid = DataValidator.isValidRequestId('REQ-ABC123');
      const devIdValid = DataValidator.isValidDevelopmentId('DEV-XYZ789');
      const statusValid = DataValidator.isValidStatus(CONFIG.STATUS.UNDER_EVALUATION);
      
      if (emailValid && emailInvalid && reqIdValid && devIdValid && statusValid) {
        results.passed++;
        console.log('✓ 資料驗證器測試通過');
      } else {
        results.failed++;
        results.errors.push('資料驗證器測試失敗');
        console.log('✗ 資料驗證器測試失敗');
        console.log('  Email 驗證: ' + emailValid);
        console.log('  需求 ID 驗證: ' + reqIdValid);
        console.log('  開發 ID 驗證: ' + devIdValid);
        console.log('  狀態驗證: ' + statusValid);
      }
    } catch (error) {
      results.failed++;
      results.errors.push('資料驗證器錯誤: ' + error.toString());
      console.log('✗ 資料驗證器測試錯誤: ' + error.toString());
    }
    
    // 測試 3: 狀態轉換邏輯基本功能
    console.log('測試 3: 狀態轉換邏輯基本功能');
    results.total++;
    
    try {
      const validTransition = isValidStatusTransition(
        CONFIG.STATUS.UNDER_EVALUATION, 
        CONFIG.STATUS.IN_DEVELOPMENT
      );
      const invalidTransition = !isValidStatusTransition(
        CONFIG.STATUS.COMPLETE, 
        CONFIG.STATUS.UNDER_EVALUATION
      );
      
      if (validTransition && invalidTransition) {
        results.passed++;
        console.log('✓ 狀態轉換邏輯測試通過');
      } else {
        results.failed++;
        results.errors.push('狀態轉換邏輯測試失敗');
        console.log('✗ 狀態轉換邏輯測試失敗');
        console.log('  有效轉換: ' + validTransition);
        console.log('  無效轉換檢查: ' + invalidTransition);
      }
    } catch (error) {
      results.failed++;
      results.errors.push('狀態轉換邏輯錯誤: ' + error.toString());
      console.log('✗ 狀態轉換邏輯測試錯誤: ' + error.toString());
    }
    
    // 輸出測試結果
    console.log('\n=== 任務 11.1 測試結果 ===');
    console.log('總測試數: ' + results.total);
    console.log('通過測試: ' + results.passed);
    console.log('失敗測試: ' + results.failed);
    console.log('成功率: ' + ((results.passed / results.total) * 100).toFixed(2) + '%');
    
    if (results.errors.length > 0) {
      console.log('\n失敗詳情:');
      results.errors.forEach((error, index) => {
        console.log((index + 1) + '. ' + error);
      });
    }
    
    const success = results.failed === 0;
    console.log('\n任務 11.1 完成狀態: ' + (success ? '✓ 已完成' : '✗ 未完成'));
    
    if (success) {
      console.log('🎉 任務 11.1 - 實作單元測試 已成功完成！');
    }
    
    return {
      success: success,
      results: results,
      message: success ? '任務 11.1 已完成' : '任務 11.1 尚未完成'
    };
    
  } catch (error) {
    console.log('執行測試時發生錯誤: ' + error.toString());
    return {
      success: false,
      error: error.toString(),
      message: '測試執行失敗'
    };
  }
}

/**
 * 快速驗證核心功能是否可用
 */
function quickValidation() {
  console.log('=== 快速驗證核心功能 ===');
  
  const checks = [];
  
  // 檢查 CONFIG 物件
  try {
    if (typeof CONFIG !== 'undefined' && CONFIG.STATUS) {
      checks.push({ name: 'CONFIG 物件', status: '✓' });
    } else {
      checks.push({ name: 'CONFIG 物件', status: '✗' });
    }
  } catch (error) {
    checks.push({ name: 'CONFIG 物件', status: '✗', error: error.toString() });
  }
  
  // 檢查 IDGenerator 類別
  try {
    if (typeof IDGenerator !== 'undefined') {
      const testId = IDGenerator.generateRequestId();
      checks.push({ name: 'IDGenerator 類別', status: '✓', sample: testId });
    } else {
      checks.push({ name: 'IDGenerator 類別', status: '✗' });
    }
  } catch (error) {
    checks.push({ name: 'IDGenerator 類別', status: '✗', error: error.toString() });
  }
  
  // 檢查 DataValidator 類別
  try {
    if (typeof DataValidator !== 'undefined') {
      const testResult = DataValidator.isValidEmail('test@example.com');
      checks.push({ name: 'DataValidator 類別', status: '✓', sample: testResult });
    } else {
      checks.push({ name: 'DataValidator 類別', status: '✗' });
    }
  } catch (error) {
    checks.push({ name: 'DataValidator 類別', status: '✗', error: error.toString() });
  }
  
  // 檢查狀態轉換函數
  try {
    if (typeof isValidStatusTransition !== 'undefined') {
      const testResult = isValidStatusTransition(CONFIG.STATUS.UNDER_EVALUATION, CONFIG.STATUS.IN_DEVELOPMENT);
      checks.push({ name: '狀態轉換函數', status: '✓', sample: testResult });
    } else {
      checks.push({ name: '狀態轉換函數', status: '✗' });
    }
  } catch (error) {
    checks.push({ name: '狀態轉換函數', status: '✗', error: error.toString() });
  }
  
  // 輸出檢查結果
  console.log('核心功能檢查結果:');
  checks.forEach(check => {
    console.log(check.status + ' ' + check.name);
    if (check.sample !== undefined) {
      console.log('  範例結果: ' + check.sample);
    }
    if (check.error) {
      console.log('  錯誤: ' + check.error);
    }
  });
  
  const allPassed = checks.every(check => check.status === '✓');
  console.log('\n快速驗證結果: ' + (allPassed ? '✓ 通過' : '✗ 失敗'));
  
  return {
    success: allPassed,
    checks: checks
  };
}