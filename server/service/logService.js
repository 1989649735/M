const { getLogs } = require('../utils/logUtil');

/**
 * 获取操作日志
 * @param {object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.pageSize - 每页大小
 * @param {string} params.startTime - 开始时间
 * @param {string} params.endTime - 结束时间
 * @param {string} params.operator - 操作人
 * @returns {object} 日志列表和分页信息
 */
async function getLogsService(params = {}) {
  try {
    const logs = await getLogs(params);
    return logs;
  } catch (error) {
    console.error('获取日志失败:', error);
    throw new Error('获取日志失败');
  }
}

module.exports = {
  getLogs: getLogsService
};