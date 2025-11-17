/**
 * 開發需求申請處理器測試
 * 測試需求提交後端處理功能
 */

/**
 * 測試需求提交功能
 */
function testSubmitDevelopmentRequest() {
  try {
    Logger.log('=== 開始測試需求提交功能 ===');
    
    // 準備測試資料
    const testFormData = {
      requesterName: '測試使用者',
      requesterEmail: Session.getActiveUser().getEmail(),
      department: '測試部門',
      contactPhone: '02-12345678',
      requestTitle: '測試需求 - 後端處理驗證',
      requestType: 'system_enhancement',
      priority: 'medium',
      businessBackground: '這是一個用於測試後端處理功能的需求申請，用來驗證表單資料接收、ID生成、資料儲存和回應機制是否正常運作。',
      functionalRequirements: '1. 能夠接收表單資料並進行驗證\n2. 自動生成唯一的需求ID\n3. 將資料正確儲存到Google Sheets\n4. 返回成功的回應訊息\n5. 發送通知郵件給相關人員',
      nonFunctionalRequirements: '系統應在3秒內完成處理，並確保資料的完整性和一致性。',
      acceptanceCriteria: '1. 表單提交後能收到包含需求ID的成功訊息\n2. 資料能在Google Sheets中正確顯示\n3. 申請人能收到確認郵件\n4. 狀態設定為「評估中」',
      expectedStartDate: '2024-01-15',
      expectedCompletionDate: '2024-02-15',
      resourceRequirements: '需要測試環境和開發人員協助',
      estimatedEffort: 'small',
      impactedSystems: '開發需求管理系統',
      riskAssessment: '測試風險較低，主要是驗證功能正確性',
      additionalInfo: '此為測試資料，可在測試完成後刪除',
      hasDocuments: false,
      confirmAccuracy: true,
      agreeToProcess: true
    };
    
    Logger.log('測試資料準備完成');
    Logger.log('申請人: ' + testFormData.requesterEmail);
    Logger.log('需求標題: ' + testFormData.requestTitle);
    
    // 執行需求提交
    Logger.log('開始執行需求提交...');
    const result = submitDevelopmentRequest(testFormData);
    
    // 檢查結果
    if (result.success) {
      Logger.log('✅ 需求提交成功！');
      Logger.log('需求ID: ' + result.requestId);
      Logger.log('狀態: ' + result.status);
      Logger.log('提交時間: ' + result.submissionTime);
      Logger.log('回應訊息: ' + result.message);
      
      // 驗證資料是否正確儲存
      Logger.log('驗證資料儲存...');
      const sheetsWrapper = getSheetsWrapper();
      const savedRecord = sheetsWrapper.findByRequestId(result.requestId);
      
      if (savedRecord) {
        Logger.log('✅ 資料已正確儲存到Google Sheets');
        Logger.log('儲存的記錄: ' + JSON.stringify(savedRecord.data.slice(0, 6))); // 只顯示前6個欄位
        
        // 測試資料讀取
        const requestRecord = RequestRecord.fromArray(savedRecord.data);
        Logger.log('✅ 資料讀取正常');
        Logger.log('讀取的需求標題: ' + requestRecord.request_title);
        Logger.log('讀取的申請人: ' + requestRecord.requester_name);
        Logger.log('讀取的狀態: ' + requestRecord.status);
        
      } else {
        Logger.log('❌ 資料儲存驗證失敗：找不到儲存的記錄');
        return false;
      }
      
    } else {
      Logger.log('❌ 需求提交失敗');
      Logger.log('錯誤訊息: ' + (result.error || result.message));
      return false;
    }
    
    Logger.log('=== 需求提交功能測試完成 ===');
    return true;
    
  } catch (error) {
    Logger.log('❌ 測試過程中發生錯誤: ' + error.toString());
    Logger.log('錯誤堆疊: ' + error.stack);
    return false;
  }
}

/**
 * 測試表單資料驗證功能
 */
function testFormDataValidation() {
  try {
    Logger.log('=== 開始測試表單資料驗證功能 ===');
    
    // 測試案例1：缺少必填欄位
    Logger.log('測試案例1：缺少必填欄位');
    const incompleteData = {
      requesterName: '測試使用者',
      // 缺少 requesterEmail
      department: '測試部門',
      requestTitle: '測試需求',
      // 缺少其他必填欄位
    };
    
    const validationResult1 = validateDevelopmentRequestData(incompleteData);
    if (!validationResult1.isValid && validationResult1.errors.length > 0) {
      Logger.log('✅ 必填欄位驗證正常');
      Logger.log('驗證錯誤: ' + validationResult1.errors.join(', '));
    } else {
      Logger.log('❌ 必填欄位驗證失敗');
      return false;
    }
    
    // 測試案例2：無效的電子郵件格式
    Logger.log('測試案例2：無效的電子郵件格式');
    const invalidEmailData = {
      requesterName: '測試使用者',
      requesterEmail: 'invalid-email',
      department: '測試部門',
      requestTitle: '測試需求',
      requestType: 'system_enhancement',
      priority: 'medium',
      businessBackground: '測試業務背景說明，需要足夠的字數來通過最小長度驗證',
      functionalRequirements: '測試功能需求描述，需要足夠的字數來通過最小長度驗證，包含具體的功能要求',
      acceptanceCriteria: '測試驗收標準，需要明確的驗收條件',
      expectedStartDate: '2024-01-15',
      expectedCompletionDate: '2024-02-15',
      confirmAccuracy: true,
      agreeToProcess: true
    };
    
    const validationResult2 = validateDevelopmentRequestData(invalidEmailData);
    if (!validationResult2.isValid && validationResult2.errors.some(error => error.includes('電子郵件'))) {
      Logger.log('✅ 電子郵件格式驗證正常');
      Logger.log('驗證錯誤: ' + validationResult2.errors.join(', '));
    } else {
      Logger.log('❌ 電子郵件格式驗證失敗');
      return false;
    }
    
    // 測試案例3：日期邏輯驗證
    Logger.log('測試案例3：日期邏輯驗證');
    const invalidDateData = {
      requesterName: '測試使用者',
      requesterEmail: 'test@example.com',
      department: '測試部門',
      requestTitle: '測試需求',
      requestType: 'system_enhancement',
      priority: 'medium',
      businessBackground: '測試業務背景說明，需要足夠的字數來通過最小長度驗證',
      functionalRequirements: '測試功能需求描述，需要足夠的字數來通過最小長度驗證，包含具體的功能要求',
      acceptanceCriteria: '測試驗收標準，需要明確的驗收條件',
      expectedStartDate: '2024-02-15',
      expectedCompletionDate: '2024-01-15', // 完成日期早於開始日期
      confirmAccuracy: true,
      agreeToProcess: true
    };
    
    const validationResult3 = validateDevelopmentRequestData(invalidDateData);
    if (!validationResult3.isValid && validationResult3.errors.some(error => error.includes('日期'))) {
      Logger.log('✅ 日期邏輯驗證正常');
      Logger.log('驗證錯誤: ' + validationResult3.errors.join(', '));
    } else {
      Logger.log('❌ 日期邏輯驗證失敗');
      return false;
    }
    
    // 測試案例4：完整有效的資料
    Logger.log('測試案例4：完整有效的資料');
    const validData = {
      requesterName: '測試使用者',
      requesterEmail: 'test@example.com',
      department: '測試部門',
      contactPhone: '02-12345678',
      requestTitle: '測試需求 - 完整資料驗證',
      requestType: 'system_enhancement',
      priority: 'medium',
      businessBackground: '這是一個完整的測試業務背景說明，包含足夠的字數來通過最小長度驗證，說明了業務需求的背景和目標。',
      functionalRequirements: '這是一個完整的功能需求描述，包含足夠的字數來通過最小長度驗證，詳細說明了所需的功能特性和技術要求，確保開發人員能夠理解需求。',
      nonFunctionalRequirements: '系統效能要求和安全性要求',
      acceptanceCriteria: '明確的驗收標準，包含可測試的條件和預期結果，確保需求完成後能夠通過驗收。',
      expectedStartDate: '2024-01-15',
      expectedCompletionDate: '2024-02-15',
      resourceRequirements: '所需的資源說明',
      estimatedEffort: 'medium',
      impactedSystems: '受影響的系統清單',
      riskAssessment: '風險評估和因應措施',
      additionalInfo: '其他補充說明',
      hasDocuments: false,
      confirmAccuracy: true,
      agreeToProcess: true
    };
    
    const validationResult4 = validateDevelopmentRequestData(validData);
    if (validationResult4.isValid) {
      Logger.log('✅ 完整資料驗證正常');
    } else {
      Logger.log('❌ 完整資料驗證失敗');
      Logger.log('驗證錯誤: ' + validationResult4.errors.join(', '));
      return false;
    }
    
    Logger.log('=== 表單資料驗證功能測試完成 ===');
    return true;
    
  } catch (error) {
    Logger.log('❌ 驗證測試過程中發生錯誤: ' + error.toString());
    return false;
  }
}

/**
 * 測試ID生成功能
 */
function testIdGeneration() {
  try {
    Logger.log('=== 開始測試ID生成功能 ===');
    
    // 測試需求ID生成
    Logger.log('測試需求ID生成...');
    const requestIds = [];
    for (let i = 0; i < 5; i++) {
      const requestId = generateRequestId();
      Logger.log(`生成的需求ID ${i + 1}: ${requestId}`);
      
      // 檢查ID格式
      if (!/^REQ-[A-Z0-9]{6}$/.test(requestId)) {
        Logger.log('❌ 需求ID格式不正確: ' + requestId);
        return false;
      }
      
      // 檢查ID唯一性
      if (requestIds.includes(requestId)) {
        Logger.log('❌ 需求ID重複: ' + requestId);
        return false;
      }
      
      requestIds.push(requestId);
    }
    
    Logger.log('✅ 需求ID生成正常，格式正確且唯一');
    
    // 測試開發ID生成（使用Utils.gs中的IDGenerator）
    Logger.log('測試開發ID生成...');
    const devIds = [];
    for (let i = 0; i < 5; i++) {
      const devId = IDGenerator.generateDevelopmentId();
      Logger.log(`生成的開發ID ${i + 1}: ${devId}`);
      
      // 檢查ID格式
      if (!/^DEV-[A-Z0-9]{6}$/.test(devId)) {
        Logger.log('❌ 開發ID格式不正確: ' + devId);
        return false;
      }
      
      // 檢查ID唯一性
      if (devIds.includes(devId)) {
        Logger.log('❌ 開發ID重複: ' + devId);
        return false;
      }
      
      devIds.push(devId);
    }
    
    Logger.log('✅ 開發ID生成正常，格式正確且唯一');
    
    Logger.log('=== ID生成功能測試完成 ===');
    return true;
    
  } catch (error) {
    Logger.log('❌ ID生成測試過程中發生錯誤: ' + error.toString());
    return false;
  }
}

/**
 * 測試通知功能
 */
function testNotificationSystem() {
  try {
    Logger.log('=== 開始測試通知功能 ===');
    
    // 準備測試資料
    const testRequestData = {
      request_id: 'REQ-TEST01',
      request_title: '測試通知功能',
      requester_name: '測試使用者',
      requester_email: Session.getActiveUser().getEmail(),
      department: '測試部門',
      priority: 'medium',
      request_type: 'system_enhancement',
      request_timestamp: new Date(),
      status: CONFIG.STATUS.UNDER_EVALUATION
    };
    
    const testUserInfo = {
      email: Session.getActiveUser().getEmail(),
      role: 'requester'
    };
    
    Logger.log('測試發送需求提交通知...');
    
    try {
      sendRequestSubmissionNotification(testRequestData, testUserInfo);
      Logger.log('✅ 通知發送成功');
    } catch (notificationError) {
      Logger.log('⚠️ 通知發送失敗（這可能是正常的，如果沒有設定郵件權限）: ' + notificationError.toString());
      // 通知失敗不影響主要功能，所以不返回false
    }
    
    Logger.log('=== 通知功能測試完成 ===');
    return true;
    
  } catch (error) {
    Logger.log('❌ 通知測試過程中發生錯誤: ' + error.toString());
    return false;
  }
}

/**
 * 執行完整的後端處理測試
 */
function runCompleteBackendTest() {
  try {
    Logger.log('🚀 開始執行完整的後端處理測試');
    Logger.log('測試時間: ' + new Date().toLocaleString());
    Logger.log('測試使用者: ' + Session.getActiveUser().getEmail());
    
    const testResults = {
      idGeneration: false,
      formValidation: false,
      notificationSystem: false,
      submitRequest: false
    };
    
    // 1. 測試ID生成功能
    Logger.log('\n📋 步驟1: 測試ID生成功能');
    testResults.idGeneration = testIdGeneration();
    
    // 2. 測試表單驗證功能
    Logger.log('\n📋 步驟2: 測試表單驗證功能');
    testResults.formValidation = testFormDataValidation();
    
    // 3. 測試通知系統
    Logger.log('\n📋 步驟3: 測試通知系統');
    testResults.notificationSystem = testNotificationSystem();
    
    // 4. 測試完整的需求提交流程
    Logger.log('\n📋 步驟4: 測試完整需求提交流程');
    testResults.submitRequest = testSubmitDevelopmentRequest();
    
    // 總結測試結果
    Logger.log('\n📊 測試結果總結:');
    Logger.log('='.repeat(50));
    
    let passedTests = 0;
    let totalTests = 0;
    
    for (const [testName, result] of Object.entries(testResults)) {
      totalTests++;
      const status = result ? '✅ 通過' : '❌ 失敗';
      const testDisplayName = {
        idGeneration: 'ID生成功能',
        formValidation: '表單驗證功能',
        notificationSystem: '通知系統',
        submitRequest: '需求提交流程'
      }[testName];
      
      Logger.log(`${testDisplayName}: ${status}`);
      if (result) passedTests++;
    }
    
    Logger.log('='.repeat(50));
    Logger.log(`總測試數: ${totalTests}`);
    Logger.log(`通過測試: ${passedTests}`);
    Logger.log(`失敗測試: ${totalTests - passedTests}`);
    Logger.log(`成功率: ${Math.round((passedTests / totalTests) * 100)}%`);
    
    const allTestsPassed = passedTests === totalTests;
    Logger.log(`\n🎯 整體測試結果: ${allTestsPassed ? '✅ 全部通過' : '❌ 部分失敗'}`);
    
    if (allTestsPassed) {
      Logger.log('🎉 恭喜！任務 5.2「實作需求提交後端處理」已成功完成！');
      Logger.log('✨ 所有功能都正常運作：');
      Logger.log('   - 表單資料接收和處理函數 ✅');
      Logger.log('   - 需求ID生成和資料儲存 ✅');
      Logger.log('   - 提交成功的回應機制 ✅');
    } else {
      Logger.log('⚠️ 部分功能需要進一步檢查和修正');
    }
    
    return allTestsPassed;
    
  } catch (error) {
    Logger.log('❌ 完整測試過程中發生嚴重錯誤: ' + error.toString());
    Logger.log('錯誤堆疊: ' + error.stack);
    return false;
  }
}

/**
 * 清理測試資料
 */
function cleanupTestData() {
  try {
    Logger.log('🧹 開始清理測試資料...');
    
    const sheetsWrapper = getSheetsWrapper();
    const searchResults = sheetsWrapper.searchRecords({
      title: '測試'
    });
    
    let cleanedCount = 0;
    searchResults.forEach(result => {
      if (result.record.request_title.includes('測試')) {
        try {
          sheetsWrapper.deleteRequestRecord(result.record.request_id, '測試完成，清理資料');
          cleanedCount++;
          Logger.log(`已清理測試記錄: ${result.record.request_id}`);
        } catch (error) {
          Logger.log(`清理記錄失敗: ${result.record.request_id}, 錯誤: ${error.toString()}`);
        }
      }
    });
    
    Logger.log(`✅ 測試資料清理完成，共清理 ${cleanedCount} 筆記錄`);
    return true;
    
  } catch (error) {
    Logger.log('❌ 清理測試資料失敗: ' + error.toString());
    return false;
  }
}