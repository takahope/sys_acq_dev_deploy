/**
 * 表單處理框架測試檔案
 * 
 * 此檔案包含測試表單處理框架功能的 Google Apps Script 函數
 */

/**
 * 測試開發需求提交功能
 * @param {Object} formData 表單資料
 * @returns {Object} 處理結果
 */
function submitDevelopmentRequest(formData) {
  try {
    console.log('收到開發需求申請:', formData);
    
    // 驗證必要欄位
    const requiredFields = ['requesterName', 'requesterEmail', 'requestTitle', 'requestType', 'priority', 'description', 'expectedDate'];
    const missingFields = [];
    
    for (const field of requiredFields) {
      if (!formData[field] || formData[field].toString().trim() === '') {
        missingFields.push(field);
      }
    }
    
    if (missingFields.length > 0) {
      throw new Error(`缺少必要欄位: ${missingFields.join(', ')}`);
    }
    
    // 驗證電子郵件格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.requesterEmail)) {
      throw new Error('電子郵件格式不正確');
    }
    
    // 驗證日期格式
    const expectedDate = new Date(formData.expectedDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (expectedDate < today) {
      throw new Error('預期完成日期不能早於今天');
    }
    
    // 生成需求 ID
    const requestId = generateRequestId();
    
    // 準備儲存的資料
    const requestData = {
      request_id: requestId,
      requester_name: formData.requesterName,
      requester_email: formData.requesterEmail,
      request_title: formData.requestTitle,
      request_type: formData.requestType,
      priority: formData.priority,
      description: formData.description,
      expected_date: formData.expectedDate,
      additional_info: formData.additionalInfo || '',
      status: 'under_evaluation',
      request_timestamp: new Date().toISOString(),
      last_updated: new Date().toISOString()
    };
    
    // 模擬儲存到 Google Sheets
    // 在實際環境中，這裡會呼叫 SheetsWrapper 來儲存資料
    console.log('模擬儲存資料到 Google Sheets:', requestData);
    
    // 模擬發送通知郵件
    sendNotificationEmail(requestData);
    
    return {
      success: true,
      message: `開發需求申請提交成功！您的需求ID是：${requestId}`,
      requestId: requestId,
      data: requestData
    };
    
  } catch (error) {
    console.error('提交開發需求時發生錯誤:', error);
    
    return {
      success: false,
      message: error.message || '提交失敗，請稍後再試',
      error: error.toString()
    };
  }
}

/**
 * 生成需求 ID
 * @returns {string} 需求 ID
 */
function generateRequestId() {
  const timestamp = new Date().getTime().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `REQ-${timestamp.toUpperCase()}-${random.toUpperCase()}`;
}

/**
 * 發送通知郵件
 * @param {Object} requestData 需求資料
 */
function sendNotificationEmail(requestData) {
  try {
    // 模擬發送郵件給申請人
    const subject = `開發需求申請確認 - ${requestData.request_id}`;
    const body = `
親愛的 ${requestData.requester_name}，

您的開發需求申請已成功提交，詳細資訊如下：

需求ID：${requestData.request_id}
需求標題：${requestData.request_title}
需求類型：${requestData.request_type}
優先級：${requestData.priority}
預期完成日期：${requestData.expected_date}
申請時間：${new Date(requestData.request_timestamp).toLocaleString('zh-TW')}

需求描述：
${requestData.description}

${requestData.additional_info ? `附加資訊：\n${requestData.additional_info}\n\n` : ''}

您的需求目前狀態為「評估中」，開發單位將會盡快進行評估。
您可以使用需求ID查詢申請狀態。

如有任何問題，請聯繫系統管理員。

此為系統自動發送的郵件，請勿直接回覆。
    `;
    
    console.log('模擬發送郵件給:', requestData.requester_email);
    console.log('郵件主旨:', subject);
    console.log('郵件內容:', body);
    
    // 在實際環境中使用：
    // GmailApp.sendEmail(requestData.requester_email, subject, body);
    
  } catch (error) {
    console.error('發送通知郵件時發生錯誤:', error);
  }
}

/**
 * 測試表單驗證功能
 * @param {Object} testData 測試資料
 * @returns {Object} 驗證結果
 */
function testFormValidation(testData) {
  const results = {
    passed: 0,
    failed: 0,
    details: []
  };
  
  // 測試案例
  const testCases = [
    {
      name: '正常資料',
      data: {
        requesterName: '測試使用者',
        requesterEmail: 'test@example.com',
        requestTitle: '測試需求標題',
        requestType: 'new_feature',
        priority: 'medium',
        description: '這是一個測試需求的詳細描述',
        expectedDate: '2024-12-31'
      },
      shouldPass: true
    },
    {
      name: '缺少必要欄位',
      data: {
        requesterName: '測試使用者',
        // 缺少 requesterEmail
        requestTitle: '測試需求標題',
        requestType: 'new_feature',
        priority: 'medium',
        description: '這是一個測試需求的詳細描述',
        expectedDate: '2024-12-31'
      },
      shouldPass: false
    },
    {
      name: '無效的電子郵件格式',
      data: {
        requesterName: '測試使用者',
        requesterEmail: 'invalid-email',
        requestTitle: '測試需求標題',
        requestType: 'new_feature',
        priority: 'medium',
        description: '這是一個測試需求的詳細描述',
        expectedDate: '2024-12-31'
      },
      shouldPass: false
    },
    {
      name: '過去的日期',
      data: {
        requesterName: '測試使用者',
        requesterEmail: 'test@example.com',
        requestTitle: '測試需求標題',
        requestType: 'new_feature',
        priority: 'medium',
        description: '這是一個測試需求的詳細描述',
        expectedDate: '2020-01-01'
      },
      shouldPass: false
    }
  ];
  
  // 執行測試案例
  testCases.forEach(testCase => {
    try {
      const result = submitDevelopmentRequest(testCase.data);
      const passed = result.success === testCase.shouldPass;
      
      if (passed) {
        results.passed++;
      } else {
        results.failed++;
      }
      
      results.details.push({
        name: testCase.name,
        passed: passed,
        expected: testCase.shouldPass,
        actual: result.success,
        message: result.message
      });
      
    } catch (error) {
      results.failed++;
      results.details.push({
        name: testCase.name,
        passed: false,
        expected: testCase.shouldPass,
        actual: false,
        message: error.message
      });
    }
  });
  
  return results;
}

/**
 * 執行所有測試
 */
function runAllTests() {
  console.log('開始執行表單處理框架測試...');
  
  const validationResults = testFormValidation();
  
  console.log('=== 驗證測試結果 ===');
  console.log(`通過: ${validationResults.passed}`);
  console.log(`失敗: ${validationResults.failed}`);
  console.log('詳細結果:', validationResults.details);
  
  // 測試 ID 生成
  console.log('=== ID 生成測試 ===');
  for (let i = 0; i < 5; i++) {
    const id = generateRequestId();
    console.log(`生成的 ID ${i + 1}: ${id}`);
  }
  
  console.log('測試完成！');
  
  return {
    validation: validationResults,
    summary: {
      totalTests: validationResults.passed + validationResults.failed,
      passed: validationResults.passed,
      failed: validationResults.failed,
      successRate: `${((validationResults.passed / (validationResults.passed + validationResults.failed)) * 100).toFixed(2)}%`
    }
  };
}