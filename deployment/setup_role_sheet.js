/**
 * 建立角色權限管理 Google Sheet 的設定腳本
 * 此腳本用於初始化權限表結構和基本配置
 */

/**
 * 建立新的角色權限 Google Sheet
 * @returns {string} 新建立的 Google Sheet ID
 */
function createRolePermissionSheet() {
  try {
    // 建立新的 Google Sheet
    const spreadsheet = SpreadsheetApp.create('Role Permissions Management');
    const sheetId = spreadsheet.getId();
    
    console.log(`已建立新的權限管理 Google Sheet，ID: ${sheetId}`);
    
    // 設定工作表結構
    setupRolePermissionsWorksheet(spreadsheet);
    
    // 在 Script Properties 中設定 ROLE_SHEET_ID
    PropertiesService.getScriptProperties().setProperty('ROLE_SHEET_ID', sheetId);
    console.log(`已在 Script Properties 中設定 ROLE_SHEET_ID: ${sheetId}`);
    
    return sheetId;
  } catch (error) {
    console.error('建立權限管理 Google Sheet 時發生錯誤:', error);
    throw error;
  }
}

/**
 * 設定 Role_Permissions 工作表結構
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} spreadsheet 
 */
function setupRolePermissionsWorksheet(spreadsheet) {
  try {
    // 取得第一個工作表並重新命名
    const sheet = spreadsheet.getSheets()[0];
    sheet.setName('Role_Permissions');
    
    // 設定標題行
    const headers = ['Email', 'Role', 'Description'];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    
    // 設定標題行格式
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#4285f4');
    headerRange.setFontColor('#ffffff');
    
    // 設定欄位寬度
    sheet.setColumnWidth(1, 250); // Email 欄位
    sheet.setColumnWidth(2, 120); // Role 欄位
    sheet.setColumnWidth(3, 200); // Description 欄位
    
    // 凍結標題行
    sheet.setFrozenRows(1);
    
    console.log('已完成 Role_Permissions 工作表結構設定');
  } catch (error) {
    console.error('設定工作表結構時發生錯誤:', error);
    throw error;
  }
}
/**
 *
 在 Role_Permissions 工作表中建立測試資料
 * @param {string} sheetId Google Sheet ID
 */
function createTestData(sheetId) {
  try {
    const spreadsheet = SpreadsheetApp.openById(sheetId);
    const sheet = spreadsheet.getSheetByName('Role_Permissions');
    
    if (!sheet) {
      throw new Error('找不到 Role_Permissions 工作表');
    }
    
    // 測試資料
    const testData = [
      ['developer@company.com', 'developer', '開發團隊成員'],
      ['operations@company.com', 'operations', '營運團隊成員'],
      ['requester@company.com', 'requester', '一般使用者'],
      ['admin@company.com', 'operations', '系統管理員'],
      ['test.dev@company.com', 'developer', '測試開發人員']
    ];
    
    // 寫入測試資料（從第2行開始，因為第1行是標題）
    const dataRange = sheet.getRange(2, 1, testData.length, 3);
    dataRange.setValues(testData);
    
    // 設定資料行格式
    dataRange.setBorder(true, true, true, true, true, true);
    
    // 為不同角色設定不同的背景色
    for (let i = 0; i < testData.length; i++) {
      const role = testData[i][1];
      const rowRange = sheet.getRange(i + 2, 1, 1, 3);
      
      switch (role) {
        case 'developer':
          rowRange.setBackground('#e8f5e8'); // 淺綠色
          break;
        case 'operations':
          rowRange.setBackground('#fff2cc'); // 淺黃色
          break;
        case 'requester':
          rowRange.setBackground('#f4f4f4'); // 淺灰色
          break;
      }
    }
    
    console.log(`已建立 ${testData.length} 筆測試資料`);
    return testData.length;
  } catch (error) {
    console.error('建立測試資料時發生錯誤:', error);
    throw error;
  }
}

/**
 * 驗證 Google Sheet 設定和資料
 * @param {string} sheetId Google Sheet ID
 * @returns {Object} 驗證結果
 */
function validateSheetSetup(sheetId) {
  try {
    const results = {
      sheetExists: false,
      worksheetExists: false,
      headersCorrect: false,
      testDataExists: false,
      scriptPropertySet: false,
      errors: []
    };
    
    // 檢查 Google Sheet 是否存在
    try {
      const spreadsheet = SpreadsheetApp.openById(sheetId);
      results.sheetExists = true;
      
      // 檢查 Role_Permissions 工作表是否存在
      const sheet = spreadsheet.getSheetByName('Role_Permissions');
      if (sheet) {
        results.worksheetExists = true;
        
        // 檢查標題行是否正確
        const headers = sheet.getRange(1, 1, 1, 3).getValues()[0];
        if (headers[0] === 'Email' && headers[1] === 'Role' && headers[2] === 'Description') {
          results.headersCorrect = true;
        } else {
          results.errors.push('標題行格式不正確');
        }
        
        // 檢查是否有測試資料
        const dataRange = sheet.getDataRange();
        if (dataRange.getNumRows() > 1) {
          results.testDataExists = true;
        } else {
          results.errors.push('沒有找到測試資料');
        }
      } else {
        results.errors.push('找不到 Role_Permissions 工作表');
      }
    } catch (error) {
      results.errors.push(`無法開啟 Google Sheet: ${error.message}`);
    }
    
    // 檢查 Script Properties 是否已設定
    const storedSheetId = PropertiesService.getScriptProperties().getProperty('ROLE_SHEET_ID');
    if (storedSheetId === sheetId) {
      results.scriptPropertySet = true;
    } else {
      results.errors.push('Script Properties 中的 ROLE_SHEET_ID 設定不正確');
    }
    
    return results;
  } catch (error) {
    console.error('驗證設定時發生錯誤:', error);
    throw error;
  }
}

/**
 * 完整的設定流程：建立 Google Sheet、設定結構、建立測試資料
 * @returns {Object} 設定結果
 */
function setupCompleteRolePermissionSystem() {
  try {
    console.log('開始建立角色權限管理系統...');
    
    // 1. 建立 Google Sheet 和基本結構
    const sheetId = createRolePermissionSheet();
    
    // 2. 建立測試資料
    const testDataCount = createTestData(sheetId);
    
    // 3. 驗證設定
    const validation = validateSheetSetup(sheetId);
    
    const result = {
      success: validation.sheetExists && validation.worksheetExists && 
               validation.headersCorrect && validation.testDataExists && 
               validation.scriptPropertySet,
      sheetId: sheetId,
      testDataCount: testDataCount,
      validation: validation
    };
    
    if (result.success) {
      console.log('✅ 角色權限管理系統設定完成！');
      console.log(`📊 Google Sheet ID: ${sheetId}`);
      console.log(`📝 測試資料筆數: ${testDataCount}`);
      console.log(`🔗 Google Sheet 連結: https://docs.google.com/spreadsheets/d/${sheetId}`);
    } else {
      console.log('❌ 設定過程中發現問題:');
      validation.errors.forEach(error => console.log(`   - ${error}`));
    }
    
    return result;
  } catch (error) {
    console.error('設定角色權限管理系統時發生錯誤:', error);
    throw error;
  }
}