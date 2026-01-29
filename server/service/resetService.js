const { getDB, saveDB } = require('../db');
const { addLog } = require('../utils/logUtil');
const { createBackup } = require('../utils/backupUtil');

/**
 * 多维度扣分清零
 * @param {object} params - 清零参数
 * @param {string} params.dimension - 清零维度 (student/time/type)
 * @param {array} params.targetIds - 目标ID数组 (学生ID/类型ID)
 * @param {string} params.startTime - 开始时间
 * @param {string} params.endTime - 结束时间
 * @param {boolean} params.keepRecord - 是否保留记录
 * @returns {object} 清零结果
 */
async function resetScores(params) {
  try {
    const { dimension, targetIds, startTime, endTime, keepRecord = false } = params;
    const db = await getDB();
    const violations = db.data.violations || [];

    // 创建备份
    await createBackup();

    // 确定需要清零的违规记录
    const resetViolations = [];

    for (const violation of violations) {
      let shouldReset = false;

      switch (dimension) {
        case 'student':
          // 按学生维度清零
          if (targetIds && targetIds.includes(violation.studentId)) {
            shouldReset = true;
          }
          break;

        case 'type':
          // 按违规类型维度清零
          if (targetIds && targetIds.includes(violation.violationTypeId)) {
            shouldReset = true;
          }
          break;

        case 'time':
          // 按时间维度清零
          const violationTime = new Date(violation.violationTime).getTime();
          const start = startTime ? new Date(startTime).getTime() : 0;
          const end = endTime ? new Date(endTime).getTime() : Infinity;
          
          if (violationTime >= start && violationTime <= end) {
            shouldReset = true;
          }
          break;

        default:
          throw new Error('无效的清零维度');
      }

      if (shouldReset) {
        resetViolations.push(violation);
      }
    }

    if (resetViolations.length === 0) {
      return {
        success: true,
        resetCount: 0,
        message: '没有需要清零的记录'
      };
    }

    if (keepRecord) {
      // 保留记录，将扣分数置为0
      for (const violation of resetViolations) {
        violation.deductScore = 0;
        violation.resetTime = new Date().toISOString();
      }
    } else {
      // 不保留记录，删除违规记录
      const remainingViolations = violations.filter(v => !resetViolations.includes(v));
      db.data.violations = remainingViolations;
    }

    // 保存数据库
    await saveDB();

    // 记录日志
    await addLog('系统', '扣分清零', `扣分清零: ${dimension}维度，${resetViolations.length}条记录，${keepRecord ? '保留记录' : '删除记录'}`);

    return {
      success: true,
      resetCount: resetViolations.length,
      message: `成功清零 ${resetViolations.length} 条记录`
    };
  } catch (error) {
    console.error('扣分清零失败:', error);
    await addLog('系统', '扣分清零', '扣分清零失败', false);
    throw new Error('扣分清零失败');
  }
}

module.exports = {
  resetScores
};