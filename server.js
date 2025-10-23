const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const winston = require('winston');
const expressWinston = require('express-winston');
const promClient = require('prom-client');
const prometheusMiddleware = require('express-prometheus-middleware');

const app = express();
const PORT = process.env.PORT || 3000;

// 性能监控指标
const register = new promClient.Registry();
promClient.collectDefaultMetrics({ register });

// 自定义指标
const httpRequestDuration = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});

const qslCardsSent = new promClient.Counter({
  name: 'qsl_cards_sent_total',
  help: 'Total number of QSL cards sent',
  labelNames: ['version', 'status']
});

const qslCardsReceived = new promClient.Counter({
  name: 'qsl_cards_received_total',
  help: 'Total number of QSL cards received',
  labelNames: ['version', 'status']
});

register.registerMetric(httpRequestDuration);
register.registerMetric(qslCardsSent);
register.registerMetric(qslCardsReceived);

// 日志配置 - 适配PaaS平台
const logTransports = [];

// PaaS平台使用控制台日志
if (process.env.NODE_ENV === 'production' || !process.env.LOG_FILE) {
  logTransports.push(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  );
} else {
  // 本地环境使用文件日志
  logTransports.push(
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  );
}

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'qsl-system' },
  transports: logTransports
});

// 安全中间件
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https://qsl.dcfgju.com"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'"]
    }
  }
}));

// CORS配置
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? false : ['http://localhost:3000'],
  credentials: true
}));

// 压缩
app.use(compression());

// 限流 - 适配PaaS平台环境
const limiterConfig = {
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) || 15 * 60 * 1000, // 15分钟
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100, // 限制每个IP每15分钟最多100个请求
  message: '请求过于频繁，请稍后再试'
};

// PaaS平台环境下调整限流策略
if (process.env.NODE_ENV === 'production') {
  limiterConfig.max = 200; // 生产环境放宽限制
  limiterConfig.skip = (req) => {
    // 跳过健康检查和指标端点的限流
    return req.path === '/health' || req.path === '/metrics';
  };
}

const limiter = rateLimit(limiterConfig);

// HTTP请求日志
app.use(expressWinston.logger({
  winstonInstance: logger,
  statusLevels: true
}));

// Prometheus指标中间件 - 适配PaaS平台
const metricsConfig = {
  metricsPath: '/metrics',
  collectDefaultMetrics: true,
  requestDurationBuckets: [0.1, 0.5, 1, 1.5, 2, 3, 5, 10],
  requestLengthBuckets: [512, 1024, 5120, 10240, 51200, 102400],
  responseLengthBuckets: [512, 1024, 5120, 10240, 51200, 102400]
};

// 生产环境优化配置
if (process.env.NODE_ENV === 'production') {
  metricsConfig.collectDefaultMetrics = true;
}

app.use(prometheusMiddleware(metricsConfig));

// 解析JSON和URL编码
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 静态文件服务
app.use(express.static(path.join(__dirname, 'public')));

// QSL卡片版本定义
const qslVersions = [
  { id: 'standard', name: '标准版', description: '传统QSL卡片样式' },
  { id: 'modern', name: '现代版', description: '现代简约设计' },
  { id: 'classic', name: '经典版', description: '经典复古风格' },
  { id: 'digital', name: '数字版', description: '数字化设计' },
  { id: 'custom', name: '定制版', description: '个性化定制' }
];

// API路由
app.get('/api/versions', (req, res) => {
  res.json(qslVersions);
});

app.post('/api/send-qsl', (req, res) => {
  const { versions, recipient, message } = req.body;
  
  // 记录发送指标
  versions.forEach(version => {
    qslCardsSent.inc({ version, status: 'success' });
  });
  
  logger.info('QSL卡片发送请求', { versions, recipient, message });
  
  // 模拟发送过程
  setTimeout(() => {
    res.json({ 
      success: true, 
      message: 'QSL卡片发送成功',
      sentVersions: versions,
      timestamp: new Date().toISOString()
    });
  }, 1000);
});

app.post('/api/receive-qsl', (req, res) => {
  const { version, sender, message } = req.body;
  
  // 记录接收指标
  qslCardsReceived.inc({ version, status: 'received' });
  
  logger.info('QSL卡片接收', { version, sender, message });
  
  res.json({ 
    success: true, 
    message: 'QSL卡片接收成功',
    receivedVersion: version,
    timestamp: new Date().toISOString()
  });
});

// 性能监控端点 - 适配PaaS平台
app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (error) {
    logger.error('获取指标失败', error);
    res.status(500).json({ error: '获取指标失败' });
  }
});

// 健康检查 - 适配PaaS平台
app.get('/health', (req, res) => {
  const healthStatus = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.version,
    environment: process.env.NODE_ENV || 'development'
  };
  
  res.json(healthStatus);
});

// 主页路由
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 错误处理中间件
app.use(expressWinston.errorLogger({
  winstonInstance: logger
}));

app.use((err, req, res, next) => {
  logger.error('未处理的错误', err);
  res.status(500).json({ 
    error: '服务器内部错误',
    message: process.env.NODE_ENV === 'development' ? err.message : '请联系技术支持'
  });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ error: '页面未找到' });
});

// 启动服务器 - 适配PaaS平台
const server = app.listen(PORT, () => {
  logger.info(`🚀 QSL智能收发系统已启动`);
  logger.info(`📡 服务地址: http://localhost:${PORT}`);
  logger.info(`🏥 健康检查: http://localhost:${PORT}/health`);
  logger.info(`📊 性能指标: http://localhost:${PORT}/metrics`);
  logger.info(`📱 系统状态: ${process.env.NODE_ENV || 'development'}模式`);
});

// 优雅关闭处理
process.on('SIGTERM', () => {
  logger.info('收到SIGTERM信号，正在优雅关闭...');
  server.close(() => {
    logger.info('服务器已关闭');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('收到SIGINT信号，正在优雅关闭...');
  server.close(() => {
    logger.info('服务器已关闭');
    process.exit(0);
  });
});

module.exports = app;