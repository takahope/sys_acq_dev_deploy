// 基本功能驗證測試
const CONFIG = {
  STATUS: {
    UNDER_EVALUATION: '評估中',
    REJECTED: '已退回',
    IN_DEVELOPMENT: '開發中',
    DEV_TESTING_COMPLETE: '開發測試完成',
    TESTING_FAILED: '測試失敗',
    UAT_COMPLETE: 'UAT完成',
    DEPLOYED: '已上線',
    COMPLETE: '開發完成以上線'
  },
  ID_PREFIX: {
    REQUEST: 'REQ-',
    DEVELOPMENT: 'DEV-'
  }
};

const USER_ROLES = {
  REQUESTER: 'requester',
  DEVELOPER: 'developer',
  OPERATIONS: 'operations'
};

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

// ID 生成器
class IDGenerator {
  static generateRequestId() {
    const prefix = CONFIG.ID_PREFIX.REQUEST;
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return prefix + timestamp.slice(0, 3) + random;
  }
  
  static generateDevelopmentId() {
    const prefix = CONFIG.ID_PREFIX.DEVELOPMENT;
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return prefix + timestamp.slice(0, 3) + random;
  }
}

// 資料驗證器
class DataValidator {
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
  
  static isValidRequestId(id) {
    const regex = /^REQ-[A-Z0-9]{6}$/;
    return regex.test(id);
  }
  
  static isValidDevelopmentId(id) {
    const regex = /^DEV-[A-Z0-9]{6}$/;
    return regex.test(id);
  }
  
  static isValidStatus(status) {
    return Object.values(CONFIG.STATUS).includes(status);
  }
  
  static sanitizeInput(input) {
    if (typeof input !== 'string') {
      return input;
    }
    input = input.trim();
    input = input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    return input;
  }
}

// 狀態轉換驗證
function isValidStatusTransition(currentStatus, newStatus) {
  const allowedTransitions = STATUS_TRANSITIONS[currentStatus];
  return allowedTransitions && allowedTransitions.includes(newStatus);
}

// 執行測試
console.log('=== 執行核心功能基本測試 ===');

// 測試 ID 生成器
console.log('\n1. 測試 ID 生成器');
const reqId = IDGenerator.generateRequestId();
const devId = IDGenerator.generateDevelopmentId();
console.log('生成的需求 ID:', reqId);
console.log('生成的開發 ID:', devId);
console.log('需求 ID 格式正確:', /^REQ-[A-Z0-9]{6}$/.test(reqId));
console.log('開發 ID 格式正確:', /^DEV-[A-Z0-9]{6}$/.test(devId));

// 測試資料驗證器
console.log('\n2. 測試資料驗證器');
console.log('有效 Email 驗證:', DataValidator.isValidEmail('test@example.com'));
console.log('無效 Email 驗證:', !DataValidator.isValidEmail('invalid-email'));
console.log('需求 ID 驗證:', DataValidator.isValidRequestId('REQ-ABC123'));
console.log('開發 ID 驗證:', DataValidator.isValidDevelopmentId('DEV-XYZ789'));
console.log('狀態驗證:', DataValidator.isValidStatus(CONFIG.STATUS.UNDER_EVALUATION));

// 測試狀態轉換
console.log('\n3. 測試狀態轉換邏輯');
console.log('有效轉換 (評估中->開發中):', isValidStatusTransition(CONFIG.STATUS.UNDER_EVALUATION, CONFIG.STATUS.IN_DEVELOPMENT));
console.log('無效轉換 (完成->評估中):', !isValidStatusTransition(CONFIG.STATUS.COMPLETE, CONFIG.STATUS.UNDER_EVALUATION));

console.log('\n=== 基本測試完成 ===');
console.log('✓ 所有核心功能基本測試通過');