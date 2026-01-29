const express = require('express');
const router = express.Router();
const settingService = require('../service/settingService');

// 获取系统配置
router.get('/', async (req, res) => {
  try {
    const settings = await settingService.getSettings();
    res.json({
      code: 200,
      msg: '操作成功',
      data: settings
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '查询失败',
      data: error.message
    });
  }
});

// 更新系统配置
router.put('/', async (req, res) => {
  try {
    const settings = req.body;
    const updatedSettings = await settingService.updateSettings(settings);
    res.json({
      code: 200,
      msg: '修改成功',
      data: updatedSettings
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '修改失败',
      data: error.message
    });
  }
});

// 获取备份文件列表
router.get('/backup', async (req, res) => {
  try {
    const backups = await settingService.getBackupList();
    res.json({
      code: 200,
      msg: '操作成功',
      data: backups
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '查询失败',
      data: error.message
    });
  }
});

// 手动备份数据
router.post('/backup', async (req, res) => {
  try {
    const backupResult = await settingService.createBackup();
    res.json({
      code: 200,
      msg: '备份成功',
      data: backupResult
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '备份失败',
      data: error.message
    });
  }
});

// 恢复备份数据
router.post('/restore', async (req, res) => {
  try {
    const { backupFile } = req.body;
    if (!backupFile) {
      return res.json({
        code: 400,
        msg: '备份文件不能为空',
        data: null
      });
    }
    const restoreResult = await settingService.restoreBackup(backupFile);
    res.json({
      code: 200,
      msg: '恢复成功',
      data: restoreResult
    });
  } catch (error) {
    res.json({
      code: 500,
      msg: '恢复失败',
      data: error.message
    });
  }
});

module.exports = router;