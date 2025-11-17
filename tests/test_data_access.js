/**
 * 資料存取層測試檔案
 * 用於驗證 SheetsWrapper 類別的功能
 */

/**
 * 執行基本的資料存取層測試
 */
function testDataAccessBasics() {
  console.log('=== 開始資料存取層基本測試 ===');
  
  try {
    // 測試 SheetsWrapper 類別建立
    console.log('1. 測試 SheetsWrapper 類別建立...');
    const wrapper = new SheetsWrapper();
    console.log('✓ SheetsWrapper 建立成功');
    
    // 測試設定值
    console.log('2. 檢查設定值...');
    console.log('   - maxRetries:', wrapper.maxRetries);
    console.log('   - retryDelay:', wrapper.retryDelay);
    console.log('   - batchSize:', wrapper.batchSize);
    console.log('✓ 設定值檢查完成');
    
    // 測試錯誤處理機制
    console.log('3. 測試錯誤處理機制...');
    const testError = new Error('Service invoked too many times');
    const isRetryable = wrapper.isRetryableError(testError);
    console.log('   - 可重試錯誤檢測:', isRetryable);
    console.log('✓ 錯誤處理機制測試完成');
    
    // 測試 RequestRecord 類別
    console.log('4. 測試 RequestRecord 類別...');
    const testRecord = new RequestRecord({
      requester_email: 'test@example.com',
      requester_name: '測試使用者',
      request_title: '測試需求',
      request_description: '測試描述'
    });
    
    const validationErrors = testRecord.validate();
    console.log('   - 驗證錯誤數量:', validationErrors.length);
    console.log('   - 轉換為陣列長度:', testRecord.toArray().length);
    console.log('✓ RequestRecord 類別測試完成');
    
    // 測試 ID 生成器
    console.log('5. 測試 ID 生成器...');
    // 注意：這裡不實際生成 ID，因為需要 Spreadsheet 連接
    console.log('   - IDGenerator 類別存在:', typeof IDGenerator !== 'undefined');
    console.log('✓ ID 生成器檢查完成');
    
    // 測試資料驗證器
    console.log('6. 測試資料驗證器...');
    const emailValid = DataValidator.isValidEmail('test@example.com');
    const emailInvalid = DataValidator.isValidEmail('invalid-email');
    console.log('   - 有效 Email 驗證:', emailValid);
    console.log('   - 無效 Email 驗證:', emailInvalid);
    console.log('✓ 資料驗證器測試完成');
    
    console.log('=== 資料存取層基本測試完成 ===');
    return true;
    
  } catch (error) {
    console.error('測試失敗:', error.toString());
    return false;
  }
}

/**
 * 測試狀態轉換邏輯
 */
function testStatusTransitions() {
  console.log('=== 開始狀態轉換測試 ===');
  
  try {
    // 測試有效的狀態轉換
    const validTransitions = [
      [CONFIG.STATUS.UNDER_EVALUATION, CONFIG.STATUS.REJECTED],
      [CONFIG.STATUS.UNDER_EVALUATION, CONFIG.STATUS.IN_DEVELOPMENT],
      [CONFIG.STATUS.IN_DEVELOPMENT, CONFIG.STATUS.DEV_TESTING_COMPLETE],
      [CONFIG.STATUS.DEV_TESTING_COMPLETE, CONFIG.STATUS.UAT_COMPLETE],
      [CONFIG.STATUS.DEV_TESTING_COMPLETE, CONFIG.STATUS.TESTING_FAILED],
      [CONFIG.STATUS.TESTING_FAILED, CONFIG.STATUS.IN_DEVELOPMENT],
      [CONFIG.STATUS.UAT_COMPLETE, CONFIG.STATUS.DEPLOYED],
      [CONFIG.STATUS.DEPLOYED, CONFIG.STATUS.COMPLETE]
    ];
    
    console.log('測試有效狀態轉換...');
    validTransitions.forEach(([from, to], index) => {
      const isValid = isValidStatusTransition(from, to);
      console.log(`   ${index + 1}. ${from} → ${to}: ${isValid ? '✓' : '✗'}`);
    });
    
    // 測試無效的狀態轉換
    const invalidTransitions = [
      [CONFIG.STATUS.REJECTED, CONFIG.STATUS.IN_DEVELOPMENT],
      [CONFIG.STATUS.COMPLETE, CONFIG.STATUS.UNDER_EVALUATION],
      [CONFIG.STATUS.DEPLOYED, CONFIG.STATUS.TESTING_FAILED]
    ];
    
    console.log('測試無效狀態轉換...');
    invalidTransitions.forEach(([from, to], index) => {
      const isValid = isValidStatusTransition(from, to);
      console.log(`   ${index + 1}. ${from} → ${to}: ${isValid ? '✗ (應為無效)' : '✓'}`);
    });
    
    console.log('=== 狀態轉換測試完成 ===');
    return true;
    
  } catch (error) {
    console.error('狀態轉換測試失敗:', error.toString());
    return false;
  }
}

/**
 * 執行所有測試
 */
function runAllTests() {
  console.log('開始執行所有資料存取層測試...');
  
  const results = {
    basicTest: testDataAccessBasics(),
    statusTest: testStatusTransitions()
  };
  
  const allPassed = Object.values(results).every(result => result === true);
  
  console.log('=== 測試結果摘要 ===');
  console.log('基本功能測試:', results.basicTest ? '通過' : '失敗');
  console.log('狀態轉換測試:', results.statusTest ? '通過' : '失敗');
  console.log('整體結果:', allPassed ? '全部通過' : '有測試失敗');
  
  return allPassed;
}