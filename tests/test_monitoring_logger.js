/**
 * 監控和日誌系統測試
 */

/**
 * 測試操作日誌記錄
 */
function testUserActionLogging() {
  console.log('=== 測試使用者操作日誌記錄 ===');
  
  try {
    // 測試記錄使用者操作
    MonitoringLogger.logUserAction('REQUEST_SUBMITTED', {
      requestId: 'REQ-TEST001',
      title: '測試需求',
      priority: '高'
    }, 'test@example.com', {
      page: 'development-request-form',
      userAgent: 'Test Browser'
    });
    
    console.log('✓ 使用者操作日誌記錄成功');
    
    // 測試記錄重要操作（會寫入工作表）
    MonitoringLogger.logUserAction('REQUEST_EVALUATED', {
      requestId: 'REQ-TEST001',
      decision: 'approved',
      evaluator: 'dev@example.com'
    });
    
    console.log('✓ 重要操作日誌記錄成功');
    
  } catch (error) {
    console.error('✗ 使用者操作日誌記錄失敗:', error.toString());
  }
}

/**
 * 測試系統事件記錄
 */
function testSystemEventLogging() {
  console.log('=== 測試系統事件日誌記錄 ===');
  
  try {
    // 測試記錄一般系統事件
    MonitoringLogger.logSystemEvent('SYSTEM_STARTUP', {
      version: '1.0.0',
      environment: 'test'
    }, LOG_LEVELS.INFO);
    
    console.log('✓ 系統事件日誌記錄成功');
    
    // 測試記錄警告事件（會寫入工作表）
    MonitoringLogger.logSystemEvent('HIGH_MEMORY_USAGE', {
      memoryUsage: 85,
      threshold: 80
    }, LOG_LEVELS.WARN);
    
    console.log('✓ 警告事件日誌記錄成功');
    
  } catch (error) {
    console.error('✗ 系統事件日誌記錄失敗:', error.toString());
  }
}

/**
 * 測試效能監控
 */
function testPerformanceMonitoring() {
  console.log('=== 測試效能監控 ===');
  
  try {
    // 測試記錄正常效能
    MonitoringLogger.logPerformance('TEST_OPERATION', 1500, {
      memoryUsage: 45,
      executionQuota: 30,
      recordsProcessed: 100
    });
    
    console.log('✓ 正常效能記錄成功');
    
    // 測試記錄警告等級效能（會觸發警告）
    MonitoringLogger.logPerformance('SLOW_OPERATION', 4000, {
      memoryUsage: 85,
      executionQuota: 70,
      recordsProcessed: 50
    });
    
    console.log('✓ 警告效能記錄成功');
    
  } catch (error) {
    console.error('✗ 效能監控測試失敗:', error.toString());
  }
}

/**
 * 測試資料變更日誌
 */
function testDataChangeLogging() {
  console.log('=== 測試資料變更日誌 ===');
  
  try {
    const oldData = {
      status: '評估中',
      evaluator: null
    };
    
    const newData = {
      status: '開發中',
      evaluator: 'dev@example.com'
    };
    
    MonitoringLogger.logDataChange('需求總表', 'UPDATE', 'REQ-TEST001', oldData, newData);
    
    console.log('✓ 資料變更日誌記錄成功');
    
  } catch (error) {
    console.error('✗ 資料變更日誌記錄失敗:', error.toString());
  }
}

/**
 * 測試安全事件記錄
 */
function testSecurityEventLogging() {
  console.log('=== 測試安全事件日誌記錄 ===');
  
  try {
    // 測試記錄一般安全事件
    MonitoringLogger.logSecurityEvent('UNAUTHORIZED_ACCESS_ATTEMPT', {
      targetResource: '/admin/dashboard',
      userRole: 'requester'
    }, LOG_LEVELS.WARN);
    
    console.log('✓ 安全事件日誌記錄成功');
    
    // 測試記錄嚴重安全事件（會發送通知）
    MonitoringLogger.logSecurityEvent('MULTIPLE_FAILED_LOGINS', {
      attemptCount: 5,
      timeWindow: '5 minutes'
    }, LOG_LEVELS.ERROR);
    
    console.log('✓ 嚴重安全事件記錄成功');
    
  } catch (error) {
    console.error('✗ 安全事件日誌記錄失敗:', error.toString());
  }
}

/**
 * 測試 API 呼叫日誌
 */
function testApiCallLogging() {
  console.log('=== 測試 API 呼叫日誌 ===');
  
  try {
    const request = {
      method: 'POST',
      endpoint: '/api/requests',
      parameters: {
        title: '測試需求',
        priority: '高'
      }
    };
    
    const response = {
      success: true,
      requestId: 'REQ-TEST001',
      message: '需求建立成功'
    };
    
    MonitoringLogger.logApiCall('CREATE_REQUEST', request, response, 850);
    
    console.log('✓ API 呼叫日誌記錄成功');
    
  } catch (error) {
    console.error('✗ API 呼叫日誌記錄失敗:', error.toString());
  }
}

/**
 * 測試效能監控裝飾器
 */
function testPerformanceMonitor() {
  console.log('=== 測試效能監控裝飾器 ===');
  
  try {
    // 測試監控一個模擬函數
    const result = PerformanceMonitor.monitor(() => {
      // 模擬一些處理時間
      Utilities.sleep(100);
      return { success: true, data: 'test result' };
    }, 'TEST_FUNCTION', { testParam: 'value' });
    
    console.log('✓ 效能監控裝飾器測試成功:', result);
    
    // 測試監控一個會拋出錯誤的函數
    try {
      PerformanceMonitor.monitor(() => {
        throw new Error('測試錯誤');
      }, 'ERROR_FUNCTION');
    } catch (error) {
      console.log('✓ 錯誤函數效能監控測試成功（預期錯誤）');
    }
    
  } catch (error) {
    console.error('✗ 效能監控裝飾器測試失敗:', error.toString());
  }
}

/**
 * 測試系統健康檢查
 */
function testSystemHealthCheck() {
  console.log('=== 測試系統健康檢查 ===');
  
  try {
    const healthStatus = SystemHealthChecker.performHealthCheck();
    
    console.log('✓ 系統健康檢查完成');
    console.log('整體狀態:', healthStatus.overall);
    console.log('各元件狀態:');
    
    Object.entries(healthStatus.components).forEach(([component, status]) => {
      console.log(`  ${component}: ${status.status} - ${status.message}`);
    });
    
  } catch (error) {
    console.error('✗ 系統健康檢查失敗:', error.toString());
  }
}

/**
 * 測試便利函數
 */
function testConvenienceFunctions() {
  console.log('=== 測試便利函數 ===');
  
  try {
    // 測試便利函數
    logUserAction('TEST_ACTION', { test: true });
    logSystemEvent('TEST_EVENT', { test: true });
    logPerformance('TEST_PERFORMANCE', 1000);
    logDataChange('test_table', 'CREATE', 'test_id');
    logSecurityEvent('TEST_SECURITY', { test: true });
    
    console.log('✓ 所有便利函數測試成功');
    
  } catch (error) {
    console.error('✗ 便利函數測試失敗:', error.toString());
  }
}

/**
 * 測試工作表建立功能
 */
function testSheetCreation() {
  console.log('=== 測試監控日誌工作表建立 ===');
  
  try {
    const sheetsWrapper = getSheetsWrapper();
    
    // 測試建立各種日誌工作表
    const testSheets = [
      { name: '測試操作日誌', headers: ['時間戳記', '操作', '使用者', '詳細資訊'] },
      { name: '測試效能監控', headers: ['時間戳記', '操作', '執行時間', '效能指標'] },
      { name: '測試安全日誌', headers: ['時間戳記', '事件', '使用者', '詳細資訊'] }
    ];
    
    testSheets.forEach(sheetConfig => {
      try {
        const sheet = sheetsWrapper.createSheetWithHeaders(sheetConfig.name, sheetConfig.headers);
        console.log(`✓ 建立工作表成功: ${sheetConfig.name}`);
        
        // 測試寫入資料
        const testData = sheetConfig.headers.map((header, index) => `測試資料${index + 1}`);
        sheet.appendRow(testData);
        console.log(`✓ 測試資料寫入成功: ${sheetConfig.name}`);
        
      } catch (error) {
        console.error(`✗ 工作表操作失敗 ${sheetConfig.name}:`, error.toString());
      }
    });
    
  } catch (error) {
    console.error('✗ 工作表建立測試失敗:', error.toString());
  }
}

/**
 * 執行所有監控和日誌測試
 */
function runAllMonitoringTests() {
  console.log('開始執行監控和日誌系統測試...\n');
  
  try {
    testUserActionLogging();
    console.log('');
    
    testSystemEventLogging();
    console.log('');
    
    testPerformanceMonitoring();
    console.log('');
    
    testDataChangeLogging();
    console.log('');
    
    testSecurityEventLogging();
    console.log('');
    
    testApiCallLogging();
    console.log('');
    
    testPerformanceMonitor();
    console.log('');
    
    testSystemHealthCheck();
    console.log('');
    
    testConvenienceFunctions();
    console.log('');
    
    testSheetCreation();
    console.log('');
    
    console.log('=== 所有測試完成 ===');
    
  } catch (error) {
    console.error('測試執行過程中發生錯誤:', error.toString());
  }
}

/**
 * 清理測試資料
 */
function cleanupTestData() {
  console.log('=== 清理測試資料 ===');
  
  try {
    const sheetsWrapper = getSheetsWrapper();
    const spreadsheet = sheetsWrapper.getSpreadsheet();
    const sheets = spreadsheet.getSheets();
    
    // 刪除測試建立的工作表
    const testSheetNames = [
      '測試操作日誌',
      '測試效能監控', 
      '測試安全日誌'
    ];
    
    testSheetNames.forEach(sheetName => {
      try {
        const sheet = spreadsheet.getSheetByName(sheetName);
        if (sheet) {
          spreadsheet.deleteSheet(sheet);
          console.log(`✓ 刪除測試工作表: ${sheetName}`);
        }
      } catch (error) {
        console.log(`- 工作表不存在或刪除失敗: ${sheetName}`);
      }
    });
    
    console.log('✓ 測試資料清理完成');
    
  } catch (error) {
    console.error('✗ 測試資料清理失敗:', error.toString());
  }
}