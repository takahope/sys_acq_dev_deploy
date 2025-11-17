/**
 * 最終確認功能測試
 * 測試需求完成確認和結案功能
 */

/**
 * 執行所有最終確認相關測試
 */
function testFinalConfirmation() {
  console.log('=== 開始測試最終確認功能 ===');
  
  try {
    // 1. 測試取得最終確認需求詳細資訊
    console.log('\n1. 測試取得最終確認需求詳細資訊');
    testGetRequestForFinalConfirmation();
    
    // 2. 測試確認需求完成
    console.log('\n2. 測試確認需求完成');
    testConfirmRequestCompletion();
    
    // 3. 測試權限檢查
    console.log('\n3. 測試權限檢查');
    testFinalConfirmationPermissions();
    
    // 4. 測試資料驗證
    console.log('\n4. 測試資料驗證');
    testFinalConfirmationValidation();
    
    console.log('\n=== 最終確認功能測試完成 ===');
    
  } catch (error) {
    console.error('測試過程中發生錯誤:', error);
    throw error;
  }
}

/**
 * 測試取得最終確認需求詳細資訊
 */
function testGetRequestForFinalConfirmation() {
  try {
    console.log('建立測試需求...');
    const testRequestId = createTestDeployedRequest();
    
    console.log('測試取得需求詳細資訊...');
    const requestDetails = getRequestForFinalConfirmation(testRequestId);
    
    // 驗證回傳資料
    console.log('驗證回傳資料...');
    if (!requestDetails) {
      throw new Error('未取得需求詳細資訊');
    }
    
    if (requestDetails.request_id !== testRequestId) {
      throw new Error('需求ID不符');
    }
    
    if (requestDetails.status !== CONFIG.STATUS.DEPLOYED) {
      throw new Error('需求狀態不正確');
    }
    
    console.log('✅ 取得最終確認需求詳細資訊測試通過');
    
    // 清理測試資料
    cleanupTestRequest(testRequestId);
    
  } catch (error) {
    console.error('❌ 取得最終確認需求詳細資訊測試失敗:', error);
    throw error;
  }
}

/**
 * 測試確認需求完成
 */
function testConfirmRequestCompletion() {
  try {
    console.log('建立測試需求...');
    const testRequestId = createTestDeployedRequest();
    
    console.log('測試確認需求完成...');
    const confirmationData = {
      requestId: testRequestId,
      confirmationNotes: '測試確認備註',
      confirmationTimestamp: new Date().toISOString()
    };
    
    const result = confirmRequestCompletion(confirmationData);
    
    // 驗證結果
    console.log('驗證確認結果...');
    if (!result.success) {
      throw new Error('確認失敗: ' + result.message);
    }
    
    if (result.requestId !== testRequestId) {
      throw new Error('回傳的需求ID不符');
    }
    
    if (result.finalStatus !== CONFIG.STATUS.COMPLETE) {
      throw new Error('最終狀態不正確');
    }
    
    // 驗證資料庫中的狀態是否已更新
    console.log('驗證資料庫狀態更新...');
    const sheetsWrapper = getSheetsWrapper();
    const updatedRequest = sheetsWrapper.getRequestById(testRequestId);
    
    if (!updatedRequest) {
      throw new Error('找不到更新後的需求記錄');
    }
    
    const record = RequestRecord.fromArray(updatedRequest.data);
    if (record.status !== CONFIG.STATUS.COMPLETE) {
      throw new Error('資料庫中的狀態未正確更新');
    }
    
    if (!record.confirmation_notes || !record.confirmation_notes.includes('測試確認備註')) {
      throw new Error('確認備註未正確儲存');
    }
    
    console.log('✅ 確認需求完成測試通過');
    
    // 清理測試資料
    cleanupTestRequest(testRequestId);
    
  } catch (error) {
    console.error('❌ 確認需求完成測試失敗:', error);
    throw error;
  }
}

/**
 * 測試最終確認權限檢查
 */
function testFinalConfirmationPermissions() {
  try {
    console.log('建立測試需求...');
    const testRequestId = createTestDeployedRequest();
    
    // 測試正確的權限（原申請人）
    console.log('測試原申請人權限...');
    try {
      const requestDetails = getRequestForFinalConfirmation(testRequestId);
      console.log('✅ 原申請人權限檢查通過');
    } catch (error) {
      throw new Error('原申請人應該有權限存取: ' + error.message);
    }
    
    // 測試錯誤狀態的需求
    console.log('測試錯誤狀態的需求...');
    const testRequestId2 = createTestRequestWithStatus(CONFIG.STATUS.IN_DEVELOPMENT);
    
    try {
      const requestDetails = getRequestForFinalConfirmation(testRequestId2);
      throw new Error('不應該能存取非已上線狀態的需求');
    } catch (error) {
      if (error.message.includes('無法進行最終確認')) {
        console.log('✅ 狀態檢查正確');
      } else {
        throw error;
      }
    }
    
    console.log('✅ 最終確認權限檢查測試通過');
    
    // 清理測試資料
    cleanupTestRequest(testRequestId);
    cleanupTestRequest(testRequestId2);
    
  } catch (error) {
    console.error('❌ 最終確認權限檢查測試失敗:', error);
    throw error;
  }
}

/**
 * 測試最終確認資料驗證
 */
function testFinalConfirmationValidation() {
  try {
    console.log('測試必填欄位驗證...');
    
    // 測試缺少需求ID
    try {
      const result = validateConfirmationData({
        confirmationTimestamp: new Date().toISOString()
      });
      
      if (result.isValid) {
        throw new Error('應該驗證失敗（缺少需求ID）');
      }
      console.log('✅ 缺少需求ID驗證正確');
    } catch (error) {
      if (error.message.includes('應該驗證失敗')) {
        throw error;
      }
    }
    
    // 測試無效的需求ID格式
    try {
      const result = validateConfirmationData({
        requestId: 'INVALID-ID',
        confirmationTimestamp: new Date().toISOString()
      });
      
      if (result.isValid) {
        throw new Error('應該驗證失敗（無效需求ID格式）');
      }
      console.log('✅ 無效需求ID格式驗證正確');
    } catch (error) {
      if (error.message.includes('應該驗證失敗')) {
        throw error;
      }
    }
    
    // 測試過長的確認備註
    try {
      const longNotes = 'a'.repeat(1001);
      const result = validateConfirmationData({
        requestId: 'REQ-123456',
        confirmationTimestamp: new Date().toISOString(),
        confirmationNotes: longNotes
      });
      
      if (result.isValid) {
        throw new Error('應該驗證失敗（確認備註過長）');
      }
      console.log('✅ 確認備註長度驗證正確');
    } catch (error) {
      if (error.message.includes('應該驗證失敗')) {
        throw error;
      }
    }
    
    // 測試有效的資料
    try {
      const result = validateConfirmationData({
        requestId: 'REQ-123456',
        confirmationTimestamp: new Date().toISOString(),
        confirmationNotes: '有效的確認備註'
      });
      
      if (!result.isValid) {
        throw new Error('有效資料應該通過驗證: ' + result.errors.join(', '));
      }
      console.log('✅ 有效資料驗證正確');
    } catch (error) {
      throw error;
    }
    
    console.log('✅ 最終確認資料驗證測試通過');
    
  } catch (error) {
    console.error('❌ 最終確認資料驗證測試失敗:', error);
    throw error;
  }
}

/**
 * 建立已上線狀態的測試需求
 */
function createTestDeployedRequest() {
  const currentUser = Session.getActiveUser().getEmail();
  
  const testRequestData = {
    requester_email: currentUser,
    requester_name: '測試使用者',
    requester_unit: '測試單位',
    request_title: '最終確認測試需求',
    request_description: '這是一個用於測試最終確認功能的需求',
    business_justification: '測試業務需求',
    expected_completion: '2024-12-31',
    priority: '中',
    status: CONFIG.STATUS.DEPLOYED,
    dev_id: 'DEV-TEST01',
    deployment_timestamp: new Date().toISOString()
  };
  
  const sheetsWrapper = getSheetsWrapper();
  const requestRecord = new RequestRecord(testRequestData);
  const result = sheetsWrapper.addRequestRecord(requestRecord);
  
  if (!result.success) {
    throw new Error('建立測試需求失敗: ' + result.error);
  }
  
  console.log('已建立測試需求:', result.requestId);
  return result.requestId;
}

/**
 * 建立指定狀態的測試需求
 */
function createTestRequestWithStatus(status) {
  const currentUser = Session.getActiveUser().getEmail();
  
  const testRequestData = {
    requester_email: currentUser,
    requester_name: '測試使用者',
    requester_unit: '測試單位',
    request_title: '狀態測試需求',
    request_description: '這是一個用於測試狀態檢查的需求',
    business_justification: '測試業務需求',
    expected_completion: '2024-12-31',
    priority: '中',
    status: status
  };
  
  const sheetsWrapper = getSheetsWrapper();
  const requestRecord = new RequestRecord(testRequestData);
  const result = sheetsWrapper.addRequestRecord(requestRecord);
  
  if (!result.success) {
    throw new Error('建立測試需求失敗: ' + result.error);
  }
  
  console.log('已建立狀態測試需求:', result.requestId);
  return result.requestId;
}

/**
 * 清理測試需求
 */
function cleanupTestRequest(requestId) {
  try {
    const sheetsWrapper = getSheetsWrapper();
    const result = sheetsWrapper.deleteRequestRecord(requestId, '清理最終確認測試資料');
    
    if (result.success) {
      console.log('已清理測試需求:', requestId);
    } else {
      console.log('清理測試需求失敗:', requestId, result.error);
    }
  } catch (error) {
    console.log('清理測試需求時發生錯誤:', error);
  }
}

/**
 * 測試格式化確認備註功能
 */
function testFormatConfirmationNotes() {
  try {
    console.log('測試格式化確認備註...');
    
    const confirmationData = {
      requestId: 'REQ-123456',
      confirmationNotes: '功能運作正常，符合需求',
      confirmationTimestamp: new Date().toISOString()
    };
    
    const userInfo = {
      email: 'test@example.com'
    };
    
    const formattedNotes = formatConfirmationNotes(confirmationData, userInfo);
    
    // 驗證格式化結果
    if (!formattedNotes.includes('最終確認記錄')) {
      throw new Error('格式化備註缺少標題');
    }
    
    if (!formattedNotes.includes(userInfo.email)) {
      throw new Error('格式化備註缺少確認人員');
    }
    
    if (!formattedNotes.includes(confirmationData.confirmationNotes)) {
      throw new Error('格式化備註缺少確認內容');
    }
    
    console.log('✅ 格式化確認備註測試通過');
    
  } catch (error) {
    console.error('❌ 格式化確認備註測試失敗:', error);
    throw error;
  }
}

/**
 * 執行完整的最終確認功能測試
 */
function runFullFinalConfirmationTest() {
  try {
    console.log('=== 開始完整最終確認功能測試 ===');
    
    // 執行所有測試
    testFinalConfirmation();
    testFormatConfirmationNotes();
    
    console.log('\n=== 完整最終確認功能測試通過 ===');
    return true;
    
  } catch (error) {
    console.error('\n=== 完整最終確認功能測試失敗 ===');
    console.error('錯誤詳情:', error);
    return false;
  }
}

/**
 * 快速測試最終確認功能
 */
function quickTestFinalConfirmation() {
  try {
    console.log('執行快速最終確認測試...');
    
    // 建立測試需求
    const testRequestId = createTestDeployedRequest();
    
    // 測試取得需求詳細資訊
    const requestDetails = getRequestForFinalConfirmation(testRequestId);
    console.log('需求詳細資訊:', requestDetails);
    
    // 測試確認完成
    const confirmationData = {
      requestId: testRequestId,
      confirmationNotes: '快速測試確認',
      confirmationTimestamp: new Date().toISOString()
    };
    
    const result = confirmRequestCompletion(confirmationData);
    console.log('確認結果:', result);
    
    // 清理測試資料
    cleanupTestRequest(testRequestId);
    
    console.log('✅ 快速最終確認測試完成');
    
  } catch (error) {
    console.error('❌ 快速最終確認測試失敗:', error);
  }
}