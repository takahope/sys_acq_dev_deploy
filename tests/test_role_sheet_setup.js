/**
 * 測試角色權限 Google Sheet 設定的腳本
 * 用於驗證 Google Sheet 建立和配置是否正確
 */

/**
 * 測試 Google Sheet 設定功能
 */
function testRoleSheetSetup() {
  console.log('=== 開始測試角色權限 Google Sheet 設定 ===');
  
  try {
    // 執行完整設定流程
    const result = setupCompleteRolePermissionSystem();
    
    // 驗證結果
    if (result.success) {
      console.log('✅ 所有測試通過！');
      
      // 額外驗證：嘗試讀取資料
      testDataReading(result.sheetId);
      
    } else {
      console.log('❌ 測試失敗，發現以下問題：');
      result.validation.errors.forEach(error => {
        console.log(`   - ${error}`);
      });
    }
    
    return result;
    
  } catch (error) {
    console.error('測試過程中發生錯誤:', error);
    return { success: false, error: error.message };
  }
}

/**
 * 測試從 Google Sheet 讀取資料的功能
 * @param {string} sheetId Google Sheet ID
 */
function testDataReading(sheetId) {
  try {
    console.log('--- 測試資料讀取功能 ---');
    
    const spreadsheet = SpreadsheetApp.openById(sheetId);
    const sheet = spreadsheet.getSheetByName('Role_Permissions');
    
    if (!sheet) {
      throw new Error('找不到 Role_Permissions 工作表');
    }
    
    // 讀取所有資料
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    
    console.log(`📊 工作表總行數: ${values.length}`);
    console.log(`📋 標題行: ${values[0].join(', ')}`);
    
    // 驗證資料格式
    let validRows = 0;
    let invalidRows = 0;
    
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      const email = row[0];
      const role = row[1];
      
      // 簡單的 Email 格式驗證
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const validRoles = ['developer', 'operations', 'requester'];
      
      if (emailRegex.test(email) && validRoles.includes(role)) {
        validRows++;
        console.log(`✅ 有效資料: ${email} -> ${role}`);
      } else {
        invalidRows++;
        console.log(`❌ 無效資料: ${email} -> ${role}`);
      }
    }
    
    console.log(`📈 資料驗證結果: ${validRows} 筆有效，${invalidRows} 筆無效`);
    
    return { validRows, invalidRows, totalRows: values.length - 1 };
    
  } catch (error) {
    console.error('測試資料讀取時發生錯誤:', error);
    throw error;
  }
}

/**
 * 測試 Script Properties 配置
 */
function testScriptPropertiesConfig() {
  try {
    console.log('--- 測試 Script Properties 配置 ---');
    
    const properties = PropertiesService.getScriptProperties();
    const roleSheetId = properties.getProperty('ROLE_SHEET_ID');
    
    if (!roleSheetId) {
      console.log('❌ ROLE_SHEET_ID 未設定');
      return false;
    }
    
    console.log(`✅ ROLE_SHEET_ID 已設定: ${roleSheetId}`);
    
    // 驗證 Sheet ID 格式（Google Sheet ID 通常是44個字元）
    if (roleSheetId.length < 40) {
      console.log('⚠️  ROLE_SHEET_ID 格式可能不正確');
      return false;
    }
    
    // 嘗試開啟 Google Sheet
    try {
      const spreadsheet = SpreadsheetApp.openById(roleSheetId);
      console.log(`✅ 成功開啟 Google Sheet: ${spreadsheet.getName()}`);
      return true;
    } catch (error) {
      console.log(`❌ 無法開啟 Google Sheet: ${error.message}`);
      return false;
    }
    
  } catch (error) {
    console.error('測試 Script Properties 配置時發生錯誤:', error);
    return false;
  }
}

/**
 * 清理測試資料（可選）
 * 注意：這會刪除建立的 Google Sheet，請謹慎使用
 */
function cleanupTestData() {
  try {
    const properties = PropertiesService.getScriptProperties();
    const roleSheetId = properties.getProperty('ROLE_SHEET_ID');
    
    if (roleSheetId) {
      console.log(`⚠️  準備刪除測試用 Google Sheet: ${roleSheetId}`);
      
      // 注意：Google Apps Script 無法直接刪除 Google Sheet
      // 需要手動到 Google Drive 中刪除
      console.log('請手動到 Google Drive 中刪除測試用的 Google Sheet');
      console.log(`🔗 Google Drive 連結: https://drive.google.com/file/d/${roleSheetId}`);
      
      // 清除 Script Properties
      properties.deleteProperty('ROLE_SHEET_ID');
      console.log('✅ 已清除 Script Properties 中的 ROLE_SHEET_ID');
    }
    
  } catch (error) {
    console.error('清理測試資料時發生錯誤:', error);
  }
}