/**
 * 核心資料介面和類型定義
 */

/**
 * 需求記錄的資料結構
 */
class RequestRecord {
  constructor(data = {}) {
    this.request_id = data.request_id || '';
    this.dev_id = data.dev_id || '';
    this.status = data.status || CONFIG.STATUS.UNDER_EVALUATION;
    this.requester_email = data.requester_email || '';
    this.requester_name = data.requester_name || '';
    this.requester_unit = data.requester_unit || '';
    this.request_title = data.request_title || '';
    this.request_description = data.request_description || '';
    this.business_justification = data.business_justification || '';
    this.expected_completion = data.expected_completion || '';
    this.priority = data.priority || '';
    this.request_timestamp = data.request_timestamp || new Date();
    this.last_updated = data.last_updated || new Date();
    this.evaluation_notes = data.evaluation_notes || '';
    this.developer_email = data.developer_email || '';
    this.development_notes = data.development_notes || '';
    this.uat_notes = data.uat_notes || '';
    this.deployment_notes = data.deployment_notes || '';
    this.full_form_data = data.full_form_data || '';
  }

  /**
   * 驗證必填欄位
   */
  validate() {
    const errors = [];
    
    if (!this.requester_email) {
      errors.push('申請人 Email 為必填');
    }
    
    if (!this.requester_name) {
      errors.push('申請人姓名為必填');
    }
    
    if (!this.request_title) {
      errors.push('需求標題為必填');
    }
    
    if (!this.request_description) {
      errors.push('需求描述為必填');
    }
    
    return errors;
  }

  /**
   * 轉換為陣列格式（用於寫入 Google Sheets）
   */
  toArray() {
    return [
      this.request_id,
      this.dev_id,
      this.status,
      this.requester_email,
      this.requester_name,
      this.requester_unit,
      this.request_title,
      this.request_description,
      this.business_justification,
      this.expected_completion,
      this.priority,
      this.request_timestamp,
      this.last_updated,
      this.evaluation_notes,
      this.developer_email,
      this.development_notes,
      this.uat_notes,
      this.deployment_notes,
      this.full_form_data
    ];
  }

  /**
   * 從陣列格式建立物件（從 Google Sheets 讀取）
   */
  static fromArray(array) {
    return new RequestRecord({
      request_id: array[0] || '',
      dev_id: array[1] || '',
      status: array[2] || '',
      requester_email: array[3] || '',
      requester_name: array[4] || '',
      requester_unit: array[5] || '',
      request_title: array[6] || '',
      request_description: array[7] || '',
      business_justification: array[8] || '',
      expected_completion: array[9] || '',
      priority: array[10] || '',
      request_timestamp: array[11] || new Date(),
      last_updated: array[12] || new Date(),
      evaluation_notes: array[13] || '',
      developer_email: array[14] || '',
      development_notes: array[15] || '',
      uat_notes: array[16] || '',
      deployment_notes: array[17] || '',
      full_form_data: array[18] || ''
    });
  }
}

/**
 * 使用者角色定義
 */
const USER_ROLES = {
  REQUESTER: 'requester',      // 需求單位
  DEVELOPER: 'developer',      // 開發單位
  OPERATIONS: 'operations'     // 維運單位
};

/**
 * 狀態轉換規則定義
 */
const STATUS_TRANSITIONS = {
  [CONFIG.STATUS.UNDER_EVALUATION]: [
    CONFIG.STATUS.REJECTED,
    CONFIG.STATUS.IN_DEVELOPMENT
  ],
  [CONFIG.STATUS.IN_DEVELOPMENT]: [
    CONFIG.STATUS.DEV_TESTING_COMPLETE
  ],
  [CONFIG.STATUS.DEV_TESTING_COMPLETE]: [
    CONFIG.STATUS.UAT_COMPLETE,
    CONFIG.STATUS.TESTING_FAILED
  ],
  [CONFIG.STATUS.TESTING_FAILED]: [
    CONFIG.STATUS.IN_DEVELOPMENT
  ],
  [CONFIG.STATUS.UAT_COMPLETE]: [
    CONFIG.STATUS.DEPLOYED
  ],
  [CONFIG.STATUS.DEPLOYED]: [
    CONFIG.STATUS.COMPLETE
  ]
};

/**
 * 驗證狀態轉換是否合法
 */
function isValidStatusTransition(currentStatus, newStatus) {
  const allowedTransitions = STATUS_TRANSITIONS[currentStatus];
  return allowedTransitions && allowedTransitions.includes(newStatus);
}

/**
 * 根據狀態判斷使用者是否有權限操作
 */
function hasPermissionForStatus(userRole, status, operation) {
  const permissions = {
    [USER_ROLES.REQUESTER]: {
      [CONFIG.STATUS.DEPLOYED]: ['confirm'],
      [CONFIG.STATUS.DEV_TESTING_COMPLETE]: ['uat']
    },
    [USER_ROLES.DEVELOPER]: {
      [CONFIG.STATUS.UNDER_EVALUATION]: ['evaluate', 'reject', 'approve'],
      [CONFIG.STATUS.IN_DEVELOPMENT]: ['complete_dev_testing'],
      [CONFIG.STATUS.TESTING_FAILED]: ['restart_development']
    },
    [USER_ROLES.OPERATIONS]: {
      [CONFIG.STATUS.UAT_COMPLETE]: ['deploy']
    }
  };
  
  const rolePermissions = permissions[userRole];
  if (!rolePermissions) return false;
  
  const statusPermissions = rolePermissions[status];
  if (!statusPermissions) return false;
  
  return statusPermissions.includes(operation);
}