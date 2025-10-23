# PaaS平台部署配置

## Heroku部署

### 1. 安装Heroku CLI
```bash
# Windows
choco install heroku-cli

# macOS
brew install heroku/brew/heroku

# Linux
sudo snap install --classic heroku
```

### 2. 登录Heroku
```bash
heroku login
heroku create qsl-intelligent-system  # 创建应用
```

### 3. 配置环境变量
```bash
heroku config:set NODE_ENV=production
heroku config:set PORT=3000
```

### 4. 部署应用
```bash
git init
git add .
git commit -m "Initial commit"
heroku git:remote -a qsl-intelligent-system
git push heroku master
```

### 5. 查看日志
```bash
heroku logs --tail
```

---

## Vercel部署

### 1. 安装Vercel CLI
```bash
npm i -g vercel
```

### 2. 部署
```bash
vercel --prod
```

---

## Railway部署

### 1. 安装Railway CLI
```bash
npm i -g @railway/cli
```

### 2. 登录并部署
```bash
railway login
railway init
railway up
```

---

## Render部署

### 1. 创建render.yaml
```yaml
services:
  - type: web
    name: qsl-system
    env: node
    buildCommand: npm install
    startCommand: npm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 3000
```

### 2. 连接GitHub仓库到Render

---

## 通用PaaS配置

### 环境变量要求
- `NODE_ENV=production`
- `PORT=3000` (或平台分配的端口)

### 构建脚本
```bash
npm install --production
npm start
```

### 监控端点
- `/health` - 健康检查
- `/metrics` - Prometheus指标

### 系统特性
- ✅ 自动端口检测
- ✅ 环境变量配置
- ✅ 生产环境优化
- ✅ 性能监控
- ✅ 错误处理