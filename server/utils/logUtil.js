const moment = require('moment');
const { getDB, saveDB } = require('../db');

/**
 * 记录操作日志
 * @param {string} operator - 操作人
 * @param {string} action - 操作类型
 * @param {string} detail - 操作详情
 * @param {boolean} success - 是否成功
 * @returns {object} 日志对象
 */
async function addLog(operator, action, detail, success = true) {
  try {
    const db = await getDB();
    
    const log = {
      id: generateLogId(),
      operator: operator || '系统',
      action,
      detail,
      success,
      timestamp: Date.now(),
      time: moment().format('YYYY-MM-DD HH:mm:ss')
    };

    // 添加到日志数组
    if (!db.data.logs) {
      db.data.logs = [];
    }
    db.data.logs.unshift(log); // 插入到数组开头，最新的在前面

    // 限制日志数量，保留最近1000条
    if (db.data.logs.length > 1000) {
      db.data.logs = db.data.logs.slice(0, 1000);
    }

    // 保存数据库
    await saveDB();

    return log;
  } catch (error) {
    console.error('记录日志失败:', error);
    return null;
  }
}

/**
 * 获取操作日志列表
 * @param {object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.pageSize - 每页大小
 * @param {string} params.startTime - 开始时间
 * @param {string} params.endTime - 结束时间
 * @param {string} params.operator - 操作人
 * @returns {object} 日志列表和分页信息
 */
async function getLogs(params = {}) {
  try {
    const db = await getDB();
    const logs = db.data.logs || [];

    // 解构参数
    const { page = 1, pageSize = 20, startTime, endTime, operator } = params;

    // 过滤日志
    let filteredLogs = logs.filter(log => {
      // 按操作人过滤
      if (operator && log.operator !== operator) {
        return false;
      }

      // 按时间范围过滤
      if (startTime) {
        if (log.timestamp < new Date(startTime).getTime()) {
          return false;
        }
      }

      if (endTime) {
        if (log.timestamp > new Date(endTime).getTime()) {
          return false;
        }
      }

      return true;
    });

    // 计算总条数
    const total = filteredLogs.length;

    // 分页
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginatedLogs = filteredLogs.slice(start, end);

    return {
      total,
      page,
      pageSize,
      logs: paginatedLogs
    };
  } catch (error) {
    console.error('获取日志失败:', error);
    return {
      total: 0,
      page: 1,
      pageSize: 20,
      logs: []
    };
  }
}

/**
 * 生成日志ID
 * @returns {string} 日志ID
 */
function generateLogId() {
  return 'log_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
}

module.exports = {
  addLog,
  getLogs
};