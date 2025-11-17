# 系統開發流程電子化 - 管理員操作手冊

## 概覽

本手冊為系統管理員提供日常操作和維護指南，包括角色權限管理、系統監控、故障排除等核心管理任務。

## 角色權限管理

### 存取角色權限管理介面

1. 開啟角色權限 Google Sheet（連結由系統管理員提供）
2. 確認您具有編輯權限
3. 切換到 "Role_Permissions" 工作表

### 管理使用者角色

#### 新增使用者

1. 在 Role_Permissions 工作表中找到空白行
2. 填入以下資訊：
   - **Email**: 使用者的完整電子郵件地址
   - **Role**: 選擇適當的角色（developer, operations, requester）
   - **Description**: 可選的備註說明
3. 儲存變更
4. 權限將在 10 分鐘內生效

**範例：**
```
Email: john.doe@company.com
Role: developer
Description: 前端開發團隊成員
```

#### 修改使用者角色

1. 找到要修改的使用者記錄
2. 直接編輯 Role 欄位
3. 更新 Description 如果需要
4. 儲存變更

#### 刪除使用者

1. 選擇要刪除的使用者記錄行
2. 右鍵選擇「刪除列」
3. 確認刪除
4. 該使用者將在快取過期後回復為預設角色 (requester)

#### 批次管理

對於大量使用者變更：

1. 匯出現有資料：
   - 選擇所有資料
   - 檔案 → 下載 → CSV 格式

2. 編輯 CSV 檔案：
   - 使用 Excel 或其他試算表軟體
   - 進行批次修改

3. 匯入更新資料：
   - 清空工作表內容（保留標題行）
   - 複製貼上更新後的資料

### 角色類型說明

| 角色 | 權限範圍 | 適用對象 |
|------|----------|----------|
| **developer** | 開發相關功能存取 | 開發團隊成員 |
| **operations** | 營運管理功能存取 | 營運團隊、專案經理 |
| **requester** | 基本申請功能（預設） | 一般使用者 |

## 系統監控

### 檢查系統狀態

定期執行以下檢查：

```javascript
// 在 Google Apps Script 編輯器中執行

// 1. 檢查角色權限系統狀態
testScriptPropertiesConfig();

// 2. 檢查資料庫連線
checkDatabaseConnection();

// 3. 檢查系統效能
MonitoringLogger.getPerformanceMetrics();

// 4. 檢查最近錯誤
MonitoringLogger.getRecentErrors(24); // 最近24小時
```

### 監控指標

#### 關鍵指標

- **角色權限快取命中率**: 應 > 95%
- **平均回應時間**: 應 < 2 秒
- **錯誤率**: 應 < 1%
- **使用者活躍度**: 每日活躍使用者數

#### 檢查方式

```javascript
// 取得系統統計資料
const stats = {
  cacheHitRate: MonitoringLogger.getCacheHitRate(),
  averageResponseTime: MonitoringLogger.getAverageResponseTime(),
  errorRate: MonitoringLogger.getErrorRate(),
  activeUsers: MonitoringLogger.getDailyActiveUsers()
};

console.log(stats);
```

## 資料管理

### 資料備份

#### 自動備份

系統會自動備份關鍵資料，但建議定期手動備份：

```javascript
// 執行完整資料備份
performFullBackup();

// 備份角色權限設定
backupRolePermissions();
```

#### 手動備份

1. **Google Sheets 資料**：
   - 開啟主要資料庫 Google Sheet
   - 檔案 → 建立副本
   - 重新命名為 "備份_YYYY-MM-DD"

2. **角色權限資料**：
   - 開啟角色權限 Google Sheet
   - 檔案 → 下載 → CSV 格式
   - 儲存到安全位置

### 資料清理

定期清理過期或無效資料：

```javascript
// 清理過期的快取資料
cleanupExpiredCache();

// 清理舊的日誌記錄（保留最近30天）
cleanupOldLogs(30);

// 驗證資料完整性
validateDataIntegrity();
```

## 使用者支援

### 常見使用者問題

#### 1. 使用者無法存取特定功能

**診斷步驟：**
1. 確認使用者 Email 是否正確
2. 檢查角色權限 Google Sheet 中的記錄
3. 驗證角色設定是否正確
4. 檢查快取是否已更新

**解決方案：**
```javascript
// 檢查特定使用者的角色
const userRole = AuthManager.getUserRole('user@company.com');
console.log(`使用者角色: ${userRole}`);

// 強制更新快取
CacheService.getScriptCache().remove('user_roles_map');
```

#### 2. 權限變更沒有立即生效

**原因：** 系統使用快取機制，變更需要時間生效

**解決方案：**
- 等待 10 分鐘讓快取自動過期
- 或手動清除快取：
```javascript
CacheService.getScriptCache().remove('user_roles_map');
```

#### 3. 系統回應緩慢

**診斷步驟：**
1. 檢查系統負載
2. 檢查 Google Sheets API 配額使用情況
3. 檢查快取命中率

**解決方案：**
```javascript
// 檢查效能指標
const performance = MonitoringLogger.getPerformanceMetrics();
console.log(performance);

// 最佳化快取設定
optimizeCacheSettings();
```

### 建立支援票證

當遇到複雜問題時：

1. 收集問題資訊：
   - 使用者 Email
   - 問題發生時間
   - 錯誤訊息（如有）
   - 重現步驟

2. 檢查系統日誌：
```javascript
const logs = MonitoringLogger.getRecentLogs(100);
// 搜尋相關錯誤訊息
```

3. 記錄問題詳情並提交給技術團隊

## 安全性管理

### 存取控制檢查

定期檢查系統存取權限：

#### Google Sheet 權限稽核

1. 開啟角色權限 Google Sheet
2. 點選「共用」檢查存取清單
3. 移除不再需要存取權限的使用者
4. 確認權限等級適當

#### 應用程式權限檢查

```javascript
// 檢查 OAuth 權限狀態
checkOAuthPermissions();

// 檢查 API 配額使用情況
checkAPIQuotaUsage();
```

### 安全性最佳實務

1. **定期權限檢視**：
   - 每月檢查角色權限設定
   - 移除離職員工的存取權限
   - 確認角色分配符合職責

2. **監控異常活動**：
   - 檢查異常的 API 呼叫
   - 監控大量資料存取
   - 注意權限提升請求

3. **資料保護**：
   - 定期備份重要資料
   - 使用 Google Workspace 的稽核日誌
   - 建立資料復原程序

## 系統維護

### 定期維護任務

#### 每日任務

- 檢查系統錯誤日誌
- 監控系統效能指標
- 確認備份作業正常

#### 每週任務

- 檢查角色權限設定
- 清理過期快取資料
- 檢視使用者活動報告

#### 每月任務

- 完整系統健康檢查
- 權限稽核和清理
- 效能最佳化檢討

### 維護腳本

```javascript
// 每日維護腳本
function dailyMaintenance() {
  checkSystemHealth();
  cleanupExpiredCache();
  generateDailyReport();
}

// 每週維護腳本
function weeklyMaintenance() {
  auditUserPermissions();
  optimizePerformance();
  generateWeeklyReport();
}

// 每月維護腳本
function monthlyMaintenance() {
  performFullSystemCheck();
  cleanupOldData();
  generateMonthlyReport();
}
```

## 緊急應變程序

### 系統無法存取

1. **檢查 Google Apps Script 狀態**
2. **檢查 Google Sheets API 狀態**
3. **檢查網路連線**
4. **聯絡技術支援**

### 資料遺失或損壞

1. **停止所有寫入操作**
2. **評估損壞範圍**
3. **從最近備份復原**
4. **驗證資料完整性**
5. **重新啟動服務**

### 安全性事件

1. **立即變更相關密碼**
2. **檢查存取日誌**
3. **移除可疑的存取權限**
4. **通知相關人員**
5. **進行安全性稽核**

## 聯絡資訊

### 技術支援

- **系統管理員**: [管理員聯絡方式]
- **開發團隊**: [開發團隊聯絡方式]
- **IT 支援**: [IT支援聯絡方式]

### 緊急聯絡

- **24小時技術支援**: [緊急聯絡方式]
- **系統負責人**: [負責人聯絡方式]

## 附錄

### 常用指令參考

```javascript
// 系統狀態檢查
testScriptPropertiesConfig()
checkDatabaseConnection()
MonitoringLogger.getSystemStatus()

// 使用者管理
AuthManager.getUserRole('email@company.com')
listAllUserRoles()
validateUserPermissions()

// 快取管理
CacheService.getScriptCache().remove('user_roles_map')
getCacheStatistics()
optimizeCacheSettings()

// 資料管理
performFullBackup()
validateDataIntegrity()
cleanupOldData()
```

### 錯誤代碼參考

| 錯誤代碼 | 說明 | 解決方案 |
|----------|------|----------|
| AUTH_001 | ROLE_SHEET_ID 未設定 | 執行 setupCompleteRolePermissionSystem() |
| AUTH_002 | 無法存取角色權限 Sheet | 檢查 Sheet ID 和權限 |
| AUTH_003 | 角色值無效 | 檢查 Role 欄位值 |
| CACHE_001 | 快取服務無法使用 | 重新啟動應用程式 |
| DB_001 | 資料庫連線失敗 | 檢查 SPREADSHEET_ID 設定 |

---

**版本**: 1.0  
**最後更新**: 2024年8月  
**維護者**: 系統管理團隊