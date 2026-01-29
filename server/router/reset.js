const express = require('express');
const router = express.Router();
const resetService = require('../service/resetService');

// 多维度扣分清零
router.post('/', async (req, res) => {
  try {
    const { dimension, targetIds, startTime, endTime, keepRecord } = req.body;
    if (!dimension) {
      return res.json({
        code: 400,
        msg: '清零维度不能为空',
        data: null
      });
    }
    const resetResult = await resetService.resetScores({
      dimension,
      targetIds,
      startTime,
      endTime,
      keepRecord
    });
    res.json({
      code: 200,
      msg: '清零成功',
      data: resetResult
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '清零失败',
      data: error.message
    });
  }
});

module.exports = router;