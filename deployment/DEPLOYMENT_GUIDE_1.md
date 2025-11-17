# 系統開發流程電子化 - 部署指南

## 任務 5.2 實作完成狀態

✅ **已完成的功能：**
- 表單資料接收和處理函數 (`submitDevelopmentRequest`)
- 需求ID生成和資料儲存 (`generateRequestId`, `prepareDevelopmentRequestData`)
- 提交成功的回應機制 (標準化回應格式)
- 完整的資料驗證 (`validateDevelopmentRequestData`)
- 通知機制 (`sendRequestSubmissionNotification`)
- 錯誤處理和日誌記錄

## 部署前準備

### 1. 建立 Google Sheets 資料庫

1. 建立新的 Google Sheets 文件
2. 複製 Spreadsheet ID（從URL中取得）
3. 在 `src/Code.gs` 中設定 `CONFIG.SPREADSHEET_ID`

### 2. 設定 Google Apps Script 專案

1. 前往 [Google Apps Script](https://script.google.com)
2. 建立新專案
3. 上傳所有 `.gs` 檔案到專案中
4. 上傳所有 `.html` 檔案到專案中
5. 上傳 `.js` 和 `.css` 檔案到專案中

### 3. 設定角色權限管理系統

**重要：** 系統已從 Script Properties 的 JSON 權限管理遷移至 Google Sheet 管理。

#### 3.1 自動設定角色權限 Google Sheet（推薦）

在 Google Apps Script 編輯器中執行以下函數：

```javascript
setupCompleteRolePermissionSystem();
```

此函數將會：
- 建立新的角色權限管理 Google Sheet
- 設定 Role_Permissions 工作表結構（Email、Role、Description 欄位）
- 在 Script Properties 中自動配置 ROLE_SHEET_ID
- 建立測試資料以驗證基本功能
- 驗證所有設定是否正確

**執行完成後請記錄：**
- Google Sheet ID 和連結
- 確保相關管理員具有編輯權限

#### 3.2 驗證角色權限設定

執行以下函數驗證設定：

```javascript
// 驗證 Script Properties 設定
testScriptPropertiesConfig();

// 測試角色權限讀取功能
AuthManager.getUserRole('test@company.com');
```

#### 3.3 設定管理員權限

1. 開啟建立的角色權限 Google Sheet
2. 點選右上角「共用」按鈕
3. 新增需要管理權限的使用者：
   - **編輯者**: 可以修改權限設定
   - **檢視者**: 只能查看權限設定

### 4. 設定 API 權限和觸發器

1. 授權必要的 Google API 權限：
   - Google Sheets API
   - Gmail API（用於發送通知）
   - Google Drive API

2. 設定 Web 應用程式：
   - 執行身分：我
   - 存取權限：任何人

## 測試步驟

### 1. 執行基本測試

在 Google Apps Script 編輯器中執行以下函數：

```javascript
// 1. 初始化系統
initializeSystem()

// 2. 設定角色權限系統
setupCompleteRolePermissionSystem()

// 3. 驗證角色權限功能
testScriptPropertiesConfig()

// 4. 執行完整測試
runCompleteBackendTest()

// 5. 檢查部署準備狀態
checkDeploymentReadiness()
```

### 2. 測試需求提交流程

1. 開啟 Web 應用程式 URL
2. 填寫開發需求申請表單
3. 提交表單並檢查：
   - 是否收到成功訊息和需求ID
   - Google Sheets 中是否有新記錄
   - 是否收到確認郵件

### 3. 驗證資料完整性

執行以下檢查：
- 需求ID格式正確 (REQ-XXXXXX)
- 狀態設定為「評估中」
- 所有表單資料正確儲存
- 時間戳記正確記錄

## 功能驗證清單

### ✅ 表單資料接收和處理
- [x] 接收前端表單資料
- [x] 驗證必填欄位
- [x] 驗證資料格式（Email、日期等）
- [x] 驗證業務邏輯（日期順序、字數限制等）
- [x] 清理和標準化輸入資料

### ✅ 需求ID生成和資料儲存
- [x] 生成唯一的需求ID (REQ-XXXXXX格式)
- [x] 檢查ID唯一性
- [x] 建立 RequestRecord 物件
- [x] 儲存到 Google Sheets
- [x] 設定初始狀態為「評估中」
- [x] 記錄時間戳記

### ✅ 提交成功的回應機制
- [x] 標準化回應格式
- [x] 包含需求ID
- [x] 包含狀態資訊
- [x] 包含提交時間
- [x] 友善的成功訊息

### ✅ 額外功能
- [x] 使用者權限驗證
- [x] 錯誤處理和日誌記錄
- [x] 通知機制（郵件通知）
- [x] 完整的測試套件

## 需求對應

此實作滿足以下需求：

**需求 1.3**: ✅ 表單提交時生成唯一 Request ID (format: REQ-XXXXXX)
**需求 1.4**: ✅ 表單提交時儲存所有表單資料、申請人email和時間戳記到 Google Sheets
**需求 1.5**: ✅ 表單提交時設定狀態為「Under Evaluation」
**需求 1.6**: ✅ 提交成功時顯示生成的 Request ID 給使用者

## 後續步驟

任務 5.2 已完成，可以繼續執行下一個任務：
- 任務 6.1: 建立待評估需求儀表板
- 任務 6.2: 實作需求評估處理
- 任務 6.3: 實作開發測試記錄功能

## 故障排除

### 常見問題

1. **SPREADSHEET_ID 未設定**
   - 確保在 `CONFIG.SPREADSHEET_ID` 中設定正確的 Google Sheets ID

2. **角色權限系統問題**
   - **ROLE_SHEET_ID 未設定或無效**
     - 檢查 Script Properties 中是否有 ROLE_SHEET_ID
     - 執行 `testScriptPropertiesConfig()` 驗證設定
     - 重新執行 `setupCompleteRolePermissionSystem()` 如果需要
   
   - **使用者角色顯示為 requester**
     - 檢查角色權限 Google Sheet 中是否有該使用者記錄
     - 驗證 Email 格式是否正確
     - 確認 Role 值是否為有效值 (developer, operations, requester)
     - 等待快取過期（約10分鐘）或重新啟動應用程式
   
   - **無法存取角色權限 Google Sheet**
     - 確認 Google Sheet 存在且可存取
     - 檢查 Google Apps Script 的 OAuth 權限
     - 驗證 ROLE_SHEET_ID 是否正確

3. **API 權限錯誤**
   - 確保已授權所有必要的 Google API 權限
   - 檢查 Google Sheets 的共享權限
   - 重新授權應用程式如果需要

4. **通知郵件發送失敗**
   - 檢查 Gmail API 權限
   - 確認發送者有權限發送郵件

5. **資料驗證失敗**
   - 檢查表單資料格式
   - 確認所有必填欄位都有值

### 日誌檢查

在 Google Apps Script 編輯器中查看執行記錄：
1. 點選「執行」→「查看執行記錄」
2. 檢查錯誤訊息和警告
3. 確認所有步驟都成功執行

## 聯絡資訊

如有問題，請檢查：
1. Google Apps Script 執行記錄
2. Google Sheets 資料是否正確建立
3. 權限設定是否完整