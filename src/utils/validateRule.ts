/**
 * 统一表单校验规则
 *
 * 命名规则：validate + [字段名] + Rule
 * 示例：validateEmailRule、validateUsernameRule、validatePasswordRule、validatePhoneRule
 *
 * 用法：直接作为 Arco Design Form rules 的 validator
 *
 * 示例：
 * { validator: validateEmailRule }
 * { validator: validateUsernameRule }
 */

/**
 * 邮箱校验（选填）
 * 格式：xxx@xxx.xxx
 */
export const validateEmailRule = (value: string, callback: (error?: string) => void) => {
  if (!value) return callback();
  const reg = /^[\w.-]+@[\w.-]+\.\w+$/;
  if (!reg.test(value)) {
    const errorMessage = '请输入正确格式的邮箱';
    callback(errorMessage);
  } else {
    callback();
  }
};

/**
 * 账号校验（必填）
 * 格式：1-20 位字母、数字或下划线
 */
export const validateUsernameRule = (value: string, callback: (error?: string) => void) => {
  const reg = /^[a-zA-Z0-9_]{1,20}$/;
  if (!value) {
    const errorMessage = '请输入账号';
    callback(errorMessage);
  } else if (!reg.test(value)) {
    const errorMessage = '账号 1-20 位，仅支持字母、数字、下划线';
    callback(errorMessage);
  } else {
    callback();
  }
};

/**
 * 密码校验（必填）
 * 格式：6-20 位，必须同时包含数字和字母，不能包含汉字和空格
 */
export const validatePasswordRule = (value: string, callback: (error?: string) => void) => {
  const reg = /^(?=.*\d)(?=.*[a-zA-Z])(?!.*[\u4e00-\u9fa5\s]).{6,20}$/;
  const chineseReg = /[\u4e00-\u9fa5]/;
  if (!value) {
    const errorMessage = '请输入密码';
    callback(errorMessage);
  } else if (chineseReg.test(value)) {
    const errorMessage = '密码不能存在汉字';
    callback(errorMessage);
  } else if (!reg.test(value)) {
    const errorMessage = '密码 6-20 位，必须同时包含数字和字母，不能包含空格';
    callback(errorMessage);
  } else {
    callback();
  }
};

/**
 * 手机号校验（必填）
 * 格式：11 位数字
 */
export const validatePhoneRule = (value: string, callback: (error?: string) => void) => {
  const reg = /^\d{11}$/;
  if (!value) {
    const errorMessage = '请输入手机号';
    callback(errorMessage);
  } else if (!reg.test(value)) {
    const errorMessage = '请输入11位手机号';
    callback(errorMessage);
  } else {
    callback();
  }
};

/**
 * URL 校验（必填）
 * 格式：必须以 http:// 或 https:// 开头
 */
export const validateUrlRule = (value: string, callback: (error?: string) => void) => {
  if (!value) {
    const errorMessage = '请输入接口 URL';
    callback(errorMessage);
  } else if (!/^https?:\/\//.test(value)) {
    const errorMessage = '必须以 http:// 或 https:// 开头';
    callback(errorMessage);
  } else {
    callback();
  }
};

/**
 * 域名校验（选填）
 * 格式：不含协议，例如 baidu.com
 */
export const validateDomainRule = (value: string | undefined, callback: (error?: string) => void) => {
  const text = String(value || '').trim();
  const reg = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  if (!text) {
    callback();
  } else if (/^https?:\/\//.test(text)) {
    const errorMessage = '域名不需要填写 http:// 或 https://';
    callback(errorMessage);
  } else if (!reg.test(text)) {
    const errorMessage = '请输入正确格式的域名，如 yinglib.com';
    callback(errorMessage);
  } else {
    callback();
  }
};

/**
 * 菜单/权限 code 校验（必填）
 * 格式：必须以字母开头，仅含字母、数字、下划线
 */
export const validateCodeRule = (value: string, callback: (error?: string) => void) => {
  if (!value) {
    const errorMessage = '请输入 code';
    callback(errorMessage);
  } else if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(value)) {
    const errorMessage = 'code 必须以字母开头，仅含字母 / 数字 / 下划线';
    callback(errorMessage);
  } else {
    callback();
  }
};

/** 名称、地址、介绍共用字符集：中文、字母、数字、空白与常用标点 */
const COMMON_TEXT_PATTERN = /^[\u4e00-\u9fa5A-Za-z0-9\s.,，。！？!?、:：;；'"“”‘’()（）【】<>《》\-_/\\&@#%+*=~·]+$/;

/** 客服电话仅允许数字和连字符 */
const SERVICE_PHONE_PATTERN = /^[0-9-]+$/;

/** 经纬度只接受数字和一个小数点 */
const COORDINATE_PATTERN = /^\d+(\.\d+)?$/;

/**
 * 通用文本校验（必填/选填）
 * 格式：中文、字母、数字、空白与常用标点
 */
export const validateCommonTextRule = (label: string, maxLength: number, requiredMessage?: string) =>
  (value: string | undefined, callback: (error?: string) => void) => {
    const text = String(value || '').trim();
    if (!text) {
      return callback(requiredMessage);
    }
    if (text.length > maxLength || !COMMON_TEXT_PATTERN.test(text)) {
      const errorMessage = `${label}支持 1-${maxLength} 字符，可输入字母、数字、中文、常用符号`;
      return callback(errorMessage);
    }
    return callback();
  };

/**
 * 客服电话校验（选填）
 * 格式：1-20 位数字或连字符
 */
export const validateServicePhoneRule = (value: string | undefined, callback: (error?: string) => void) => {
  const text = String(value || '').trim();
  if (!text) {
    return callback();
  }
  if (text.length > 20 || !SERVICE_PHONE_PATTERN.test(text)) {
    const errorMessage = '客服电话仅支持数字、连字符，1-20字符';
    return callback(errorMessage);
  }
  return callback();
};

/**
 * 经纬度校验（必填）
 * 格式：1-20 位数字或一个小数点
 */
export const validateCoordinateRule = (label: string, requiredMessage: string) =>
  (value: string | number | undefined, callback: (error?: string) => void) => {
    const text = value == null ? '' : String(value).trim();
    if (!text) {
      return callback(requiredMessage);
    }
    if (text.length > 20 || !COORDINATE_PATTERN.test(text)) {
      const errorMessage = `${label}仅支持数字和小数点，1-20字符`;
      return callback(errorMessage);
    }
    return callback();
  };

/**
 * 纳税人识别号校验（选填）
 * 默认格式：15 位、18 位或 20 位；18 位按统一社会信用代码校验码校验
 * 传入 options.lengthRange 时：按指定长度区间 + 字母数字校验（用于供应商 15–20 位税号）
 */
export const validateTaxpayerIdRule = (
  value: string | undefined,
  callback: (error?: string) => void,
  options?: { lengthRange?: [number, number] }
) => {
  /** 规范化：去除半角/全角空格，并统一转为大写后参与校验 */
  const text = String(value || '').replace(/[\s\u3000]/g, '').toUpperCase();
  const range = options?.lengthRange;

  /** 错误提示：长度错误独立提示，其余编码/结构/校验码错误使用统一提示 */
  const taxpayerIdLengthMessage = range ? `请输入${range[0]}-${range[1]}位纳税人识别号` : '请输入15位、18位或20位纳税人识别号';
  const taxpayerIdCheckMessage = '纳税人识别号编码校验未通过，请核对后重试';

  /** 18 位统一社会信用代码字符表：字符值按下标取值，排除 I、O、S、V、Z */
  const socialCreditCodeCharset = '0123456789ABCDEFGHJKLMNPQRTUWXY';

  /** 18 位统一社会信用代码前 17 位校验权重 */
  const socialCreditCodeWeights = [1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28];

  /** 15 位、20 位历史税号：本地只校验数字和大写英文字母 */
  const historyTaxpayerIdRegExp = /^[0-9A-Z]+$/;

  /** 18 位结构：登记管理部门、机构类别、行政区划码、主体标识码、校验码 */
  const socialCreditCodeRegExp = /^[159Y][1239][0-9ABCDEFGHJKLMNPQRTUWXY]{16}$/;

  /** 选填场景：空值交给 required 规则决定是否拦截 */
  if (!text) {
    return callback();
  }

  /** 区间模式：长度区间内校验字母数字即可，不做 18 位信用代码结构限制 */
  if (range) {
    if (text.length < range[0] || text.length > range[1]) {
      return callback(taxpayerIdLengthMessage);
    }
    if (!historyTaxpayerIdRegExp.test(text)) {
      return callback(taxpayerIdCheckMessage);
    }
    return callback();
  }

  /** 长度校验：仅接受 15 位、18 位、20 位 */
  if (![15, 18, 20].includes(text.length)) {
    return callback(taxpayerIdLengthMessage);
  }

  /** 历史税号校验：15 位、20 位只校验字符集，不判断税务登记状态 */
  if (text.length !== 18) {
    if (!historyTaxpayerIdRegExp.test(text)) {
      return callback(taxpayerIdCheckMessage);
    }
    return callback();
  }

  /** 18 位统一社会信用代码：先校验结构和字符集 */
  if (!socialCreditCodeRegExp.test(text)) {
    return callback(taxpayerIdCheckMessage);
  }

  /** 18 位统一社会信用代码：按权重计算第 18 位校验码 */
  const sum = socialCreditCodeWeights.reduce((total, weight, index) => {
    const charValue = socialCreditCodeCharset.indexOf(text[index]!);
    return total + charValue * weight;
  }, 0);
  const checkCodeValue = (31 - (sum % 31)) % 31;
  if (socialCreditCodeCharset[checkCodeValue] !== text[17]) {
    return callback(taxpayerIdCheckMessage);
  }

  return callback();
};

export default {
  validateEmailRule,
  validateUsernameRule,
  validatePasswordRule,
  validatePhoneRule,
  validateUrlRule,
  validateDomainRule,
  validateCodeRule,
  validateCommonTextRule,
  validateServicePhoneRule,
  validateCoordinateRule,
  validateTaxpayerIdRule
};
