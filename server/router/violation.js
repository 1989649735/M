const express = require('express');
const router = express.Router();
const violationService = require('../service/violationService');

// 多条件查询违规记录
router.post('/query', async (req, res) => {
  try {
    const queryParams = req.body;
    const result = await violationService.queryViolations(queryParams);
    res.json({
      code: 200,
      msg: '查询成功',
      data: result
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '查询失败',
      data: error.message
    });
  }
});

// 多维度扣分统计
router.post('/stat', async (req, res) => {
  try {
    const { dimension, queryParams } = req.body;
    if (!dimension) {
      return res.json({
        code: 400,
        msg: '统计维度不能为空',
        data: null
      });
    }
    const result = await violationService.statViolations(dimension, queryParams);
    res.json({
      code: 200,
      msg: '统计成功',
      data: result
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '统计失败',
      data: error.message
    });
  }
});

// 添加违规记录
router.post('/', async (req, res) => {
  try {
    const violationData = req.body;
    const newViolation = await violationService.addViolation(violationData);
    res.json({
      code: 200,
      msg: '添加成功',
      data: newViolation
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '添加失败',
      data: error.message
    });
  }
});

// 修改违规记录
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const violationData = req.body;
    const updatedViolation = await violationService.updateViolation(id, violationData);
    res.json({
      code: 200,
      msg: '修改成功',
      data: updatedViolation
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '修改失败',
      data: error.message
    });
  }
});

// 删除违规记录
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await violationService.deleteViolation(id);
    res.json({
      code: 200,
      msg: '删除成功',
      data: null
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '删除失败',
      data: error.message
    });
  }
});

module.exports = router;