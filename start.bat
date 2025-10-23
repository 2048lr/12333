@echo off
echo 正在启动QSL卡片智能收发系统...

REM 创建日志目录
if not exist logs mkdir logs

REM 设置环境变量
set NODE_ENV=production
set PORT=3000

REM 启动服务器
node server.js

pause