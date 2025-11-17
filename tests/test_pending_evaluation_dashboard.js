/**
 * 待評估需求儀表板功能測試
 */

function testPendingEvaluationDashboard() {
  console.log('=== 開始測試待評估需求儀表板功能 ===');
  
  try {
    // 測試 1: 測試取得待評估需求清單
    console.log('\n1. 測試取得待評估需求清單');
    testGetPendingEvaluationRequests();
    
    // 測試 2: 測試取得需求詳細資訊
    console.log('\n2. 測試取得需求詳細資訊');
    testGetRequestDetail();
    
    // 測試 3: 測試需求評估功能
    console.log('\n3. 測試需求評估功能');
    testSubmitRequestEvaluation();
    
    // 測試 4: 測試評估資料驗證
    console.log('\n4. 測試評估資料驗證');
    testValidateEvaluationData();
    
    // 測試 5: 測試開發ID生成
    console.log('\n5. 測試開發ID生成');
    testGenerateDevelopmentId();
    
    console.log('\n=== 待評估需求儀表板功能測試完成 ===');
    
  } catch (error) {
    console.error('測試過程中發生錯誤:', error.toString());
    throw error;
  }
}

/**
 * 測試取得待評估需求清單
 */
function testGetPendingEvaluationRequests() {
  try {
    // 設定測試用的使用者角色
    const testEmail = 'developer@test.com';
    AuthManager.setUserRole(testEmail, 'developer');
    
    // 模擬開發單位使用者
    const mockUser = {
      email: testEmail,
      role: 'developer',
      permissions: ['view_pending_evaluation', 'evaluate_request']
    };
    
    // 建立測試資料
    createTestPendingRequests();
    
    // 測試取得待評估需求清單
    const result = getPendingEvaluationRequests();
    
    console.log('取得待評估需求結果:', JSON.stringify(result, null, 2));
    
    // 驗證結果
    if (!result.success) {
      throw new Error('取得待評估需求失敗: ' + result.error);
    }
    
    if (!Array.isArray(result.data)) {
      throw new Error('返回的資料格式不正確');
    }
    
    console.log('✅ 取得待評估需求清單測試通過');
    
  } catch (error) {
    console.error('❌ 取得待評估需求清單測試失敗:', error.toString());
    throw error;
  }
}

/**
 * 測試取得需求詳細資訊
 */
function testGetRequestDetail() {
  try {
    // 建立測試需求
    const testRequestId = createTestRequest();
    
    // 測試取得需求詳細資訊
    const result = getRequestDetail(testRequestId);
    
    console.log('取得需求詳細資訊結果:', JSON.stringify(result, null, 2));
    
    // 驗證結果
    if (!result.success) {
      throw new Error('取得需求詳細資訊失敗: ' + result.error);
    }
    
    if (!result.data || !result.data.request_id) {
      throw new Error('返回的需求資料不完整');
    }
    
    if (result.data.request_id !== testRequestId) {
      throw new Error('返回的需求ID不正確');
    }
    
    console.log('✅ 取得需求詳細資訊測試通過');
    
  } catch (error) {
    console.error('❌ 取得需求詳細資訊測試失敗:', error.toString());
    throw error;
  }
}

/**
 * 測試需求評估功能
 */
function testSubmitRequestEvaluation() {
  try {
    // 建立測試需求
    const testRequestId = createTestRequest();
    
    // 測試確認開發的評估
    const approveEvaluationData = {
      requestId: testRequestId,
      result: 'approve',
      notes: '需求明確，技術可行，確認開發。',
      developerEmail: 'dev1@test.com',
      estimatedDays: 30,
      developmentNotes: '使用 React + Node.js 技術棧開發',
      rejectionReasons: []
    };
    
    const approveResult = submitRequestEvaluation(approveEvaluationData);
    
    console.log('確認開發評估結果:', JSON.stringify(approveResult, null, 2));
    
    // 驗證結果
    if (!approveResult.success) {
      throw new Error('確認開發評估失敗: ' + approveResult.error);
    }
    
    if (approveResult.newStatus !== CONFIG.STATUS.IN_DEVELOPMENT) {
      throw new Error('確認開發後狀態不正確');
    }
    
    if (!approveResult.developmentId || !approveResult.developmentId.startsWith('DEV-')) {
      throw new Error('開發ID生成不正確');
    }
    
    console.log('✅ 確認開發評估測試通過');
    
    // 測試退回需求的評估
    const testRequestId2 = createTestRequest();
    
    const rejectEvaluationData = {
      requestId: testRequestId2,
      result: 'reject',
      notes: '需求描述不清楚，請補充詳細資訊。',
      developerEmail: '',
      estimatedDays: '',
      developmentNotes: '',
      rejectionReasons: ['insufficient_info', 'other']
    };
    
    const rejectResult = submitRequestEvaluation(rejectEvaluationData);
    
    console.log('退回需求評估結果:', JSON.stringify(rejectResult, null, 2));
    
    // 驗證結果
    if (!rejectResult.success) {
      throw new Error('退回需求評估失敗: ' + rejectResult.error);
    }
    
    if (rejectResult.newStatus !== CONFIG.STATUS.REJECTED) {
      throw new Error('退回需求後狀態不正確');
    }
    
    console.log('✅ 退回需求評估測試通過');
    
  } catch (error) {
    console.error('❌ 需求評估功能測試失敗:', error.toString());
    throw error;
  }
}

/**
 * 測試評估資料驗證
 */
function testValidateEvaluationData() {
  try {
    // 測試有效的評估資料
    const validData = {
      requestId: 'REQ-TEST123',
      result: 'approve',
      notes: '需求明確，技術可行。',
      developerEmail: 'dev@test.com',
      estimatedDays: 15,
      developmentNotes: '使用現有框架開發',
      rejectionReasons: []
    };
    
    const validResult = validateEvaluationData(validData);
    console.log('有效資料驗證結果:', validResult);
    
    if (!validResult.isValid) {
      throw new Error('有效資料驗證失敗: ' + validResult.errors.join(', '));
    }
    
    // 測試無效的評估資料
    const invalidDataTests = [
      {
        name: '缺少需求ID',
        data: { result: 'approve', notes: '測試' },
        expectedError: '需求ID不能為空'
      },
      {
        name: '缺少評估結果',
        data: { requestId: 'REQ-TEST', notes: '測試' },
        expectedError: '評估結果必須是確認開發或退回需求'
      },
      {
        name: '缺少評估備註',
        data: { requestId: 'REQ-TEST', result: 'approve' },
        expectedError: '評估備註不能為空'
      },
      {
        name: '無效的Email格式',
        data: { 
          requestId: 'REQ-TEST', 
          result: 'approve', 
          notes: '測試',
          developerEmail: 'invalid-email'
        },
        expectedError: '開發人員Email格式不正確'
      },
      {
        name: '無效的預估天數',
        data: { 
          requestId: 'REQ-TEST', 
          result: 'approve', 
          notes: '測試',
          estimatedDays: -1
        },
        expectedError: '預估開發天數必須是大於0的數字'
      }
    ];
    
    invalidDataTests.forEach(test => {
      const result = validateEvaluationData(test.data);
      console.log(`${test.name} 驗證結果:`, result);
      
      if (result.isValid) {
        throw new Error(`${test.name} 應該驗證失敗但卻通過了`);
      }
      
      const hasExpectedError = result.errors.some(error => 
        error.includes(test.expectedError) || test.expectedError.includes(error)
      );
      
      if (!hasExpectedError) {
        throw new Error(`${test.name} 沒有包含預期的錯誤訊息: ${test.expectedError}`);
      }
    });
    
    console.log('✅ 評估資料驗證測試通過');
    
  } catch (error) {
    console.error('❌ 評估資料驗證測試失敗:', error.toString());
    throw error;
  }
}

/**
 * 測試開發ID生成
 */
function testGenerateDevelopmentId() {
  try {
    // 測試生成多個開發ID，確保唯一性
    const generatedIds = new Set();
    const testCount = 10;
    
    for (let i = 0; i < testCount; i++) {
      const devId = IDGenerator.generateDevelopmentId();
      
      // 檢查格式
      if (!devId.startsWith('DEV-')) {
        throw new Error('開發ID格式不正確: ' + devId);
      }
      
      // 檢查長度
      if (devId.length < 8) {
        throw new Error('開發ID長度不足: ' + devId);
      }
      
      // 檢查唯一性
      if (generatedIds.has(devId)) {
        throw new Error('生成了重複的開發ID: ' + devId);
      }
      
      generatedIds.add(devId);
      console.log(`生成開發ID ${i + 1}: ${devId}`);
    }
    
    console.log('✅ 開發ID生成測試通過');
    
  } catch (error) {
    console.error('❌ 開發ID生成測試失敗:', error.toString());
    throw error;
  }
}

/**
 * 建立測試用的待評估需求
 */
function createTestPendingRequests() {
  try {
    const sheetsWrapper = getSheetsWrapper();
    
    // 建立多個測試需求
    const testRequests = [
      {
        requester_name: '張三',
        requester_email: 'zhang@test.com',
        requester_unit: '業務部',
        request_title: '客戶管理系統優化',
        request_description: '需要優化客戶管理系統的查詢效能',
        business_justification: '提升業務處理效率',
        priority: '高',
        expected_completion: '2024-03-01'
      },
      {
        requester_name: '李四',
        requester_email: 'li@test.com',
        requester_unit: '財務部',
        request_title: '財務報表自動化',
        request_description: '自動生成月度財務報表',
        business_justification: '減少人工作業時間',
        priority: '中',
        expected_completion: '2024-04-01'
      },
      {
        requester_name: '王五',
        requester_email: 'wang@test.com',
        requester_unit: '人事部',
        request_title: '員工考勤系統',
        request_description: '建立線上員工考勤管理系統',
        business_justification: '數位化考勤管理',
        priority: '低',
        expected_completion: '2024-05-01'
      }
    ];
    
    testRequests.forEach((requestData, index) => {
      const requestId = `REQ-TEST${String(index + 1).padStart(3, '0')}`;
      const fullRequestData = {
        request_id: requestId,
        status: CONFIG.STATUS.UNDER_EVALUATION,
        request_timestamp: new Date(),
        last_updated: new Date(),
        ...requestData
      };
      
      const requestRecord = new RequestRecord(fullRequestData);
      sheetsWrapper.addRequestRecord(requestRecord);
      
      console.log(`建立測試需求: ${requestId}`);
    });
    
  } catch (error) {
    console.log('建立測試需求時發生錯誤:', error.toString());
    // 不拋出錯誤，因為可能是資料已存在
  }
}

/**
 * 建立單一測試需求
 */
function createTestRequest() {
  try {
    const sheetsWrapper = getSheetsWrapper();
    const requestId = `REQ-TEST${Date.now()}`;
    
    const requestData = {
      request_id: requestId,
      status: CONFIG.STATUS.UNDER_EVALUATION,
      requester_name: '測試使用者',
      requester_email: 'test@example.com',
      requester_unit: '測試部門',
      request_title: '測試需求',
      request_description: '這是一個測試需求',
      business_justification: '測試用途',
      priority: '中',
      expected_completion: '2024-12-31',
      request_timestamp: new Date(),
      last_updated: new Date()
    };
    
    const requestRecord = new RequestRecord(requestData);
    const result = sheetsWrapper.addRequestRecord(requestRecord);
    
    if (!result.success) {
      throw new Error('建立測試需求失敗: ' + result.error);
    }
    
    console.log(`建立測試需求: ${requestId}`);
    return requestId;
    
  } catch (error) {
    console.error('建立測試需求失敗:', error.toString());
    throw error;
  }
}

/**
 * 清理測試資料
 */
function cleanupTestData() {
  try {
    console.log('開始清理測試資料...');
    
    const sheetsWrapper = getSheetsWrapper();
    const allData = sheetsWrapper.getAllData(CONFIG.SHEET_NAMES.MASTER_REQUESTS);
    
    let cleanedCount = 0;
    
    allData.forEach((row, index) => {
      const requestId = row[0];
      if (requestId && requestId.includes('TEST')) {
        try {
          // 軟刪除測試資料
          sheetsWrapper.deleteRequestRecord(requestId, '測試資料清理');
          cleanedCount++;
          console.log(`清理測試需求: ${requestId}`);
        } catch (error) {
          console.log(`清理 ${requestId} 時發生錯誤:`, error.toString());
        }
      }
    });
    
    console.log(`測試資料清理完成，共清理 ${cleanedCount} 筆記錄`);
    
  } catch (error) {
    console.error('清理測試資料失敗:', error.toString());
  }
}

/**
 * 執行完整的功能測試
 */
function runFullTest() {
  try {
    console.log('=== 開始執行完整的待評估需求儀表板測試 ===');
    
    // 清理舊的測試資料
    cleanupTestData();
    
    // 執行功能測試
    testPendingEvaluationDashboard();
    
    // 再次清理測試資料
    cleanupTestData();
    
    console.log('=== 完整測試執行完成 ===');
    
  } catch (error) {
    console.error('完整測試執行失敗:', error.toString());
    
    // 即使測試失敗也要清理資料
    try {
      cleanupTestData();
    } catch (cleanupError) {
      console.error('清理測試資料失敗:', cleanupError.toString());
    }
    
    throw error;
  }
}