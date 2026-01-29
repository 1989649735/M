const express = require('express');
const router = express.Router();
const studentService = require('../service/studentService');

// 查询所有学生
router.get('/', async (req, res) => {
  try {
    const students = await studentService.getAllStudents();
    res.json({
      code: 200,
      msg: '操作成功',
      data: students
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '查询失败',
      data: error.message
    });
  }
});

// 添加学生
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.json({
        code: 400,
        msg: '学生姓名不能为空',
        data: null
      });
    }
    const newStudent = await studentService.addStudent(name);
    res.json({
      code: 200,
      msg: '添加成功',
      data: newStudent
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '添加失败',
      data: error.message
    });
  }
});

// 编辑学生姓名
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    if (!name) {
      return res.json({
        code: 400,
        msg: '学生姓名不能为空',
        data: null
      });
    }
    const updatedStudent = await studentService.updateStudent(id, name);
    res.json({
      code: 200,
      msg: '修改成功',
      data: updatedStudent
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '修改失败',
      data: error.message
    });
  }
});

// 删除学生
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await studentService.deleteStudent(id);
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