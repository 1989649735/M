const express = require('express');
const router = express.Router();
const logService = require('../service/logService');

// 查询操作日志
router.get('/', async (req, res) => {
  try {
    const { page = 1, pageSize = 20, startTime, endTime, operator } = req.query;
    const logs = await logService.getLogs({
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      startTime,
      endTime,
      operator
    });
    res.json({
      code: 200,
      msg: '查询成功',
      data: logs
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '查询失败',
      data: error.message
    });
  }
});

module.exports = router;