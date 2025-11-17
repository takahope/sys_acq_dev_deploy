/**
 * 系統開發流程電子化 - 開發需求申請處理器
 * 
 * 處理開發需求申請表單的提交、驗證和儲存
 */

/**
 * 提交開發需求申請
 * @param {Object} formData 表單資料
 * @returns {Object} 處理結果
 */
function submitDevelopmentRequest(formData) {
  try {
    Logger.log('開始處理開發需求申請提交');
    Logger.log('表單資料: ' + JSON.stringify(formData));
    
    // 驗證使用者權限
    const userInfo = AuthManager.authenticateAndGetUser();
    if (!AuthManager.hasPermission(userInfo.email, 'submit_request')) {
      throw new Error('您沒有權限提交開發需求');
    }
    
    // 驗證表單資料
    const validationResult = validateDevelopmentRequestData(formData);
    if (!validationResult.isValid) {
      throw new Error('表單驗證失敗: ' + validationResult.errors.join(', '));
    }
    
    // 生成需求ID
    const requestId = generateRequestId();
    
    // 準備儲存資料
    const requestData = prepareDevelopmentRequestData(formData, userInfo, requestId);
    
    // 儲存到 Google Sheets
    const sheetsWrapper = getSheetsWrapper();
    const requestRecord = new RequestRecord(requestData);
    const saveResult = sheetsWrapper.addRequestRecord(requestRecord);
    
    if (!saveResult.success) {
      throw new Error('儲存需求資料失敗: ' + saveResult.error);
    }
    
    // 記錄操作日誌
    logOperation('SUBMIT_REQUEST', userInfo.email, {
      requestId: requestId,
      requestTitle: formData.requestTitle,
      priority: formData.priority
    });
    
    // 發送通知（如果需要）
    try {
      sendRequestSubmissionNotification(requestData, userInfo);
    } catch (notificationError) {
      Logger.log('發送通知失敗: ' + notificationError.toString());
      // 通知失敗不影響主要流程
    }
    
    Logger.log('開發需求申請提交成功，需求ID: ' + requestId);
    
    return {
      success: true,
      message: '開發需求申請提交成功！',
      requestId: requestId,
      status: CONFIG.STATUS.UNDER_EVALUATION,
      submissionTime: new Date().toISOString()
    };
    
  } catch (error) {
    Logger.log('提交開發需求申請失敗: ' + error.toString());
    
    // 記錄錯誤日誌
    logError('SUBMIT_REQUEST_ERROR', error, {
      userEmail: Session.getActiveUser().getEmail(),
      formData: formData
    });
    
    throw new Error('提交失敗: ' + error.message);
  }
}

/**
 * 驗證開發需求申請資料
 * @param {Object} formData 表單資料
 * @returns {Object} 驗證結果
 */
function validateDevelopmentRequestData(formData) {
  const errors = [];
  
  try {
    // 必填欄位驗證
    const requiredFields = [
      'requesterName',
      'requesterEmail', 
      'department',
      'requestTitle',
      'requestType',
      'priority',
      'businessBackground',
      'functionalRequirements',
      'acceptanceCriteria',
      'expectedStartDate',
      'expectedCompletionDate',
      'confirmAccuracy',
      'agreeToProcess'
    ];
    
    requiredFields.forEach(field => {
      if (!formData[field] || formData[field].toString().trim() === '') {
        errors.push(`${getFieldDisplayName(field)} 為必填欄位`);
      }
    });
    
    // 電子郵件格式驗證
    if (formData.requesterEmail && !isValidEmail(formData.requesterEmail)) {
      errors.push('申請人電子郵件格式不正確');
    }
    
    // 日期驗證
    if (formData.expectedStartDate && formData.expectedCompletionDate) {
      const startDate = new Date(formData.expectedStartDate);
      const endDate = new Date(formData.expectedCompletionDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (startDate < today) {
        errors.push('預期開始日期不能早於今天');
      }
      
      if (endDate < startDate) {
        errors.push('預期完成日期不能早於開始日期');
      }
    }
    
    // 字串長度驗證
    const lengthValidations = [
      { field: 'requesterName', min: 2, max: 50 },
      { field: 'requestTitle', min: 5, max: 200 },
      { field: 'businessBackground', min: 20, max: 1000 },
      { field: 'functionalRequirements', min: 30, max: 2000 },
      { field: 'acceptanceCriteria', min: 20, max: 1500 },
      { field: 'nonFunctionalRequirements', max: 1000 },
      { field: 'resourceRequirements', max: 800 },
      { field: 'impactedSystems', max: 800 },
      { field: 'riskAssessment', max: 800 },
      { field: 'additionalInfo', max: 1000 }
    ];
    
    lengthValidations.forEach(validation => {
      const value = formData[validation.field];
      if (value) {
        if (validation.min && value.length < validation.min) {
          errors.push(`${getFieldDisplayName(validation.field)} 至少需要 ${validation.min} 個字元`);
        }
        if (validation.max && value.length > validation.max) {
          errors.push(`${getFieldDisplayName(validation.field)} 不能超過 ${validation.max} 個字元`);
        }
      }
    });
    
    // 選項值驗證
    const validRequestTypes = [
      'new_system', 'system_enhancement', 'system_modification', 
      'bug_fix', 'data_migration', 'integration', 'maintenance', 'other'
    ];
    if (formData.requestType && !validRequestTypes.includes(formData.requestType)) {
      errors.push('無效的需求類型');
    }
    
    const validPriorities = ['high', 'medium', 'low'];
    if (formData.priority && !validPriorities.includes(formData.priority)) {
      errors.push('無效的優先級');
    }
    
    const validEfforts = ['small', 'medium', 'large', 'extra_large', 'unknown'];
    if (formData.estimatedEffort && !validEfforts.includes(formData.estimatedEffort)) {
      errors.push('無效的預估工作量');
    }
    
    // 確認欄位驗證
    if (!formData.confirmAccuracy || formData.confirmAccuracy !== true) {
      errors.push('請確認資訊正確性');
    }
    
    if (!formData.agreeToProcess || formData.agreeToProcess !== true) {
      errors.push('請同意遵循系統開發流程規範');
    }
    
  } catch (error) {
    Logger.log('驗證過程中發生錯誤: ' + error.toString());
    errors.push('資料驗證過程中發生錯誤');
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/**
 * 準備儲存到資料庫的需求資料
 * @param {Object} formData 表單資料
 * @param {Object} userInfo 使用者資訊
 * @param {string} requestId 需求ID
 * @returns {Object} 準備好的資料
 */
function prepareDevelopmentRequestData(formData, userInfo, requestId) {
  const now = new Date();
  
  // 準備符合 RequestRecord 結構的資料
  return {
    // 基本識別資訊
    request_id: requestId,
    dev_id: '', // 開發ID在確認開發時才生成
    status: CONFIG.STATUS.UNDER_EVALUATION,
    
    // 申請人資訊
    requester_email: formData.requesterEmail,
    requester_name: formData.requesterName,
    requester_unit: formData.department,
    
    // 需求基本資訊
    request_title: formData.requestTitle,
    request_description: formData.functionalRequirements,
    business_justification: formData.businessBackground,
    
    // 時程與優先級
    expected_completion: formData.expectedCompletionDate,
    priority: getPriorityValue(formData.priority),
    
    // 系統資訊
    request_timestamp: now,
    last_updated: now,
    
    // 評估資訊（初始為空）
    evaluation_notes: '',
    developer_email: '',
    development_notes: '',
    uat_notes: '',
    deployment_notes: '',
    
    // 儲存完整的表單資料，以便後續查看
    full_form_data: JSON.stringify({
      contactPhone: formData.contactPhone || '',
      requestType: formData.requestType,
      nonFunctionalRequirements: formData.nonFunctionalRequirements || '',
      acceptanceCriteria: formData.acceptanceCriteria,
      expectedStartDate: formData.expectedStartDate,
      resourceRequirements: formData.resourceRequirements || '',
      estimatedEffort: formData.estimatedEffort || '',
      impactedSystems: formData.impactedSystems || '',
      riskAssessment: formData.riskAssessment || '',
      additionalInfo: formData.additionalInfo || '',
      hasDocuments: formData.hasDocuments || false,
      confirmAccuracy: formData.confirmAccuracy,
      agreeToProcess: formData.agreeToProcess
    })
  };
}

/**
 * 生成唯一的需求ID
 * @returns {string} 需求ID
 */
function generateRequestId() {
  try {
    const prefix = CONFIG.ID_PREFIX.REQUEST;
    const timestamp = new Date().getTime().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    
    // 組合ID: REQ-{timestamp}{random}
    let requestId = prefix + timestamp + random;
    
    // 確保ID唯一性
    const sheetsWrapper = getSheetsWrapper();
    let attempts = 0;
    const maxAttempts = 10;
    
    while (attempts < maxAttempts) {
      const existingRequest = sheetsWrapper.getRequestById(requestId);
      if (!existingRequest) {
        break; // ID是唯一的
      }
      
      // 如果ID已存在，重新生成
      const newRandom = Math.random().toString(36).substring(2, 6).toUpperCase();
      requestId = prefix + timestamp + newRandom;
      attempts++;
    }
    
    if (attempts >= maxAttempts) {
      throw new Error('無法生成唯一的需求ID');
    }
    
    Logger.log('生成需求ID: ' + requestId);
    return requestId;
    
  } catch (error) {
    Logger.log('生成需求ID失敗: ' + error.toString());
    throw new Error('生成需求ID失敗');
  }
}

/**
 * 發送需求提交通知
 * @param {Object} requestData 需求資料
 * @param {Object} userInfo 使用者資訊
 */
function sendRequestSubmissionNotification(requestData, userInfo) {
  try {
    // 發送給申請人的確認通知
    const applicantSubject = `[系統開發流程] 需求申請已提交 - ${requestData.request_id}`;
    const applicantBody = `
親愛的 ${requestData.requester_name}，

您的開發需求申請已成功提交，詳細資訊如下：

需求ID：${requestData.request_id}
需求標題：${requestData.request_title}
優先級：${getPriorityDisplayName(requestData.priority)}
提交時間：${Utilities.formatDate(requestData.request_timestamp, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')}

您的需求目前狀態為「${requestData.status}」，開發單位將會進行評估。
您可以隨時使用需求ID查詢申請狀態。

如有任何問題，請聯絡系統管理員。

此為系統自動發送的通知郵件，請勿直接回覆。
    `;
    
    MailApp.sendEmail({
      to: requestData.requester_email,
      subject: applicantSubject,
      body: applicantBody
    });
    
    // 發送給開發單位的通知（如果有設定通知信箱）
    const devNotificationEmail = getSystemProperty('DEV_NOTIFICATION_EMAIL');
    if (devNotificationEmail) {
      const devSubject = `[系統開發流程] 新需求待評估 - ${requestData.request_id}`;
      const devBody = `
開發單位同仁，

有新的開發需求申請需要評估：

需求ID：${requestData.request_id}
需求標題：${requestData.request_title}
申請人：${requestData.requester_name} (${requestData.requester_email})
申請單位：${requestData.department}
優先級：${getPriorityDisplayName(requestData.priority)}
需求類型：${getRequestTypeDisplayName(requestData.request_type)}
提交時間：${Utilities.formatDate(requestData.request_timestamp, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')}

請登入系統查看詳細資訊並進行評估。

此為系統自動發送的通知郵件。
      `;
      
      MailApp.sendEmail({
        to: devNotificationEmail,
        subject: devSubject,
        body: devBody
      });
    }
    
    Logger.log('需求提交通知發送成功');
    
  } catch (error) {
    Logger.log('發送需求提交通知失敗: ' + error.toString());
    throw error;
  }
}

/**
 * 取得欄位顯示名稱
 * @param {string} fieldName 欄位名稱
 * @returns {string} 顯示名稱
 */
function getFieldDisplayName(fieldName) {
  const displayNames = {
    'requesterName': '申請人姓名',
    'requesterEmail': '申請人電子郵件',
    'department': '申請單位/部門',
    'contactPhone': '聯絡電話',
    'requestTitle': '需求標題',
    'requestType': '需求類型',
    'priority': '優先級',
    'businessBackground': '業務背景說明',
    'functionalRequirements': '功能需求描述',
    'nonFunctionalRequirements': '非功能性需求',
    'acceptanceCriteria': '驗收標準',
    'expectedStartDate': '預期開始日期',
    'expectedCompletionDate': '預期完成日期',
    'resourceRequirements': '資源需求說明',
    'estimatedEffort': '預估工作量',
    'impactedSystems': '受影響的系統',
    'riskAssessment': '風險評估',
    'additionalInfo': '其他補充說明',
    'confirmAccuracy': '確認資訊正確性',
    'agreeToProcess': '同意流程規範'
  };
  
  return displayNames[fieldName] || fieldName;
}

/**
 * 取得優先級顯示名稱
 * @param {string} priority 優先級
 * @returns {string} 顯示名稱
 */
function getPriorityDisplayName(priority) {
  const priorityNames = {
    'high': '高',
    'medium': '中',
    'low': '低'
  };
  
  return priorityNames[priority] || priority;
}

/**
 * 轉換優先級值為中文
 * @param {string} priority 英文優先級
 * @returns {string} 中文優先級
 */
function getPriorityValue(priority) {
  const priorityMap = {
    'high': '高',
    'medium': '中',
    'low': '低'
  };
  
  return priorityMap[priority] || priority;
}

/**
 * 取得需求類型顯示名稱
 * @param {string} requestType 需求類型
 * @returns {string} 顯示名稱
 */
function getRequestTypeDisplayName(requestType) {
  const typeNames = {
    'new_system': '新系統開發',
    'system_enhancement': '系統功能增強',
    'system_modification': '系統功能修改',
    'bug_fix': '系統錯誤修正',
    'data_migration': '資料轉換/移轉',
    'integration': '系統整合',
    'maintenance': '系統維護',
    'other': '其他'
  };
  
  return typeNames[requestType] || requestType;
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

/**
 * 取得系統屬性
 * @param {string} key 屬性鍵
 * @returns {string} 屬性值
 */
function getSystemProperty(key) {
  try {
    return PropertiesService.getScriptProperties().getProperty(key);
  } catch (error) {
    Logger.log('取得系統屬性失敗: ' + error.toString());
    return null;
  }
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