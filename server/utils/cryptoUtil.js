const CryptoJS = require('crypto-js');
const dotenv = require('dotenv');

dotenv.config();

// 加密配置
const CRYPTO_KEY = process.env.CRYPTO_KEY || 'defaultKey123';
const CRYPTO_IV = process.env.CRYPTO_IV || '1234567890abcdef';

// 确保密钥长度为32位（AES-256）
const key = CryptoJS.enc.Utf8.parse(CRYPTO_KEY.padEnd(32, '0').substring(0, 32));
// 确保IV长度为16位
const iv = CryptoJS.enc.Utf8.parse(CRYPTO_IV.padEnd(16, '0').substring(0, 16));

/**
 * AES-256-CBC加密
 * @param {string|object} data - 要加密的数据
 * @returns {string} 加密后的字符串
 */
const encrypt = (data) => {
  try {
    // 如果是对象，先转换为JSON字符串
    const dataStr = typeof data === 'object' ? JSON.stringify(data) : String(data);
    // 加密
    const encrypted = CryptoJS.AES.encrypt(dataStr, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    // 返回base64编码的密文
    return encrypted.toString();
  } catch (error) {
    console.error('加密失败:', error);
    throw new Error('加密失败');
  }
};

/**
 * AES-256-CBC解密
 * @param {string} encryptedData - 加密的数据
 * @returns {string|object} 解密后的数据
 */
const decrypt = (encryptedData) => {
  try {
    // 解密
    const decrypted = CryptoJS.AES.decrypt(encryptedData, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    // 转换为UTF8字符串
    const decryptedStr = decrypted.toString(CryptoJS.enc.Utf8);
    
    // 尝试解析为JSON对象
    try {
      return JSON.parse(decryptedStr);
    } catch {
      // 如果不是JSON，返回原始字符串
      return decryptedStr;
    }
  } catch (error) {
    console.error('解密失败:', error);
    throw new Error('解密失败');
  }
};

/**
 * 生成数据签名
 * @param {object} data - 要签名的数据
 * @returns {string} 签名
 */
const generateSignature = (data) => {
  try {
    const dataStr = typeof data === 'object' ? JSON.stringify(data) : String(data);
    return CryptoJS.SHA256(dataStr + CRYPTO_KEY).toString();
  } catch (error) {
    console.error('生成签名失败:', error);
    throw new Error('生成签名失败');
  }
};

/**
 * 验证数据签名
 * @param {object} data - 要验证的数据
 * @param {string} signature - 签名
 * @returns {boolean} 是否验证通过
 */
const verifySignature = (data, signature) => {
  try {
    const generatedSignature = generateSignature(data);
    return generatedSignature === signature;
  } catch (error) {
    console.error('验证签名失败:', error);
    return false;
  }
};

module.exports = {
  encrypt,
  decrypt,
  generateSignature,
  verifySignature
};