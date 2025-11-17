# 角色權限管理 Google Sheet 設定指南

## 概覽

本指南說明如何設定和管理角色權限 Google Sheet，這是系統開發流程電子化應用程式的權限管理核心。

## 快速設定

### 自動設定（推薦）

1. 在 Google Apps Script 編輯器中執行以下函數：
```javascript
setupCompleteRolePermissionSystem();
```

2. 檢查執行結果，確認以下項目：
   - ✅ Google Sheet 已建立
   - ✅ Role_Permissions 工作表結構正確
   - ✅ Script Properties 中已設定 ROLE_SHEET_ID
   - ✅ 測試資料已建立

3. 記錄 Google Sheet ID 和連結供後續管理使用

4. **重要：設定管理員權限**
   - 開啟建立的 Google Sheet
   - 點選右上角「共用」按鈕
   - 新增需要管理權限的使用者
   - 設定適當的權限等級（編輯者或檢視者）

### 驗證設定

執行以下函數確認設定正確：

```javascript
// 驗證 Script Properties 設定
testScriptPropertiesConfig();

// 測試角色讀取功能
const testRole = AuthManager.getUserRole('test@company.com');
console.log('測試角色:', testRole);

// 檢查快取功能
CacheService.getScriptCache().remove('user_roles_map');
const roleAfterCacheClear = AuthManager.getUserRole('test@company.com');
console.log('清除快取後的角色:', roleAfterCacheClear);
```

### 手動設定

如果需要手動設定，請按照以下步驟：

#### 1. 建立 Google Sheet
1. 前往 [Google Sheets](https://sheets.google.com)
2. 建立新的試算表，命名為「Role Permissions Management」
3. 記錄 Google Sheet ID（URL 中的長字串）

#### 2. 設定工作表結構
1. 將第一個工作表重新命名為「Role_Permissions」
2. 在第一行設定標題：
   - A1: Email
   - B1: Role  
   - C1: Description

#### 3. 設定 Script Properties
在 Google Apps Script 中執行：
```javascript
PropertiesService.getScriptProperties().setProperty('ROLE_SHEET_ID', 'YOUR_SHEET_ID');
```

## Google Sheet 結構說明

### Role_Permissions 工作表

| 欄位 | 類型 | 必填 | 說明 | 範例 |
|------|------|------|------|------|
| Email | String | ✅ | 使用者電子郵件地址 | user@company.com |
| Role | String | ✅ | 角色名稱 | developer, operations, requester |
| Description | String | ❌ | 備註說明 | 開發團隊成員 |

### 支援的角色類型

- **developer**: 開發人員角色
- **operations**: 營運人員角色  
- **requester**: 一般使用者角色（預設）

## 管理操作

### 新增使用者

1. 在 Role_Permissions 工作表中新增一行
2. 填入使用者 Email 和對應的 Role
3. 可選填 Description 作為備註
4. 權限將在快取過期後（約10分鐘）生效

### 修改使用者角色

1. 找到對應使用者的行
2. 修改 Role 欄位的值
3. 權限將在快取過期後生效

### 刪除使用者

1. 刪除對應使用者的整行
2. 該使用者將在快取過期後回復為預設角色 (requester)

### 批次操作

可以使用 Google Sheets 的匯入/匯出功能進行批次管理：

1. 匯出現有資料為 CSV
2. 在 Excel 或其他工具中編輯
3. 匯入更新後的資料

## 權限管理

### 設定編輯權限

1. 開啟角色權限 Google Sheet
2. 點選右上角「共用」按鈕
3. 新增需要管理權限的使用者
4. 設定適當的權限等級：
   - **編輯者**: 可以修改權限設定
   - **檢視者**: 只能查看權限設定

### 建議的權限設定

- **專案擁有者**: 擁有者權限
- **系統管理員**: 編輯者權限
- **部門主管**: 檢視者權限
- **一般使用者**: 無權限（透過應用程式存取）

## 資料驗證

系統會自動驗證以下項目：

### Email 格式驗證
- 必須符合標準 Email 格式
- 範例：user@company.com

### Role 值驗證
- 只接受預定義的角色值
- 無效的角色值會被忽略

### 資料完整性
- Email 欄位不能為空
- Role 欄位不能為空
- 重複的 Email 以最後一筆為準

## 監控和故障排除

### 檢查設定狀態

執行以下函數檢查設定：
```javascript
testScriptPropertiesConfig();
```

### 驗證資料讀取

執行以下函數測試資料讀取：
```javascript
const sheetId = PropertiesService.getScriptProperties().getProperty('ROLE_SHEET_ID');
testDataReading(sheetId);
```

### 常見問題

#### 1. 權限變更沒有立即生效
**原因**: 系統使用快取機制提升效能
**解決方案**: 等待10分鐘讓快取過期，或重新啟動應用程式

#### 2. 無法存取 Google Sheet
**可能原因**:
- ROLE_SHEET_ID 設定錯誤
- Google Sheet 不存在或已刪除
- 應用程式沒有存取權限

**解決方案**:
1. 檢查 Script Properties 中的 ROLE_SHEET_ID
2. 確認 Google Sheet 存在且可存取
3. 檢查 Google Apps Script 的 OAuth 權限

#### 3. 使用者角色顯示為 requester
**可能原因**:
- 使用者 Email 不在權限表中
- Email 格式不正確
- Role 值無效

**解決方案**:
1. 檢查權限表中是否有該使用者記錄
2. 驗證 Email 格式是否正確
3. 確認 Role 值是否為有效值

## 安全性考量

### 存取控制
- 只授權必要人員編輯權限
- 定期檢查 Google Sheet 的共用設定
- 使用 Google Workspace 的稽核日誌監控變更

### 資料保護
- 不在權限表中儲存敏感資訊
- 定期備份權限設定
- 建立權限變更的審核流程

### 最佳實務
- 使用群組 Email 管理部門權限
- 建立權限變更的標準作業程序
- 定期檢視和清理無效的使用者記錄

## 備份和復原

### 建立備份
1. 定期匯出權限表為 CSV 檔案
2. 儲存在安全的位置
3. 記錄備份的日期和版本

### 復原程序
1. 建立新的 Google Sheet
2. 匯入備份的 CSV 資料
3. 更新 Script Properties 中的 ROLE_SHEET_ID
4. 驗證設定是否正確

## 從舊系統遷移

### 遷移準備

如果您的系統之前使用 Script Properties 中的 JSON 格式儲存角色權限，請按照以下步驟遷移：

1. **備份現有設定**
```javascript
// 備份舊的 USER_ROLES 設定
const oldRoles = PropertiesService.getScriptProperties().getProperty('USER_ROLES');
console.log('舊的角色設定:', oldRoles);

// 儲存備份到檔案或記錄下來
```

2. **執行自動遷移**
```javascript
// 執行完整的角色權限系統設定
setupCompleteRolePermissionSystem();

// 這將會：
// - 建立新的 Google Sheet
// - 設定 ROLE_SHEET_ID
// - 如果存在舊的 USER_ROLES，會自動遷移資料
```

3. **驗證遷移結果**
```javascript
// 比較遷移前後的使用者數量
function validateMigration() {
  const oldRoles = PropertiesService.getScriptProperties().getProperty('USER_ROLES');
  if (oldRoles) {
    const oldRolesObj = JSON.parse(oldRoles);
    const oldUserCount = Object.keys(oldRolesObj).length;
    
    const sheetId = PropertiesService.getScriptProperties().getProperty('ROLE_SHEET_ID');
    const sheet = SpreadsheetApp.openById(sheetId).getSheetByName('Role_Permissions');
    const newUserCount = sheet.getLastRow() - 1; // 扣除標題行
    
    console.log('舊系統使用者數:', oldUserCount);
    console.log('新系統使用者數:', newUserCount);
    
    // 測試關鍵使用者
    Object.keys(oldRolesObj).forEach(email => {
      const oldRole = oldRolesObj[email];
      const newRole = AuthManager.getUserRole(email);
      console.log(`${email}: ${oldRole} -> ${newRole}`);
    });
  }
}

validateMigration();
```

### 遷移後清理

遷移完成並驗證無誤後，可以清理舊的設定：

```javascript
// 清理舊的 USER_ROLES 設定（請謹慎執行）
function cleanupOldRoleSettings() {
  // 確認新系統運作正常後再執行
  PropertiesService.getScriptProperties().deleteProperty('USER_ROLES');
  console.log('已清理舊的 USER_ROLES 設定');
}
```

## 進階功能

### 自動化管理
可以建立 Google Apps Script 函數來自動化常見的管理任務：

```javascript
// 批次新增使用者
function addUsersFromList(userList) {
  const sheetId = PropertiesService.getScriptProperties().getProperty('ROLE_SHEET_ID');
  const sheet = SpreadsheetApp.openById(sheetId).getSheetByName('Role_Permissions');
  
  userList.forEach(user => {
    sheet.appendRow([user.email, user.role, user.description || '']);
  });
  
  // 清除快取以立即生效
  CacheService.getScriptCache().remove('user_roles_map');
}

// 匯出權限報告
function exportPermissionReport() {
  const sheetId = PropertiesService.getScriptProperties().getProperty('ROLE_SHEET_ID');
  const sheet = SpreadsheetApp.openById(sheetId).getSheetByName('Role_Permissions');
  const data = sheet.getDataRange().getValues();
  
  // 生成報告邏輯
  const report = {
    totalUsers: data.length - 1,
    roleDistribution: {},
    lastUpdated: new Date()
  };
  
  // 統計各角色數量
  for (let i = 1; i < data.length; i++) {
    const role = data[i][1];
    report.roleDistribution[role] = (report.roleDistribution[role] || 0) + 1;
  }
  
  console.log('權限報告:', report);
  return report;
}

// 清理無效記錄
function cleanupInvalidRecords() {
  const sheetId = PropertiesService.getScriptProperties().getProperty('ROLE_SHEET_ID');
  const sheet = SpreadsheetApp.openById(sheetId).getSheetByName('Role_Permissions');
  const data = sheet.getDataRange().getValues();
  
  const validRoles = ['developer', 'operations', 'requester'];
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  // 從後往前檢查，避免刪除行時索引變化
  for (let i = data.length - 1; i >= 1; i--) {
    const email = data[i][0];
    const role = data[i][1];
    
    if (!email || !emailRegex.test(email) || !validRoles.includes(role)) {
      sheet.deleteRow(i + 1);
      console.log(`已刪除無效記錄: ${email}, ${role}`);
    }
  }
  
  // 清除快取
  CacheService.getScriptCache().remove('user_roles_map');
}
```

### 整合其他系統
權限表可以與其他系統整合：
- HR 系統自動同步員工資料
- Active Directory 整合
- 其他身份管理系統

### 定期維護腳本
```javascript
// 設定定期維護觸發器
function setupMaintenanceTrigger() {
  // 每週執行一次維護
  ScriptApp.newTrigger('weeklyMaintenance')
    .timeBased()
    .everyWeeks(1)
    .onWeekDay(ScriptApp.WeekDay.SUNDAY)
    .atHour(2)
    .create();
}

function weeklyMaintenance() {
  // 清理無效記錄
  cleanupInvalidRecords();
  
  // 生成權限報告
  const report = exportPermissionReport();
  
  // 發送報告給管理員（可選）
  // sendReportToAdmins(report);
  
  console.log('週期性維護完成');
}
```

## 聯絡支援

如有權限管理相關問題，請聯絡：
- 系統管理員
- IT 支援團隊
- 專案負責人