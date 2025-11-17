/**
 * UAT 處理器測試文件
 * 測試 UAT 相關功能的正確性
 */

/**
 * 測試取得需求詳細資訊功能
 */
function testGetRequestDetails() {
  try {
    console.log('=== 測試取得需求詳細資訊 ===');
    
    // 測試用的需求ID（需要先在系統中存在）
    const testRequestId = 'REQ-TEST001';
    
    // 模擬使用者登入
    const mockUser = {
      email: 'test@example.com',
      role: 'requester'
    };
    
    console.log('測試需求ID:', testRequestId);
    
    // 呼叫函數
    const result = getRequestDetails(testRequestId);
    
    console.log('取得需求詳細資訊結果:', JSON.stringify(result, null, 2));
    
    // 驗證結果
    if (result && result.request_id === testRequestId) {
      console.log('✅ 測試通過：成功取得需求詳細資訊');
    } else {
      console.log('❌ 測試失敗：無法取得正確的需求詳細資訊');
    }
    
  } catch (error) {
    console.log('❌ 測試失敗：', error.toString());
  }
}

/**
 * 測試提交 UAT 結果功能
 */
function testSubmitUATResult() {
  try {
    console.log('=== 測試提交 UAT 結果 ===');
    
    // 測試用的 UAT 資料
    const testUATData = {
      requestId: 'REQ-TEST001',
      testEnvironment: '測試環境：Chrome 瀏覽器，Windows 10',
      testScenarios: '測試情境：\n1. 登入系統\n2. 提交需求申請\n3. 查看申請狀態',
      testResults: '測試結果：\n所有功能運作正常，符合需求規格',
      issuesFound: '',
      recommendations: '建議增加更多的使用者提示訊息',
      testConclusion: '通過',
      failureReason: '',
      testDate: new Date().toISOString()
    };
    
    console.log('測試 UAT 資料:', JSON.stringify(testUATData, null, 2));
    
    // 呼叫函數
    const result = submitUATResult(testUATData);
    
    console.log('提交 UAT 結果:', JSON.stringify(result, null, 2));
    
    // 驗證結果
    if (result && result.success) {
      console.log('✅ 測試通過：成功提交 UAT 結果');
    } else {
      console.log('❌ 測試失敗：無法提交 UAT 結果');
    }
    
  } catch (error) {
    console.log('❌ 測試失敗：', error.toString());
  }
}

/**
 * 測試 UAT 資料驗證功能
 */
function testValidateUATData() {
  try {
    console.log('=== 測試 UAT 資料驗證 ===');
    
    // 測試有效資料
    const validData = {
      requestId: 'REQ-TEST001',
      testEnvironment: '測試環境',
      testScenarios: '測試情境描述',
      testResults: '測試結果描述',
      testConclusion: '通過'
    };
    
    const validResult = validateUATData(validData);
    console.log('有效資料驗證結果:', validResult);
    
    if (validResult.isValid) {
      console.log('✅ 有效資料驗證通過');
    } else {
      console.log('❌ 有效資料驗證失敗:', validResult.errors);
    }
    
    // 測試無效資料
    const invalidData = {
      requestId: '', // 空的需求ID
      testEnvironment: '',
      testScenarios: '',
      testResults: '',
      testConclusion: '無效結論'
    };
    
    const invalidResult = validateUATData(invalidData);
    console.log('無效資料驗證結果:', invalidResult);
    
    if (!invalidResult.isValid && invalidResult.errors.length > 0) {
      console.log('✅ 無效資料驗證通過（正確識別錯誤）');
    } else {
      console.log('❌ 無效資料驗證失敗（未正確識別錯誤）');
    }
    
    // 測試不通過的情況
    const failedTestData = {
      requestId: 'REQ-TEST001',
      testEnvironment: '測試環境',
      testScenarios: '測試情境描述',
      testResults: '測試結果描述',
      testConclusion: '不通過',
      failureReason: '' // 缺少不通過原因
    };
    
    const failedResult = validateUATData(failedTestData);
    console.log('不通過測試驗證結果:', failedResult);
    
    if (!failedResult.isValid) {
      console.log('✅ 不通過測試驗證通過（正確要求填寫原因）');
    } else {
      console.log('❌ 不通過測試驗證失敗（未要求填寫原因）');
    }
    
  } catch (error) {
    console.log('❌ 測試失敗：', error.toString());
  }
}

/**
 * 測試取得可進行 UAT 的需求清單
 */
function testGetUATReadyRequests() {
  try {
    console.log('=== 測試取得可進行 UAT 的需求清單 ===');
    
    // 呼叫函數
    const result = getUATReadyRequests();
    
    console.log('可進行 UAT 的需求清單:', JSON.stringify(result, null, 2));
    
    // 驗證結果
    if (Array.isArray(result)) {
      console.log(`✅ 測試通過：成功取得 ${result.length} 筆可進行 UAT 的需求`);
      
      // 檢查每筆記錄的格式
      if (result.length > 0) {
        const firstRecord = result[0];
        const requiredFields = ['request_id', 'request_title', 'priority'];
        const hasAllFields = requiredFields.every(field => firstRecord.hasOwnProperty(field));
        
        if (hasAllFields) {
          console.log('✅ 記錄格式正確');
        } else {
          console.log('❌ 記錄格式不完整');
        }
      }
    } else {
      console.log('❌ 測試失敗：回傳結果不是陣列');
    }
    
  } catch (error) {
    console.log('❌ 測試失敗：', error.toString());
  }
}

/**
 * 測試檢查 UAT 資格功能
 */
function testCheckUATEligibility() {
  try {
    console.log('=== 測試檢查 UAT 資格 ===');
    
    const testRequestId = 'REQ-TEST001';
    
    // 呼叫函數
    const result = checkUATEligibility(testRequestId);
    
    console.log('UAT 資格檢查結果:', JSON.stringify(result, null, 2));
    
    // 驗證結果
    if (result && typeof result.eligible === 'boolean' && result.reason) {
      console.log('✅ 測試通過：UAT 資格檢查功能正常');
      
      if (result.eligible) {
        console.log('✅ 需求符合 UAT 資格');
      } else {
        console.log('ℹ️ 需求不符合 UAT 資格，原因：', result.reason);
      }
    } else {
      console.log('❌ 測試失敗：UAT 資格檢查結果格式不正確');
    }
    
  } catch (error) {
    console.log('❌ 測試失敗：', error.toString());
  }
}

/**
 * 測試 UAT 備註格式化功能
 */
function testFormatUATNotes() {
  try {
    console.log('=== 測試 UAT 備註格式化 ===');
    
    const testUATData = {
      testEnvironment: '測試環境：Chrome 瀏覽器',
      testScenarios: '測試情境：登入並提交申請',
      testResults: '測試結果：功能正常運作',
      issuesFound: '發現小問題：按鈕顏色不夠明顯',
      recommendations: '建議：改善按鈕視覺效果',
      testConclusion: '通過',
      failureReason: ''
    };
    
    const mockUserInfo = {
      email: 'tester@example.com'
    };
    
    // 呼叫函數
    const formattedNotes = formatUATNotes(testUATData, mockUserInfo);
    
    console.log('格式化的 UAT 備註:');
    console.log(formattedNotes);
    
    // 驗證結果
    if (formattedNotes && formattedNotes.includes('UAT 測試記錄') && formattedNotes.includes(mockUserInfo.email)) {
      console.log('✅ 測試通過：UAT 備註格式化正確');
    } else {
      console.log('❌ 測試失敗：UAT 備註格式化不正確');
    }
    
  } catch (error) {
    console.log('❌ 測試失敗：', error.toString());
  }
}

/**
 * 執行所有 UAT 測試
 */
function runAllUATTests() {
  console.log('開始執行 UAT 處理器測試...\n');
  
  try {
    testValidateUATData();
    console.log('');
    
    testFormatUATNotes();
    console.log('');
    
    testCheckUATEligibility();
    console.log('');
    
    testGetUATReadyRequests();
    console.log('');
    
    // 注意：以下測試需要實際的資料庫記錄
    // testGetRequestDetails();
    // console.log('');
    
    // testSubmitUATResult();
    // console.log('');
    
    console.log('UAT 處理器測試完成！');
    
  } catch (error) {
    console.log('測試執行過程中發生錯誤：', error.toString());
  }
}

/**
 * 建立測試資料
 */
function createTestData() {
  try {
    console.log('=== 建立 UAT 測試資料 ===');
    
    // 建立一個測試需求記錄
    const testRequestData = {
      request_id: 'REQ-TEST001',
      dev_id: 'DEV-TEST001',
      status: CONFIG.STATUS.DEV_TESTING_COMPLETE,
      requester_email: Session.getActiveUser().getEmail(), // 使用當前使用者
      requester_name: '測試使用者',
      requester_unit: '測試部門',
      request_title: 'UAT 測試需求',
      request_description: '這是一個用於測試 UAT 功能的需求',
      business_justification: '測試業務需求',
      expected_completion: '2024-12-31',
      priority: '中',
      request_timestamp: new Date(),
      last_updated: new Date(),
      evaluation_notes: '測試評估備註',
      developer_email: 'developer@example.com',
      development_notes: '測試開發備註',
      uat_notes: '',
      deployment_notes: '',
      full_form_data: JSON.stringify({
        requestType: 'system_enhancement',
        acceptanceCriteria: '測試驗收標準',
        nonFunctionalRequirements: '測試非功能需求'
      })
    };
    
    // 使用 SheetsWrapper 新增測試資料
    const sheetsWrapper = getSheetsWrapper();
    const requestRecord = new RequestRecord(testRequestData);
    const result = sheetsWrapper.addRequestRecord(requestRecord);
    
    if (result.success) {
      console.log('✅ 測試資料建立成功');
      console.log('測試需求ID:', testRequestData.request_id);
      console.log('可以使用此需求ID進行 UAT 功能測試');
    } else {
      console.log('❌ 測試資料建立失敗:', result.error);
    }
    
  } catch (error) {
    console.log('❌ 建立測試資料失敗：', error.toString());
  }
}

/**
 * 清理測試資料
 */
function cleanupTestData() {
  try {
    console.log('=== 清理 UAT 測試資料 ===');
    
    const testRequestId = 'REQ-TEST001';
    
    // 使用 SheetsWrapper 刪除測試資料
    const sheetsWrapper = getSheetsWrapper();
    const result = sheetsWrapper.deleteRequestRecord(testRequestId, '清理測試資料');
    
    if (result.success) {
      console.log('✅ 測試資料清理成功');
    } else {
      console.log('❌ 測試資料清理失敗:', result.error);
    }
    
  } catch (error) {
    console.log('❌ 清理測試資料失敗：', error.toString());
  }
}