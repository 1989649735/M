const { getDB, saveDB } = require('../db');
const { addLog } = require('../utils/logUtil');
const { createBackup } = require('../utils/backupUtil');

/**
 * 批量添加违规记录
 * @param {object} params - 批量添加参数
 * @param {array} params.studentIds - 学生ID数组
 * @param {string} params.violationTypeId - 违规类型ID
 * @param {number} params.deductScore - 扣分数
 * @param {string} params.violationTime - 违规时间
 * @param {string} params.detail - 违规详情
 * @param {string} params.recorder - 记录人
 * @returns {object} 批量添加结果
 */
async function batchAddViolations(params) {
  try {
    const { studentIds, violationTypeId, deductScore, violationTime, detail, recorder } = params;
    const db = await getDB();

    // 验证违规类型是否存在
    const violationType = db.data.violationTypes?.find(t => t.id === violationTypeId);
    if (!violationType) {
      throw new Error('违规类型不存在');
    }

    // 验证学生是否存在
    const validStudents = [];
    for (const studentId of studentIds) {
      const student = db.data.students?.find(s => s.id === studentId);
      if (student) {
        validStudents.push(student);
      }
    }

    if (validStudents.length === 0) {
      throw new Error('没有有效的学生');
    }

    // 创建备份
    await createBackup();

    // 批量添加违规记录
    const addedViolations = [];
    const violations = db.data.violations || [];

    for (const student of validStudents) {
      // 生成违规记录ID
      const violationId = generateViolationId(violations);

      // 创建违规记录
      const newViolation = {
        id: violationId,
        studentId: student.id,
        studentName: student.name,
        violationTypeId: violationTypeId,
        violationTypeName: violationType.name,
        deductScore: deductScore,
        violationTime: violationTime || new Date().toISOString(),
        detail: detail || '',
        recorder: recorder || '系统',
        createTime: new Date().toISOString()
      };

      // 添加到违规记录列表
      violations.unshift(newViolation);
      addedViolations.push(newViolation);
    }

    // 保存数据库
    db.data.violations = violations;
    await saveDB();

    // 记录日志
    await addLog(recorder, '批量添加违规记录', `批量添加违规记录: ${validStudents.length} 条，违规类型: ${violationType.name}，扣分: ${deductScore}`);

    return {
      success: true,
      addedCount: addedViolations.length,
      violations: addedViolations
    };
  } catch (error) {
    console.error('批量添加违规记录失败:', error);
    await addLog('系统', '批量添加违规记录', '批量添加违规记录失败', false);
    throw new Error('批量添加违规记录失败');
  }
}

/**
 * 批量修改违规记录
 * @param {object} params - 批量修改参数
 * @param {array} params.recordIds - 记录ID数组
 * @param {number} params.deductScore - 新扣分数
 * @param {string} params.recorder - 新记录人
 * @returns {object} 批量修改结果
 */
async function batchEditViolations(params) {
  try {
    const { recordIds, deductScore, recorder } = params;
    const db = await getDB();
    const violations = db.data.violations || [];

    // 创建备份
    await createBackup();

    // 批量修改违规记录
    const updatedViolations = [];

    for (const recordId of recordIds) {
      const violation = violations.find(v => v.id === recordId);
      if (violation) {
        // 更新违规记录
        if (deductScore !== undefined) {
          violation.deductScore = deductScore;
        }
        if (recorder) {
          violation.recorder = recorder;
        }
        violation.updateTime = new Date().toISOString();
        updatedViolations.push(violation);
      }
    }

    // 保存数据库
    await saveDB();

    // 记录日志
    await addLog(recorder, '批量修改违规记录', `批量修改违规记录: ${updatedViolations.length} 条`);

    return {
      success: true,
      updatedCount: updatedViolations.length,
      violations: updatedViolations
    };
  } catch (error) {
    console.error('批量修改违规记录失败:', error);
    await addLog('系统', '批量修改违规记录', '批量修改违规记录失败', false);
    throw new Error('批量修改违规记录失败');
  }
}

/**
 * 生成违规记录ID
 * @param {array} violations - 违规记录列表
 * @returns {string} 违规记录ID
 */
function generateViolationId(violations) {
  const maxId = violations.reduce((max, violation) => {
    const idNum = parseInt(violation.id.replace('violation_', '')) || 0;
    return Math.max(max, idNum);
  }, 0);
  return `violation_${maxId + 1}`;
}

module.exports = {
  batchAddViolations,
  batchEditViolations
};