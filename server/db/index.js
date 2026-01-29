const { JSONFile } = require('lowdb/node');
const { Low } = require('lowdb');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const { encrypt, decrypt, generateSignature, verifySignature } = require('../utils/cryptoUtil');

dotenv.config();

// 数据库文件路径
const DB_PATH = process.env.DB_PATH || './server/db/db_crypto.json';
const BACKUP_PATH = process.env.BACKUP_PATH || './server/db/backup';

// 确保备份目录存在
if (!fs.existsSync(BACKUP_PATH)) {
  fs.mkdirSync(BACKUP_PATH, { recursive: true });
}

// 初始化数据库
let db;

// 自定义加密适配器
class EncryptedJSONFile {
  constructor(filePath) {
    this.filePath = filePath;
  }

  async read() {
    try {
      // 检查文件是否存在
      if (!fs.existsSync(this.filePath)) {
        return this.getDefaultData();
      }

      // 读取加密文件
      const encryptedData = fs.readFileSync(this.filePath, 'utf8');
      
      // 解密数据
      const decryptedData = decrypt(encryptedData);
      
      // 验证数据签名
      if (decryptedData.signature && verifySignature(decryptedData.data, decryptedData.signature)) {
        return decryptedData.data;
      } else {
        console.warn('数据签名验证失败，使用默认数据');
        return this.getDefaultData();
      }
    } catch (error) {
      console.error('读取数据库失败:', error);
      return this.getDefaultData();
    }
  }

  async write(data) {
    try {
      // 生成数据签名
      const signature = generateSignature(data);
      
      // 包装数据和签名
      const wrappedData = {
        data,
        signature,
        timestamp: Date.now()
      };
      
      // 加密数据
      const encryptedData = encrypt(wrappedData);
      
      // 写入文件
      fs.writeFileSync(this.filePath, encryptedData, 'utf8');
    } catch (error) {
      console.error('写入数据库失败:', error);
      throw new Error('写入数据库失败');
    }
  }

  getDefaultData() {
    return {
      students: [],
      violationTypes: [
        { id: '1', name: '迟到', defaultScore: 1 },
        { id: '2', name: '早退', defaultScore: 1 },
        { id: '3', name: '旷课', defaultScore: 2 },
        { id: '4', name: '未完成作业', defaultScore: 1 },
        { id: '5', name: '课堂违纪', defaultScore: 1 }
      ],
      violations: [],
      settings: {
        autoBackup: true,
        backupInterval: 24 * 60 * 60 * 1000, // 24小时
        keepBackupDays: 30,
        lastBackup: null
      },
      logs: []
    };
  }
}

// 初始化数据库实例
async function initDB() {
  if (!db) {
    const adapter = new EncryptedJSONFile(DB_PATH);
    db = new Low(adapter, adapter.getDefaultData());
    await db.read();
    await db.write();
  }
  return db;
}

// 获取数据库实例
async function getDB() {
  if (!db) {
    await initDB();
  }
  return db;
}

// 保存数据库
async function saveDB() {
  if (db) {
    await db.write();
  }
}

module.exports = {
  initDB,
  getDB,
  saveDB
};