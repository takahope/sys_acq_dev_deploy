/**
 * 開發單位功能處理器
 * 處理開發單位相關的需求評估、開發管理等功能
 */

/**
 * 取得待評估需求清單
 * @returns {Object} 待評估需求資料
 */
function getPendingEvaluationRequests() {
  return requirePermission('view_pending_evaluation', function(user) {
    try {
      Logger.log('開始載入待評估需求清單');
      
      const sheetsWrapper = getSheetsWrapper();
      const pendingRequests = sheetsWrapper.getRequestsByStatus(CONFIG.STATUS.UNDER_EVALUATION);
      
      // 轉換資料格式，包含完整的表單資料
      const requestsData = pendingRequests.map(item => {
        const record = item.record;
        
        // 解析完整表單資料
        let fullFormData = {};
        try {
          // 從 RequestRecord 中取得完整表單資料
          if (record.full_form_data && typeof record.full_form_data === 'string') {
            fullFormData = JSON.parse(record.full_form_data);
          }
        } catch (error) {
          Logger.log('解析表單資料失敗: ' + error.toString());
        }
        
        return {
          request_id: record.request_id,
          dev_id: record.dev_id,
          status: record.status,
          requester_email: record.requester_email,
          requester_name: record.requester_name,
          requester_unit: record.requester_unit,
          request_title: record.request_title,
          request_description: record.request_description,
          business_justification: record.business_justification,
          expected_completion: record.expected_completion,
          priority: record.priority,
          request_timestamp: record.request_timestamp,
          last_updated: record.last_updated,
          evaluation_notes: record.evaluation_notes,
          _fullFormData: fullFormData
        };
      });
      
      Logger.log(`成功載入 ${requestsData.length} 個待評估需求`);
      
      return {
        success: true,
        data: requestsData,
        count: requestsData.length,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      Logger.log('載入待評估需求失敗: ' + error.toString());
      throw new Error('載入待評估需求失敗: ' + error.message);
    }
  });
}

/**
 * 取得需求詳細資訊
 * @param {string} requestId 需求ID
 * @returns {Object} 需求詳細資料
 */
function getRequestDetail(requestId) {
  return requirePermission('view_pending_evaluation', function(user) {
    try {
      Logger.log('載入需求詳細資訊: ' + requestId);
      
      if (!requestId) {
        throw new Error('需求ID不能為空');
      }
      
      const sheetsWrapper = getSheetsWrapper();
      const requestResult = sheetsWrapper.findByRequestId(requestId);
      
      if (!requestResult) {
        throw new Error('找不到指定的需求: ' + requestId);
      }
      
      const record = RequestRecord.fromArray(requestResult.data);
      
      // 解析完整表單資料
      let fullFormData = {};
      try {
        // 從 RequestRecord 中取得完整表單資料
        if (record.full_form_data && typeof record.full_form_data === 'string') {
          fullFormData = JSON.parse(record.full_form_data);
        }
      } catch (error) {
        Logger.log('解析完整表單資料失敗: ' + error.toString());
      }
      
      const requestData = {
        request_id: record.request_id,
        dev_id: record.dev_id,
        status: record.status,
        requester_email: record.requester_email,
        requester_name: record.requester_name,
        requester_unit: record.requester_unit,
        request_title: record.request_title,
        request_description: record.request_description,
        business_justification: record.business_justification,
        expected_completion: record.expected_completion,
        priority: record.priority,
        request_timestamp: record.request_timestamp,
        last_updated: record.last_updated,
        evaluation_notes: record.evaluation_notes,
        developer_email: record.developer_email,
        development_notes: record.development_notes,
        _fullFormData: fullFormData
      };
      
      Logger.log('成功載入需求詳細資訊: ' + requestId);
      
      return {
        success: true,
        data: requestData
      };
      
    } catch (error) {
      Logger.log('載入需求詳細資訊失敗: ' + error.toString());
      throw new Error('載入需求詳細資訊失敗: ' + error.message);
    }
  });
}

/**
 * 提交需求評估
 * @param {Object} evaluationData 評估資料
 * @returns {Object} 評估結果
 */
function submitRequestEvaluation(evaluationData) {
  return requirePermission('evaluate_request', function(user) {
    try {
      Logger.log('開始處理需求評估: ' + JSON.stringify(evaluationData));
      
      // 驗證評估資料
      const validationResult = validateEvaluationData(evaluationData);
      if (!validationResult.isValid) {
        throw new Error('評估資料驗證失敗: ' + validationResult.errors.join(', '));
      }
      
      const sheetsWrapper = getSheetsWrapper();
      const requestId = evaluationData.requestId;
      
      // 檢查需求是否存在且狀態正確
      const existingRequest = sheetsWrapper.findByRequestId(requestId);
      if (!existingRequest) {
        throw new Error('找不到指定的需求: ' + requestId);
      }
      
      const currentRecord = RequestRecord.fromArray(existingRequest.data);
      if (currentRecord.status !== CONFIG.STATUS.UNDER_EVALUATION) {
        throw new Error('需求狀態不正確，無法進行評估');
      }
      
      // 準備更新資料
      const updateData = {
        evaluation_notes: evaluationData.notes,
        developer_email: user.email,
        last_updated: new Date()
      };
      
      let newStatus;
      let developmentId = '';
      
      if (evaluationData.result === 'approve') {
        // 確認開發
        newStatus = CONFIG.STATUS.IN_DEVELOPMENT;
        developmentId = IDGenerator.generateDevelopmentId();
        
        updateData.dev_id = developmentId;
        updateData.status = newStatus;
        
        // 如果有指定負責開發人員，更新開發人員資訊
        if (evaluationData.developerEmail) {
          updateData.developer_email = evaluationData.developerEmail;
        }
        
        // 如果有開發規劃說明，加入到開發備註中
        if (evaluationData.developmentNotes) {
          updateData.development_notes = evaluationData.developmentNotes;
        }
        
        // 在評估備註中加入預估天數資訊
        if (evaluationData.estimatedDays) {
          updateData.evaluation_notes += `\n預估開發天數: ${evaluationData.estimatedDays} 天`;
        }
        
      } else if (evaluationData.result === 'reject') {
        // 退回需求
        newStatus = CONFIG.STATUS.REJECTED;
        updateData.status = newStatus;
        
        // 在評估備註中加入退回原因
        if (evaluationData.rejectionReasons && evaluationData.rejectionReasons.length > 0) {
          const reasonsText = evaluationData.rejectionReasons.map(reason => {
            const reasonMap = {
              'insufficient_info': '資訊不足或不清楚',
              'technical_infeasible': '技術上不可行',
              'resource_insufficient': '資源不足',
              'duplicate_request': '重複需求',
              'other': '其他原因'
            };
            return reasonMap[reason] || reason;
          }).join(', ');
          
          updateData.evaluation_notes += `\n退回原因: ${reasonsText}`;
        }
      }
      
      // 更新需求記錄
      const updateResult = sheetsWrapper.updateRequestRecord(requestId, updateData);
      
      if (!updateResult.success) {
        throw new Error('更新需求記錄失敗: ' + updateResult.error);
      }
      
      // 記錄操作日誌
      logOperation('EVALUATE_REQUEST', user.email, {
        requestId: requestId,
        result: evaluationData.result,
        newStatus: newStatus,
        developmentId: developmentId
      });
      
      // 發送通知
      try {
        sendEvaluationNotification(currentRecord, evaluationData, user, newStatus, developmentId);
      } catch (notificationError) {
        Logger.log('發送評估通知失敗: ' + notificationError.toString());
        // 通知失敗不影響主要流程
      }
      
      Logger.log(`需求評估完成: ${requestId} -> ${newStatus}`);
      
      return {
        success: true,
        message: evaluationData.result === 'approve' ? '需求已確認開發！' : '需求已退回！',
        requestId: requestId,
        newStatus: newStatus,
        developmentId: developmentId,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      Logger.log('提交需求評估失敗: ' + error.toString());
      
      // 記錄錯誤日誌
      logError('EVALUATE_REQUEST_ERROR', error, {
        userEmail: user.email,
        evaluationData: evaluationData
      });
      
      throw new Error('提交需求評估失敗: ' + error.message);
    }
  });
}

/**
 * 驗證評估資料
 * @param {Object} evaluationData 評估資料
 * @returns {Object} 驗證結果
 */
function validateEvaluationData(evaluationData) {
  const errors = [];
  
  try {
    // 必填欄位驗證
    if (!evaluationData.requestId || evaluationData.requestId.trim() === '') {
      errors.push('需求ID不能為空');
    }
    
    if (!evaluationData.result || !['approve', 'reject'].includes(evaluationData.result)) {
      errors.push('評估結果必須是確認開發或退回需求');
    }
    
    if (!evaluationData.notes || evaluationData.notes.trim() === '') {
      errors.push('評估備註不能為空');
    }
    
    // 評估備註長度驗證
    if (evaluationData.notes && evaluationData.notes.length > 2000) {
      errors.push('評估備註不能超過2000個字元');
    }
    
    // 如果是確認開發，驗證相關欄位
    if (evaluationData.result === 'approve') {
      if (evaluationData.developerEmail && !isValidEmail(evaluationData.developerEmail)) {
        errors.push('開發人員Email格式不正確');
      }
      
      if (evaluationData.estimatedDays && (isNaN(evaluationData.estimatedDays) || evaluationData.estimatedDays < 1)) {
        errors.push('預估開發天數必須是大於0的數字');
      }
      
      if (evaluationData.developmentNotes && evaluationData.developmentNotes.length > 1000) {
        errors.push('開發規劃說明不能超過1000個字元');
      }
    }
    
    // 如果是退回需求，驗證退回原因
    if (evaluationData.result === 'reject') {
      if (!evaluationData.rejectionReasons || evaluationData.rejectionReasons.length === 0) {
        // 退回原因不是必填，但如果有提供要驗證格式
      } else {
        const validReasons = ['insufficient_info', 'technical_infeasible', 'resource_insufficient', 'duplicate_request', 'other'];
        const invalidReasons = evaluationData.rejectionReasons.filter(reason => !validReasons.includes(reason));
        if (invalidReasons.length > 0) {
          errors.push('包含無效的退回原因: ' + invalidReasons.join(', '));
        }
      }
    }
    
  } catch (error) {
    Logger.log('驗證評估資料時發生錯誤: ' + error.toString());
    errors.push('資料驗證過程中發生錯誤');
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
}



/**
 * 發送評估通知
 * @param {Object} originalRequest 原始需求資料
 * @param {Object} evaluationData 評估資料
 * @param {Object} evaluator 評估人員資訊
 * @param {string} newStatus 新狀態
 * @param {string} developmentId 開發ID（如果有）
 */
function sendEvaluationNotification(originalRequest, evaluationData, evaluator, newStatus, developmentId) {
  try {
    const isApproved = evaluationData.result === 'approve';
    
    // 發送給申請人的通知
    const applicantSubject = `[系統開發流程] 需求評估結果 - ${originalRequest.request_id}`;
    let applicantBody = `
親愛的 ${originalRequest.requester_name}，

您提交的開發需求已完成評估，結果如下：

需求ID：${originalRequest.request_id}
需求標題：${originalRequest.request_title}
評估結果：${isApproved ? '✅ 確認開發' : '❌ 需求退回'}
評估人員：${evaluator.email}
評估時間：${Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')}

評估說明：
${evaluationData.notes}
`;

    if (isApproved) {
      applicantBody += `
開發ID：${developmentId}
目前狀態：開發中

您的需求已進入開發階段，開發完成後將通知您進行使用者驗收測試。
`;
    } else {
      applicantBody += `
目前狀態：已退回

請根據評估說明修正需求內容後重新提交。
`;
    }

    applicantBody += `
您可以隨時使用需求ID查詢最新狀態。

如有任何問題，請聯絡開發單位。

此為系統自動發送的通知郵件，請勿直接回覆。
    `;
    
    MailApp.sendEmail({
      to: originalRequest.requester_email,
      subject: applicantSubject,
      body: applicantBody
    });
    
    // 如果是確認開發且有指定開發人員，發送通知給開發人員
    if (isApproved && evaluationData.developerEmail && evaluationData.developerEmail !== evaluator.email) {
      const devSubject = `[系統開發流程] 新開發任務分配 - ${developmentId}`;
      const devBody = `
開發人員您好，

您被分配了一個新的開發任務：

需求ID：${originalRequest.request_id}
開發ID：${developmentId}
需求標題：${originalRequest.request_title}
申請人：${originalRequest.requester_name} (${originalRequest.requester_email})
優先級：${originalRequest.priority}
預期完成：${originalRequest.expected_completion || '未指定'}

需求描述：
${originalRequest.request_description}

評估說明：
${evaluationData.notes}

${evaluationData.developmentNotes ? `開發規劃：\n${evaluationData.developmentNotes}\n` : ''}

請登入系統查看完整需求資訊並開始開發工作。

此為系統自動發送的通知郵件。
      `;
      
      MailApp.sendEmail({
        to: evaluationData.developerEmail,
        subject: devSubject,
        body: devBody
      });
    }
    
    Logger.log('評估通知發送成功');
    
  } catch (error) {
    Logger.log('發送評估通知失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 取得開發中需求清單（包含測試失敗需重新開發的需求）
 * @returns {Object} 開發中需求資料
 */
function getInDevelopmentRequests() {
  return requirePermission('manage_development', function(user) {
    try {
      Logger.log('載入開發中需求清單');
      
      const sheetsWrapper = getSheetsWrapper();
      
      // 取得開發中的需求
      const inDevRequests = sheetsWrapper.getRequestsByStatus(CONFIG.STATUS.IN_DEVELOPMENT);
      
      // 取得測試失敗需重新開發的需求
      const testingFailedRequests = sheetsWrapper.getRequestsByStatus(CONFIG.STATUS.TESTING_FAILED);
      
      // 合併兩個清單
      const allRequests = [...inDevRequests, ...testingFailedRequests];
      
      const requestsData = allRequests.map(item => {
        const record = item.record;
        return {
          request_id: record.request_id,
          dev_id: record.dev_id,
          status: record.status,
          requester_email: record.requester_email,
          requester_name: record.requester_name,
          requester_unit: record.requester_unit,
          request_title: record.request_title,
          request_description: record.request_description,
          priority: record.priority,
          request_timestamp: record.request_timestamp,
          last_updated: record.last_updated,
          developer_email: record.developer_email,
          development_notes: record.development_notes,
          evaluation_notes: record.evaluation_notes,
          uat_notes: record.uat_notes // 包含 UAT 備註以了解測試失敗原因
        };
      });
      
      // 按狀態和最後更新時間排序（測試失敗的優先顯示）
      requestsData.sort((a, b) => {
        if (a.status === CONFIG.STATUS.TESTING_FAILED && b.status !== CONFIG.STATUS.TESTING_FAILED) {
          return -1;
        }
        if (b.status === CONFIG.STATUS.TESTING_FAILED && a.status !== CONFIG.STATUS.TESTING_FAILED) {
          return 1;
        }
        return new Date(b.last_updated) - new Date(a.last_updated);
      });
      
      Logger.log(`成功載入 ${requestsData.length} 個開發相關需求（開發中: ${inDevRequests.length}, 測試失敗: ${testingFailedRequests.length}）`);
      
      return {
        success: true,
        data: requestsData,
        count: requestsData.length,
        inDevelopmentCount: inDevRequests.length,
        testingFailedCount: testingFailedRequests.length,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      Logger.log('載入開發中需求失敗: ' + error.toString());
      throw new Error('載入開發中需求失敗: ' + error.message);
    }
  });
}

/**
 * 記錄操作日誌
 * @param {string} operation 操作類型
 * @param {string} userEmail 使用者郵件
 * @param {Object} details 詳細資訊
 */
function logOperation(operation, userEmail, details) {
  try {
    Logger.log(`[${operation}] 使用者: ${userEmail}, 詳情: ${JSON.stringify(details)}`);
    
    // 這裡可以擴展為寫入專門的日誌工作表
    // 目前先使用 Google Apps Script 的內建日誌
    
  } catch (error) {
    Logger.log('記錄操作日誌失敗: ' + error.toString());
  }
}

/**
 * 提交開發測試記錄
 * @param {Object} testingData 測試記錄資料
 * @returns {Object} 提交結果
 */
function submitDevelopmentTestingRecord(testingData) {
  return requirePermission('record_testing', function(user) {
    try {
      Logger.log('開始處理開發測試記錄: ' + JSON.stringify(testingData));
      
      // 驗證測試記錄資料
      const validationResult = validateTestingRecordData(testingData);
      if (!validationResult.isValid) {
        throw new Error('測試記錄資料驗證失敗: ' + validationResult.errors.join(', '));
      }
      
      const sheetsWrapper = getSheetsWrapper();
      const requestId = testingData.requestId;
      
      // 檢查需求是否存在且狀態正確
      const existingRequest = sheetsWrapper.findByRequestId(requestId);
      if (!existingRequest) {
        throw new Error('找不到指定的需求: ' + requestId);
      }
      
      const currentRecord = RequestRecord.fromArray(existingRequest.data);
      if (currentRecord.status !== CONFIG.STATUS.IN_DEVELOPMENT) {
        throw new Error('需求狀態不正確，無法記錄開發測試。目前狀態: ' + currentRecord.status);
      }
      
      // 準備測試記錄資料
      const testingRecordJson = JSON.stringify({
        testCompletionDate: testingData.testCompletionDate,
        testResult: testingData.testResult,
        testItems: testingData.testItems,
        foundIssues: testingData.foundIssues,
        solutions: testingData.solutions,
        testerName: testingData.testerName,
        testingNotes: testingData.testingNotes,
        submittedBy: user.email,
        submittedAt: new Date().toISOString()
      });
      
      // 準備更新資料
      const updateData = {
        status: CONFIG.STATUS.DEV_TESTING_COMPLETE,
        development_notes: (currentRecord.development_notes || '') + 
                          '\n\n=== 開發測試記錄 ===\n' + 
                          `測試完成日期: ${testingData.testCompletionDate}\n` +
                          `測試結果: ${testingData.testResult}\n` +
                          `測試人員: ${testingData.testerName}\n` +
                          `測試項目: ${testingData.testItems}\n` +
                          (testingData.foundIssues ? `發現問題: ${testingData.foundIssues}\n` : '') +
                          (testingData.solutions ? `解決方案: ${testingData.solutions}\n` : '') +
                          (testingData.testingNotes ? `備註: ${testingData.testingNotes}\n` : '') +
                          `記錄時間: ${new Date().toLocaleString('zh-TW')}\n` +
                          `記錄人員: ${user.email}`,
        last_updated: new Date()
      };
      
      // 更新需求記錄
      const updateResult = sheetsWrapper.updateRequestRecord(requestId, updateData);
      
      if (!updateResult.success) {
        throw new Error('更新需求記錄失敗: ' + updateResult.error);
      }
      
      // 記錄操作日誌
      logOperation('SUBMIT_DEV_TESTING', user.email, {
        requestId: requestId,
        testResult: testingData.testResult,
        testerName: testingData.testerName,
        newStatus: CONFIG.STATUS.DEV_TESTING_COMPLETE
      });
      
      // 發送通知給申請人
      try {
        sendDevelopmentTestingNotification(currentRecord, testingData, user);
      } catch (notificationError) {
        Logger.log('發送開發測試完成通知失敗: ' + notificationError.toString());
        // 通知失敗不影響主要流程
      }
      
      Logger.log(`開發測試記錄完成: ${requestId} -> ${CONFIG.STATUS.DEV_TESTING_COMPLETE}`);
      
      return {
        success: true,
        message: '開發測試記錄已成功提交！需求已進入UAT階段。',
        requestId: requestId,
        newStatus: CONFIG.STATUS.DEV_TESTING_COMPLETE,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      Logger.log('提交開發測試記錄失敗: ' + error.toString());
      
      // 記錄錯誤日誌
      logError('SUBMIT_DEV_TESTING_ERROR', error, {
        userEmail: user.email,
        testingData: testingData
      });
      
      throw new Error('提交開發測試記錄失敗: ' + error.message);
    }
  });
}

/**
 * 驗證測試記錄資料
 * @param {Object} testingData 測試記錄資料
 * @returns {Object} 驗證結果
 */
function validateTestingRecordData(testingData) {
  const errors = [];
  
  try {
    // 必填欄位驗證
    if (!testingData.requestId || testingData.requestId.trim() === '') {
      errors.push('需求ID不能為空');
    }
    
    if (!testingData.testCompletionDate || testingData.testCompletionDate.trim() === '') {
      errors.push('測試完成日期不能為空');
    }
    
    if (!testingData.testResult || testingData.testResult.trim() === '') {
      errors.push('測試結果不能為空');
    }
    
    if (!testingData.testItems || testingData.testItems.trim() === '') {
      errors.push('測試項目說明不能為空');
    }
    
    if (!testingData.testerName || testingData.testerName.trim() === '') {
      errors.push('測試人員不能為空');
    }
    
    // 日期格式驗證
    if (testingData.testCompletionDate) {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(testingData.testCompletionDate)) {
        errors.push('測試完成日期格式不正確');
      } else {
        const testDate = new Date(testingData.testCompletionDate);
        const today = new Date();
        today.setHours(23, 59, 59, 999); // 設定為今天的最後一刻
        
        if (testDate > today) {
          errors.push('測試完成日期不能是未來日期');
        }
      }
    }
    
    // 測試結果驗證
    if (testingData.testResult) {
      const validResults = ['通過', '部分通過', '未通過'];
      if (!validResults.includes(testingData.testResult)) {
        errors.push('測試結果必須是：通過、部分通過或未通過');
      }
    }
    
    // 長度驗證
    if (testingData.testItems && testingData.testItems.length > 2000) {
      errors.push('測試項目說明不能超過2000個字元');
    }
    
    if (testingData.foundIssues && testingData.foundIssues.length > 1000) {
      errors.push('發現問題說明不能超過1000個字元');
    }
    
    if (testingData.solutions && testingData.solutions.length > 1000) {
      errors.push('解決方案說明不能超過1000個字元');
    }
    
    if (testingData.testerName && testingData.testerName.length > 100) {
      errors.push('測試人員姓名不能超過100個字元');
    }
    
    if (testingData.testingNotes && testingData.testingNotes.length > 500) {
      errors.push('備註不能超過500個字元');
    }
    
  } catch (error) {
    Logger.log('驗證測試記錄資料時發生錯誤: ' + error.toString());
    errors.push('資料驗證過程中發生錯誤');
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/**
 * 發送開發測試完成通知
 * @param {Object} originalRequest 原始需求資料
 * @param {Object} testingData 測試資料
 * @param {Object} tester 測試人員資訊
 */
function sendDevelopmentTestingNotification(originalRequest, testingData, tester) {
  try {
    // 發送給申請人的通知
    const applicantSubject = `[系統開發流程] 開發測試完成通知 - ${originalRequest.request_id}`;
    const applicantBody = `
親愛的 ${originalRequest.requester_name}，

您提交的開發需求已完成開發測試，詳情如下：

需求ID：${originalRequest.request_id}
開發ID：${originalRequest.dev_id}
需求標題：${originalRequest.request_title}
測試完成日期：${testingData.testCompletionDate}
測試結果：${testingData.testResult}
測試人員：${testingData.testerName}

測試項目說明：
${testingData.testItems}

${testingData.foundIssues ? `發現問題：\n${testingData.foundIssues}\n\n` : ''}
${testingData.solutions ? `解決方案：\n${testingData.solutions}\n\n` : ''}
${testingData.testingNotes ? `備註：\n${testingData.testingNotes}\n\n` : ''}

目前狀態：開發測試完成

接下來請您進行使用者驗收測試(UAT)，請登入系統查看詳細資訊並開始測試。

如有任何問題，請聯絡開發單位。

此為系統自動發送的通知郵件，請勿直接回覆。
    `;
    
    MailApp.sendEmail({
      to: originalRequest.requester_email,
      subject: applicantSubject,
      body: applicantBody
    });
    
    Logger.log('開發測試完成通知發送成功');
    
  } catch (error) {
    Logger.log('發送開發測試完成通知失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 記錄錯誤日誌
 * @param {string} errorType 錯誤類型
 * @param {Error} error 錯誤物件
 * @param {Object} context 上下文資訊
 */
function logError(errorType, error, context) {
  try {
    const errorInfo = {
      type: errorType,
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
      context: context
    };
    
    Logger.log(`[ERROR] ${JSON.stringify(errorInfo)}`);
    
    // 這裡可以擴展為寫入專門的錯誤日誌工作表
    // 或發送錯誤通知給管理員
    
  } catch (logError) {
    Logger.log('記錄錯誤日誌失敗: ' + logError.toString());
  }
}

/**
 * 重新開始開發（處理測試失敗的需求）
 * @param {Object} restartData 重新開發資料
 * @returns {Object} 處理結果
 */
function restartDevelopment(restartData) {
  return requirePermission('manage_development', function(user) {
    try {
      Logger.log('開始處理重新開發: ' + JSON.stringify(restartData));
      
      // 驗證重新開發資料
      const validationResult = validateRestartDevelopmentData(restartData);
      if (!validationResult.isValid) {
        throw new Error('重新開發資料驗證失敗: ' + validationResult.errors.join(', '));
      }
      
      const sheetsWrapper = getSheetsWrapper();
      const requestId = restartData.requestId;
      
      // 檢查需求是否存在且狀態正確
      const existingRequest = sheetsWrapper.findByRequestId(requestId);
      if (!existingRequest) {
        throw new Error('找不到指定的需求: ' + requestId);
      }
      
      const currentRecord = RequestRecord.fromArray(existingRequest.data);
      if (currentRecord.status !== CONFIG.STATUS.TESTING_FAILED) {
        throw new Error('需求狀態不正確，無法重新開發。目前狀態: ' + currentRecord.status);
      }
      
      // 生成新的開發ID
      const newDevelopmentId = IDGenerator.generateDevelopmentId();
      
      // 準備更新資料
      const updateData = {
        status: CONFIG.STATUS.IN_DEVELOPMENT,
        dev_id: newDevelopmentId,
        developer_email: restartData.developerEmail || user.email,
        development_notes: (currentRecord.development_notes || '') + 
                          '\n\n=== 重新開發記錄 ===\n' + 
                          `重新開發時間: ${new Date().toLocaleString('zh-TW')}\n` +
                          `重新開發人員: ${restartData.developerEmail || user.email}\n` +
                          `重新開發原因: UAT 測試失敗\n` +
                          (restartData.developmentPlan ? `重新開發計畫: ${restartData.developmentPlan}\n` : '') +
                          `記錄人員: ${user.email}\n` +
                          '========================',
        last_updated: new Date()
      };
      
      // 更新需求記錄
      const updateResult = sheetsWrapper.updateRequestRecord(requestId, updateData);
      
      if (!updateResult.success) {
        throw new Error('更新需求記錄失敗: ' + updateResult.error);
      }
      
      // 記錄操作日誌
      logOperation('RESTART_DEVELOPMENT', user.email, {
        requestId: requestId,
        oldDevId: currentRecord.dev_id,
        newDevId: newDevelopmentId,
        developerEmail: restartData.developerEmail || user.email,
        newStatus: CONFIG.STATUS.IN_DEVELOPMENT
      });
      
      // 發送通知
      try {
        sendRestartDevelopmentNotification(currentRecord, restartData, user, newDevelopmentId);
      } catch (notificationError) {
        Logger.log('發送重新開發通知失敗: ' + notificationError.toString());
        // 通知失敗不影響主要流程
      }
      
      Logger.log(`重新開發啟動成功: ${requestId} -> ${CONFIG.STATUS.IN_DEVELOPMENT}, 新開發ID: ${newDevelopmentId}`);
      
      return {
        success: true,
        message: '重新開發已成功啟動！',
        requestId: requestId,
        oldDevId: currentRecord.dev_id,
        newDevId: newDevelopmentId,
        newStatus: CONFIG.STATUS.IN_DEVELOPMENT,
        developerEmail: restartData.developerEmail || user.email,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      Logger.log('重新開發啟動失敗: ' + error.toString());
      
      // 記錄錯誤日誌
      logError('RESTART_DEVELOPMENT_ERROR', error, {
        userEmail: user.email,
        restartData: restartData
      });
      
      throw new Error('重新開發啟動失敗: ' + error.message);
    }
  });
}

/**
 * 驗證重新開發資料
 * @param {Object} restartData 重新開發資料
 * @returns {Object} 驗證結果
 */
function validateRestartDevelopmentData(restartData) {
  const errors = [];
  
  try {
    // 必填欄位驗證
    if (!restartData.requestId || restartData.requestId.trim() === '') {
      errors.push('需求ID不能為空');
    }
    
    // 需求ID格式驗證
    if (restartData.requestId && !restartData.requestId.match(/^REQ-[A-Z0-9]{6,}$/)) {
      errors.push('需求ID格式不正確');
    }
    
    // 開發人員Email驗證（如果有提供）
    if (restartData.developerEmail && !isValidEmail(restartData.developerEmail)) {
      errors.push('開發人員Email格式不正確');
    }
    
    // 開發計畫長度驗證
    if (restartData.developmentPlan && restartData.developmentPlan.length > 1000) {
      errors.push('重新開發計畫不能超過1000個字元');
    }
    
  } catch (error) {
    Logger.log('驗證重新開發資料時發生錯誤: ' + error.toString());
    errors.push('資料驗證過程中發生錯誤');
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/**
 * 發送重新開發通知
 * @param {Object} originalRequest 原始需求資料
 * @param {Object} restartData 重新開發資料
 * @param {Object} operator 操作人員資訊
 * @param {string} newDevelopmentId 新開發ID
 */
function sendRestartDevelopmentNotification(originalRequest, restartData, operator, newDevelopmentId) {
  try {
    // 發送給申請人的通知
    const applicantSubject = `[系統開發流程] 需求重新開發通知 - ${originalRequest.request_id}`;
    const applicantBody = `
親愛的 ${originalRequest.requester_name}，

您的開發需求因 UAT 測試未通過，現已重新啟動開發：

需求ID：${originalRequest.request_id}
原開發ID：${originalRequest.dev_id}
新開發ID：${newDevelopmentId}
需求標題：${originalRequest.request_title}
重新開發人員：${restartData.developerEmail || operator.email}
重新開發時間：${Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')}

${restartData.developmentPlan ? `重新開發計畫：\n${restartData.developmentPlan}\n\n` : ''}

目前狀態：開發中

開發完成後將再次通知您進行 UAT 測試。

如有任何問題，請聯絡開發單位。

此為系統自動發送的通知郵件，請勿直接回覆。
    `;
    
    MailApp.sendEmail({
      to: originalRequest.requester_email,
      subject: applicantSubject,
      body: applicantBody
    });
    
    // 如果有指定開發人員且不是操作人員本人，發送通知給開發人員
    if (restartData.developerEmail && restartData.developerEmail !== operator.email) {
      const devSubject = `[系統開發流程] 重新開發任務分配 - ${newDevelopmentId}`;
      const devBody = `
開發人員您好，

您被分配了一個重新開發任務：

需求ID：${originalRequest.request_id}
新開發ID：${newDevelopmentId}
需求標題：${originalRequest.request_title}
申請人：${originalRequest.requester_name} (${originalRequest.requester_email})
優先級：${originalRequest.priority}

重新開發原因：UAT 測試未通過

UAT 測試記錄：
${originalRequest.uat_notes || '請查看系統中的詳細記錄'}

${restartData.developmentPlan ? `重新開發計畫：\n${restartData.developmentPlan}\n\n` : ''}

請登入系統查看完整需求資訊和 UAT 測試結果，並根據測試反饋進行修正開發。

此為系統自動發送的通知郵件。
      `;
      
      MailApp.sendEmail({
        to: restartData.developerEmail,
        subject: devSubject,
        body: devBody
      });
    }
    
    Logger.log('重新開發通知發送成功');
    
  } catch (error) {
    Logger.log('發送重新開發通知失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 驗證電子郵件格式
 * @param {string} email 電子郵件
 * @returns {boolean} 是否有效
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}