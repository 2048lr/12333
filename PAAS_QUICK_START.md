# QSL卡片智能收发系统 - PaaS平台快速部署

## 🚀 一键部署到各大PaaS平台

### Heroku部署（推荐）
[![Deploy](https://www.herokucdn.com/deploy/button.svg)](https://heroku.com/deploy)

**或者手动部署：**
```bash
# 1. 安装Heroku CLI
npm install -g heroku

# 2. 登录并创建应用
heroku login
heroku create your-qsl-system

# 3. 设置环境变量
heroku config:set NODE_ENV=production

# 4. 部署
git add .
git commit -m "Deploy to Heroku"
git push heroku master

# 5. 查看应用
heroku open
```

---

### Vercel部署
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone)

**或者使用CLI：**
```bash
# 1. 安装Vercel CLI
npm i -g vercel

# 2. 一键部署
vercel --prod
```

---

### Railway部署
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new)

**CLI部署：**
```bash
# 1. 安装Railway CLI
npm i -g @railway/cli

# 2. 登录并部署
railway login
railway init
railway up
```

---

### Render部署
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy)

---

## 📋 部署前准备

### ✅ 系统要求
- **Node.js**: >= 16.0.0
- **NPM**: >= 8.0.0
- **内存**: 512MB+
- **存储**: 100MB+

### 🔧 环境变量配置
```bash
NODE_ENV=production
PORT=3000
METRICS_ENABLED=true
HEALTH_CHECK_ENABLED=true
```

---

## 🎯 系统特性

### PaaS优化特性
- ✅ **自动端口检测** - 适配各种PaaS平台端口分配
- ✅ **环境变量配置** - 支持平台环境变量注入
- ✅ **生产环境优化** - 自动启用压缩、缓存等优化
- ✅ **健康检查** - 提供 `/health` 端点供平台监控
- ✅ **指标监控** - Prometheus格式指标输出
- ✅ **错误处理** - 优雅的错误处理和日志记录
- ✅ **进程管理** - 支持集群模式和自动重启

### 业余无线电特色功能
- 📨 **智能QSL收发** - 5种版本卡片支持
- 🎨 **自定义背景** - 个性化卡片设计
- 📊 **实时统计** - 发送接收数据可视化
- 🔒 **安全传输** - 加密通信保护隐私
- 📱 **响应式设计** - 移动端完美适配

---

## 🔍 部署验证

部署成功后，你可以：

1. **访问系统** - 打开提供的URL
2. **健康检查** - 访问 `/health` 查看系统状态
3. **性能监控** - 访问 `/metrics` 查看Prometheus指标
4. **功能测试** - 尝试发送和接收QSL卡片

---

## 📞 技术支持

如部署遇到问题：
1. 检查环境变量是否正确设置
2. 查看平台日志输出
3. 验证端口配置
4. 检查依赖安装情况

系统已针对主流PaaS平台优化，支持一键部署！