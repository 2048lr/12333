#!/bin/bash

# QSL卡片智能收发系统启动脚本

echo "正在启动QSL卡片智能收发系统..."

# 创建日志目录
mkdir -p logs

# 设置环境变量
export NODE_ENV=production
export PORT=3000

# 启动服务器
node server.js