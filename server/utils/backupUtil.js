const fs = require('fs');
const path = require('path');
const moment = require('moment');
const dotenv = require('dotenv');

dotenv.config();

// 配置
const DB_PATH = process.env.DB_PATH || './server/db/db_crypto.json';
const BACKUP_PATH = process.env.BACKUP_PATH || './server/db/backup';
const BACKUP_KEEP_DAYS = parseInt(process.env.BACKUP_KEEP_DAYS) || 30;

/**
 * 创建备份
 * @returns {object} 备份结果
 */
async function createBackup() {
  try {
    // 检查数据库文件是否存在
    if (!fs.existsSync(DB_PATH)) {
      throw new Error('数据库文件不存在');
    }

    // 生成备份文件名
    const timestamp = moment().format('YYYYMMDD_HHmmss');
    const backupFileName = `backup_${timestamp}.json`;
    const backupFilePath = path.join(BACKUP_PATH, backupFileName);

    // 复制数据库文件到备份目录
    fs.copyFileSync(DB_PATH, backupFilePath);

    // 清理过期备份
    await cleanExpiredBackups();

    return {
      success: true,
      backupFile: backupFileName,
      backupPath: backupFilePath,
      timestamp: moment().format('YYYY-MM-DD HH:mm:ss')
    };
  } catch (error) {
    console.error('创建备份失败:', error);
    throw new Error('创建备份失败');
  }
}

/**
 * 恢复备份
 * @param {string} backupFile - 备份文件名
 * @returns {object} 恢复结果
 */
async function restoreBackup(backupFile) {
  try {
    // 构建备份文件路径
    const backupFilePath = path.join(BACKUP_PATH, backupFile);

    // 检查备份文件是否存在
    if (!fs.existsSync(backupFilePath)) {
      throw new Error('备份文件不存在');
    }

    // 复制备份文件到数据库路径
    fs.copyFileSync(backupFilePath, DB_PATH);

    return {
      success: true,
      backupFile: backupFile,
      timestamp: moment().format('YYYY-MM-DD HH:mm:ss')
    };
  } catch (error) {
    console.error('恢复备份失败:', error);
    throw new Error('恢复备份失败');
  }
}

/**
 * 获取备份文件列表
 * @returns {array} 备份文件列表
 */
async function getBackupList() {
  try {
    // 检查备份目录是否存在
    if (!fs.existsSync(BACKUP_PATH)) {
      fs.mkdirSync(BACKUP_PATH, { recursive: true });
      return [];
    }

    // 读取备份目录中的文件
    const files = fs.readdirSync(BACKUP_PATH);

    // 过滤出备份文件并排序
    const backupFiles = files
      .filter(file => file.startsWith('backup_') && file.endsWith('.json'))
      .map(file => {
        const filePath = path.join(BACKUP_PATH, file);
        const stats = fs.statSync(filePath);
        return {
          fileName: file,
          size: stats.size,
          mtime: moment(stats.mtime).format('YYYY-MM-DD HH:mm:ss'),
          timestamp: stats.mtime.getTime()
        };
      })
      .sort((a, b) => b.timestamp - a.timestamp); // 按时间倒序排列

    return backupFiles;
  } catch (error) {
    console.error('获取备份列表失败:', error);
    return [];
  }
}

/**
 * 清理过期备份
 */
async function cleanExpiredBackups() {
  try {
    // 检查备份目录是否存在
    if (!fs.existsSync(BACKUP_PATH)) {
      return;
    }

    // 计算过期时间
    const expireTime = moment().subtract(BACKUP_KEEP_DAYS, 'days').valueOf();

    // 读取备份目录中的文件
    const files = fs.readdirSync(BACKUP_PATH);

    // 清理过期文件
    files.forEach(file => {
      if (file.startsWith('backup_') && file.endsWith('.json')) {
        const filePath = path.join(BACKUP_PATH, file);
        const stats = fs.statSync(filePath);
        
        if (stats.mtime.getTime() < expireTime) {
          fs.unlinkSync(filePath);
          console.log(`清理过期备份: ${file}`);
        }
      }
    });
  } catch (error) {
    console.error('清理过期备份失败:', error);
  }
}

module.exports = {
  createBackup,
  restoreBackup,
  getBackupList,
  cleanExpiredBackups
};