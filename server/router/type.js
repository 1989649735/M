const express = require('express');
const router = express.Router();
const typeService = require('../service/typeService');

// 查询所有违规类型
router.get('/', async (req, res) => {
  try {
    const types = await typeService.getAllTypes();
    res.json({
      code: 200,
      msg: '操作成功',
      data: types
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '查询失败',
      data: error.message
    });
  }
});

// 添加违规类型
router.post('/', async (req, res) => {
  try {
    const { name, defaultScore } = req.body;
    if (!name) {
      return res.json({
        code: 400,
        msg: '类型名称不能为空',
        data: null
      });
    }
    const newType = await typeService.addType(name, defaultScore);
    res.json({
      code: 200,
      msg: '添加成功',
      data: newType
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '添加失败',
      data: error.message
    });
  }
});

// 修改违规类型
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, defaultScore } = req.body;
    if (!name) {
      return res.json({
        code: 400,
        msg: '类型名称不能为空',
        data: null
      });
    }
    const updatedType = await typeService.updateType(id, name, defaultScore);
    res.json({
      code: 200,
      msg: '修改成功',
      data: updatedType
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '修改失败',
      data: error.message
    });
  }
});

// 删除违规类型
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await typeService.deleteType(id);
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