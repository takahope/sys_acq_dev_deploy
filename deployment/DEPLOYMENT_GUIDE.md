# 系統開發流程電子化 - 部署指南

## 概覽

本指南說明如何部署系統開發流程電子化應用程式到 Google Apps Script 環境。

## 前置需求

1. Google Workspace 帳號
2. Google Apps Script 專案存取權限
3. Google Sheets API 權限
4. Gmail API 權限 (用於通知功能)

## 部署步驟

### 1. 環境準備

#### 1.1 建立 Google Apps Script 專案
1. 前往 [Google Apps Script](https://script.google.com)
2. 點選「新專案」
3. 將專案重新命名為「系統開發流程電子化」

#### 1.2 設定 OAuth 權限
在 `appsscript.json` 中確認以下權限：
```json
{
  "oauthScopes": [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/script.scriptapp", 
    "https://www.googleapis.com/auth/gmail.send"
  ]
}
```

### 2. 程式碼部署

#### 2.1 上傳所有原始碼檔案
將以下檔案上傳到 Google Apps Script 專案：

**核心檔案：**
- `src/Code.gs` - 主要應用程式邏輯
- `src/AuthModule.gs` - 認證模組
- `src/SheetsWrapper.gs` - 資料存取層
- `src/Utils.gs` - 工具函數
- 其他 `src/*.gs` 檔案

**HTML 檔案：**
- `src/index.html` - 主頁面
- `src/*.html` - 其他介面檔案

**部署檔案：**
- `deployment/deploy.js`
- `deployment/config.js`
- `deployment/database_init.js`

#### 2.2 設定部署環境
```javascript
// 在 Google Apps Script 編輯器中執行
setDeploymentEnvironment('production'); // 或 'development', 'staging'
```

### 3. 資料庫初始化

#### 3.1 執行資料庫初始化
```javascript
// 在 Google Apps Script 編輯器中執行
initializeDatabase();
```

這將會：
- 建立新的 Google Sheets 資料庫（如果不存在）
- 建立必要的工作表結構
- 設定資料驗證規則
- 建立初始資料

#### 3.2 建立角色權限管理 Google Sheet
```javascript
// 在 Google Apps Script 編輯器中執行
setupCompleteRolePermissionSystem();
```

這將會：
- 建立新的角色權限管理 Google Sheet
- 設定 Role_Permissions 工作表結構（Email、Role、Description 欄位）
- 在 Script Properties 中自動配置 ROLE_SHEET_ID
- 建立測試資料以驗證基本功能
- 驗證所有設定是否正確

**重要：** 執行完成後，請記錄產生的 Google Sheet ID 和連結，並確保相關管理員具有編輯權限。

#### 3.3 記錄 Spreadsheet ID
初始化完成後，記錄產生的 Spreadsheet ID 並更新環境設定。

### 4. Web 應用程式部署

#### 4.1 部署為 Web 應用程式
1. 在 Google Apps Script 編輯器中，點選「部署」→「新增部署作業」
2. 選擇類型：「Web 應用程式」
3. 設定：
   - 說明：「系統開發流程電子化 v1.0」
   - 執行身分：「我」
   - 存取權限：「任何人」（或根據需求調整）
4. 點選「部署」

#### 4.2 記錄 Web 應用程式 URL
部署完成後，記錄產生的 Web 應用程式 URL。

### 5. 環境設定

#### 5.1 設定環境變數
```javascript
// 更新部署設定
const config = {
  spreadsheetId: 'YOUR_ACTUAL_SPREADSHEET_ID',
  webAppUrl: 'YOUR_ACTUAL_WEBAPP_URL',
  logLevel: 'INFO',
  enableTestMode: false
};

CONFIG.setEnvironmentVariables(config);
```

#### 5.2 驗證角色權限設定
```javascript
// 驗證角色權限 Google Sheet 設定
testScriptPropertiesConfig();
```

確認：
- ROLE_SHEET_ID 已正確設定在 Script Properties 中
- 角色權限 Google Sheet 可以正常存取
- Role_Permissions 工作表結構正確

#### 5.3 驗證設定
```javascript
// 驗證所有設定是否正確
const validation = CONFIG.validateConfig();
console.log(validation);
```

### 6. 部署驗證

#### 6.1 執行部署前檢查
```javascript
const checks = preDeploymentCheck();
console.log(checks);
```

#### 6.2 執行完整部署
```javascript
deploy();
```

#### 6.3 驗證資料庫結構
```javascript
const dbValidation = validateDatabase();
console.log(dbValidation);
```

## 環境管理

### 開發環境
```javascript
setDeploymentEnvironment('development');
```
- 啟用測試模式
- 詳細日誌記錄
- 使用開發用 Spreadsheet

### 測試環境
```javascript
setDeploymentEnvironment('staging');
```
- 啟用測試模式
- 一般日誌記錄
- 使用測試用 Spreadsheet

### 生產環境
```javascript
setDeploymentEnvironment('production');
```
- 關閉測試模式
- 僅記錄錯誤
- 使用正式 Spreadsheet

## 故障排除

### 常見問題

#### 1. 權限錯誤
**問題：** 無法存取 Google Sheets
**解決方案：**
- 確認 OAuth 權限設定正確
- 重新授權應用程式
- 檢查 Spreadsheet 分享權限

#### 2. 函數未定義錯誤
**問題：** 執行時出現函數未定義
**解決方案：**
- 確認所有 .gs 檔案都已上傳
- 檢查函數名稱拼寫
- 重新載入專案

#### 3. 資料庫連線失敗
**問題：** 無法連接到 Google Sheets
**解決方案：**
- 檢查 SPREADSHEET_ID 設定
- 確認 Spreadsheet 存在且可存取
- 驗證網路連線

### 日誌檢查

檢查系統日誌：
```javascript
// 查看最近的系統日誌
const logs = MonitoringLogger.getRecentLogs(50);
console.log(logs);
```

### 回滾程序

如果部署出現問題：
```javascript
rollback();
```

## 維護作業

### 定期備份
建議設定定期備份：
```javascript
// 可以設定觸發器定期執行
function scheduledBackup() {
  // 實作備份邏輯
}
```

### 效能監控
定期檢查系統效能：
```javascript
// 檢查系統效能指標
const performance = MonitoringLogger.getPerformanceMetrics();
console.log(performance);
```

### 更新程序
1. 在開發環境測試新版本
2. 部署到測試環境驗證
3. 備份生產環境資料
4. 部署到生產環境
5. 驗證功能正常運作

## 聯絡資訊

如有部署相關問題，請聯絡系統管理員。