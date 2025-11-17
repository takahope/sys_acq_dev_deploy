# 系統開發流程電子化

這是一個基於 Google Apps Script 的系統開發流程管理應用程式，用於將傳統的紙本流程電子化。

## 專案結構

```
├── src/
│   ├── Code.gs              # 主程式入口點
│   ├── DataTypes.gs         # 資料類型和介面定義
│   ├── SheetsWrapper.gs     # Google Sheets API 包裝器
│   ├── Utils.gs             # 工具函數和初始化功能
│   └── index.html           # 主頁面 HTML 模板
├── appsscript.json          # Google Apps Script 專案設定
└── README.md                # 專案說明文件
```

## 核心元件

### 1. 資料模型 (DataTypes.gs)
- `RequestRecord`: 需求記錄的資料結構
- `USER_ROLES`: 使用者角色定義
- `STATUS_TRANSITIONS`: 狀態轉換規則
- 權限驗證函數

### 2. 資料存取層 (SheetsWrapper.gs)
- `SheetsWrapper`: Google Sheets API 包裝器類別
- 提供 CRUD 操作的基礎功能
- 包含重試機制和錯誤處理
- 自動建立和設定工作表

### 3. 工具函數 (Utils.gs)
- `IDGenerator`: 唯一 ID 生成器
- `UserRoleManager`: 使用者角色管理
- `DataValidator`: 資料驗證工具
- 系統初始化函數

### 4. 前端介面 (index.html)
- 響應式設計的主頁面
- 基於 Bootstrap 5 的 UI 框架
- 角色導向的功能選單
- 系統統計資訊顯示

## 部署前設定

1. **建立 Google Sheets 資料庫**
   - 建立新的 Google Sheets 檔案
   - 複製 Spreadsheet ID
   - 在 `Code.gs` 中設定 `CONFIG.SPREADSHEET_ID`

2. **設定權限**
   - 確保 Google Apps Script 專案有適當的 OAuth 權限
   - 設定 Web 應用程式的存取權限

3. **初始化系統**
   - 執行 `initializeSystem()` 函數
   - 執行 `testSystemBasics()` 進行基本功能測試

## 資料庫結構

### 需求總表 (Master_Requests)
| 欄位 | 類型 | 說明 |
|------|------|------|
| request_id | Text | 需求ID (REQ-XXXXXX) |
| dev_id | Text | 開發ID (DEV-XXXXXX) |
| status | Text | 狀態值 |
| requester_email | Text | 申請人Email |
| requester_name | Text | 申請人姓名 |
| requester_unit | Text | 申請單位 |
| request_title | Text | 需求標題 |
| request_description | Text | 需求描述 |
| business_justification | Text | 業務需求說明 |
| expected_completion | Text | 預期完成時間 |
| priority | Text | 優先順序 |
| request_timestamp | Timestamp | 申請時間 |
| last_updated | Timestamp | 最後更新時間 |
| evaluation_notes | Text | 評估備註 |
| developer_email | Text | 開發人員Email |
| development_notes | Text | 開發備註 |
| uat_notes | Text | UAT備註 |
| deployment_notes | Text | 部署備註 |

## 狀態流程

```
評估中 → 已退回 (結束)
評估中 → 開發中 → 開發測試完成 → UAT完成 → 已上線 → 開發完成以上線 (結束)
                    ↓
                測試失敗 → 開發中 (重新開發)
```

## 使用者角色

- **需求單位 (REQUESTER)**: 提交需求、進行 UAT、最終確認
- **開發單位 (DEVELOPER)**: 評估需求、開發實作、測試記錄
- **維運單位 (OPERATIONS)**: 系統部署、上線作業

## 測試

執行以下函數進行系統測試：
- `testSystemBasics()`: 測試基本功能
- `initializeSystem()`: 初始化系統

## 注意事項

1. 部署前請確保設定正確的 Spreadsheet ID
2. 使用者角色判斷邏輯需要根據實際組織結構調整
3. 建議在測試環境中先進行完整測試
4. 定期備份 Google Sheets 資料