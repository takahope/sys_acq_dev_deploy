/**
 * 維運單位功能處理器
 * 處理維運單位相關的系統部署、上線作業等功能
 */

/**
 * 取得待上線需求清單
 * @returns {Object} 待上線需求資料
 */
function getPendingDeploymentRequests() {
  return requirePermission('view_pending_deployment', function(user) {
    try {
      Logger.log('開始載入待上線需求清單');
      
      const sheetsWrapper = getSheetsWrapper();
      const pendingRequests = sheetsWrapper.getRequestsByStatus(CONFIG.STATUS.UAT_COMPLETE);
      
      // 轉換資料格式，包含完整的需求資料
      const requestsData = pendingRequests.map(item => {
        const record = item.record;
        
        // 解析完整表單資料
        let fullFormData = {};
        try {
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
          developer_email: record.developer_email,
          development_notes: record.development_notes,
          uat_notes: record.uat_notes,
          deployment_notes: record.deployment_notes,
          _fullFormData: fullFormData
        };
      });
      
      // 按優先級和 UAT 完成時間排序
      requestsData.sort((a, b) => {
        // 優先級排序：高 > 中 > 低
        const priorityOrder = { '高': 3, '中': 2, '低': 1 };
        const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
        if (priorityDiff !== 0) return priorityDiff;
        
        // 相同優先級按最後更新時間排序（較早完成 UAT 的在前）
        return new Date(a.last_updated) - new Date(b.last_updated);
      });
      
      Logger.log(`成功載入 ${requestsData.length} 個待上線需求`);
      
      return {
        success: true,
        data: requestsData,
        count: requestsData.length,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      Logger.log('載入待上線需求失敗: ' + error.toString());
      throw new Error('載入待上線需求失敗: ' + error.message);
    }
  });
}

/**
 * 取得需求詳細資訊（維運單位視角）
 * @param {string} requestId 需求ID
 * @returns {Object} 需求詳細資料
 */
function getDeploymentRequestDetail(requestId) {
  return requirePermission('view_pending_deployment', function(user) {
    try {
      Logger.log('載入部署需求詳細資訊: ' + requestId);
      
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
        developer_email: record.developer_email,
        development_notes: record.development_notes,
        uat_notes: record.uat_notes,
        deployment_notes: record.deployment_notes,
        _fullFormData: fullFormData
      };
      
      Logger.log('成功載入部署需求詳細資訊: ' + requestId);
      
      return {
        success: true,
        data: requestData
      };
      
    } catch (error) {
      Logger.log('載入部署需求詳細資訊失敗: ' + error.toString());
      throw new Error('載入部署需求詳細資訊失敗: ' + error.message);
    }
  });
}

/**
 * 提交系統部署記錄
 * @param {Object} deploymentData 部署記錄資料
 * @returns {Object} 部署結果
 */
function submitSystemDeployment(deploymentData) {
  return requirePermission('manage_deployment', function(user) {
    try {
      Logger.log('開始處理系統部署: ' + JSON.stringify(deploymentData));
      
      // 驗證部署資料
      const validationResult = validateDeploymentData(deploymentData);
      if (!validationResult.isValid) {
        throw new Error('部署資料驗證失敗: ' + validationResult.errors.join(', '));
      }
      
      const sheetsWrapper = getSheetsWrapper();
      const requestId = deploymentData.requestId;
      
      // 檢查需求是否存在且狀態正確
      const existingRequest = sheetsWrapper.findByRequestId(requestId);
      if (!existingRequest) {
        throw new Error('找不到指定的需求: ' + requestId);
      }
      
      const currentRecord = RequestRecord.fromArray(existingRequest.data);
      if (currentRecord.status !== CONFIG.STATUS.UAT_COMPLETE) {
        throw new Error('需求狀態不正確，無法進行部署。目前狀態: ' + currentRecord.status);
      }
      
      // 準備部署記錄資料
      const deploymentRecordJson = JSON.stringify({
        deploymentDate: deploymentData.deploymentDate,
        deploymentTime: deploymentData.deploymentTime,
        deploymentEnvironment: deploymentData.deploymentEnvironment,
        deploymentMethod: deploymentData.deploymentMethod,
        deploymentSteps: deploymentData.deploymentSteps,
        verificationSteps: deploymentData.verificationSteps,
        rollbackPlan: deploymentData.rollbackPlan,
        deploymentNotes: deploymentData.deploymentNotes,
        operatorName: deploymentData.operatorName,
        submittedBy: user.email,
        submittedAt: new Date().toISOString()
      });
      
      // 準備更新資料
      const updateData = {
        status: CONFIG.STATUS.DEPLOYED,
        deployment_notes: (currentRecord.deployment_notes || '') + 
                         '\n\n=== 系統部署記錄 ===\n' + 
                         `部署日期: ${deploymentData.deploymentDate}\n` +
                         `部署時間: ${deploymentData.deploymentTime}\n` +
                         `部署環境: ${deploymentData.deploymentEnvironment}\n` +
                         `部署方式: ${deploymentData.deploymentMethod}\n` +
                         `操作人員: ${deploymentData.operatorName}\n` +
                         `部署步驟: ${deploymentData.deploymentSteps}\n` +
                         `驗證步驟: ${deploymentData.verificationSteps}\n` +
                         (deploymentData.rollbackPlan ? `回滾計畫: ${deploymentData.rollbackPlan}\n` : '') +
                         (deploymentData.deploymentNotes ? `備註: ${deploymentData.deploymentNotes}\n` : '') +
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
      logOperation('SYSTEM_DEPLOYMENT', user.email, {
        requestId: requestId,
        deploymentDate: deploymentData.deploymentDate,
        deploymentEnvironment: deploymentData.deploymentEnvironment,
        operatorName: deploymentData.operatorName,
        newStatus: CONFIG.STATUS.DEPLOYED
      });
      
      // 發送通知給申請人
      try {
        sendDeploymentNotification(currentRecord, deploymentData, user);
      } catch (notificationError) {
        Logger.log('發送部署完成通知失敗: ' + notificationError.toString());
        // 通知失敗不影響主要流程
      }
      
      Logger.log(`系統部署完成: ${requestId} -> ${CONFIG.STATUS.DEPLOYED}`);
      
      return {
        success: true,
        message: '系統部署記錄已成功提交！需求已進入已上線狀態。',
        requestId: requestId,
        newStatus: CONFIG.STATUS.DEPLOYED,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      Logger.log('提交系統部署失敗: ' + error.toString());
      
      // 記錄錯誤日誌
      logError('SYSTEM_DEPLOYMENT_ERROR', error, {
        userEmail: user.email,
        deploymentData: deploymentData
      });
      
      throw new Error('提交系統部署失敗: ' + error.message);
    }
  });
}

/**
 * 批次處理系統部署
 * @param {Object} batchData 批次部署資料
 * @returns {Object} 批次處理結果
 */
function submitBatchDeployment(batchData) {
  return requirePermission('manage_deployment', function(user) {
    try {
      Logger.log('開始批次系統部署: ' + JSON.stringify(batchData));
      
      // 驗證批次部署資料
      const validationResult = validateBatchDeploymentData(batchData);
      if (!validationResult.isValid) {
        throw new Error('批次部署資料驗證失敗: ' + validationResult.errors.join(', '));
      }
      
      const sheetsWrapper = getSheetsWrapper();
      const results = [];
      const errors = [];
      
      // 逐一處理每個需求
      for (const requestId of batchData.requestIds) {
        try {
          // 檢查需求是否存在且狀態正確
          const existingRequest = sheetsWrapper.findByRequestId(requestId);
          if (!existingRequest) {
            errors.push(`找不到需求: ${requestId}`);
            continue;
          }
          
          const currentRecord = RequestRecord.fromArray(existingRequest.data);
          if (currentRecord.status !== CONFIG.STATUS.UAT_COMPLETE) {
            errors.push(`需求 ${requestId} 狀態不正確: ${currentRecord.status}`);
            continue;
          }
          
          // 準備部署記錄
          const deploymentRecord = {
            deploymentDate: batchData.deploymentDate,
            deploymentTime: batchData.deploymentTime,
            deploymentEnvironment: batchData.deploymentEnvironment,
            deploymentMethod: batchData.deploymentMethod,
            operatorName: batchData.operatorName,
            deploymentNotes: `批次部署 - ${batchData.batchNotes || ''}`,
            submittedBy: user.email,
            submittedAt: new Date().toISOString()
          };
          
          // 準備更新資料
          const updateData = {
            status: CONFIG.STATUS.DEPLOYED,
            deployment_notes: (currentRecord.deployment_notes || '') + 
                             '\n\n=== 批次系統部署記錄 ===\n' + 
                             `部署日期: ${batchData.deploymentDate}\n` +
                             `部署時間: ${batchData.deploymentTime}\n` +
                             `部署環境: ${batchData.deploymentEnvironment}\n` +
                             `部署方式: ${batchData.deploymentMethod}\n` +
                             `操作人員: ${batchData.operatorName}\n` +
                             `批次備註: ${batchData.batchNotes || ''}\n` +
                             `記錄時間: ${new Date().toLocaleString('zh-TW')}\n` +
                             `記錄人員: ${user.email}`,
            last_updated: new Date()
          };
          
          // 更新需求記錄
          const updateResult = sheetsWrapper.updateRequestRecord(requestId, updateData);
          
          if (!updateResult.success) {
            errors.push(`更新需求 ${requestId} 失敗: ${updateResult.error}`);
            continue;
          }
          
          results.push({
            requestId: requestId,
            success: true,
            message: '部署成功'
          });
          
          // 發送通知給申請人
          try {
            sendDeploymentNotification(currentRecord, deploymentRecord, user);
          } catch (notificationError) {
            Logger.log(`發送部署通知失敗 (${requestId}): ${notificationError.toString()}`);
            // 通知失敗不影響主要流程
          }
          
        } catch (error) {
          Logger.log(`處理需求 ${requestId} 時發生錯誤: ${error.toString()}`);
          errors.push(`處理需求 ${requestId} 失敗: ${error.message}`);
        }
      }
      
      // 記錄批次操作日誌
      logOperation('BATCH_DEPLOYMENT', user.email, {
        totalRequests: batchData.requestIds.length,
        successCount: results.length,
        errorCount: errors.length,
        deploymentDate: batchData.deploymentDate,
        deploymentEnvironment: batchData.deploymentEnvironment,
        operatorName: batchData.operatorName
      });
      
      Logger.log(`批次部署完成 - 成功: ${results.length}, 失敗: ${errors.length}`);
      
      return {
        success: true,
        message: `批次部署完成！成功: ${results.length} 個，失敗: ${errors.length} 個`,
        results: results,
        errors: errors,
        summary: {
          total: batchData.requestIds.length,
          success: results.length,
          failed: errors.length
        },
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      Logger.log('批次系統部署失敗: ' + error.toString());
      
      // 記錄錯誤日誌
      logError('BATCH_DEPLOYMENT_ERROR', error, {
        userEmail: user.email,
        batchData: batchData
      });
      
      throw new Error('批次系統部署失敗: ' + error.message);
    }
  });
}

/**
 * 驗證部署資料
 * @param {Object} deploymentData 部署資料
 * @returns {Object} 驗證結果
 */
function validateDeploymentData(deploymentData) {
  const errors = [];
  
  try {
    // 必填欄位驗證
    if (!deploymentData.requestId || deploymentData.requestId.trim() === '') {
      errors.push('需求ID不能為空');
    }
    
    if (!deploymentData.deploymentDate || deploymentData.deploymentDate.trim() === '') {
      errors.push('部署日期不能為空');
    }
    
    if (!deploymentData.deploymentTime || deploymentData.deploymentTime.trim() === '') {
      errors.push('部署時間不能為空');
    }
    
    if (!deploymentData.deploymentEnvironment || deploymentData.deploymentEnvironment.trim() === '') {
      errors.push('部署環境不能為空');
    }
    
    if (!deploymentData.deploymentMethod || deploymentData.deploymentMethod.trim() === '') {
      errors.push('部署方式不能為空');
    }
    
    if (!deploymentData.deploymentSteps || deploymentData.deploymentSteps.trim() === '') {
      errors.push('部署步驟不能為空');
    }
    
    if (!deploymentData.verificationSteps || deploymentData.verificationSteps.trim() === '') {
      errors.push('驗證步驟不能為空');
    }
    
    if (!deploymentData.operatorName || deploymentData.operatorName.trim() === '') {
      errors.push('操作人員不能為空');
    }
    
    // 日期格式驗證
    if (deploymentData.deploymentDate) {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(deploymentData.deploymentDate)) {
        errors.push('部署日期格式不正確，應為 YYYY-MM-DD');
      }
    }
    
    // 時間格式驗證
    if (deploymentData.deploymentTime) {
      const timeRegex = /^\d{2}:\d{2}$/;
      if (!timeRegex.test(deploymentData.deploymentTime)) {
        errors.push('部署時間格式不正確，應為 HH:MM');
      }
    }
    
    // 長度驗證
    if (deploymentData.deploymentSteps && deploymentData.deploymentSteps.length > 2000) {
      errors.push('部署步驟不能超過2000個字元');
    }
    
    if (deploymentData.verificationSteps && deploymentData.verificationSteps.length > 1000) {
      errors.push('驗證步驟不能超過1000個字元');
    }
    
    if (deploymentData.rollbackPlan && deploymentData.rollbackPlan.length > 1000) {
      errors.push('回滾計畫不能超過1000個字元');
    }
    
    if (deploymentData.operatorName && deploymentData.operatorName.length > 100) {
      errors.push('操作人員姓名不能超過100個字元');
    }
    
    if (deploymentData.deploymentNotes && deploymentData.deploymentNotes.length > 500) {
      errors.push('部署備註不能超過500個字元');
    }
    
  } catch (error) {
    Logger.log('驗證部署資料時發生錯誤: ' + error.toString());
    errors.push('資料驗證過程中發生錯誤');
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/**
 * 驗證批次部署資料
 * @param {Object} batchData 批次部署資料
 * @returns {Object} 驗證結果
 */
function validateBatchDeploymentData(batchData) {
  const errors = [];
  
  try {
    // 必填欄位驗證
    if (!batchData.requestIds || !Array.isArray(batchData.requestIds) || batchData.requestIds.length === 0) {
      errors.push('需求ID清單不能為空');
    }
    
    if (!batchData.deploymentDate || batchData.deploymentDate.trim() === '') {
      errors.push('部署日期不能為空');
    }
    
    if (!batchData.deploymentTime || batchData.deploymentTime.trim() === '') {
      errors.push('部署時間不能為空');
    }
    
    if (!batchData.deploymentEnvironment || batchData.deploymentEnvironment.trim() === '') {
      errors.push('部署環境不能為空');
    }
    
    if (!batchData.deploymentMethod || batchData.deploymentMethod.trim() === '') {
      errors.push('部署方式不能為空');
    }
    
    if (!batchData.operatorName || batchData.operatorName.trim() === '') {
      errors.push('操作人員不能為空');
    }
    
    // 需求ID數量限制
    if (batchData.requestIds && batchData.requestIds.length > 50) {
      errors.push('批次處理的需求數量不能超過50個');
    }
    
    // 需求ID格式驗證
    if (batchData.requestIds) {
      const invalidIds = batchData.requestIds.filter(id => !id.match(/^REQ-[A-Z0-9]{6,}$/));
      if (invalidIds.length > 0) {
        errors.push(`包含無效的需求ID格式: ${invalidIds.join(', ')}`);
      }
    }
    
    // 日期時間格式驗證（與單一部署相同）
    if (batchData.deploymentDate) {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(batchData.deploymentDate)) {
        errors.push('部署日期格式不正確，應為 YYYY-MM-DD');
      }
    }
    
    if (batchData.deploymentTime) {
      const timeRegex = /^\d{2}:\d{2}$/;
      if (!timeRegex.test(batchData.deploymentTime)) {
        errors.push('部署時間格式不正確，應為 HH:MM');
      }
    }
    
    // 長度驗證
    if (batchData.batchNotes && batchData.batchNotes.length > 500) {
      errors.push('批次備註不能超過500個字元');
    }
    
  } catch (error) {
    Logger.log('驗證批次部署資料時發生錯誤: ' + error.toString());
    errors.push('資料驗證過程中發生錯誤');
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/**
 * 發送部署完成通知
 * @param {Object} originalRequest 原始需求資料
 * @param {Object} deploymentData 部署資料
 * @param {Object} operator 操作人員資訊
 */
function sendDeploymentNotification(originalRequest, deploymentData, operator) {
  try {
    // 發送給申請人的通知
    const applicantSubject = `[系統開發流程] 系統部署完成通知 - ${originalRequest.request_id}`;
    const applicantBody = `
親愛的 ${originalRequest.requester_name}，

您提交的開發需求已完成系統部署，詳情如下：

需求ID：${originalRequest.request_id}
開發ID：${originalRequest.dev_id}
需求標題：${originalRequest.request_title}
部署日期：${deploymentData.deploymentDate}
部署時間：${deploymentData.deploymentTime}
部署環境：${deploymentData.deploymentEnvironment}
部署方式：${deploymentData.deploymentMethod}
操作人員：${deploymentData.operatorName}

${deploymentData.deploymentSteps ? `部署步驟：\n${deploymentData.deploymentSteps}\n\n` : ''}
${deploymentData.verificationSteps ? `驗證步驟：\n${deploymentData.verificationSteps}\n\n` : ''}
${deploymentData.rollbackPlan ? `回滾計畫：\n${deploymentData.rollbackPlan}\n\n` : ''}
${deploymentData.deploymentNotes ? `備註：\n${deploymentData.deploymentNotes}\n\n` : ''}

目前狀態：已上線

接下來請您進行最終確認，確認系統功能正常運作後即可結案。

如有任何問題，請聯絡維運單位。

此為系統自動發送的通知郵件，請勿直接回覆。
    `;
    
    MailApp.sendEmail({
      to: originalRequest.requester_email,
      subject: applicantSubject,
      body: applicantBody
    });
    
    // 同時發送通知給開發人員（如果有的話）
    if (originalRequest.developer_email && originalRequest.developer_email !== originalRequest.requester_email) {
      const developerSubject = `[系統開發流程] 系統部署完成通知 - ${originalRequest.request_id}`;
      const developerBody = `
開發人員您好，

您負責開發的需求已完成系統部署：

需求ID：${originalRequest.request_id}
開發ID：${originalRequest.dev_id}
需求標題：${originalRequest.request_title}
申請人：${originalRequest.requester_name}
部署日期：${deploymentData.deploymentDate}
部署時間：${deploymentData.deploymentTime}
部署環境：${deploymentData.deploymentEnvironment}
操作人員：${deploymentData.operatorName}

目前狀態：已上線

系統已通知申請人進行最終確認。

此為系統自動發送的通知郵件，請勿直接回覆。
      `;
      
      MailApp.sendEmail({
        to: originalRequest.developer_email,
        subject: developerSubject,
        body: developerBody
      });
    }
    
    Logger.log('部署完成通知發送成功');
    
  } catch (error) {
    Logger.log('發送部署完成通知失敗: ' + error.toString());
    throw error;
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

/**
 * 取得部署統計資訊
 * @returns {Object} 統計資料
 */
function getDeploymentStatistics() {
  return requirePermission('view_pending_deployment', function(user) {
    try {
      Logger.log('開始載入部署統計資訊');
      
      const sheetsWrapper = getSheetsWrapper();
      
      // 取得各種狀態的需求數量
      const uatCompleteRequests = sheetsWrapper.getRequestsByStatus(CONFIG.STATUS.UAT_COMPLETE);
      const deployedRequests = sheetsWrapper.getRequestsByStatus(CONFIG.STATUS.DEPLOYED);
      
      // 計算統計資訊
      const stats = {
        pendingDeployment: uatCompleteRequests.length,
        deployedToday: 0,
        deployedThisWeek: 0,
        deployedThisMonth: 0,
        highPriorityPending: 0,
        avgWaitingDays: 0
      };
      
      // 計算高優先級待部署數量
      stats.highPriorityPending = uatCompleteRequests.filter(item => 
        item.record.priority === '高'
      ).length;
      
      // 計算平均等待天數
      if (uatCompleteRequests.length > 0) {
        const now = new Date();
        const totalWaitingDays = uatCompleteRequests.reduce((sum, item) => {
          const lastUpdated = new Date(item.record.last_updated);
          const daysDiff = Math.floor((now - lastUpdated) / (1000 * 60 * 60 * 24));
          return sum + daysDiff;
        }, 0);
        stats.avgWaitingDays = Math.round(totalWaitingDays / uatCompleteRequests.length);
      }
      
      // 計算今日、本週、本月部署數量
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const thisWeekStart = new Date(today);
      thisWeekStart.setDate(today.getDate() - today.getDay());
      const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      
      deployedRequests.forEach(item => {
        const deployedDate = new Date(item.record.last_updated);
        const deployedDateOnly = new Date(deployedDate.getFullYear(), deployedDate.getMonth(), deployedDate.getDate());
        
        if (deployedDateOnly.getTime() === today.getTime()) {
          stats.deployedToday++;
        }
        if (deployedDate >= thisWeekStart) {
          stats.deployedThisWeek++;
        }
        if (deployedDate >= thisMonthStart) {
          stats.deployedThisMonth++;
        }
      });
      
      Logger.log('部署統計資訊載入完成');
      
      return {
        success: true,
        data: stats,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      Logger.log('載入部署統計資訊失敗: ' + error.toString());
      throw new Error('載入部署統計資訊失敗: ' + error.message);
    }
  });
}