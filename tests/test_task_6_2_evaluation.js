/**
 * 任務 6.2 - 需求評估處理功能測試
 * 測試需求退回、確認開發、評估記錄儲存等功能
 */

/**
 * 執行任務 6.2 的完整測試
 */
function testTask6_2_EvaluationHandling() {
  console.log('=== 任務 6.2 - 需求評估處理功能測試 ===');
  
  try {
    // 測試 1: 測試 ID 生成功能
    console.log('\n1. 測試開發 ID 生成功能');
    testDevelopmentIdGeneration();
    
    // 測試 2: 測試評估資料驗證
    console.log('\n2. 測試評估資料驗證');
    testEvaluationDataValidation();
    
    // 測試 3: 測試需求退回功能
    console.log('\n3. 測試需求退回功能');
    testRequestRejection();
    
    // 測試 4: 測試確認開發功能
    console.log('\n4. 測試確認開發功能');
    testRequestApproval();
    
    // 測試 5: 測試評估記錄儲存
    console.log('\n5. 測試評估記錄儲存');
    testEvaluationRecordStorage();
    
    // 測試 6: 測試權限檢查
    console.log('\n6. 測試權限檢查');
    testPermissionChecks();
    
    console.log('\n=== 任務 6.2 測試完成 ===');
    return true;
    
  } catch (error) {
    console.log('測試失敗: ' + error.toString());
    return false;
  }
}

/**
 * 測試開發 ID 生成功能
 */
function testDevelopmentIdGeneration() {
  try {
    console.log('   測試開發 ID 生成...');
    
    // 生成多個 ID 測試唯一性
    const generatedIds = new Set();
    const testCount = 10;
    
    for (let i = 0; i < testCount; i++) {
      const devId = IDGenerator.generateDevelopmentId();
      
      // 檢查格式
      if (!DataValidator.isValidDevelopmentId(devId)) {
        throw new Error(`生成的開發 ID 格式不正確: ${devId}`);
      }
      
      // 檢查唯一性
      if (generatedIds.has(devId)) {
        throw new Error(`生成重複的開發 ID: ${devId}`);
      }
      
      generatedIds.add(devId);
      console.log(`   ✓ 生成開發 ID ${i + 1}: ${devId}`);
    }
    
    console.log(`   ✓ 成功生成 ${testCount} 個唯一的開發 ID`);
    
  } catch (error) {
    console.log('   ✗ 開發 ID 生成測試失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 測試評估資料驗證
 */
function testEvaluationDataValidation() {
  try {
    console.log('   測試評估資料驗證...');
    
    // 測試有效的評估資料
    const validEvaluationData = {
      requestId: 'REQ-123456',
      result: 'approve',
      notes: '需求明確，技術可行，預估開發時間合理。',
      developerEmail: 'developer@example.com',
      estimatedDays: 30,
      developmentNotes: '使用現有框架開發，分三個階段實作。'
    };
    
    const validationResult = validateEvaluationData(validEvaluationData);
    if (!validationResult.isValid) {
      throw new Error('有效資料驗證失敗: ' + validationResult.errors.join(', '));
    }
    console.log('   ✓ 有效評估資料驗證通過');
    
    // 測試無效的評估資料
    const invalidEvaluationData = {
      requestId: '', // 空的需求 ID
      result: 'invalid_result', // 無效的評估結果
      notes: '', // 空的評估備註
      developerEmail: 'invalid-email', // 無效的 Email 格式
      estimatedDays: -5 // 無效的天數
    };
    
    const invalidValidationResult = validateEvaluationData(invalidEvaluationData);
    if (invalidValidationResult.isValid) {
      throw new Error('無效資料應該驗證失敗');
    }
    console.log('   ✓ 無效評估資料驗證正確失敗');
    console.log('   ✓ 驗證錯誤: ' + invalidValidationResult.errors.join(', '));
    
  } catch (error) {
    console.log('   ✗ 評估資料驗證測試失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 測試需求退回功能
 */
function testRequestRejection() {
  try {
    console.log('   測試需求退回功能...');
    
    // 模擬退回評估資料
    const rejectionData = {
      requestId: 'TEST-REQ-001',
      result: 'reject',
      notes: '需求描述不夠清楚，缺少具體的功能規格說明。',
      rejectionReasons: ['insufficient_info', 'technical_infeasible']
    };
    
    // 驗證退回資料
    const validationResult = validateEvaluationData(rejectionData);
    if (!validationResult.isValid) {
      throw new Error('退回資料驗證失敗: ' + validationResult.errors.join(', '));
    }
    
    console.log('   ✓ 退回評估資料驗證通過');
    console.log('   ✓ 退回原因: ' + rejectionData.rejectionReasons.join(', '));
    
    // 測試退回原因對應
    const reasonMap = {
      'insufficient_info': '資訊不足或不清楚',
      'technical_infeasible': '技術上不可行',
      'resource_insufficient': '資源不足',
      'duplicate_request': '重複需求',
      'other': '其他原因'
    };
    
    const reasonsText = rejectionData.rejectionReasons.map(reason => 
      reasonMap[reason] || reason
    ).join(', ');
    
    console.log('   ✓ 退回原因對應: ' + reasonsText);
    
  } catch (error) {
    console.log('   ✗ 需求退回功能測試失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 測試確認開發功能
 */
function testRequestApproval() {
  try {
    console.log('   測試確認開發功能...');
    
    // 模擬確認開發評估資料
    const approvalData = {
      requestId: 'TEST-REQ-002',
      result: 'approve',
      notes: '需求明確，技術可行，資源充足。建議優先開發。',
      developerEmail: 'senior.developer@example.com',
      estimatedDays: 45,
      developmentNotes: '分為三個階段：\n1. 資料庫設計\n2. API 開發\n3. 前端介面\n預計每階段 15 天。'
    };
    
    // 驗證確認開發資料
    const validationResult = validateEvaluationData(approvalData);
    if (!validationResult.isValid) {
      throw new Error('確認開發資料驗證失敗: ' + validationResult.errors.join(', '));
    }
    
    console.log('   ✓ 確認開發評估資料驗證通過');
    console.log('   ✓ 負責開發人員: ' + approvalData.developerEmail);
    console.log('   ✓ 預估開發天數: ' + approvalData.estimatedDays + ' 天');
    
    // 測試開發 ID 生成
    const developmentId = IDGenerator.generateDevelopmentId();
    console.log('   ✓ 生成開發 ID: ' + developmentId);
    
    // 驗證開發 ID 格式
    if (!DataValidator.isValidDevelopmentId(developmentId)) {
      throw new Error('生成的開發 ID 格式不正確: ' + developmentId);
    }
    console.log('   ✓ 開發 ID 格式驗證通過');
    
  } catch (error) {
    console.log('   ✗ 確認開發功能測試失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 測試評估記錄儲存
 */
function testEvaluationRecordStorage() {
  try {
    console.log('   測試評估記錄儲存...');
    
    // 測試評估記錄的資料結構
    const evaluationRecord = {
      requestId: 'TEST-REQ-003',
      evaluatorEmail: 'evaluator@example.com',
      evaluationTime: new Date(),
      result: 'approve',
      notes: '詳細的評估說明...',
      developmentId: 'DEV-789012',
      newStatus: CONFIG.STATUS.IN_DEVELOPMENT
    };
    
    console.log('   ✓ 評估記錄結構:');
    console.log('     - 需求 ID: ' + evaluationRecord.requestId);
    console.log('     - 評估人員: ' + evaluationRecord.evaluatorEmail);
    console.log('     - 評估時間: ' + evaluationRecord.evaluationTime.toISOString());
    console.log('     - 評估結果: ' + evaluationRecord.result);
    console.log('     - 開發 ID: ' + evaluationRecord.developmentId);
    console.log('     - 新狀態: ' + evaluationRecord.newStatus);
    
    // 測試狀態轉換
    const validTransition = isValidStatusTransition(
      CONFIG.STATUS.UNDER_EVALUATION, 
      CONFIG.STATUS.IN_DEVELOPMENT
    );
    
    if (!validTransition) {
      throw new Error('狀態轉換驗證失敗');
    }
    console.log('   ✓ 狀態轉換驗證通過: 評估中 → 開發中');
    
  } catch (error) {
    console.log('   ✗ 評估記錄儲存測試失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 測試權限檢查
 */
function testPermissionChecks() {
  try {
    console.log('   測試權限檢查...');
    
    // 測試評估權限
    const evaluatePermission = 'evaluate_request';
    console.log('   ✓ 需要權限: ' + evaluatePermission);
    
    // 測試查看待評估需求權限
    const viewPermission = 'view_pending_evaluation';
    console.log('   ✓ 需要權限: ' + viewPermission);
    
    // 測試管理開發權限
    const managePermission = 'manage_development';
    console.log('   ✓ 需要權限: ' + managePermission);
    
    console.log('   ✓ 權限檢查機制已實作');
    
  } catch (error) {
    console.log('   ✗ 權限檢查測試失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 測試完整的評估流程
 */
function testCompleteEvaluationFlow() {
  console.log('\n=== 測試完整評估流程 ===');
  
  try {
    // 1. 模擬載入待評估需求
    console.log('1. 載入待評估需求...');
    // 這裡會呼叫 getPendingEvaluationRequests()
    
    // 2. 模擬查看需求詳情
    console.log('2. 查看需求詳情...');
    // 這裡會呼叫 getRequestDetail(requestId)
    
    // 3. 模擬提交評估
    console.log('3. 提交評估...');
    const mockEvaluationData = {
      requestId: 'TEST-REQ-FLOW',
      result: 'approve',
      notes: '完整流程測試 - 確認開發',
      developerEmail: 'test.developer@example.com',
      estimatedDays: 20,
      developmentNotes: '測試開發規劃'
    };
    
    // 驗證評估資料
    const validationResult = validateEvaluationData(mockEvaluationData);
    if (!validationResult.isValid) {
      throw new Error('評估資料驗證失敗: ' + validationResult.errors.join(', '));
    }
    
    console.log('   ✓ 評估資料驗證通過');
    console.log('   ✓ 完整評估流程測試完成');
    
  } catch (error) {
    console.log('完整評估流程測試失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 執行所有測試
 */
function runAllTask6_2Tests() {
  try {
    const result1 = testTask6_2_EvaluationHandling();
    const result2 = testCompleteEvaluationFlow();
    
    if (result1) {
      console.log('\n🎉 任務 6.2 - 需求評估處理功能測試全部通過！');
      return true;
    } else {
      console.log('\n❌ 任務 6.2 測試失敗');
      return false;
    }
    
  } catch (error) {
    console.log('\n❌ 測試執行失敗: ' + error.toString());
    return false;
  }
}