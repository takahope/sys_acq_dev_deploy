# 系統開發流程電子化 - 故障排除和常見問題解答

## 概覽

本文件提供系統開發流程電子化應用程式的常見問題解答和故障排除指南，特別針對角色權限管理系統的相關問題。

## 角色權限系統問題

### Q1: 使用者角色顯示為 "requester"，但應該是其他角色

**症狀：**
- 使用者應該有 developer 或 operations 權限
- 但系統顯示為預設的 requester 角色
- 功能存取受限

**可能原因：**
1. 使用者不在角色權限 Google Sheet 中
2. Email 地址不匹配
3. Role 值設定錯誤
4. 快取尚未更新

**解決步驟：**

1. **檢查角色權限 Google Sheet**
   ```
   - 開啟角色權限 Google Sheet
   - 搜尋使用者的 Email 地址
   - 確認記錄是否存在
   ```

2. **驗證 Email 地址**
   ```
   - 確認 Sheet 中的 Email 與使用者登入 Email 完全一致
   - 注意大小寫和空格
   - 檢查是否有多餘的字元
   ```

3. **檢查 Role 值**
   ```
   有效的角色值：
   - developer
   - operations  
   - requester
   
   注意：角色值區分大小寫，必須完全匹配
   ```

4. **清除快取強制更新**
   ```javascript
   // 在 Google Apps Script 編輯器中執行
   CacheService.getScriptCache().remove('user_roles_map');
   
   // 然後測試使用者角色
   const role = AuthManager.getUserRole('user@company.com');
   console.log('使用者角色:', role);
   ```

### Q2: 角色權限變更沒有立即生效

**症狀：**
- 在 Google Sheet 中修改了使用者角色
- 但使用者仍然看到舊的權限
- 需要等待一段時間才生效

**原因：**
系統使用快取機制來提升效能，快取時間為 10 分鐘。

**解決方案：**

1. **等待快取自動過期（推薦）**
   ```
   - 正常情況下等待 10 分鐘
   - 快取會自動過期並重新載入
   ```

2. **手動清除快取（緊急情況）**
   ```javascript
   // 在 Google Apps Script 編輯器中執行
   CacheService.getScriptCache().remove('user_roles_map');
   ```

3. **驗證變更已生效**
   ```javascript
   // 測試特定使用者的角色
   const role = AuthManager.getUserRole('user@company.com');
   console.log('目前角色:', role);
   ```

### Q3: 錯誤訊息 "ROLE_SHEET_ID not configured"

**症狀：**
- 系統日誌顯示 "ROLE_SHEET_ID not configured or invalid"
- 所有使用者都被分配為 requester 角色
- 無法正常讀取角色權限

**原因：**
Script Properties 中沒有設定 ROLE_SHEET_ID 或設定值無效。

**解決步驟：**

1. **檢查 Script Properties 設定**
   ```javascript
   // 檢查目前設定
   const roleSheetId = PropertiesService.getScriptProperties().getProperty('ROLE_SHEET_ID');
   console.log('ROLE_SHEET_ID:', roleSheetId);
   ```

2. **重新設定角色權限系統**
   ```javascript
   // 執行完整設定程序
   setupCompleteRolePermissionSystem();
   ```

3. **手動設定 ROLE_SHEET_ID**
   ```javascript
   // 如果知道正確的 Sheet ID
   PropertiesService.getScriptProperties().setProperty('ROLE_SHEET_ID', 'YOUR_SHEET_ID');
   ```

4. **驗證設定**
   ```javascript
   testScriptPropertiesConfig();
   ```

### Q4: 無法存取角色權限 Google Sheet

**症狀：**
- 錯誤訊息 "Cannot access role sheet"
- 系統無法讀取權限資料
- 所有使用者回退到預設角色

**可能原因：**
1. Google Sheet 不存在或已刪除
2. 應用程式沒有存取權限
3. Sheet ID 錯誤
4. 網路連線問題

**解決步驟：**

1. **驗證 Google Sheet 存在**
   ```javascript
   // 測試 Sheet 存取
   const sheetId = PropertiesService.getScriptProperties().getProperty('ROLE_SHEET_ID');
   try {
     const sheet = SpreadsheetApp.openById(sheetId);
     console.log('Sheet 名稱:', sheet.getName());
   } catch (error) {
     console.error('無法存取 Sheet:', error.message);
   }
   ```

2. **檢查 OAuth 權限**
   ```
   - 確認應用程式已授權 Google Sheets API
   - 重新授權如果需要
   ```

3. **重新建立角色權限 Sheet**
   ```javascript
   // 如果 Sheet 遺失，重新建立
   setupCompleteRolePermissionSystem();
   ```

### Q5: Role_Permissions 工作表不存在

**症狀：**
- 錯誤訊息 "Role_Permissions sheet not found"
- Google Sheet 存在但缺少必要的工作表

**解決步驟：**

1. **檢查工作表名稱**
   ```javascript
   const sheetId = PropertiesService.getScriptProperties().getProperty('ROLE_SHEET_ID');
   const spreadsheet = SpreadsheetApp.openById(sheetId);
   const sheets = spreadsheet.getSheets();
   
   sheets.forEach(sheet => {
     console.log('工作表名稱:', sheet.getName());
   });
   ```

2. **手動建立工作表**
   ```javascript
   // 建立 Role_Permissions 工作表
   const spreadsheet = SpreadsheetApp.openById(sheetId);
   const sheet = spreadsheet.insertSheet('Role_Permissions');
   
   // 設定標題行
   sheet.getRange(1, 1, 1, 3).setValues([['Email', 'Role', 'Description']]);
   ```

3. **或重新執行完整設定**
   ```javascript
   setupCompleteRolePermissionSystem();
   ```

## 系統效能問題

### Q6: 系統回應緩慢

**症狀：**
- 頁面載入時間過長
- 使用者操作延遲
- 逾時錯誤

**診斷步驟：**

1. **檢查快取命中率**
   ```javascript
   // 檢查快取統計
   const cacheStats = MonitoringLogger.getCacheHitRate();
   console.log('快取命中率:', cacheStats);
   
   // 理想值應該 > 95%
   ```

2. **檢查 API 呼叫頻率**
   ```javascript
   // 檢查 Google Sheets API 使用情況
   const apiStats = MonitoringLogger.getAPIUsageStats();
   console.log('API 呼叫統計:', apiStats);
   ```

3. **檢查資料量**
   ```javascript
   // 檢查角色權限資料量
   const sheetId = PropertiesService.getScriptProperties().getProperty('ROLE_SHEET_ID');
   const sheet = SpreadsheetApp.openById(sheetId).getSheetByName('Role_Permissions');
   const rowCount = sheet.getLastRow();
   console.log('權限記錄數量:', rowCount);
   ```

**最佳化建議：**

1. **清理無效資料**
   ```
   - 移除重複的使用者記錄
   - 刪除離職員工的權限設定
   - 清理格式錯誤的資料行
   ```

2. **最佳化快取設定**
   ```javascript
   // 如果資料變更頻率低，可以延長快取時間
   // 在 AuthModule.gs 中調整 CACHE_DURATION
   ```

### Q7: 快取相關問題

**症狀：**
- 快取命中率低
- 頻繁的 Google Sheets API 呼叫
- 效能下降

**解決方案：**

1. **檢查快取狀態**
   ```javascript
   // 檢查快取內容
   const cache = CacheService.getScriptCache();
   const cachedData = cache.get('user_roles_map');
   console.log('快取資料:', cachedData ? '存在' : '不存在');
   ```

2. **重新初始化快取**
   ```javascript
   // 清除並重新載入快取
   CacheService.getScriptCache().remove('user_roles_map');
   AuthManager.getUserRole('test@company.com'); // 觸發快取重新載入
   ```

3. **監控快取效能**
   ```javascript
   // 定期檢查快取統計
   const stats = MonitoringLogger.getCacheStatistics();
   console.log('快取統計:', stats);
   ```

## 資料相關問題

### Q8: 使用者資料格式錯誤

**症狀：**
- 某些使用者的角色無法正確識別
- 資料驗證失敗
- 系統忽略特定記錄

**常見格式問題：**

1. **Email 格式錯誤**
   ```
   錯誤範例：
   - user@company (缺少 .com)
   - user @company.com (多餘空格)
   - User@Company.com (大小寫不一致)
   
   正確格式：
   - user@company.com
   ```

2. **Role 值錯誤**
   ```
   錯誤範例：
   - Developer (大寫)
   - dev (縮寫)
   - developer  (多餘空格)
   
   正確格式：
   - developer
   - operations
   - requester
   ```

**資料清理步驟：**

1. **匯出資料進行檢查**
   ```
   - 開啟角色權限 Google Sheet
   - 檔案 → 下載 → CSV 格式
   - 使用 Excel 檢查資料格式
   ```

2. **批次修正格式**
   ```
   - 使用 Excel 的尋找取代功能
   - 修正常見的格式錯誤
   - 重新匯入到 Google Sheet
   ```

3. **驗證修正結果**
   ```javascript
   // 測試修正後的資料
   testDataValidation();
   ```

### Q9: 重複的使用者記錄

**症狀：**
- 同一使用者有多筆記錄
- 角色分配不一致
- 系統行為不可預測

**解決步驟：**

1. **識別重複記錄**
   ```javascript
   // 檢查重複的 Email
   function findDuplicateEmails() {
     const sheetId = PropertiesService.getScriptProperties().getProperty('ROLE_SHEET_ID');
     const sheet = SpreadsheetApp.openById(sheetId).getSheetByName('Role_Permissions');
     const data = sheet.getDataRange().getValues();
     
     const emails = {};
     const duplicates = [];
     
     for (let i = 1; i < data.length; i++) {
       const email = data[i][0];
       if (emails[email]) {
         duplicates.push(email);
       } else {
         emails[email] = true;
       }
     }
     
     console.log('重複的 Email:', duplicates);
   }
   ```

2. **清理重複記錄**
   ```
   - 保留最新或最正確的記錄
   - 刪除其他重複項目
   - 確認每個 Email 只有一筆記錄
   ```

## 部署相關問題

### Q10: 初次部署設定失敗

**症狀：**
- setupCompleteRolePermissionSystem() 執行失敗
- 無法建立角色權限 Google Sheet
- Script Properties 設定失敗

**解決步驟：**

1. **檢查權限設定**
   ```
   - 確認已授權 Google Sheets API
   - 確認已授權 Google Drive API
   - 重新授權如果需要
   ```

2. **手動執行設定步驟**
   ```javascript
   // 分步驟執行設定
   
   // 1. 建立 Google Sheet
   const sheet = SpreadsheetApp.create('Role Permissions Management');
   const sheetId = sheet.getId();
   console.log('建立的 Sheet ID:', sheetId);
   
   // 2. 設定工作表結構
   const roleSheet = sheet.getSheetByName('工作表1');
   roleSheet.setName('Role_Permissions');
   roleSheet.getRange(1, 1, 1, 3).setValues([['Email', 'Role', 'Description']]);
   
   // 3. 設定 Script Properties
   PropertiesService.getScriptProperties().setProperty('ROLE_SHEET_ID', sheetId);
   
   // 4. 驗證設定
   testScriptPropertiesConfig();
   ```

3. **檢查執行日誌**
   ```
   - 在 Google Apps Script 編輯器中查看執行記錄
   - 識別具體的錯誤訊息
   - 根據錯誤訊息進行針對性修正
   ```

### Q11: 從舊系統遷移問題

**症狀：**
- 從 Script Properties JSON 遷移到 Google Sheet 後出現問題
- 部分使用者權限遺失
- 系統行為不一致

**遷移檢查清單：**

1. **備份舊設定**
   ```javascript
   // 備份舊的 USER_ROLES 設定
   const oldRoles = PropertiesService.getScriptProperties().getProperty('USER_ROLES');
   console.log('舊的角色設定:', oldRoles);
   ```

2. **驗證遷移完整性**
   ```javascript
   // 比較遷移前後的使用者數量
   const oldRolesObj = JSON.parse(oldRoles || '{}');
   const oldUserCount = Object.keys(oldRolesObj).length;
   
   const sheetId = PropertiesService.getScriptProperties().getProperty('ROLE_SHEET_ID');
   const sheet = SpreadsheetApp.openById(sheetId).getSheetByName('Role_Permissions');
   const newUserCount = sheet.getLastRow() - 1; // 扣除標題行
   
   console.log('舊系統使用者數:', oldUserCount);
   console.log('新系統使用者數:', newUserCount);
   ```

3. **測試關鍵使用者**
   ```javascript
   // 測試重要使用者的角色是否正確
   const testUsers = ['admin@company.com', 'dev@company.com', 'ops@company.com'];
   
   testUsers.forEach(email => {
     const role = AuthManager.getUserRole(email);
     console.log(`${email}: ${role}`);
   });
   ```

## 監控和日誌

### Q12: 如何檢查系統日誌

**檢查執行日誌：**
```javascript
// 檢查最近的系統日誌
const logs = MonitoringLogger.getRecentLogs(50);
logs.forEach(log => {
  console.log(`${log.timestamp} [${log.level}] ${log.message}`);
});
```

**檢查錯誤日誌：**
```javascript
// 檢查最近的錯誤
const errors = MonitoringLogger.getRecentErrors(24); // 最近24小時
errors.forEach(error => {
  console.log(`錯誤時間: ${error.timestamp}`);
  console.log(`錯誤訊息: ${error.message}`);
  console.log(`錯誤詳情: ${error.details}`);
});
```

### Q13: 效能監控

**檢查關鍵指標：**
```javascript
// 取得效能指標
const metrics = {
  cacheHitRate: MonitoringLogger.getCacheHitRate(),
  averageResponseTime: MonitoringLogger.getAverageResponseTime(),
  errorRate: MonitoringLogger.getErrorRate(),
  apiCallCount: MonitoringLogger.getAPICallCount()
};

console.log('效能指標:', metrics);
```

**設定效能警報：**
```javascript
// 檢查是否需要警報
function checkPerformanceAlerts() {
  const metrics = MonitoringLogger.getPerformanceMetrics();
  
  if (metrics.cacheHitRate < 0.9) {
    console.warn('警告: 快取命中率過低');
  }
  
  if (metrics.averageResponseTime > 2000) {
    console.warn('警告: 平均回應時間過長');
  }
  
  if (metrics.errorRate > 0.01) {
    console.warn('警告: 錯誤率過高');
  }
}
```

## 緊急應變

### 系統完全無法使用

1. **立即檢查項目：**
   - Google Apps Script 服務狀態
   - Google Sheets API 狀態
   - 網路連線狀況

2. **緊急恢復步驟：**
   ```javascript
   // 啟用緊急模式（所有使用者暫時為 requester）
   function enableEmergencyMode() {
     PropertiesService.getScriptProperties().setProperty('EMERGENCY_MODE', 'true');
     CacheService.getScriptCache().removeAll();
   }
   
   // 關閉緊急模式
   function disableEmergencyMode() {
     PropertiesService.getScriptProperties().deleteProperty('EMERGENCY_MODE');
     CacheService.getScriptCache().removeAll();
   }
   ```

3. **聯絡支援：**
   - 立即通知技術團隊
   - 提供錯誤日誌和症狀描述
   - 記錄問題發生時間和影響範圍

## 聯絡支援

### 提交問題時請提供：

1. **問題描述**
   - 具體症狀
   - 發生時間
   - 影響範圍

2. **錯誤資訊**
   - 錯誤訊息截圖
   - 相關日誌記錄
   - 重現步驟

3. **環境資訊**
   - Google Apps Script 專案 ID
   - 相關 Google Sheet ID
   - 使用者 Email（如適用）

### 支援聯絡方式

- **技術支援**: [技術支援聯絡方式]
- **系統管理員**: [管理員聯絡方式]
- **緊急支援**: [緊急聯絡方式]

---

**版本**: 1.0  
**最後更新**: 2024年8月  
**維護者**: 技術支援團隊