/**
 * 系統開發流程電子化 - UAT 處理器
 * 
 * 處理使用者驗收測試相關功能
 */

/**
 * 取得需求詳細資訊（供 UAT 測試頁面使用）
 * @param {string} requestId 需求ID
 * @returns {Object} 需求詳細資訊
 */
function getRequestDetails(requestId) {
  try {
    Logger.log('開始取得需求詳細資訊: ' + requestId);
    
    // 驗證使用者權限
    const userInfo = AuthManager.authenticateAndGetUser();
    if (!AuthManager.hasPermission(userInfo.email, 'view_own_requests')) {
      throw new Error('您沒有權限查看需求詳細資訊');
    }
    
    // 驗證參數
    if (!requestId || requestId.trim() === '') {
      throw new Error('需求ID不能為空');
    }
    
    // 從資料庫取得需求資料
    const sheetsWrapper = getSheetsWrapper();
    const requestRecord = sheetsWrapper.getRequestById(requestId);
    
    if (!requestRecord) {
      throw new Error('找不到指定的需求記錄');
    }
    
    // 轉換為 RequestRecord 物件
    const record = RequestRecord.fromArray(requestRecord.data);
    
    // 檢查權限：只有原申請人可以查看自己的需求
    if (record.requester_email !== userInfo.email) {
      throw new Error('您只能查看自己提交的需求');
    }
    
    // 檢查狀態：只有開發測試完成的需求才能進行 UAT
    if (record.status !== CONFIG.STATUS.DEV_TESTING_COMPLETE) {
      throw new Error(`需求狀態為「${record.status}」，無法進行 UAT 測試`);
    }
    
    // 解析完整表單資料
    let fullFormData = {};
    try {
      if (record.full_form_data) {
        fullFormData = JSON.parse(record.full_form_data);
      }
    } catch (parseError) {
      Logger.log('解析完整表單資料失敗: ' + parseError.toString());
    }
    
    // 準備回傳資料
    const requestDetails = {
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
      
      // 從完整表單資料中提取的額外資訊
      request_type: fullFormData.requestType || '',
      acceptance_criteria: fullFormData.acceptanceCriteria || '',
      non_functional_requirements: fullFormData.nonFunctionalRequirements || '',
      expected_start_date: fullFormData.expectedStartDate || '',
      resource_requirements: fullFormData.resourceRequirements || '',
      estimated_effort: fullFormData.estimatedEffort || '',
      impacted_systems: fullFormData.impactedSystems || '',
      risk_assessment: fullFormData.riskAssessment || '',
      additional_info: fullFormData.additionalInfo || ''
    };
    
    Logger.log('成功取得需求詳細資訊: ' + requestId);
    return requestDetails;
    
  } catch (error) {
    Logger.log('取得需求詳細資訊失敗: ' + error.toString());
    throw new Error('取得需求詳細資訊失敗: ' + error.message);
  }
}

/**
 * 提交 UAT 測試結果
 * @param {Object} uatData UAT 測試資料
 * @returns {Object} 處理結果
 */
function submitUATResult(uatData) {
  try {
    Logger.log('開始處理 UAT 測試結果提交');
    Logger.log('UAT 資料: ' + JSON.stringify(uatData));
    
    // 驗證使用者權限
    const userInfo = AuthManager.authenticateAndGetUser();
    if (!AuthManager.hasPermission(userInfo.email, 'view_own_requests')) {
      throw new Error('您沒有權限提交 UAT 測試結果');
    }
    
    // 驗證 UAT 資料
    const validationResult = validateUATData(uatData);
    if (!validationResult.isValid) {
      throw new Error('UAT 資料驗證失敗: ' + validationResult.errors.join(', '));
    }
    
    // 取得現有需求記錄
    const sheetsWrapper = getSheetsWrapper();
    const requestRecord = sheetsWrapper.getRequestById(uatData.requestId);
    
    if (!requestRecord) {
      throw new Error('找不到指定的需求記錄');
    }
    
    const record = RequestRecord.fromArray(requestRecord.data);
    
    // 檢查權限：只有原申請人可以提交 UAT 結果
    if (record.requester_email !== userInfo.email) {
      throw new Error('您只能對自己提交的需求進行 UAT 測試');
    }
    
    // 檢查狀態：只有開發測試完成的需求才能進行 UAT
    if (record.status !== CONFIG.STATUS.DEV_TESTING_COMPLETE) {
      throw new Error(`需求狀態為「${record.status}」，無法進行 UAT 測試`);
    }
    
    // 準備 UAT 備註資料
    const uatNotes = formatUATNotes(uatData, userInfo);
    
    // 根據測試結論決定新狀態
    let newStatus;
    let updateData = {
      uat_notes: uatNotes
    };
    
    if (uatData.testConclusion === '通過') {
      newStatus = CONFIG.STATUS.UAT_COMPLETE;
    } else {
      newStatus = CONFIG.STATUS.TESTING_FAILED;
      // 如果測試不通過，清空開發ID以便重新開發
      updateData.dev_id = '';
    }
    
    // 更新需求狀態和 UAT 備註
    const updateResult = sheetsWrapper.updateRequestStatus(uatData.requestId, newStatus, updateData);
    
    if (!updateResult.success) {
      throw new Error('更新需求狀態失敗: ' + updateResult.error);
    }
    
    // 記錄操作日誌
    logOperation('SUBMIT_UAT_RESULT', userInfo.email, {
      requestId: uatData.requestId,
      testConclusion: uatData.testConclusion,
      newStatus: newStatus
    });
    
    // 發送通知
    try {
      sendUATResultNotification(record, uatData, userInfo, newStatus);
    } catch (notificationError) {
      Logger.log('發送 UAT 結果通知失敗: ' + notificationError.toString());
      // 通知失敗不影響主要流程
    }
    
    Logger.log('UAT 測試結果提交成功，需求ID: ' + uatData.requestId + '，結論: ' + uatData.testConclusion);
    
    return {
      success: true,
      message: `UAT 測試結果已成功提交！測試結論：${uatData.testConclusion}`,
      requestId: uatData.requestId,
      testConclusion: uatData.testConclusion,
      newStatus: newStatus,
      submissionTime: new Date().toISOString()
    };
    
  } catch (error) {
    Logger.log('提交 UAT 測試結果失敗: ' + error.toString());
    
    // 記錄錯誤日誌
    logError('SUBMIT_UAT_RESULT_ERROR', error, {
      userEmail: Session.getActiveUser().getEmail(),
      uatData: uatData
    });
    
    throw new Error('提交失敗: ' + error.message);
  }
}

/**
 * 驗證 UAT 測試資料
 * @param {Object} uatData UAT 測試資料
 * @returns {Object} 驗證結果
 */
function validateUATData(uatData) {
  const errors = [];
  
  try {
    // 必填欄位驗證
    const requiredFields = [
      'requestId',
      'testEnvironment',
      'testScenarios',
      'testResults',
      'testConclusion'
    ];
    
    requiredFields.forEach(field => {
      if (!uatData[field] || uatData[field].toString().trim() === '') {
        errors.push(`${getUATFieldDisplayName(field)} 為必填欄位`);
      }
    });
    
    // 需求ID格式驗證
    if (uatData.requestId && !uatData.requestId.match(/^REQ-[A-Z0-9]{6,}$/)) {
      errors.push('需求ID格式不正確');
    }
    
    // 測試結論驗證
    const validConclusions = ['通過', '不通過'];
    if (uatData.testConclusion && !validConclusions.includes(uatData.testConclusion)) {
      errors.push('無效的測試結論');
    }
    
    // 如果測試不通過，必須填寫不通過原因
    if (uatData.testConclusion === '不通過') {
      if (!uatData.failureReason || uatData.failureReason.trim() === '') {
        errors.push('測試不通過時必須填寫不通過原因');
      }
    }
    
    // 字串長度驗證
    const lengthValidations = [
      { field: 'testEnvironment', min: 2, max: 200 },
      { field: 'testScenarios', min: 10, max: 2000 },
      { field: 'testResults', min: 10, max: 2000 },
      { field: 'issuesFound', max: 1500 },
      { field: 'recommendations', max: 1000 },
      { field: 'failureReason', max: 1500 }
    ];
    
    lengthValidations.forEach(validation => {
      const value = uatData[validation.field];
      if (value) {
        if (validation.min && value.length < validation.min) {
          errors.push(`${getUATFieldDisplayName(validation.field)} 至少需要 ${validation.min} 個字元`);
        }
        if (validation.max && value.length > validation.max) {
          errors.push(`${getUATFieldDisplayName(validation.field)} 不能超過 ${validation.max} 個字元`);
        }
      }
    });
    
  } catch (error) {
    Logger.log('UAT 資料驗證過程中發生錯誤: ' + error.toString());
    errors.push('資料驗證過程中發生錯誤');
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/**
 * 格式化 UAT 備註
 * @param {Object} uatData UAT 測試資料
 * @param {Object} userInfo 使用者資訊
 * @returns {string} 格式化的 UAT 備註
 */
function formatUATNotes(uatData, userInfo) {
  const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
  
  let notes = `=== UAT 測試記錄 (TWHB-ISMS-004-046) ===\n`;
  notes += `測試人員：${userInfo.email}\n`;
  notes += `測試時間：${timestamp}\n`;
  notes += `測試結論：${uatData.testConclusion}\n\n`;
  
  notes += `測試環境：\n${uatData.testEnvironment}\n\n`;
  notes += `測試情境：\n${uatData.testScenarios}\n\n`;
  notes += `測試結果：\n${uatData.testResults}\n\n`;
  
  if (uatData.issuesFound && uatData.issuesFound.trim() !== '') {
    notes += `發現問題：\n${uatData.issuesFound}\n\n`;
  }
  
  if (uatData.recommendations && uatData.recommendations.trim() !== '') {
    notes += `建議事項：\n${uatData.recommendations}\n\n`;
  }
  
  if (uatData.testConclusion === '不通過' && uatData.failureReason) {
    notes += `不通過原因：\n${uatData.failureReason}\n\n`;
  }
  
  notes += `==========================================`;
  
  return notes;
}

/**
 * 發送 UAT 結果通知
 * @param {Object} record 需求記錄
 * @param {Object} uatData UAT 測試資料
 * @param {Object} userInfo 使用者資訊
 * @param {string} newStatus 新狀態
 */
function sendUATResultNotification(record, uatData, userInfo, newStatus) {
  try {
    const testResult = uatData.testConclusion === '通過' ? '通過' : '不通過';
    
    // 發送給申請人的確認通知
    const applicantSubject = `[系統開發流程] UAT 測試${testResult} - ${record.request_id}`;
    let applicantBody = `
親愛的 ${record.requester_name}，

您的開發需求 UAT 測試已完成，結果為：${testResult}

需求ID：${record.request_id}
需求標題：${record.request_title}
測試時間：${Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')}
測試結論：${uatData.testConclusion}
`;

    if (uatData.testConclusion === '通過') {
      applicantBody += `
恭喜！您的需求已通過 UAT 測試，目前狀態為「${newStatus}」。
系統將進入部署階段，維運單位將會進行系統上線作業。
`;
    } else {
      applicantBody += `
很抱歉，您的需求未通過 UAT 測試，目前狀態為「${newStatus}」。
不通過原因：${uatData.failureReason || '請參考測試記錄'}

需求將退回開發單位重新開發，開發完成後您將再次收到測試通知。
`;
    }

    applicantBody += `
如有任何問題，請聯絡系統管理員。

此為系統自動發送的通知郵件，請勿直接回覆。
    `;
    
    MailApp.sendEmail({
      to: record.requester_email,
      subject: applicantSubject,
      body: applicantBody
    });
    
    // 根據測試結果發送不同的通知
    if (uatData.testConclusion === '通過') {
      // 通知維運單位有新的需求待部署
      const opsNotificationEmail = getSystemProperty('OPS_NOTIFICATION_EMAIL');
      if (opsNotificationEmail) {
        const opsSubject = `[系統開發流程] 新需求待部署 - ${record.request_id}`;
        const opsBody = `
維運單位同仁，

有新的需求已通過 UAT 測試，待進行部署：

需求ID：${record.request_id}
需求標題：${record.request_title}
申請人：${record.requester_name} (${record.requester_email})
申請單位：${record.requester_unit}
優先級：${record.priority}
UAT 完成時間：${Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')}

請登入系統查看詳細資訊並安排部署作業。

此為系統自動發送的通知郵件。
        `;
        
        MailApp.sendEmail({
          to: opsNotificationEmail,
          subject: opsSubject,
          body: opsBody
        });
      }
    } else {
      // 通知開發單位需要重新開發
      if (record.developer_email) {
        const devSubject = `[系統開發流程] 需求 UAT 測試不通過，需重新開發 - ${record.request_id}`;
        const devBody = `
開發單位同仁，

需求 ${record.request_id} 的 UAT 測試結果為不通過，需要重新開發：

需求ID：${record.request_id}
需求標題：${record.request_title}
申請人：${record.requester_name} (${record.requester_email})
測試時間：${Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')}
不通過原因：${uatData.failureReason || '請查看系統中的詳細測試記錄'}

請登入系統查看完整的 UAT 測試記錄，並根據測試結果進行修正。

此為系統自動發送的通知郵件。
        `;
        
        MailApp.sendEmail({
          to: record.developer_email,
          subject: devSubject,
          body: devBody
        });
      }
      
      // 也通知開發單位的通用信箱
      const devNotificationEmail = getSystemProperty('DEV_NOTIFICATION_EMAIL');
      if (devNotificationEmail && devNotificationEmail !== record.developer_email) {
        const devGeneralSubject = `[系統開發流程] 需求 UAT 測試不通過 - ${record.request_id}`;
        const devGeneralBody = `
開發單位，

需求 ${record.request_id} 的 UAT 測試結果為不通過：

需求ID：${record.request_id}
需求標題：${record.request_title}
原開發人員：${record.developer_email || '未指定'}
測試時間：${Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')}

請安排人員查看測試記錄並進行重新開發。

此為系統自動發送的通知郵件。
        `;
        
        MailApp.sendEmail({
          to: devNotificationEmail,
          subject: devGeneralSubject,
          body: devGeneralBody
        });
      }
    }
    
    Logger.log('UAT 結果通知發送成功');
    
  } catch (error) {
    Logger.log('發送 UAT 結果通知失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 取得 UAT 欄位顯示名稱
 * @param {string} fieldName 欄位名稱
 * @returns {string} 顯示名稱
 */
function getUATFieldDisplayName(fieldName) {
  const displayNames = {
    'requestId': '需求ID',
    'testEnvironment': '測試環境',
    'testScenarios': '測試情境',
    'testResults': '測試結果',
    'issuesFound': '發現問題',
    'recommendations': '建議事項',
    'testConclusion': '測試結論',
    'failureReason': '不通過原因'
  };
  
  return displayNames[fieldName] || fieldName;
}

/**
 * 取得使用者可進行 UAT 的需求清單
 * @returns {Array} 可進行 UAT 的需求清單
 */
function getUATReadyRequests() {
  try {
    Logger.log('開始取得可進行 UAT 的需求清單');
    
    // 驗證使用者權限
    const userInfo = AuthManager.authenticateAndGetUser();
    if (!AuthManager.hasPermission(userInfo.email, 'view_own_requests')) {
      throw new Error('您沒有權限查看需求清單');
    }
    
    // 取得使用者的所有需求
    const sheetsWrapper = getSheetsWrapper();
    const userRequests = sheetsWrapper.getUserRequests(userInfo.email);
    
    // 篩選出狀態為「開發測試完成」的需求
    const uatReadyRequests = userRequests
      .filter(request => request.record.status === CONFIG.STATUS.DEV_TESTING_COMPLETE)
      .map(request => {
        const record = request.record;
        return {
          request_id: record.request_id,
          dev_id: record.dev_id,
          request_title: record.request_title,
          request_description: record.request_description,
          priority: record.priority,
          request_timestamp: record.request_timestamp,
          last_updated: record.last_updated,
          developer_email: record.developer_email,
          development_notes: record.development_notes
        };
      })
      .sort((a, b) => new Date(b.last_updated) - new Date(a.last_updated)); // 按最後更新時間倒序
    
    Logger.log(`成功取得 ${uatReadyRequests.length} 筆可進行 UAT 的需求`);
    
    return uatReadyRequests;
    
  } catch (error) {
    Logger.log('取得可進行 UAT 的需求清單失敗: ' + error.toString());
    throw new Error('取得需求清單失敗: ' + error.message);
  }
}

/**
 * 檢查需求是否可以進行 UAT
 * @param {string} requestId 需求ID
 * @returns {Object} 檢查結果
 */
function checkUATEligibility(requestId) {
  try {
    Logger.log('檢查需求 UAT 資格: ' + requestId);
    
    // 驗證使用者權限
    const userInfo = AuthManager.authenticateAndGetUser();
    
    // 取得需求記錄
    const sheetsWrapper = getSheetsWrapper();
    const requestRecord = sheetsWrapper.getRequestById(requestId);
    
    if (!requestRecord) {
      return {
        eligible: false,
        reason: '找不到指定的需求記錄'
      };
    }
    
    const record = RequestRecord.fromArray(requestRecord.data);
    
    // 檢查是否為原申請人
    if (record.requester_email !== userInfo.email) {
      return {
        eligible: false,
        reason: '您只能對自己提交的需求進行 UAT 測試'
      };
    }
    
    // 檢查狀態
    if (record.status !== CONFIG.STATUS.DEV_TESTING_COMPLETE) {
      return {
        eligible: false,
        reason: `需求狀態為「${record.status}」，無法進行 UAT 測試`
      };
    }
    
    return {
      eligible: true,
      reason: '可以進行 UAT 測試',
      requestDetails: {
        request_id: record.request_id,
        dev_id: record.dev_id,
        request_title: record.request_title,
        status: record.status
      }
    };
    
  } catch (error) {
    Logger.log('檢查需求 UAT 資格失敗: ' + error.toString());
    return {
      eligible: false,
      reason: '檢查過程中發生錯誤: ' + error.message
    };
  }
}