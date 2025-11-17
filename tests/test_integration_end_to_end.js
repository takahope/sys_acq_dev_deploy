/**
 * 端到端整合測試
 * 測試完整的工作流程從需求提交到最終確認
 */

/**
 * 測試完整的需求提交到評估流程
 */
function testRequestSubmissionToEvaluation() {
  console.log('=== 測試需求提交到評估流程 ===');
  
  try {
    const testRequestId = `E2E-TEST-${Date.now()}`;
    
    // 1. 模擬需求提交
    console.log('1. 模擬需求提交...');
    const formData = {
      requesterName: '端到端測試使用者',
      requesterUnit: '測試單位',
      requesterEmail: 'e2e-test@example.com',
      requestTitle: '端到端測試需求',
      requestDescription: '這是一個完整的端到端測試需求',
      businessJustification: '測試完整工作流程的業務需求',
      expectedCompletion: '2024-12-31',
      priority: '中',
      requestType: '新功能開發',
      acceptanceCriteria: '系統能夠正常處理測試流程',
      nonFunctionalRequirements: '效能要求良好',
      expectedStartDate: '2024-01-01',
      resourceRequirements: '開發人員1名',
      estimatedEffort: '10人天',
      impactedSystems: '測試系統',
      riskAssessment: '低風險',
      additionalInfo: '端到端測試用途'
    };
    
    // 使用 DevelopmentRequestHandler 提交需求
    const submitResult = DevelopmentRequestHandler.submitRequest(formData);
    if (submitResult.success) {
      console.log(`✓ 需求提交成功 - ID: ${submitResult.requestId}`);
    } else {
      throw new Error('需求提交失敗: ' + submitResult.error);
    }
    
    // 2. 驗證需求狀態
    console.log('2. 驗證需求狀態...');
    const sheetsWrapper = getSheetsWrapper();
    const requestRecord = sheetsWrapper.getRequestById(submitResult.requestId);
    
    if (requestRecord && requestRecord.data) {
      const record = RequestRecord.fromArray(requestRecord.data);
      if (record.status === CONFIG.STATUS.UNDER_EVALUATION) {
        console.log('✓ 需求狀態正確（評估中）');
      } else {
        throw new Error(`需求狀態錯誤: ${record.status}`);
      }
    } else {
      throw new Error('無法找到提交的需求記錄');
    }
    
    // 3. 模擬開發單位評估
    console.log('3. 模擬開發單位評估...');
    const evaluationData = {
      requestId: submitResult.requestId,
      action: 'confirm',
      evaluationNotes: '端到端測試評估通過',
      developerEmail: 'developer@example.com',
      estimatedEffort: '10人天',
      technicalNotes: '技術可行性良好'
    };
    
    const evaluationResult = DeveloperHandler.processEvaluation(evaluationData);
    if (evaluationResult.success) {
      console.log('✓ 需求評估成功');
      console.log(`  開發ID: ${evaluationResult.developmentId}`);
    } else {
      throw new Error('需求評估失敗: ' + evaluationResult.error);
    }
    
    // 4. 驗證評估後狀態
    console.log('4. 驗證評估後狀態...');
    const evaluatedRecord = sheetsWrapper.getRequestById(submitResult.requestId);
    const evaluatedData = RequestRecord.fromArray(evaluatedRecord.data);
    
    if (evaluatedData.status === CONFIG.STATUS.IN_DEVELOPMENT && evaluatedData.dev_id) {
      console.log('✓ 評估後狀態正確（開發中）');
      console.log(`  開發ID: ${evaluatedData.dev_id}`);
    } else {
      throw new Error(`評估後狀態錯誤: ${evaluatedData.status}`);
    }
    
    return {
      success: true,
      requestId: submitResult.requestId,
      developmentId: evaluatedData.dev_id
    };
    
  } catch (error) {
    console.error('✗ 需求提交到評估流程測試失敗:', error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * 測試開發到 UAT 流程
 */
function testDevelopmentToUAT() {
  console.log('=== 測試開發到 UAT 流程 ===');
  
  try {
    // 先建立一個處於開發中狀態的需求
    const setupResult = testRequestSubmissionToEvaluation();
    if (!setupResult.success) {
      throw new Error('前置設定失敗: ' + setupResult.error);
    }
    
    const requestId = setupResult.requestId;
    
    // 1. 模擬開發測試完成
    console.log('1. 模擬開發測試完成...');
    const testingData = {
      requestId: requestId,
      developmentNotes: '端到端測試開發完成',
      testingResults: '所有測試案例通過',
      codeReviewStatus: '程式碼審查通過',
      deploymentNotes: '準備進入 UAT 階段'
    };
    
    const testingResult = DeveloperHandler.completeDevelopmentTesting(testingData);
    if (testingResult.success) {
      console.log('✓ 開發測試完成');
    } else {
      throw new Error('開發測試完成失敗: ' + testingResult.error);
    }
    
    // 2. 驗證開發測試完成狀態
    console.log('2. 驗證開發測試完成狀態...');
    const sheetsWrapper = getSheetsWrapper();
    const testCompleteRecord = sheetsWrapper.getRequestById(requestId);
    const testCompleteData = RequestRecord.fromArray(testCompleteRecord.data);
    
    if (testCompleteData.status === CONFIG.STATUS.DEV_TESTING_COMPLETE) {
      console.log('✓ 開發測試完成狀態正確');
    } else {
      throw new Error(`開發測試完成狀態錯誤: ${testCompleteData.status}`);
    }
    
    // 3. 模擬 UAT 測試
    console.log('3. 模擬 UAT 測試...');
    const uatData = {
      requestId: requestId,
      testResult: 'pass',
      uatNotes: '端到端測試 UAT 通過',
      testingDate: new Date().toISOString(),
      functionalityConfirmed: true,
      performanceAcceptable: true,
      usabilityAcceptable: true
    };
    
    const uatResult = UATHandler.submitUATResult(uatData);
    if (uatResult.success) {
      console.log('✓ UAT 測試提交成功');
    } else {
      throw new Error('UAT 測試提交失敗: ' + uatResult.error);
    }
    
    // 4. 驗證 UAT 完成狀態
    console.log('4. 驗證 UAT 完成狀態...');
    const uatCompleteRecord = sheetsWrapper.getRequestById(requestId);
    const uatCompleteData = RequestRecord.fromArray(uatCompleteRecord.data);
    
    if (uatCompleteData.status === CONFIG.STATUS.UAT_COMPLETE) {
      console.log('✓ UAT 完成狀態正確');
    } else {
      throw new Error(`UAT 完成狀態錯誤: ${uatCompleteData.status}`);
    }
    
    return {
      success: true,
      requestId: requestId
    };
    
  } catch (error) {
    console.error('✗ 開發到 UAT 流程測試失敗:', error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * 測試部署到完成流程
 */
function testDeploymentToCompletion() {
  console.log('=== 測試部署到完成流程 ===');
  
  try {
    // 先建立一個 UAT 完成的需求
    const setupResult = testDevelopmentToUAT();
    if (!setupResult.success) {
      throw new Error('前置設定失敗: ' + setupResult.error);
    }
    
    const requestId = setupResult.requestId;
    
    // 1. 模擬系統部署
    console.log('1. 模擬系統部署...');
    const deploymentData = {
      requestId: requestId,
      deploymentNotes: '端到端測試部署完成',
      deploymentDate: new Date().toISOString(),
      deploymentEnvironment: '生產環境',
      rollbackPlan: '如有問題可立即回滾',
      postDeploymentChecks: '部署後檢查全部通過'
    };
    
    const deploymentResult = OperationsHandler.completeDeployment(deploymentData);
    if (deploymentResult.success) {
      console.log('✓ 系統部署完成');
    } else {
      throw new Error('系統部署失敗: ' + deploymentResult.error);
    }
    
    // 2. 驗證部署完成狀態
    console.log('2. 驗證部署完成狀態...');
    const sheetsWrapper = getSheetsWrapper();
    const deployedRecord = sheetsWrapper.getRequestById(requestId);
    const deployedData = RequestRecord.fromArray(deployedRecord.data);
    
    if (deployedData.status === CONFIG.STATUS.DEPLOYED) {
      console.log('✓ 部署完成狀態正確');
    } else {
      throw new Error(`部署完成狀態錯誤: ${deployedData.status}`);
    }
    
    // 3. 模擬最終確認
    console.log('3. 模擬最終確認...');
    const confirmationData = {
      requestId: requestId,
      confirmationTimestamp: new Date().toISOString(),
      confirmationNotes: '端到端測試最終確認完成，功能運作正常'
    };
    
    const confirmationResult = confirmRequestCompletion(confirmationData);
    if (confirmationResult.success) {
      console.log('✓ 最終確認完成');
    } else {
      throw new Error('最終確認失敗: ' + confirmationResult.message);
    }
    
    // 4. 驗證最終完成狀態
    console.log('4. 驗證最終完成狀態...');
    const completedRecord = sheetsWrapper.getRequestById(requestId);
    const completedData = RequestRecord.fromArray(completedRecord.data);
    
    if (completedData.status === CONFIG.STATUS.COMPLETE) {
      console.log('✓ 最終完成狀態正確');
    } else {
      throw new Error(`最終完成狀態錯誤: ${completedData.status}`);
    }
    
    return {
      success: true,
      requestId: requestId
    };
    
  } catch (error) {
    console.error('✗ 部署到完成流程測試失敗:', error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * 測試需求退回流程
 */
function testRequestRejectionFlow() {
  console.log('=== 測試需求退回流程 ===');
  
  try {
    // 1. 建立測試需求
    console.log('1. 建立測試需求...');
    const formData = {
      requesterName: '退回測試使用者',
      requesterUnit: '測試單位',
      requesterEmail: 'rejection-test@example.com',
      requestTitle: '退回測試需求',
      requestDescription: '這是一個用於測試退回流程的需求',
      businessJustification: '測試退回流程',
      expectedCompletion: '2024-12-31',
      priority: '低'
    };
    
    const submitResult = DevelopmentRequestHandler.submitRequest(formData);
    if (!submitResult.success) {
      throw new Error('需求提交失敗: ' + submitResult.error);
    }
    
    const requestId = submitResult.requestId;
    console.log(`✓ 測試需求建立成功 - ID: ${requestId}`);
    
    // 2. 模擬需求退回
    console.log('2. 模擬需求退回...');
    const rejectionData = {
      requestId: requestId,
      action: 'reject',
      evaluationNotes: '需求不符合當前開發優先順序，建議重新評估後再提交',
      rejectionReason: '優先順序不符'
    };
    
    const rejectionResult = DeveloperHandler.processEvaluation(rejectionData);
    if (rejectionResult.success) {
      console.log('✓ 需求退回成功');
    } else {
      throw new Error('需求退回失敗: ' + rejectionResult.error);
    }
    
    // 3. 驗證退回狀態
    console.log('3. 驗證退回狀態...');
    const sheetsWrapper = getSheetsWrapper();
    const rejectedRecord = sheetsWrapper.getRequestById(requestId);
    const rejectedData = RequestRecord.fromArray(rejectedRecord.data);
    
    if (rejectedData.status === CONFIG.STATUS.REJECTED) {
      console.log('✓ 退回狀態正確');
      console.log(`  退回原因: ${rejectedData.evaluation_notes}`);
    } else {
      throw new Error(`退回狀態錯誤: ${rejectedData.status}`);
    }
    
    return {
      success: true,
      requestId: requestId
    };
    
  } catch (error) {
    console.error('✗ 需求退回流程測試失敗:', error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * 測試 UAT 失敗重新開發流程
 */
function testUATFailureRedevelopmentFlow() {
  console.log('=== 測試 UAT 失敗重新開發流程 ===');
  
  try {
    // 1. 建立一個開發測試完成的需求
    const setupResult = testRequestSubmissionToEvaluation();
    if (!setupResult.success) {
      throw new Error('前置設定失敗: ' + setupResult.error);
    }
    
    const requestId = setupResult.requestId;
    
    // 完成開發測試
    const testingData = {
      requestId: requestId,
      developmentNotes: 'UAT 失敗測試開發完成',
      testingResults: '開發測試通過'
    };
    
    const testingResult = DeveloperHandler.completeDevelopmentTesting(testingData);
    if (!testingResult.success) {
      throw new Error('開發測試完成失敗: ' + testingResult.error);
    }
    
    console.log('✓ 前置開發測試完成');
    
    // 2. 模擬 UAT 失敗
    console.log('2. 模擬 UAT 失敗...');
    const uatFailData = {
      requestId: requestId,
      testResult: 'fail',
      uatNotes: 'UAT 測試發現功能不符合預期，需要重新開發',
      failureReasons: ['功能邏輯錯誤', '使用者介面問題'],
      retestRequired: true
    };
    
    const uatFailResult = UATHandler.submitUATResult(uatFailData);
    if (uatFailResult.success) {
      console.log('✓ UAT 失敗記錄成功');
    } else {
      throw new Error('UAT 失敗記錄失敗: ' + uatFailResult.error);
    }
    
    // 3. 驗證測試失敗狀態
    console.log('3. 驗證測試失敗狀態...');
    const sheetsWrapper = getSheetsWrapper();
    const failedRecord = sheetsWrapper.getRequestById(requestId);
    const failedData = RequestRecord.fromArray(failedRecord.data);
    
    if (failedData.status === CONFIG.STATUS.TESTING_FAILED) {
      console.log('✓ 測試失敗狀態正確');
    } else {
      throw new Error(`測試失敗狀態錯誤: ${failedData.status}`);
    }
    
    // 4. 模擬重新開發
    console.log('4. 模擬重新開發...');
    const redevelopmentData = {
      requestId: requestId,
      developmentNotes: '根據 UAT 反饋重新開發完成',
      testingResults: '修正問題後重新測試通過'
    };
    
    const redevelopmentResult = DeveloperHandler.completeDevelopmentTesting(redevelopmentData);
    if (redevelopmentResult.success) {
      console.log('✓ 重新開發完成');
    } else {
      throw new Error('重新開發失敗: ' + redevelopmentResult.error);
    }
    
    // 5. 驗證重新開發後狀態
    console.log('5. 驗證重新開發後狀態...');
    const redevelopedRecord = sheetsWrapper.getRequestById(requestId);
    const redevelopedData = RequestRecord.fromArray(redevelopedRecord.data);
    
    if (redevelopedData.status === CONFIG.STATUS.DEV_TESTING_COMPLETE) {
      console.log('✓ 重新開發後狀態正確');
    } else {
      throw new Error(`重新開發後狀態錯誤: ${redevelopedData.status}`);
    }
    
    return {
      success: true,
      requestId: requestId
    };
    
  } catch (error) {
    console.error('✗ UAT 失敗重新開發流程測試失敗:', error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * 測試權限和角色驗證
 */
function testPermissionAndRoleValidation() {
  console.log('=== 測試權限和角色驗證 ===');
  
  try {
    console.log('1. 測試角色識別...');
    
    // 測試不同角色的識別
    const testEmails = [
      'requester@example.com',
      'developer@example.com', 
      'operations@example.com'
    ];
    
    testEmails.forEach(email => {
      const role = AuthManager.getUserRole(email);
      console.log(`  ${email} -> 角色: ${AuthManager.getRoleDisplayName(role)}`);
    });
    
    console.log('✓ 角色識別測試完成');
    
    console.log('2. 測試權限檢查...');
    
    // 測試各角色的權限
    const permissions = [
      'submit_request',
      'view_pending_evaluation',
      'view_pending_deployment'
    ];
    
    permissions.forEach(permission => {
      testEmails.forEach(email => {
        const hasPermission = AuthManager.hasPermission(email, permission);
        const role = AuthManager.getUserRole(email);
        console.log(`  ${AuthManager.getRoleDisplayName(role)} - ${permission}: ${hasPermission ? '✓' : '✗'}`);
      });
    });
    
    console.log('✓ 權限檢查測試完成');
    
    return { success: true };
    
  } catch (error) {
    console.error('✗ 權限和角色驗證測試失敗:', error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * 清理端到端測試資料
 */
function cleanupEndToEndTestData() {
  console.log('=== 清理端到端測試資料 ===');
  
  try {
    const sheetsWrapper = getSheetsWrapper();
    
    // 搜尋所有測試記錄
    const testRecords = sheetsWrapper.searchRecords({
      title: '端到端測試'
    });
    
    const rejectionTestRecords = sheetsWrapper.searchRecords({
      title: '退回測試'
    });
    
    const allTestRecords = [...testRecords, ...rejectionTestRecords];
    
    console.log(`找到 ${allTestRecords.length} 筆測試記錄需要清理`);
    
    let cleanupCount = 0;
    allTestRecords.forEach(record => {
      try {
        const requestData = RequestRecord.fromArray(record.data);
        sheetsWrapper.deleteRequestRecord(requestData.request_id, '端到端測試清理');
        cleanupCount++;
      } catch (error) {
        console.log(`清理記錄 ${record.data[0]} 失敗: ${error.message}`);
      }
    });
    
    console.log(`✓ 清理完成 - 清理 ${cleanupCount}/${allTestRecords.length} 筆記錄`);
    
    return { success: true, cleanedCount: cleanupCount };
    
  } catch (error) {
    console.error('✗ 清理測試資料失敗:', error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * 執行所有端到端整合測試
 */
function runEndToEndIntegrationTests() {
  console.log('=== 開始執行端到端整合測試 ===');
  console.log('測試時間: ' + new Date().toLocaleString());
  
  const testResults = {
    submissionToEvaluation: { success: false },
    developmentToUAT: { success: false },
    deploymentToCompletion: { success: false },
    requestRejection: { success: false },
    uatFailureRedevelopment: { success: false },
    permissionValidation: { success: false }
  };
  
  try {
    // 執行各項端到端測試
    console.log('\n1. 執行需求提交到評估流程測試...');
    testResults.submissionToEvaluation = testRequestSubmissionToEvaluation();
    console.log('');
    
    console.log('2. 執行開發到 UAT 流程測試...');
    testResults.developmentToUAT = testDevelopmentToUAT();
    console.log('');
    
    console.log('3. 執行部署到完成流程測試...');
    testResults.deploymentToCompletion = testDeploymentToCompletion();
    console.log('');
    
    console.log('4. 執行需求退回流程測試...');
    testResults.requestRejection = testRequestRejectionFlow();
    console.log('');
    
    console.log('5. 執行 UAT 失敗重新開發流程測試...');
    testResults.uatFailureRedevelopment = testUATFailureRedevelopmentFlow();
    console.log('');
    
    console.log('6. 執行權限和角色驗證測試...');
    testResults.permissionValidation = testPermissionAndRoleValidation();
    console.log('');
    
    // 清理測試資料
    console.log('7. 清理測試資料...');
    const cleanupResult = cleanupEndToEndTestData();
    console.log('');
    
    // 計算結果
    const passedTests = Object.values(testResults).filter(result => result.success === true).length;
    const totalTests = Object.keys(testResults).length;
    const successRate = ((passedTests / totalTests) * 100).toFixed(2);
    
    console.log('=== 端到端整合測試結果 ===');
    console.log(`需求提交到評估: ${testResults.submissionToEvaluation.success ? '✓ 通過' : '✗ 失敗'}`);
    console.log(`開發到 UAT: ${testResults.developmentToUAT.success ? '✓ 通過' : '✗ 失敗'}`);
    console.log(`部署到完成: ${testResults.deploymentToCompletion.success ? '✓ 通過' : '✗ 失敗'}`);
    console.log(`需求退回流程: ${testResults.requestRejection.success ? '✓ 通過' : '✗ 失敗'}`);
    console.log(`UAT 失敗重開發: ${testResults.uatFailureRedevelopment.success ? '✓ 通過' : '✗ 失敗'}`);
    console.log(`權限驗證: ${testResults.permissionValidation.success ? '✓ 通過' : '✗ 失敗'}`);
    console.log(`測試資料清理: ${cleanupResult.success ? '✓ 完成' : '✗ 失敗'}`);
    console.log('');
    console.log(`總測試數: ${totalTests}`);
    console.log(`通過測試: ${passedTests}`);
    console.log(`成功率: ${successRate}%`);
    console.log(`整體結果: ${passedTests === totalTests ? '✓ 全部通過' : '✗ 部分失敗'}`);
    
    if (passedTests === totalTests) {
      console.log('\n🎉 所有端到端測試通過！完整工作流程驗證成功！');
    } else {
      console.log('\n⚠️ 部分端到端測試失敗，請檢查失敗的測試項目');
    }
    
    return {
      success: passedTests === totalTests,
      results: testResults,
      cleanup: cleanupResult,
      summary: {
        total: totalTests,
        passed: passedTests,
        failed: totalTests - passedTests,
        successRate: successRate
      }
    };
    
  } catch (error) {
    console.error('執行端到端整合測試時發生錯誤:', error.toString());
    return {
      success: false,
      error: error.toString(),
      results: testResults
    };
  }
}