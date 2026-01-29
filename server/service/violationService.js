const { getDB, saveDB } = require('../db');
const { addLog } = require('../utils/logUtil');
const { statByStudent, statByType, statByTime, filterViolations, generateChartData } = require('../utils/statUtil');
const moment = require('moment');

/**
 * 多条件查询违规记录
 * @param {object} queryParams - 查询参数
 * @returns {object} 查询结果
 */
async function queryViolations(queryParams = {}) {
  try {
    const db = await getDB();
    const violations = db.data.violations || [];

    // 过滤违规记录
    const filteredViolations = filterViolations(violations, queryParams);

    // 分页
    const page = parseInt(queryParams.page) || 1;
    const pageSize = parseInt(queryParams.pageSize) || 20;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginatedViolations = filteredViolations.slice(start, end);

    return {
      list: paginatedViolations,
      total: filteredViolations.length,
      page,
      pageSize
    };
  } catch (error) {
    console.error('查询违规记录失败:', error);
    await addLog('系统', '查询违规记录', '查询违规记录失败', false);
    throw new Error('查询违规记录失败');
  }
}

/**
 * 多维度扣分统计
 * @param {string} dimension - 统计维度 (student/type/time)
 * @param {object} queryParams - 查询参数
 * @returns {object} 统计结果
 */
async function statViolations(dimension, queryParams = {}) {
  try {
    const db = await getDB();
    const violations = db.data.violations || [];

    let stats;
    switch (dimension) {
      case 'student':
        stats = statByStudent(violations, queryParams);
        break;
      case 'type':
        stats = statByType(violations, queryParams);
        break;
      case 'time':
        stats = statByTime(violations, queryParams);
        break;
      default:
        throw new Error('无效的统计维度');
    }

    // 生成图表数据
    const chartData = generateChartData(stats, dimension);

    return {
      ...stats,
      chartData
    };
  } catch (error) {
    console.error('统计违规记录失败:', error);
    await addLog('系统', '统计违规记录', '统计违规记录失败', false);
    throw new Error('统计违规记录失败');
  }
}

/**
 * 添加违规记录
 * @param {object} violationData - 违规记录数据
 * @returns {object} 新添加的违规记录
 */
async function addViolation(violationData) {
  try {
    const db = await getDB();

    // 验证学生和违规类型是否存在
    const student = db.data.students?.find(s => s.id === violationData.studentId);
    const violationType = db.data.violationTypes?.find(t => t.id === violationData.violationTypeId);

    if (!student) {
      throw new Error('学生不存在');
    }

    if (!violationType) {
      throw new Error('违规类型不存在');
    }

    // 创建违规记录
    const newViolation = {
      id: generateViolationId(db.data.violations || []),
      studentId: violationData.studentId,
      studentName: student.name,
      violationTypeId: violationData.violationTypeId,
      violationTypeName: violationType.name,
      deductScore: violationData.deductScore || violationType.defaultScore,
      violationTime: violationData.violationTime || new Date().toISOString(),
      detail: violationData.detail || '',
      recorder: violationData.recorder || '系统',
      createTime: new Date().toISOString()
    };

    // 添加到违规记录列表
    if (!db.data.violations) {
      db.data.violations = [];
    }
    db.data.violations.unshift(newViolation); // 最新的在前面

    // 保存数据库
    await saveDB();

    // 记录日志
    await addLog(newViolation.recorder, '添加违规记录', `添加违规记录: ${student.name} - ${violationType.name} - ${newViolation.deductScore}分`);

    return newViolation;
  } catch (error) {
    console.error('添加违规记录失败:', error);
    await addLog('系统', '添加违规记录', '添加违规记录失败', false);
    throw new Error('添加违规记录失败');
  }
}

/**
 * 更新违规记录
 * @param {string} id - 违规记录ID
 * @param {object} violationData - 新的违规记录数据
 * @returns {object} 更新后的违规记录
 */
async function updateViolation(id, violationData) {
  try {
    const db = await getDB();
    const violations = db.data.violations || [];

    // 查找违规记录
    const violation = violations.find(v => v.id === id);
    if (!violation) {
      throw new Error('违规记录不存在');
    }

    // 更新违规记录
    if (violationData.deductScore !== undefined) {
      violation.deductScore = violationData.deductScore;
    }
    if (violationData.violationTime) {
      violation.violationTime = violationData.violationTime;
    }
    if (violationData.detail !== undefined) {
      violation.detail = violationData.detail;
    }
    if (violationData.recorder) {
      violation.recorder = violationData.recorder;
    }
    violation.updateTime = new Date().toISOString();

    // 保存数据库
    await saveDB();

    // 记录日志
    await addLog(violation.recorder, '更新违规记录', `更新违规记录: ${id}`);

    return violation;
  } catch (error) {
    console.error('更新违规记录失败:', error);
    await addLog('系统', '更新违规记录', `更新违规记录失败: ${id}`, false);
    throw new Error('更新违规记录失败');
  }
}

/**
 * 删除违规记录
 * @param {string} id - 违规记录ID
 */
async function deleteViolation(id) {
  try {
    const db = await getDB();
    const violations = db.data.violations || [];

    // 查找违规记录
    const violationIndex = violations.findIndex(v => v.id === id);
    if (violationIndex === -1) {
      throw new Error('违规记录不存在');
    }

    // 获取违规记录信息用于日志
    const violation = violations[violationIndex];

    // 删除违规记录
    violations.splice(violationIndex, 1);

    // 保存数据库
    await saveDB();

    // 记录日志
    await addLog('系统', '删除违规记录', `删除违规记录: ${violation.studentName} - ${violation.violationTypeName}`);
  } catch (error) {
    console.error('删除违规记录失败:', error);
    await addLog('系统', '删除违规记录', `删除违规记录失败: ${id}`, false);
    throw new Error('删除违规记录失败');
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
  queryViolations,
  statViolations,
  addViolation,
  updateViolation,
  deleteViolation
};