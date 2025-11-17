/**
 * 效能測試腳本
 * 測試系統在各種負載下的效能表現
 */

/**
 * 測試 ID 生成器效能
 */
function testIDGeneratorPerformance() {
  console.log('=== 測試 ID 生成器效能 ===');
  
  try {
    const iterations = [100, 500, 1000];
    const results = {};
    
    iterations.forEach(count => {
      console.log(`測試生成 ${count} 個 ID...`);
      
      // 測試需求 ID 生成
      const startTime = Date.now();
      const requestIds = new Set();
      
      for (let i = 0; i < count; i++) {
        const id = IDGenerator.generateRequestId();
        requestIds.add(id);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      const avgTime = duration / count;
      const uniqueCount = requestIds.size;
      
      results[count] = {
        totalTime: duration,
        averageTime: avgTime,
        uniqueIds: uniqueCount,
        duplicates: count - uniqueCount,
        idsPerSecond: Math.round((count / duration) * 1000)
      };
      
      console.log(`  總時間: ${duration}ms`);
      console.log(`  平均時間: ${avgTime.toFixed(2)}ms/個`);
      console.log(`  唯一ID數: ${uniqueCount}/${count}`);
      console.log(`  重複數: ${count - uniqueCount}`);
      console.log(`  生成速率: ${results[count].idsPerSecond} 個/秒`);
      console.log('');
    });
    
    // 效能基準檢查
    const performanceCheck = {
      avgTimeUnder10ms: results[1000].averageTime < 10,
      noDuplicates: Object.values(results).every(r => r.duplicates === 0),
      minThroughput: results[1000].idsPerSecond > 100
    };
    
    const allPassed = Object.values(performanceCheck).every(check => check === true);
    
    console.log('=== ID 生成器效能檢查 ===');
    console.log(`平均時間 < 10ms: ${performanceCheck.avgTimeUnder10ms ? '✓' : '✗'}`);
    console.log(`無重複ID: ${performanceCheck.noDuplicates ? '✓' : '✗'}`);
    console.log(`最小吞吐量 > 100/秒: ${performanceCheck.minThroughput ? '✓' : '✗'}`);
    console.log(`整體效能: ${allPassed ? '✓ 通過' : '✗ 未達標'}`);
    
    return {
      success: allPassed,
      results: results,
      checks: performanceCheck
    };
    
  } catch (error) {
    console.error('✗ ID 生成器效能測試失敗:', error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * 測試資料驗證器效能
 */
function testDataValidatorPerformance() {
  console.log('=== 測試資料驗證器效能 ===');
  
  try {
    const testData = {
      emails: [
        'valid@example.com',
        'another.valid+email@domain.co.uk',
        'invalid-email',
        'missing@',
        '@missing.com',
        'valid.email@test-domain.org'
      ],
      requestIds: [
        'REQ-ABC123',
        'REQ-XYZ789',
        'INVALID-ID',
        'REQ-',
        'DEV-ABC123',
        'REQ-VALID1'
      ]
    };
    
    const iterations = 1000;
    const results = {};
    
    // 測試 Email 驗證效能
    console.log(`測試 Email 驗證效能 (${iterations} 次迭代)...`);
    const emailStartTime = Date.now();
    
    for (let i = 0; i < iterations; i++) {
      testData.emails.forEach(email => {
        DataValidator.isValidEmail(email);
      });
    }
    
    const emailEndTime = Date.now();
    const emailDuration = emailEndTime - emailStartTime;
    const emailAvgTime = emailDuration / (iterations * testData.emails.length);
    
    results.email = {
      totalTime: emailDuration,
      averageTime: emailAvgTime,
      validationsPerSecond: Math.round(((iterations * testData.emails.length) / emailDuration) * 1000)
    };
    
    console.log(`  總時間: ${emailDuration}ms`);
    console.log(`  平均時間: ${emailAvgTime.toFixed(4)}ms/次`);
    console.log(`  驗證速率: ${results.email.validationsPerSecond} 次/秒`);
    
    // 測試 ID 格式驗證效能
    console.log(`測試 ID 格式驗證效能 (${iterations} 次迭代)...`);
    const idStartTime = Date.now();
    
    for (let i = 0; i < iterations; i++) {
      testData.requestIds.forEach(id => {
        DataValidator.isValidRequestId(id);
      });
    }
    
    const idEndTime = Date.now();
    const idDuration = idEndTime - idStartTime;
    const idAvgTime = idDuration / (iterations * testData.requestIds.length);
    
    results.requestId = {
      totalTime: idDuration,
      averageTime: idAvgTime,
      validationsPerSecond: Math.round(((iterations * testData.requestIds.length) / idDuration) * 1000)
    };
    
    console.log(`  總時間: ${idDuration}ms`);
    console.log(`  平均時間: ${idAvgTime.toFixed(4)}ms/次`);
    console.log(`  驗證速率: ${results.requestId.validationsPerSecond} 次/秒`);
    
    // 效能基準檢查
    const performanceCheck = {
      emailValidationFast: results.email.averageTime < 1,
      idValidationFast: results.requestId.averageTime < 1,
      emailThroughput: results.email.validationsPerSecond > 1000,
      idThroughput: results.requestId.validationsPerSecond > 1000
    };
    
    const allPassed = Object.values(performanceCheck).every(check => check === true);
    
    console.log('=== 資料驗證器效能檢查 ===');
    console.log(`Email 驗證 < 1ms: ${performanceCheck.emailValidationFast ? '✓' : '✗'}`);
    console.log(`ID 驗證 < 1ms: ${performanceCheck.idValidationFast ? '✓' : '✗'}`);
    console.log(`Email 吞吐量 > 1000/秒: ${performanceCheck.emailThroughput ? '✓' : '✗'}`);
    console.log(`ID 吞吐量 > 1000/秒: ${performanceCheck.idThroughput ? '✓' : '✗'}`);
    console.log(`整體效能: ${allPassed ? '✓ 通過' : '✗ 未達標'}`);
    
    return {
      success: allPassed,
      results: results,
      checks: performanceCheck
    };
    
  } catch (error) {
    console.error('✗ 資料驗證器效能測試失敗:', error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * 測試 Google Sheets 操作效能
 */
function testSheetsOperationPerformance() {
  console.log('=== 測試 Google Sheets 操作效能 ===');
  
  try {
    const sheetsWrapper = getSheetsWrapper();
    const results = {};
    
    // 測試單筆讀取效能
    console.log('1. 測試單筆讀取效能...');
    const readIterations = 10;
    const readStartTime = Date.now();
    
    for (let i = 0; i < readIterations; i++) {
      sheetsWrapper.getAllData(CONFIG.SHEET_NAMES.MASTER_REQUESTS);
    }
    
    const readEndTime = Date.now();
    const readDuration = readEndTime - readStartTime;
    const readAvgTime = readDuration / readIterations;
    
    results.read = {
      totalTime: readDuration,
      averageTime: readAvgTime,
      operationsPerSecond: Math.round((readIterations / readDuration) * 1000)
    };
    
    console.log(`  ${readIterations} 次讀取總時間: ${readDuration}ms`);
    console.log(`  平均讀取時間: ${readAvgTime.toFixed(2)}ms`);
    console.log(`  讀取速率: ${results.read.operationsPerSecond} 次/秒`);
    
    // 測試批次寫入效能
    console.log('2. 測試批次寫入效能...');
    const writeRecords = [];
    const batchSize = 5;
    
    for (let i = 1; i <= batchSize; i++) {
      const testRecord = new RequestRecord({
        request_id: `PERF-TEST-${Date.now()}-${i}`,
        requester_email: `perf-test-${i}@example.com`,
        requester_name: `效能測試使用者${i}`,
        requester_unit: '效能測試單位',
        request_title: `效能測試需求${i}`,
        request_description: `效能測試需求描述${i}`,
        business_justification: '效能測試',
        expected_completion: '2024-12-31',
        priority: '中',
        status: CONFIG.STATUS.UNDER_EVALUATION
      });
      writeRecords.push(testRecord);
    }
    
    const writeStartTime = Date.now();
    
    const writePromises = writeRecords.map(record => {
      try {
        return sheetsWrapper.addRequestRecord(record);
      } catch (error) {
        return { success: false, error: error.toString() };
      }
    });
    
    const writeEndTime = Date.now();
    const writeDuration = writeEndTime - writeStartTime;
    const writeAvgTime = writeDuration / batchSize;
    
    results.write = {
      totalTime: writeDuration,
      averageTime: writeAvgTime,
      recordsPerSecond: Math.round((batchSize / writeDuration) * 1000),
      successCount: writePromises.filter(p => p.success).length
    };
    
    console.log(`  ${batchSize} 筆寫入總時間: ${writeDuration}ms`);
    console.log(`  平均寫入時間: ${writeAvgTime.toFixed(2)}ms`);
    console.log(`  寫入速率: ${results.write.recordsPerSecond} 筆/秒`);
    console.log(`  成功寫入: ${results.write.successCount}/${batchSize}`);
    
    // 測試搜尋效能
    console.log('3. 測試搜尋效能...');
    const searchIterations = 5;
    const searchStartTime = Date.now();
    
    for (let i = 0; i < searchIterations; i++) {
      sheetsWrapper.searchRecords({
        status: CONFIG.STATUS.UNDER_EVALUATION
      });
    }
    
    const searchEndTime = Date.now();
    const searchDuration = searchEndTime - searchStartTime;
    const searchAvgTime = searchDuration / searchIterations;
    
    results.search = {
      totalTime: searchDuration,
      averageTime: searchAvgTime,
      searchesPerSecond: Math.round((searchIterations / searchDuration) * 1000)
    };
    
    console.log(`  ${searchIterations} 次搜尋總時間: ${searchDuration}ms`);
    console.log(`  平均搜尋時間: ${searchAvgTime.toFixed(2)}ms`);
    console.log(`  搜尋速率: ${results.search.searchesPerSecond} 次/秒`);
    
    // 清理測試資料
    console.log('4. 清理效能測試資料...');
    let cleanupCount = 0;
    writeRecords.forEach(record => {
      try {
        sheetsWrapper.deleteRequestRecord(record.request_id, '效能測試清理');
        cleanupCount++;
      } catch (error) {
        console.log(`清理記錄 ${record.request_id} 失敗`);
      }
    });
    console.log(`✓ 清理 ${cleanupCount}/${writeRecords.length} 筆測試資料`);
    
    // 效能基準檢查
    const performanceCheck = {
      readUnder5s: results.read.averageTime < 5000,
      writeUnder10s: results.write.averageTime < 10000,
      searchUnder3s: results.search.averageTime < 3000,
      allWritesSuccessful: results.write.successCount === batchSize
    };
    
    const allPassed = Object.values(performanceCheck).every(check => check === true);
    
    console.log('=== Sheets 操作效能檢查 ===');
    console.log(`讀取 < 5秒: ${performanceCheck.readUnder5s ? '✓' : '✗'}`);
    console.log(`寫入 < 10秒: ${performanceCheck.writeUnder10s ? '✓' : '✗'}`);
    console.log(`搜尋 < 3秒: ${performanceCheck.searchUnder3s ? '✓' : '✗'}`);
    console.log(`寫入成功率 100%: ${performanceCheck.allWritesSuccessful ? '✓' : '✗'}`);
    console.log(`整體效能: ${allPassed ? '✓ 通過' : '✗ 未達標'}`);
    
    return {
      success: allPassed,
      results: results,
      checks: performanceCheck
    };
    
  } catch (error) {
    console.error('✗ Sheets 操作效能測試失敗:', error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * 測試狀態轉換效能
 */
function testStatusTransitionPerformance() {
  console.log('=== 測試狀態轉換效能 ===');
  
  try {
    const iterations = 1000;
    const testTransitions = [
      [CONFIG.STATUS.UNDER_EVALUATION, CONFIG.STATUS.IN_DEVELOPMENT],
      [CONFIG.STATUS.IN_DEVELOPMENT, CONFIG.STATUS.DEV_TESTING_COMPLETE],
      [CONFIG.STATUS.DEV_TESTING_COMPLETE, CONFIG.STATUS.UAT_COMPLETE],
      [CONFIG.STATUS.UAT_COMPLETE, CONFIG.STATUS.DEPLOYED],
      [CONFIG.STATUS.DEPLOYED, CONFIG.STATUS.COMPLETE]
    ];
    
    console.log(`測試狀態轉換驗證效能 (${iterations} 次迭代)...`);
    
    const startTime = Date.now();
    
    for (let i = 0; i < iterations; i++) {
      testTransitions.forEach(([from, to]) => {
        isValidStatusTransition(from, to);
      });
    }
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    const totalValidations = iterations * testTransitions.length;
    const avgTime = duration / totalValidations;
    const validationsPerSecond = Math.round((totalValidations / duration) * 1000);
    
    console.log(`  總驗證次數: ${totalValidations}`);
    console.log(`  總時間: ${duration}ms`);
    console.log(`  平均時間: ${avgTime.toFixed(4)}ms/次`);
    console.log(`  驗證速率: ${validationsPerSecond} 次/秒`);
    
    // 效能基準檢查
    const performanceCheck = {
      avgTimeUnder1ms: avgTime < 1,
      minThroughput: validationsPerSecond > 1000
    };
    
    const allPassed = Object.values(performanceCheck).every(check => check === true);
    
    console.log('=== 狀態轉換效能檢查 ===');
    console.log(`平均時間 < 1ms: ${performanceCheck.avgTimeUnder1ms ? '✓' : '✗'}`);
    console.log(`最小吞吐量 > 1000/秒: ${performanceCheck.minThroughput ? '✓' : '✗'}`);
    console.log(`整體效能: ${allPassed ? '✓ 通過' : '✗ 未達標'}`);
    
    return {
      success: allPassed,
      results: {
        totalValidations: totalValidations,
        totalTime: duration,
        averageTime: avgTime,
        validationsPerSecond: validationsPerSecond
      },
      checks: performanceCheck
    };
    
  } catch (error) {
    console.error('✗ 狀態轉換效能測試失敗:', error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * 測試記憶體使用效能
 */
function testMemoryUsagePerformance() {
  console.log('=== 測試記憶體使用效能 ===');
  
  try {
    // 測試大量物件建立的記憶體使用
    console.log('1. 測試大量 RequestRecord 物件建立...');
    
    const objectCount = 100;
    const records = [];
    
    const startTime = Date.now();
    
    for (let i = 1; i <= objectCount; i++) {
      const record = new RequestRecord({
        request_id: `MEM-TEST-${i}`,
        requester_email: `mem-test-${i}@example.com`,
        requester_name: `記憶體測試使用者${i}`,
        requester_unit: '記憶體測試單位',
        request_title: `記憶體測試需求${i}`,
        request_description: `記憶體測試需求描述${i}`.repeat(10), // 增加字串長度
        business_justification: '記憶體測試業務需求',
        expected_completion: '2024-12-31',
        priority: '中',
        status: CONFIG.STATUS.UNDER_EVALUATION
      });
      
      records.push(record);
      
      // 每 10 個物件驗證一次
      if (i % 10 === 0) {
        record.validate();
      }
    }
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    const avgTime = duration / objectCount;
    
    console.log(`  建立 ${objectCount} 個物件時間: ${duration}ms`);
    console.log(`  平均建立時間: ${avgTime.toFixed(2)}ms/個`);
    
    // 測試序列化效能
    console.log('2. 測試物件序列化效能...');
    
    const serializeStartTime = Date.now();
    
    const serializedData = records.map(record => record.toArray());
    
    const serializeEndTime = Date.now();
    const serializeDuration = serializeEndTime - serializeStartTime;
    const serializeAvgTime = serializeDuration / objectCount;
    
    console.log(`  序列化 ${objectCount} 個物件時間: ${serializeDuration}ms`);
    console.log(`  平均序列化時間: ${serializeAvgTime.toFixed(2)}ms/個`);
    
    // 測試反序列化效能
    console.log('3. 測試物件反序列化效能...');
    
    const deserializeStartTime = Date.now();
    
    const deserializedRecords = serializedData.map(data => RequestRecord.fromArray(data));
    
    const deserializeEndTime = Date.now();
    const deserializeDuration = deserializeEndTime - deserializeStartTime;
    const deserializeAvgTime = deserializeDuration / objectCount;
    
    console.log(`  反序列化 ${objectCount} 個物件時間: ${deserializeDuration}ms`);
    console.log(`  平均反序列化時間: ${deserializeAvgTime.toFixed(2)}ms/個`);
    
    // 清理記憶體（讓垃圾回收器有機會運作）
    records.length = 0;
    serializedData.length = 0;
    deserializedRecords.length = 0;
    
    // 效能基準檢查
    const performanceCheck = {
      creationUnder50ms: avgTime < 50,
      serializationUnder10ms: serializeAvgTime < 10,
      deserializationUnder10ms: deserializeAvgTime < 10
    };
    
    const allPassed = Object.values(performanceCheck).every(check => check === true);
    
    console.log('=== 記憶體使用效能檢查 ===');
    console.log(`物件建立 < 50ms: ${performanceCheck.creationUnder50ms ? '✓' : '✗'}`);
    console.log(`序列化 < 10ms: ${performanceCheck.serializationUnder10ms ? '✓' : '✗'}`);
    console.log(`反序列化 < 10ms: ${performanceCheck.deserializationUnder10ms ? '✓' : '✗'}`);
    console.log(`整體效能: ${allPassed ? '✓ 通過' : '✗ 未達標'}`);
    
    return {
      success: allPassed,
      results: {
        creation: { totalTime: duration, averageTime: avgTime },
        serialization: { totalTime: serializeDuration, averageTime: serializeAvgTime },
        deserialization: { totalTime: deserializeDuration, averageTime: deserializeAvgTime }
      },
      checks: performanceCheck
    };
    
  } catch (error) {
    console.error('✗ 記憶體使用效能測試失敗:', error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * 執行所有效能測試
 */
function runPerformanceTests() {
  console.log('=== 開始執行效能測試 ===');
  console.log('測試時間: ' + new Date().toLocaleString());
  
  const testResults = {
    idGenerator: { success: false },
    dataValidator: { success: false },
    sheetsOperations: { success: false },
    statusTransition: { success: false },
    memoryUsage: { success: false }
  };
  
  try {
    // 執行各項效能測試
    console.log('\n1. 執行 ID 生成器效能測試...');
    testResults.idGenerator = testIDGeneratorPerformance();
    console.log('');
    
    console.log('2. 執行資料驗證器效能測試...');
    testResults.dataValidator = testDataValidatorPerformance();
    console.log('');
    
    console.log('3. 執行 Sheets 操作效能測試...');
    testResults.sheetsOperations = testSheetsOperationPerformance();
    console.log('');
    
    console.log('4. 執行狀態轉換效能測試...');
    testResults.statusTransition = testStatusTransitionPerformance();
    console.log('');
    
    console.log('5. 執行記憶體使用效能測試...');
    testResults.memoryUsage = testMemoryUsagePerformance();
    console.log('');
    
    // 計算結果
    const passedTests = Object.values(testResults).filter(result => result.success === true).length;
    const totalTests = Object.keys(testResults).length;
    const successRate = ((passedTests / totalTests) * 100).toFixed(2);
    
    console.log('=== 效能測試結果摘要 ===');
    console.log(`ID 生成器效能: ${testResults.idGenerator.success ? '✓ 通過' : '✗ 未達標'}`);
    console.log(`資料驗證器效能: ${testResults.dataValidator.success ? '✓ 通過' : '✗ 未達標'}`);
    console.log(`Sheets 操作效能: ${testResults.sheetsOperations.success ? '✓ 通過' : '✗ 未達標'}`);
    console.log(`狀態轉換效能: ${testResults.statusTransition.success ? '✓ 通過' : '✗ 未達標'}`);
    console.log(`記憶體使用效能: ${testResults.memoryUsage.success ? '✓ 通過' : '✗ 未達標'}`);
    console.log('');
    console.log(`總測試數: ${totalTests}`);
    console.log(`通過測試: ${passedTests}`);
    console.log(`成功率: ${successRate}%`);
    console.log(`整體結果: ${passedTests === totalTests ? '✓ 全部通過' : '✗ 部分未達標'}`);
    
    if (passedTests === totalTests) {
      console.log('\n🎉 所有效能測試通過！系統效能符合預期標準！');
    } else {
      console.log('\n⚠️ 部分效能測試未達標，建議檢查並優化相關功能');
    }
    
    return {
      success: passedTests === totalTests,
      results: testResults,
      summary: {
        total: totalTests,
        passed: passedTests,
        failed: totalTests - passedTests,
        successRate: successRate
      }
    };
    
  } catch (error) {
    console.error('執行效能測試時發生錯誤:', error.toString());
    return {
      success: false,
      error: error.toString(),
      results: testResults
    };
  }
}

/**
 * 執行輕量級效能測試（快速版本）
 */
function runQuickPerformanceTests() {
  console.log('=== 執行快速效能測試 ===');
  
  try {
    // 只執行關鍵效能測試
    const quickResults = {
      idGenerator: testIDGeneratorPerformance(),
      dataValidator: testDataValidatorPerformance()
    };
    
    const passedTests = Object.values(quickResults).filter(result => result.success === true).length;
    const totalTests = Object.keys(quickResults).length;
    
    console.log('\n=== 快速效能測試結果 ===');
    console.log(`ID 生成器: ${quickResults.idGenerator.success ? '✓' : '✗'}`);
    console.log(`資料驗證器: ${quickResults.dataValidator.success ? '✓' : '✗'}`);
    console.log(`整體結果: ${passedTests === totalTests ? '✓ 通過' : '✗ 未達標'}`);
    
    return {
      success: passedTests === totalTests,
      results: quickResults,
      summary: {
        total: totalTests,
        passed: passedTests
      }
    };
    
  } catch (error) {
    console.error('執行快速效能測試時發生錯誤:', error.toString());
    return {
      success: false,
      error: error.toString()
    };
  }
}