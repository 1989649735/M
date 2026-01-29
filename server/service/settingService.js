const { getDB, saveDB } = require('../db');
const { addLog } = require('../utils/logUtil');
const { createBackup, restoreBackup, getBackupList } = require('../utils/backupUtil');

/**
 * 获取系统配置
 * @returns {object} 系统配置
 */
async function getSettings() {
  try {
    const db = await getDB();
    return db.data.settings || {
      autoBackup: true,
      backupInterval: 24 * 60 * 60 * 1000, // 24小时
      keepBackupDays: 30,
      lastBackup: null
    };
  } catch (error) {
    console.error('获取系统配置失败:', error);
    await addLog('系统', '获取系统配置', '获取系统配置失败', false);
    throw new Error('获取系统配置失败');
  }
}

/**
 * 更新系统配置
 * @param {object} settings - 新系统配置
 * @returns {object} 更新后的系统配置
 */
async function updateSettings(settings) {
  try {
    const db = await getDB();
    
    // 更新系统配置
    db.data.settings = {
      ...db.data.settings,
      ...settings,
      updateTime: new Date().toISOString()
    };
    
    // 保存数据库
    await saveDB();
    
    // 记录日志
    await addLog('系统', '更新系统配置', '更新系统配置');
    
    return db.data.settings;
  } catch (error) {
    console.error('更新系统配置失败:', error);
    await addLog('系统', '更新系统配置', '更新系统配置失败', false);
    throw new Error('更新系统配置失败');
  }
}

/**
 * 获取备份文件列表
 * @returns {array} 备份文件列表
 */
async function getBackupListService() {
  try {
    const backups = await getBackupList();
    return backups;
  } catch (error) {
    console.error('获取备份列表失败:', error);
    await addLog('系统', '获取备份列表', '获取备份列表失败', false);
    throw new Error('获取备份列表失败');
  }
}

/**
 * 创建备份
 * @returns {object} 备份结果
 */
async function createBackupService() {
  try {
    const backupResult = await createBackup();
    
    // 更新最后备份时间
    const db = await getDB();
    db.data.settings = {
      ...db.data.settings,
      lastBackup: new Date().toISOString()
    };
    await saveDB();
    
    // 记录日志
    await addLog('系统', '创建备份', `创建备份: ${backupResult.backupFile}`);
    
    return backupResult;
  } catch (error) {
    console.error('创建备份失败:', error);
    await addLog('系统', '创建备份', '创建备份失败', false);
    throw new Error('创建备份失败');
  }
}

/**
 * 恢复备份
 * @param {string} backupFile - 备份文件名
 * @returns {object} 恢复结果
 */
async function restoreBackupService(backupFile) {
  try {
    const restoreResult = await restoreBackup(backupFile);
    
    // 记录日志
    await addLog('系统', '恢复备份', `恢复备份: ${backupFile}`);
    
    return restoreResult;
  } catch (error) {
    console.error('恢复备份失败:', error);
    await addLog('系统', '恢复备份', `恢复备份失败: ${backupFile}`, false);
    throw new Error('恢复备份失败');
  }
}

module.exports = {
  getSettings,
  updateSettings,
  getBackupList: getBackupListService,
  createBackup: createBackupService,
  restoreBackup: restoreBackupService
};