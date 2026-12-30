/**
 * AES 加解密：当前系统没有配置接口，无密钥时按明文透传。
 */
import CryptoJS from 'crypto-js';

/**
 * AES 配置接口
 */
interface AesConfig {
  enabled: boolean // 是否启用 AES
  key: string // 16字节 HEX 字符串（128bit）
  iv: string // 16字节 HEX 字符串（128bit）
}

const aesConfig = ref<AesConfig>({
  enabled: false,
  key: '',
  iv: ''
});

/**
 * AES Hook
 */
export function useCrypto (autoInit: boolean = true) {
  const setAesConfig = (param) => {
    aesConfig.value.enabled = param.enabled;
    aesConfig.value.key = param.key;
    aesConfig.value.iv = param.iv;
    return aesConfig.value;
  };
  /**
   * 初始化 AES 配置
   * @param url 后端 AES 配置接口
   * @param params 可选查询参数
   */
  const initAesConfig = async ({
    axiosApi,
    params
  } = { axiosApi: undefined, params: {} }): Promise<AesConfig> => {
    let res: { isOpen?: boolean; akey?: string } = {};
    if (axiosApi) {
      res = await axiosApi(params);
    }
    const config = await setAesConfig(
      {
        enabled: Boolean(res.isOpen && res.akey),
        key: res.akey || '',
        iv: aesConfig.value.iv
      }
    );
    console.log('useAes 初始化成功===', config);
    return aesConfig.value;
  };

  /**
   * 加密
   * @param data 原始数据（对象或字符串）
   * @param outputFormat 输出格式 'hex' 或 'base64'
   */
  const encrypt = (data: unknown, outputFormat: 'hex' | 'base64' = 'hex'): string => {
    if (!aesConfig.value?.enabled) {
      return typeof data === 'object' ? JSON.stringify(data) : String(data);
    }

    const plaintext = typeof data === 'object' ? JSON.stringify(data) : String(data);
    const key = CryptoJS.enc.Utf8.parse(aesConfig.value.key); // 普通字符串 key
    const iv = CryptoJS.enc.Utf8.parse(aesConfig.value.iv); // 普通字符串 iv

    const encrypted = CryptoJS.AES.encrypt(plaintext, key, {
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });

    return outputFormat === 'hex'
      ? encrypted.ciphertext.toString(CryptoJS.enc.Hex)
      : encrypted.toString();
  };

  /**
   * 解密
   * @param ciphertext 密文（hex 或 base64）
   * @param inputFormat 输入格式 'hex' 或 'base64'
   */
  const decrypt = <T = any>(ciphertext: string, inputFormat: 'hex' | 'base64' = 'hex'): T | string => {
    if (!aesConfig.value?.enabled) return ciphertext;

    const key = CryptoJS.enc.Utf8.parse(aesConfig.value.key); // 普通字符串 key
    const iv = CryptoJS.enc.Utf8.parse(aesConfig.value.iv); // 普通字符串 iv

    const decrypted = CryptoJS.AES.decrypt(
      inputFormat === 'hex'
        ? { ciphertext: CryptoJS.enc.Hex.parse(ciphertext) }
        : ciphertext,
      key,
      {
        iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      }
    );

    const text = decrypted.toString(CryptoJS.enc.Utf8);

    try {
      return JSON.parse(text) as T;
    } catch {
      return text;
    }
  };

  // 🧩 自动初始化逻辑
  if (autoInit) {
    // 异步自动调用（不阻塞 setup）
    if (!aesConfig.value?.key) {
      initAesConfig().then(() => {
        console.log('[useCrypto] AES 自动初始化完成');
      });
    }
  }

  return {
    aesConfig,
    setAesConfig,
    initAesConfig,
    encrypt,
    decrypt
  };
}
