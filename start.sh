#!/bin/bash

# 班级学生违规行为管理系统启动脚本
echo "正在启动班级学生违规行为管理系统..."
echo "请稍候..."

# 检查是否存在可执行文件
if [ -f "bin/class-violation-manager-macos" ]; then
    echo "启动可执行文件..."
    ./bin/class-violation-manager-macos
elif [ -f "bin/class-violation-manager-linux" ]; then
    echo "启动可执行文件..."
    ./bin/class-violation-manager-linux
else
    echo "可执行文件不存在，启动Node.js服务..."
    node server/app.js
fi