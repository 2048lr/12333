# 🚀 QSL卡片智能收发系统

一个专为业余无线电爱好者设计的现代化QSL卡片收发管理系统，支持多种QSL卡片版本，集成性能监控，适配主流PaaS云平台一键部署。

## ✨ 系统特色

### 📡 业余无线电功能
- **🎨 5种QSL卡片版本** - 标准版、现代版、经典版、数字版、定制版
- **🖼️ 自定义背景图** - 支持个性化卡片设计
- **📊 实时统计** - 发送接收数据可视化展示
- **🔒 安全传输** - 加密通信保护用户隐私
- **📱 响应式设计** - 完美适配移动端设备

### 🏗️ 技术架构
- **⚡ 高性能** - Express.js + Node.js 16+
- **📊 性能监控** - 集成Prometheus指标收集
- **🔧 安全加固** - Helmet.js + 限流保护
- **🚀 PaaS优化** - 适配主流云平台部署
- **📋 完整日志** - Winston日志系统

## 🚀 快速开始

### 一键部署（推荐）

#### Heroku
[![Deploy](https://www.herokucdn.com/deploy/button.svg)](https://heroku.com/deploy)

#### Vercel
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/2048lr/qsl-card-management-system)

#### Railway
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template?template=https://github.com/2048lr/qsl-card-management-system)

### 本地开发

```bash
# 克隆项目
git clone https://github.com/2048lr/qsl-card-management-system.git
cd qsl-card-management-system

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问应用
# http://localhost:3000
```

### 生产部署

```bash
# 构建项目
npm run build

# 启动生产服务器
npm start

# 或使用PM2进程管理
npm run pm2
```

## 📋 环境变量配置

复制 `.env.example` 为 `.env` 并配置相关参数：

```bash
# 基础配置
NODE_ENV=production
PORT=3000

# 日志配置
LOG_LEVEL=info
LOG_FILE=logs/app.log
ERROR_LOG_FILE=logs/error.log

# 安全配置
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100

# 性能监控
METRICS_ENABLED=true
HEALTH_CHECK_ENABLED=true
```

## 🎯 功能介绍

### 📤 发送QSL卡片
- 选择QSL卡片版本（5种可选）
- 填写收件人呼号和详细信息
- 添加自定义消息和背景图片
- 实时发送状态反馈

### 📥 接收QSL卡片
- 登记接收到的QSL卡片
- 自动记录时间和来源信息
- 支持批量接收处理
- 接收数据统计分析

### 📊 性能监控
- **实时指标** - 请求响应时间、吞吐量
- **系统状态** - CPU、内存使用率
- **健康检查** - 服务可用性监控
- **错误追踪** - 异常日志记录

### 📱 管理面板
- **数据统计** - 发送/接收数量统计
- **系统状态** - 实时性能指标
- **日志查看** - 操作日志和错误日志
- **配置管理** - 系统参数配置

## 🏗️ API文档

### 基础端点
- `GET /` - 主页界面
- `GET /health` - 健康检查
- `GET /metrics` - 性能指标

### QSL卡片API
- `GET /api/versions` - 获取QSL版本列表
- `POST /api/send-qsl` - 发送QSL卡片
- `POST /api/receive-qsl` - 接收QSL卡片
- `GET /api/stats` - 获取统计数据

### 示例请求
```bash
# 获取QSL版本
curl http://localhost:3000/api/versions

# 发送QSL卡片
curl -X POST http://localhost:3000/api/send-qsl \
  -H "Content-Type: application/json" \
  -d '{"version": "standard", "callsign": "BG2XXX", "message": "73!"}'
```

## 🚀 PaaS平台部署

### 支持的平台
- ✅ **Heroku** - 一键部署，自动配置
- ✅ **Vercel** - Serverless部署
- ✅ **Railway** - 现代化PaaS平台
- ✅ **Render** - 高性能云托管
- ✅ **Digital Ocean** - 应用平台
- ✅ **AWS Elastic Beanstalk** - 企业级部署

### 部署特性
- **🔄 自动端口检测** - 适配平台动态端口
- **📊 内置监控** - 集成Prometheus指标
- **🛡️ 安全加固** - 自动配置安全策略
- **📋 日志适配** - 平台友好的日志输出
- **⚡ 性能优化** - 生产环境自动优化

详细部署指南请参考：
- [PaaS部署指南](PAAS_DEPLOYMENT.md) - 详细部署步骤
- [快速开始](PAAS_QUICK_START.md) - 一键部署指南
- [部署完成](DEPLOYMENT_COMPLETE.md) - 部署总结

## 🛠️ 开发指南

### 项目结构
```
qsl-card-management-system/
├── public/              # 静态资源
│   ├── css/            # 样式文件
│   ├── js/             # 前端JavaScript
│   └── index.html      # 主页模板
├── logs/               # 日志文件
├── server.js           # 主服务器文件
├── package.json        # 项目配置
├── ecosystem.config.js # PM2配置
├── Procfile           # Heroku配置
├── app.json           # Heroku应用定义
├── vercel.json        # Vercel配置
├── render.yaml        # Render配置
└── README.md          # 项目说明
```

### 开发命令
```bash
# 开发模式
npm run dev

# 生产构建
npm run build

# 启动服务
npm start

# 运行测试
npm test

# 代码检查
npm run lint

# PM2进程管理
npm run pm2
```

### 技术栈
- **后端**: Node.js + Express.js
- **前端**: HTML5 + CSS3 + Vanilla JavaScript
- **监控**: Prometheus + Winston
- **安全**: Helmet.js + Express Rate Limit
- **部署**: 支持多种PaaS平台

## 🔧 系统要求

### 最低要求
- **Node.js**: >= 16.0.0
- **内存**: 512MB RAM
- **存储**: 100MB 可用空间
- **网络**: 稳定的互联网连接

### 推荐配置
- **Node.js**: >= 18.0.0
- **内存**: 1GB RAM
- **存储**: 500MB 可用空间
- **网络**: 高速互联网连接

## 🌟 系统优势

### 业余无线电特色
- **📡 专业QSL管理** - 专为HAM设计的功能
- **🎨 多样化卡片** - 5种精美QSL版本
- **📊 智能统计** - 收发数据可视化
- **🔄 实时同步** - 即时状态更新

### 技术先进性
- **⚡ 高性能** - 优化的响应速度
- **🔒 安全可靠** - 多层安全防护
- **📱 移动优先** - 完美的移动端体验
- **🚀 云原生** - 适配现代云平台

## 🤝 贡献指南

欢迎提交Issue和Pull Request来改进项目！

### 开发流程
1. Fork 项目仓库
2. 创建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

## 📞 技术支持

如遇到问题，请通过以下方式获取帮助：

- **GitHub Issues** - 提交问题报告
- **项目文档** - 查看详细文档
- **社区支持** - 加入业余无线电社区

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 开源协议发布。

## 🙏 致谢

感谢所有为业余无线电事业做出贡献的HAM朋友们！

---

## 📚 相关链接

- [中国无线电协会](http://www.crac.org.cn/)
- [国际业余无线电联盟](https://www.iaru.org/)
- [QRZ.com](https://www.qrz.com/)
- [业余无线电维基](https://en.wikipedia.org/wiki/Amateur_radio)

---

**⭐ 如果这个项目对你有帮助，请给我们一个Star！**