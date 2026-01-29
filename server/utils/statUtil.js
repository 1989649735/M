const moment = require('moment');

/**
 * 按学生维度统计扣分
 * @param {array} violations - 违规记录数组
 * @param {object} queryParams - 查询参数
 * @returns {object} 统计结果
 */
function statByStudent(violations, queryParams = {}) {
  // 过滤违规记录
  const filteredViolations = filterViolations(violations, queryParams);

  // 按学生ID分组统计
  const studentStats = filteredViolations.reduce((acc, violation) => {
    const studentId = violation.studentId;
    const studentName = violation.studentName;
    const score = violation.deductScore;

    if (!acc[studentId]) {
      acc[studentId] = {
        studentId,
        studentName,
        totalScore: 0,
        violationCount: 0,
        violations: []
      };
    }

    acc[studentId].totalScore += score;
    acc[studentId].violationCount += 1;
    acc[studentId].violations.push(violation);

    return acc;
  }, {});

  // 转换为数组并排序
  const result = Object.values(studentStats).sort((a, b) => b.totalScore - a.totalScore);

  return {
    totalStudents: result.length,
    totalScore: result.reduce((sum, item) => sum + item.totalScore, 0),
    totalViolations: result.reduce((sum, item) => sum + item.violationCount, 0),
    stats: result
  };
}

/**
 * 按违规类型维度统计扣分
 * @param {array} violations - 违规记录数组
 * @param {object} queryParams - 查询参数
 * @returns {object} 统计结果
 */
function statByType(violations, queryParams = {}) {
  // 过滤违规记录
  const filteredViolations = filterViolations(violations, queryParams);

  // 按违规类型ID分组统计
  const typeStats = filteredViolations.reduce((acc, violation) => {
    const typeId = violation.violationTypeId;
    const typeName = violation.violationTypeName;
    const score = violation.deductScore;

    if (!acc[typeId]) {
      acc[typeId] = {
        typeId,
        typeName,
        totalScore: 0,
        violationCount: 0,
        violations: []
      };
    }

    acc[typeId].totalScore += score;
    acc[typeId].violationCount += 1;
    acc[typeId].violations.push(violation);

    return acc;
  }, {});

  // 转换为数组并排序
  const result = Object.values(typeStats).sort((a, b) => b.totalScore - a.totalScore);

  return {
    totalTypes: result.length,
    totalScore: result.reduce((sum, item) => sum + item.totalScore, 0),
    totalViolations: result.reduce((sum, item) => sum + item.violationCount, 0),
    stats: result
  };
}

/**
 * 按时间维度统计扣分
 * @param {array} violations - 违规记录数组
 * @param {object} queryParams - 查询参数
 * @returns {object} 统计结果
 */
function statByTime(violations, queryParams = {}) {
  // 过滤违规记录
  const filteredViolations = filterViolations(violations, queryParams);

  // 按日期分组统计
  const timeStats = filteredViolations.reduce((acc, violation) => {
    const date = moment(violation.violationTime).format('YYYY-MM-DD');
    const score = violation.deductScore;

    if (!acc[date]) {
      acc[date] = {
        date,
        totalScore: 0,
        violationCount: 0,
        violations: []
      };
    }

    acc[date].totalScore += score;
    acc[date].violationCount += 1;
    acc[date].violations.push(violation);

    return acc;
  }, {});

  // 转换为数组并按日期排序
  const result = Object.values(timeStats).sort((a, b) => new Date(b.date) - new Date(a.date));

  return {
    totalDays: result.length,
    totalScore: result.reduce((sum, item) => sum + item.totalScore, 0),
    totalViolations: result.reduce((sum, item) => sum + item.violationCount, 0),
    stats: result
  };
}

/**
 * 过滤违规记录
 * @param {array} violations - 违规记录数组
 * @param {object} queryParams - 查询参数
 * @returns {array} 过滤后的违规记录
 */
function filterViolations(violations, queryParams = {}) {
  return violations.filter(violation => {
    // 按学生ID过滤
    if (queryParams.studentIds && queryParams.studentIds.length > 0) {
      if (!queryParams.studentIds.includes(violation.studentId)) {
        return false;
      }
    }

    // 按违规类型ID过滤
    if (queryParams.typeIds && queryParams.typeIds.length > 0) {
      if (!queryParams.typeIds.includes(violation.violationTypeId)) {
        return false;
      }
    }

    // 按时间范围过滤
    if (queryParams.startTime) {
      if (new Date(violation.violationTime) < new Date(queryParams.startTime)) {
        return false;
      }
    }

    if (queryParams.endTime) {
      if (new Date(violation.violationTime) > new Date(queryParams.endTime)) {
        return false;
      }
    }

    // 按扣分数范围过滤
    if (queryParams.minScore !== undefined) {
      if (violation.deductScore < queryParams.minScore) {
        return false;
      }
    }

    if (queryParams.maxScore !== undefined) {
      if (violation.deductScore > queryParams.maxScore) {
        return false;
      }
    }

    // 按记录人过滤
    if (queryParams.recorder) {
      if (violation.recorder !== queryParams.recorder) {
        return false;
      }
    }

    return true;
  });
}

/**
 * 生成图表数据
 * @param {object} stats - 统计结果
 * @param {string} dimension - 统计维度
 * @returns {object} 图表数据
 */
function generateChartData(stats, dimension) {
  if (dimension === 'student') {
    return {
      xAxis: stats.stats.map(item => item.studentName),
      series: stats.stats.map(item => item.totalScore),
      title: '学生扣分统计'
    };
  } else if (dimension === 'type') {
    return {
      xAxis: stats.stats.map(item => item.typeName),
      series: stats.stats.map(item => item.totalScore),
      title: '违规类型扣分统计'
    };
  } else if (dimension === 'time') {
    return {
      xAxis: stats.stats.map(item => item.date),
      series: stats.stats.map(item => item.totalScore),
      title: '时间维度扣分统计'
    };
  }

  return {};
}

module.exports = {
  statByStudent,
  statByType,
  statByTime,
  filterViolations,
  generateChartData
};