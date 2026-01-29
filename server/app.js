const express = require('express');
const path = require('path');
const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

// 初始化Express应用
const app = express();
const PORT = process.env.SERVER_PORT || 8080;
const HOST = process.env.SERVER_HOST || '127.0.0.1';

// 配置中间件
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  next();
});

// 静态文件服务
app.use(express.static(path.join(__dirname, '../dist')));
app.use(express.static(path.join(__dirname, '../public')));

// 路由配置
const studentRouter = require('./router/student');
const violationRouter = require('./router/violation');
const typeRouter = require('./router/type');
const settingRouter = require('./router/setting');
const batchRouter = require('./router/batch');
const resetRouter = require('./router/reset');
const logRouter = require('./router/log');

app.use('/api/student', studentRouter);
app.use('/api/violation', violationRouter);
app.use('/api/type', typeRouter);
app.use('/api/setting', settingRouter);
app.use('/api/batch', batchRouter);
app.use('/api/reset', resetRouter);
app.use('/api/log', logRouter);

// 前端页面路由
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

// 启动服务
app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});

module.exports = app;