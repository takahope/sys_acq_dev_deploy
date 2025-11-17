/**
 * 基本監控和日誌功能測試
 */

/**
 * 測試基本日誌記錄功能
 */
function testBasicLogging() {
  console.log('=== 測試基本日誌記錄功能 ===');
  
  try {
    // 測試便利函數
    console.log('測試 logUserAction...');
    logUserAction('TEST_USER_ACTION', { test: 'basic_test' });
    console.log('✓ logUserAction 測試成功');
    
    console.log('測試 logSystemEvent...');
    logSystemEvent('TEST_SYSTEM_EVENT', { test: 'basic_test' });
    console.log('✓ logSystemEvent 測試成功');
    
    console.log('測試 logPerformance...');
    logPerformance('TEST_PERFORMANCE', 1000, { test: 'basic_test' });
    console.log('✓ logPerformance 測試成功');
    
    console.log('測試 logDataChange...');
    logDataChange('test_table', 'CREATE', 'test_id', null, { test: 'data' });
    console.log('✓ logDataChange 測試成功');
    
    console.log('測試 logSecurityEvent...');
    logSecurityEvent('TEST_SECURITY_EVENT', { test: 'basic_test' });
    console.log('✓ logSecurityEvent 測試成功');
    
    console.log('✓ 所有基本日誌記錄功能測試成功');
    
  } catch (error) {
    console.error('✗ 基本日誌記錄功能測試失敗:', error.toString());
  }
}

/**
 * 測試系統屬性功能
 */
function testSystemProperties() {
  console.log('=== 測試系統屬性功能 ===');
  
  try {
    // 測試設定和取得系統屬性
    const testKey = 'TEST_PROPERTY';
    const testValue = 'test_value_' + Date.now();
    
    console.log('測試設定系統屬性...');
    setSystemProperty(testKey, testValue);
    console.log('✓ 設定系統屬性成功');
    
    console.log('測試取得系統屬性...');
    const retrievedValue = getSystemProperty(testKey);
    
    if (retrievedValue === testValue) {
      console.log('✓ 取得系統屬性成功，值正確');
    } else {
      console.error('✗ 取得系統屬性失敗，值不正確');
      console.error('預期值:', testValue);
      console.error('實際值:', retrievedValue);
    }
    
    // 測試預設值
    console.log('測試預設值...');
    const defaultValue = getSystemProperty('NON_EXISTENT_KEY', 'default_test');
    if (defaultValue === 'default_test') {
      console.log('✓ 預設值功能正常');
    } else {
      console.error('✗ 預設值功能異常');
    }
    
    console.log('✓ 系統屬性功能測試完成');
    
  } catch (error) {
    console.error('✗ 系統屬性功能測試失敗:', error.toString());
  }
}

/**
 * 測試效能監控裝飾器
 */
function testPerformanceDecorator() {
  console.log('=== 測試效能監控裝飾器 ===');
  
  try {
    console.log('測試正常函數監控...');
    const result = monitorPerformance(() => {
      // 模擬一些處理
      let sum = 0;
      for (let i = 0; i < 1000; i++) {
        sum += i;
      }
      return { success: true, sum: sum };
    }, 'TEST_NORMAL_FUNCTION');
    
    if (result && result.success) {
      console.log('✓ 正常函數效能監控成功');
    } else {
      console.error('✗ 正常函數效能監控失敗');
    }
    
    console.log('測試錯誤函數監控...');
    try {
      monitorPerformance(() => {
        throw new Error('測試錯誤');
      }, 'TEST_ERROR_FUNCTION');
      console.error('✗ 錯誤函數監控應該拋出錯誤');
    } catch (error) {
      if (error.message.includes('測試錯誤')) {
        console.log('✓ 錯誤函數效能監控正常（預期錯誤）');
      } else {
        console.error('✗ 錯誤函數效能監控異常:', error.toString());
      }
    }
    
    console.log('✓ 效能監控裝飾器測試完成');
    
  } catch (error) {
    console.error('✗ 效能監控裝飾器測試失敗:', error.toString());
  }
}

/**
 * 測試健康檢查功能
 */
function testHealthCheck() {
  console.log('=== 測試健康檢查功能 ===');
  
  try {
    console.log('執行系統健康檢查...');
    const healthStatus = performSystemHealthCheck();
    
    if (healthStatus && healthStatus.timestamp) {
      console.log('✓ 健康檢查執行成功');
      console.log('整體狀態:', healthStatus.overall);
      
      if (healthStatus.components) {
        console.log('各元件狀態:');
        Object.entries(healthStatus.components).forEach(([component, status]) => {
          console.log(`  ${component}: ${status.status}`);
        });
      }
    } else {
      console.error('✗ 健康檢查執行失敗');
    }
    
    console.log('✓ 健康檢查功能測試完成');
    
  } catch (error) {
    console.error('✗ 健康檢查功能測試失敗:', error.toString());
  }
}

/**
 * 執行所有基本測試
 */
function runBasicMonitoringTests() {
  console.log('開始執行基本監控和日誌測試...\n');
  
  try {
    testBasicLogging();
    console.log('');
    
    testSystemProperties();
    console.log('');
    
    testPerformanceDecorator();
    console.log('');
    
    testHealthCheck();
    console.log('');
    
    console.log('=== 所有基本測試完成 ===');
    console.log('如果所有測試都顯示 ✓，表示監控和日誌系統基本功能正常');
    
  } catch (error) {
    console.error('基本測試執行過程中發生錯誤:', error.toString());
  }
}