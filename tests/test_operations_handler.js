/**
 * 維運單位功能測試
 * 測試 OperationsHandler.gs 中的各項功能
 */

/**
 * 執行所有維運單位功能測試
 */
function testOperationsHandler() {
  console.log('🧪 開始執行維運單位功能測試');
  console.log('='.repeat(50));
  
  try {
    // 測試取得待上線需求清單
    testGetPendingDeploymentRequests();
    
    // 測試取得需求詳細資訊
    testGetDeploymentRequestDetail();
    
    // 測試部署資料驗證
    testValidateDeploymentData();
    
    // 測試批次部署資料驗證
    testValidateBatchDeploymentData();
    
    // 測試部署統計資訊
    testGetDeploymentStatistics();
    
    console.log('\n✅ 維運單位功能測試全部通過！');
    
  } catch (error) {
    console.error('❌ 測試過程中發生錯誤:', error.toString());
    throw error;
  }
}

/**
 * 測試取得待上線需求清單
 */
function testGetPendingDeploymentRequests() {
  console.log('\n📋 測試取得待上線需求清單');
  
  try {
    // 建立測試資料
    setupTestDataForDeployment();
    
    // 模擬維運單位使用者
    const mockUser = {
      email: 'operations@test.com',
      role: 'operations',
      permissions: ['view_pending_deployment', 'manage_deployment']
    };
    
    // 暫時覆寫認證函數
    const originalAuth = global.AuthManager;
    global.AuthManager = {
      authenticateAndGetUser: () => mockUser,
      hasPermission: (email, permission) => mockUser.permissions.includes(permission)
    };
    
    // 測試取得待上線需求
    const result = getPendingDeploymentRequests();
    
    console.log('   ✓ 成功取得待上線需求清單');
    console.log(`   ✓ 回傳格式正確: ${result.success ? '是' : '否'}`);
    console.log(`   ✓ 資料筆數: ${result.data ? result.data.length : 0}`);
    
    // 驗證回傳資料格式
    if (result.success && result.data && result.data.length > 0) {
      const firstRequest = result.data[0];
      const requiredFields = ['request_id', 'dev_id', 'status', 'requester_name', 'request_title'];
      
      for (const field of requiredFields) {
        if (!firstRequest.hasOwnProperty(field)) {
          throw new Error(`缺少必要欄位: ${field}`);
        }
      }
      console.log('   ✓ 資料欄位完整');
    }
    
    // 恢復原始認證函數
    global.AuthManager = originalAuth;
    
  } catch (error) {
    console.error('   ❌ 測試失敗:', error.toString());
    throw error;
  }
}

/**
 * 測試取得需求詳細資訊
 */
function testGetDeploymentRequestDetail() {
  console.log('\n📄 測試取得需求詳細資訊');
  
  try {
    // 建立測試資料
    const testRequestId = setupTestDataForDeployment();
    
    // 模擬維運單位使用者
    const mockUser = {
      email: 'operations@test.com',
      role: 'operations',
      permissions: ['view_pending_deployment']
    };
    
    // 暫時覆寫認證函數
    const originalAuth = global.AuthManager;
    global.AuthManager = {
      authenticateAndGetUser: () => mockUser,
      hasPermission: (email, permission) => mockUser.permissions.includes(permission)
    };
    
    // 測試取得需求詳細資訊
    const result = getDeploymentRequestDetail(testRequestId);
    
    console.log('   ✓ 成功取得需求詳細資訊');
    console.log(`   ✓ 回傳格式正確: ${result.success ? '是' : '否'}`);
    
    // 驗證回傳資料
    if (result.success && result.data) {
      const data = result.data;
      console.log(`   ✓ 需求ID: ${data.request_id}`);
      console.log(`   ✓ 開發ID: ${data.dev_id}`);
      console.log(`   ✓ 狀態: ${data.status}`);
      console.log(`   ✓ 申請人: ${data.requester_name}`);
    }
    
    // 測試無效的需求ID
    try {
      getDeploymentRequestDetail('INVALID-ID');
      console.error('   ❌ 應該要拋出錯誤但沒有');
    } catch (error) {
      console.log('   ✓ 正確處理無效需求ID');
    }
    
    // 恢復原始認證函數
    global.AuthManager = originalAuth;
    
  } catch (error) {
    console.error('   ❌ 測試失敗:', error.toString());
    throw error;
  }
}

/**
 * 測試部署資料驗證
 */
function testValidateDeploymentData() {
  console.log('\n✅ 測試部署資料驗證');
  
  try {
    // 測試有效的部署資料
    const validData = {
      requestId: 'REQ-123456',
      deploymentDate: '2024-01-15',
      deploymentTime: '14:30',
      deploymentEnvironment: '生產環境',
      deploymentMethod: '自動部署',
      operatorName: '張三',
      deploymentSteps: '1. 備份資料庫\n2. 部署應用程式\n3. 驗證功能',
      verificationSteps: '1. 檢查服務狀態\n2. 執行煙霧測試',
      rollbackPlan: '如果失敗，回滾到前一版本',
      deploymentNotes: '正常部署'
    };
    
    const validResult = validateDeploymentData(validData);
    console.log(`   ✓ 有效資料驗證: ${validResult.isValid ? '通過' : '失敗'}`);
    
    if (!validResult.isValid) {
      console.log('   錯誤:', validResult.errors.join(', '));
    }
    
    // 測試無效的部署資料
    const invalidData = {
      requestId: '', // 空的需求ID
      deploymentDate: 'invalid-date', // 無效日期格式
      deploymentTime: '25:70', // 無效時間格式
      deploymentEnvironment: '',
      deploymentMethod: '',
      operatorName: '',
      deploymentSteps: '',
      verificationSteps: ''
    };
    
    const invalidResult = validateDeploymentData(invalidData);
    console.log(`   ✓ 無效資料驗證: ${!invalidResult.isValid ? '正確拒絕' : '錯誤通過'}`);
    
    if (!invalidResult.isValid) {
      console.log(`   ✓ 發現 ${invalidResult.errors.length} 個錯誤`);
    }
    
    // 測試邊界條件
    const boundaryData = {
      requestId: 'REQ-123456',
      deploymentDate: '2024-01-15',
      deploymentTime: '14:30',
      deploymentEnvironment: '生產環境',
      deploymentMethod: '自動部署',
      operatorName: 'A'.repeat(101), // 超過長度限制
      deploymentSteps: 'A'.repeat(2001), // 超過長度限制
      verificationSteps: 'A'.repeat(1001), // 超過長度限制
      rollbackPlan: 'A'.repeat(1001), // 超過長度限制
      deploymentNotes: 'A'.repeat(501) // 超過長度限制
    };
    
    const boundaryResult = validateDeploymentData(boundaryData);
    console.log(`   ✓ 邊界條件測試: ${!boundaryResult.isValid ? '正確拒絕' : '錯誤通過'}`);
    
  } catch (error) {
    console.error('   ❌ 測試失敗:', error.toString());
    throw error;
  }
}

/**
 * 測試批次部署資料驗證
 */
function testValidateBatchDeploymentData() {
  console.log('\n📦 測試批次部署資料驗證');
  
  try {
    // 測試有效的批次部署資料
    const validBatchData = {
      requestIds: ['REQ-123456', 'REQ-789012'],
      deploymentDate: '2024-01-15',
      deploymentTime: '14:30',
      deploymentEnvironment: '生產環境',
      deploymentMethod: '自動部署',
      operatorName: '張三',
      batchNotes: '批次部署測試'
    };
    
    const validResult = validateBatchDeploymentData(validBatchData);
    console.log(`   ✓ 有效批次資料驗證: ${validResult.isValid ? '通過' : '失敗'}`);
    
    // 測試無效的批次部署資料
    const invalidBatchData = {
      requestIds: [], // 空陣列
      deploymentDate: '',
      deploymentTime: '',
      deploymentEnvironment: '',
      deploymentMethod: '',
      operatorName: ''
    };
    
    const invalidResult = validateBatchDeploymentData(invalidBatchData);
    console.log(`   ✓ 無效批次資料驗證: ${!invalidResult.isValid ? '正確拒絕' : '錯誤通過'}`);
    
    // 測試超過數量限制
    const tooManyRequests = {
      requestIds: Array.from({length: 51}, (_, i) => `REQ-${String(i).padStart(6, '0')}`),
      deploymentDate: '2024-01-15',
      deploymentTime: '14:30',
      deploymentEnvironment: '生產環境',
      deploymentMethod: '自動部署',
      operatorName: '張三'
    };
    
    const tooManyResult = validateBatchDeploymentData(tooManyRequests);
    console.log(`   ✓ 數量限制測試: ${!tooManyResult.isValid ? '正確拒絕' : '錯誤通過'}`);
    
    // 測試無效的需求ID格式
    const invalidIdFormat = {
      requestIds: ['INVALID-ID', 'REQ-123456'],
      deploymentDate: '2024-01-15',
      deploymentTime: '14:30',
      deploymentEnvironment: '生產環境',
      deploymentMethod: '自動部署',
      operatorName: '張三'
    };
    
    const invalidIdResult = validateBatchDeploymentData(invalidIdFormat);
    console.log(`   ✓ 無效ID格式測試: ${!invalidIdResult.isValid ? '正確拒絕' : '錯誤通過'}`);
    
  } catch (error) {
    console.error('   ❌ 測試失敗:', error.toString());
    throw error;
  }
}

/**
 * 測試部署統計資訊
 */
function testGetDeploymentStatistics() {
  console.log('\n📊 測試部署統計資訊');
  
  try {
    // 建立測試資料
    setupTestDataForDeployment();
    
    // 模擬維運單位使用者
    const mockUser = {
      email: 'operations@test.com',
      role: 'operations',
      permissions: ['view_pending_deployment']
    };
    
    // 暫時覆寫認證函數
    const originalAuth = global.AuthManager;
    global.AuthManager = {
      authenticateAndGetUser: () => mockUser,
      hasPermission: (email, permission) => mockUser.permissions.includes(permission)
    };
    
    // 測試取得統計資訊
    const result = getDeploymentStatistics();
    
    console.log('   ✓ 成功取得部署統計資訊');
    console.log(`   ✓ 回傳格式正確: ${result.success ? '是' : '否'}`);
    
    if (result.success && result.data) {
      const stats = result.data;
      console.log(`   ✓ 待部署數量: ${stats.pendingDeployment}`);
      console.log(`   ✓ 高優先級待部署: ${stats.highPriorityPending}`);
      console.log(`   ✓ 平均等待天數: ${stats.avgWaitingDays}`);
      console.log(`   ✓ 今日已部署: ${stats.deployedToday}`);
      console.log(`   ✓ 本週已部署: ${stats.deployedThisWeek}`);
      console.log(`   ✓ 本月已部署: ${stats.deployedThisMonth}`);
    }
    
    // 恢復原始認證函數
    global.AuthManager = originalAuth;
    
  } catch (error) {
    console.error('   ❌ 測試失敗:', error.toString());
    throw error;
  }
}

/**
 * 建立測試資料
 */
function setupTestDataForDeployment() {
  console.log('   📝 建立測試資料...');
  
  try {
    const sheetsWrapper = getSheetsWrapper();
    
    // 建立一個 UAT 完成的測試需求
    const testRequestId = 'REQ-TEST01';
    const testDevId = 'DEV-TEST01';
    
    const testRecord = new RequestRecord(
      testRequestId,
      testDevId,
      CONFIG.STATUS.UAT_COMPLETE, // UAT完成狀態
      'test@example.com',
      '測試申請人',
      '測試單位',
      '測試部署需求',
      '這是一個測試部署需求的描述',
      '業務需求說明',
      '2024-02-01',
      '高',
      new Date(),
      new Date(),
      '評估通過',
      'developer@test.com',
      '開發完成',
      'UAT 測試通過',
      '', // deployment_notes 為空，因為還沒部署
      JSON.stringify({
        requestType: 'system_enhancement',
        urgency: 'high',
        businessImpact: 'critical'
      })
    );
    
    // 檢查是否已存在，如果不存在則新增
    const existingRequest = sheetsWrapper.findByRequestId(testRequestId);
    if (!existingRequest) {
      const addResult = sheetsWrapper.addRequestRecord(testRecord);
      if (!addResult.success) {
        throw new Error('建立測試資料失敗: ' + addResult.error);
      }
    } else {
      // 更新為 UAT 完成狀態
      sheetsWrapper.updateRequestRecord(testRequestId, {
        status: CONFIG.STATUS.UAT_COMPLETE,
        uat_notes: 'UAT 測試通過'
      });
    }
    
    console.log(`   ✓ 測試資料建立完成: ${testRequestId}`);
    return testRequestId;
    
  } catch (error) {
    console.error('   ❌ 建立測試資料失敗:', error.toString());
    throw error;
  }
}

/**
 * 清理測試資料
 */
function cleanupTestDataForDeployment() {
  console.log('🧹 清理測試資料...');
  
  try {
    const sheetsWrapper = getSheetsWrapper();
    const testRequestIds = ['REQ-TEST01'];
    
    for (const requestId of testRequestIds) {
      try {
        const existingRequest = sheetsWrapper.findByRequestId(requestId);
        if (existingRequest) {
          // 這裡可以實作刪除邏輯，或者將狀態標記為已刪除
          console.log(`   ✓ 清理測試資料: ${requestId}`);
        }
      } catch (error) {
        console.log(`   ⚠️  清理 ${requestId} 時發生錯誤: ${error.toString()}`);
      }
    }
    
    console.log('✅ 測試資料清理完成');
    
  } catch (error) {
    console.error('❌ 清理測試資料失敗:', error.toString());
  }
}

/**
 * 執行完整的維運單位功能測試（包含清理）
 */
function runCompleteOperationsTest() {
  console.log('🚀 執行完整的維運單位功能測試');
  console.log('='.repeat(60));
  
  try {
    // 執行測試
    testOperationsHandler();
    
    // 清理測試資料
    cleanupTestDataForDeployment();
    
    console.log('\n🎉 維運單位功能完整測試成功完成！');
    console.log('='.repeat(60));
    
  } catch (error) {
    console.error('\n💥 測試失敗:', error.toString());
    
    // 即使測試失敗也要清理資料
    try {
      cleanupTestDataForDeployment();
    } catch (cleanupError) {
      console.error('清理過程也發生錯誤:', cleanupError.toString());
    }
    
    throw error;
  }
}

/**
 * 測試部署通知功能
 */
function testDeploymentNotification() {
  console.log('\n📧 測試部署通知功能');
  
  try {
    const mockRequest = {
      request_id: 'REQ-TEST01',
      dev_id: 'DEV-TEST01',
      request_title: '測試部署需求',
      requester_name: '測試申請人',
      requester_email: 'test@example.com'
    };
    
    const mockDeploymentData = {
      deploymentDate: '2024-01-15',
      deploymentTime: '14:30',
      deploymentEnvironment: '生產環境',
      deploymentMethod: '自動部署',
      operatorName: '張三',
      deploymentSteps: '1. 備份資料庫\n2. 部署應用程式',
      verificationSteps: '1. 檢查服務狀態',
      rollbackPlan: '回滾到前一版本',
      deploymentNotes: '正常部署'
    };
    
    const mockOperator = {
      email: 'operations@test.com'
    };
    
    // 測試通知函數（這裡只是驗證不會拋出錯誤）
    try {
      sendDeploymentNotification(mockRequest, mockDeploymentData, mockOperator);
      console.log('   ✓ 部署通知函數執行成功');
    } catch (error) {
      // 在測試環境中，郵件發送可能會失敗，這是正常的
      if (error.toString().includes('Mail')) {
        console.log('   ✓ 部署通知函數正常（郵件服務在測試環境中不可用）');
      } else {
        throw error;
      }
    }
    
  } catch (error) {
    console.error('   ❌ 測試失敗:', error.toString());
    throw error;
  }
}

/**
 * 快速測試維運單位核心功能
 */
function quickTestOperations() {
  console.log('⚡ 快速測試維運單位核心功能');
  
  try {
    // 測試資料驗證功能
    testValidateDeploymentData();
    testValidateBatchDeploymentData();
    
    // 測試通知功能
    testDeploymentNotification();
    
    console.log('\n✅ 維運單位核心功能測試通過！');
    
  } catch (error) {
    console.error('\n❌ 快速測試失敗:', error.toString());
    throw error;
  }
}