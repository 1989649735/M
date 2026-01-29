@echo off

rem 班级学生违规行为管理系统启动脚本

echo 正在启动班级学生违规行为管理系统...
echo 请稍候...

rem 检查是否存在可执行文件
if exist bin\class-violation-manager-win.exe (
    echo 启动可执行文件...
    bin\class-violation-manager-win.exe
) else (
    echo 可执行文件不存在，启动Node.js服务...
    node server\app.js
)

pause