const express = require('express');
const router = express.Router();
const batchService = require('../service/batchService');

// 批量添加违规记录
router.post('/add', async (req, res) => {
  try {
    const { studentIds, violationTypeId, deductScore, violationTime, detail, recorder } = req.body;
    if (!studentIds || !studentIds.length) {
      return res.json({
        code: 400,
        msg: '学生列表不能为空',
        data: null
      });
    }
    if (!violationTypeId) {
      return res.json({
        code: 400,
        msg: '违规类型不能为空',
        data: null
      });
    }
    if (!deductScore) {
      return res.json({
        code: 400,
        msg: '扣分数不能为空',
        data: null
      });
    }
    const batchResult = await batchService.batchAddViolations({
      studentIds,
      violationTypeId,
      deductScore,
      violationTime,
      detail,
      recorder
    });
    res.json({
      code: 200,
      msg: '批量添加成功',
      data: batchResult
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '批量添加失败',
      data: error.message
    });
  }
});

// 批量修改违规记录
router.post('/edit', async (req, res) => {
  try {
    const { recordIds, deductScore, recorder } = req.body;
    if (!recordIds || !recordIds.length) {
      return res.json({
        code: 400,
        msg: '记录列表不能为空',
        data: null
      });
    }
    if (!deductScore && !recorder) {
      return res.json({
        code: 400,
        msg: '至少需要修改扣分数或记录人',
        data: null
      });
    }
    const batchResult = await batchService.batchEditViolations({
      recordIds,
      deductScore,
      recorder
    });
    res.json({
      code: 200,
      msg: '批量修改成功',
      data: batchResult
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '批量修改失败',
      data: error.message
    });
  }
});

module.exports = router;