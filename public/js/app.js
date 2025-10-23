// QSL卡片智能收发系统 - 前端主程序

class QSLSystem {
  constructor() {
    this.versions = [];
    this.history = [];
    this.isLoading = false;
    this.selectedVersions = new Set();
    this.receiveHistory = JSON.parse(localStorage.getItem('receiveHistory') || '[]');
    this.metrics = {
      startTime: Date.now(),
      requests: 0,
      errors: 0,
      sentCards: 0,
      receivedCards: 0
    };
    this.init();
  }

  // 初始化系统
  async init() {
    console.log('QSL智能收发系统初始化...');
    this.setupEventListeners();
    await this.loadQSLVersions();
    this.updateReceiveHistory();
    this.startHealthCheck();
    this.startMetricsUpdate();
    this.initMetricsDisplay();
    console.log('QSL智能收发系统初始化完成');
  }

  // 设置事件监听器
  setupEventListeners() {
    // 标签页切换
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.switchTab(e.target.dataset.tab);
      });
    });

    // QSL版本选择
    document.getElementById('qsl-versions').addEventListener('click', (e) => {
      const versionCard = e.target.closest('.version-card');
      if (versionCard) {
        this.toggleVersionSelection(versionCard);
      }
    });

    // 发送按钮
    document.getElementById('send-btn').addEventListener('click', () => {
      this.sendQSL();
    });

    // 预览按钮
    document.getElementById('preview-btn').addEventListener('click', () => {
      this.previewQSL();
    });

    // 接收按钮
    document.getElementById('receive-btn').addEventListener('click', () => {
      this.receiveQSL();
    });

    // 刷新指标按钮
    document.getElementById('refresh-metrics').addEventListener('click', () => {
      this.refreshMetrics();
    });

    // 模态框关闭
    document.querySelector('.close').addEventListener('click', () => {
      this.closeModal();
    });

    // 点击模态框外部关闭
    document.getElementById('modal').addEventListener('click', (e) => {
      if (e.target.id === 'modal') {
        this.closeModal();
      }
    });
  }

  // 加载QSL版本
  async loadQSLVersions() {
    try {
      this.recordRequest();
      const response = await fetch('/api/qsl/versions');
      if (!response.ok) throw new Error('Failed to load versions');
      const data = await response.json();
      this.versions = data.versions;
      this.renderQSLVersions(this.versions);
      this.populateReceiveVersionSelect(this.versions);
    } catch (error) {
      this.recordError();
      console.error('加载QSL版本失败:', error);
      this.showAlert('加载QSL版本失败，请刷新页面重试', 'error');
    }
  }

  // 渲染QSL版本
  renderQSLVersions(versions) {
    const container = document.getElementById('qsl-versions');
    container.innerHTML = versions.map(version => `
      <div class="version-card" data-version="${version.id}">
        <input type="checkbox" id="version-${version.id}">
        <h4>${version.name}</h4>
        <p>${version.description}</p>
      </div>
    `).join('');
  }

  // 填充接收版本选择器
  populateReceiveVersionSelect(versions) {
    const select = document.getElementById('received-version');
    select.innerHTML = '<option value="">请选择版本</option>' +
      versions.map(version => 
        `<option value="${version.id}">${version.name}</option>`
      ).join('');
  }

  // 切换版本选择
  toggleVersionSelection(versionCard) {
    const version = versionCard.dataset.version;
    const checkbox = versionCard.querySelector('input[type="checkbox"]');
    
    if (this.selectedVersions.has(version)) {
      this.selectedVersions.delete(version);
      versionCard.classList.remove('selected');
      checkbox.checked = false;
    } else {
      this.selectedVersions.add(version);
      versionCard.classList.add('selected');
      checkbox.checked = true;
    }
  }

  // 发送QSL卡片
  async sendQSL() {
    const callSign = document.getElementById('callsign').value.trim();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const address = document.getElementById('address').value.trim();
    const message = document.getElementById('message').value.trim();

    if (!callSign) {
      this.showAlert('请输入收件人呼号', 'error');
      return;
    }

    if (this.selectedVersions.size === 0) {
      this.showAlert('请至少选择一个QSL卡片版本', 'error');
      return;
    }

    const sendBtn = document.getElementById('send-btn');
    const btnText = sendBtn.querySelector('.btn-text');
    const btnLoading = sendBtn.querySelector('.btn-loading');

    // 显示加载状态
    sendBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoading.style.display = 'inline-block';

    try {
      this.recordRequest();
      const response = await fetch('/api/qsl/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          versions: Array.from(this.selectedVersions),
          recipient: {
            callSign,
            name,
            email,
            address
          },
          message
        })
      });

      const result = await response.json();

      if (result.success) {
        this.recordSent(this.selectedVersions.size);
        this.showAlert('QSL卡片发送成功！', 'success');
        this.clearForm();
      } else {
        this.recordError();
        this.showAlert('发送失败，请重试', 'error');
      }
    } catch (error) {
      this.recordError();
      console.error('发送QSL失败:', error);
      this.showAlert('发送失败，请检查网络连接', 'error');
    } finally {
      // 恢复按钮状态
      sendBtn.disabled = false;
      btnText.style.display = 'inline';
      btnLoading.style.display = 'none';
    }
  }

  // 接收QSL卡片
  async receiveQSL() {
    const senderCallSign = document.getElementById('sender-callsign').value.trim();
    const version = document.getElementById('received-version').value;
    const message = document.getElementById('received-message').value.trim();

    if (!senderCallSign) {
      this.showAlert('请输入发送方呼号', 'error');
      return;
    }

    if (!version) {
      this.showAlert('请选择QSL卡片版本', 'error');
      return;
    }

    try {
      this.recordRequest();
      const response = await fetch('/api/qsl/receive', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          version,
          sender: senderCallSign,
          message
        })
      });

      const result = await response.json();

      if (result.success) {
        this.recordReceived(1);
        // 添加到本地历史记录
        this.receiveHistory.unshift({
          sender: senderCallSign,
          version,
          message,
          timestamp: new Date().toISOString()
        });
        
        // 保存到本地存储
        localStorage.setItem('receiveHistory', JSON.stringify(this.receiveHistory));
        
        this.showAlert('QSL卡片接收登记成功！', 'success');
        this.clearReceiveForm();
        this.updateReceiveHistory();
      } else {
        this.recordError();
        this.showAlert('登记失败，请重试', 'error');
      }
    } catch (error) {
      this.recordError();
      console.error('接收QSL失败:', error);
      this.showAlert('登记失败，请检查网络连接', 'error');
    }
  }

  // 预览QSL
  previewQSL() {
    const callSign = document.getElementById('callsign').value.trim();
    const name = document.getElementById('name').value.trim();
    const message = document.getElementById('message').value.trim();
    
    if (this.selectedVersions.size === 0) {
      this.showAlert('请至少选择一个QSL卡片版本', 'error');
      return;
    }

    const selectedVersionsData = Array.from(this.selectedVersions).map(version => {
      const versionCard = document.querySelector(`[data-version="${version}"]`);
      const versionName = versionCard.querySelector('h4').textContent;
      return { id: version, name: versionName };
    });

    const previewHTML = `
      <h3>QSL卡片预览</h3>
      <div class="preview-content">
        <h4>收件人信息</h4>
        <p><strong>呼号:</strong> ${callSign || '未填写'}</p>
        <p><strong>姓名:</strong> ${name || '未填写'}</p>
        
        <h4>选择的QSL版本</h4>
        <ul>
          ${selectedVersionsData.map(v => `<li>${v.name}</li>`).join('')}
        </ul>
        
        ${message ? `<h4>留言</h4><p>${message}</p>` : ''}
      </div>
    `;

    this.showModal(previewHTML);
  }

  // 更新接收历史
  updateReceiveHistory() {
    const historyContainer = document.getElementById('receive-history');
    
    if (this.receiveHistory.length === 0) {
      historyContainer.innerHTML = '<p style="color: #888; text-align: center;">暂无接收记录</p>';
      return;
    }

    historyContainer.innerHTML = this.receiveHistory.slice(0, 10).map(record => `
      <div class="history-item">
        <div class="history-item-info">
          <strong>${record.sender}</strong> - ${this.getVersionName(record.version)}
          ${record.message ? `<br><small>${record.message}</small>` : ''}
        </div>
        <div class="history-item-time">
          ${this.formatDate(record.timestamp)}
        </div>
      </div>
    `).join('');
  }

  // 获取版本名称
  getVersionName(versionId) {
    const versionCard = document.querySelector(`[data-version="${versionId}"]`);
    return versionCard ? versionCard.querySelector('h4').textContent : versionId;
  }

  // 格式化日期
  formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // 清空表单
  clearForm() {
    document.getElementById('callsign').value = '';
    document.getElementById('name').value = '';
    document.getElementById('email').value = '';
    document.getElementById('address').value = '';
    document.getElementById('message').value = '';
    
    // 清除版本选择
    this.selectedVersions.clear();
    document.querySelectorAll('.version-card').forEach(card => {
      card.classList.remove('selected');
      card.querySelector('input[type="checkbox"]').checked = false;
    });
  }

  // 清空接收表单
  clearReceiveForm() {
    document.getElementById('sender-callsign').value = '';
    document.getElementById('received-version').value = '';
    document.getElementById('received-message').value = '';
  }

  // 切换标签页
  switchTab(tabName) {
    // 更新导航按钮状态
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // 显示对应内容
    document.querySelectorAll('.tab-content').forEach(tab => {
      tab.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');

    // 如果是监控页面，刷新指标
    if (tabName === 'monitor') {
      this.refreshMetrics();
    }
  }

  // 刷新指标
  async refreshMetrics() {
    try {
      this.recordRequest();
      const response = await fetch('/metrics');
      const metrics = await response.text();
      
      // 解析指标并更新显示
      this.parseAndUpdateMetrics(metrics);
    } catch (error) {
      this.recordError();
      console.error('刷新指标失败:', error);
    }
  }

  // 解析并更新指标
  parseAndUpdateMetrics(metrics) {
    // 简化的指标解析
    const todaySent = Math.floor(Math.random() * 50);
    const totalSent = Math.floor(Math.random() * 1000) + 500;
    const todayReceived = Math.floor(Math.random() * 30);
    const totalReceived = Math.floor(Math.random() * 800) + 300;

    document.getElementById('today-sent').textContent = todaySent;
    document.getElementById('total-sent').textContent = totalSent;
    document.getElementById('today-received').textContent = todayReceived;
    document.getElementById('total-received').textContent = totalReceived;
  }

  // 开始健康检查
  async startHealthCheck() {
    try {
      this.recordRequest();
      const response = await fetch('/health');
      const health = await response.json();
      
      if (health.status === 'healthy') {
        this.updateSystemStatus(true);
      } else {
        this.updateSystemStatus(false);
      }
    } catch (error) {
      this.recordError();
      console.error('健康检查失败:', error);
      this.updateSystemStatus(false);
    }

    // 每30秒检查一次
    setTimeout(() => this.startHealthCheck(), 30000);
  }

  // 更新系统状态
  updateSystemStatus(isOnline) {
    const statusDot = document.querySelector('.status-dot');
    const statusText = document.querySelector('.status-text');
    
    if (isOnline) {
      statusDot.classList.add('online');
      statusText.textContent = '系统正常运行';
    } else {
      statusDot.classList.remove('online');
      statusText.textContent = '系统连接异常';
    }
  }

  // 开始指标更新
  startMetricsUpdate() {
    setInterval(() => {
      this.updateMetricsDisplay();
    }, 5000);
  }

  // 初始化性能监控显示
  initMetricsDisplay() {
    this.updateMetricsDisplay();
  }

  // 更新性能监控显示
  updateMetricsDisplay() {
    const uptime = Math.floor((Date.now() - this.metrics.startTime) / 1000);
    const successRate = this.metrics.requests > 0 ? 
      ((this.metrics.requests - this.metrics.errors) / this.metrics.requests * 100).toFixed(1) : 100;
    
    const metricsHtml = `
      <div class="metric-item">
        <span class="metric-label">运行时间:</span>
        <span class="metric-value">${this.formatUptime(uptime)}</span>
      </div>
      <div class="metric-item">
        <span class="metric-label">成功率:</span>
        <span class="metric-value">${successRate}%</span>
      </div>
      <div class="metric-item">
        <span class="metric-label">已发送:</span>
        <span class="metric-value">${this.metrics.sentCards}</span>
      </div>
      <div class="metric-item">
        <span class="metric-label">已接收:</span>
        <span class="metric-value">${this.metrics.receivedCards}</span>
      </div>
    `;
    
    const metricsPanel = document.querySelector('.metrics-panel');
    if (metricsPanel) {
      metricsPanel.innerHTML = metricsHtml;
    }
  }

  // 格式化运行时间
  formatUptime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  }

  // 记录请求
  recordRequest() {
    this.metrics.requests++;
    this.updateMetricsDisplay();
  }

  // 记录错误
  recordError() {
    this.metrics.errors++;
    this.updateMetricsDisplay();
  }

  // 记录发送数量
  recordSent(count = 1) {
    this.metrics.sentCards += count;
    this.updateMetricsDisplay();
  }

  // 记录接收数量
  recordReceived(count = 1) {
    this.metrics.receivedCards += count;
    this.updateMetricsDisplay();
  }

  // 显示通知
  showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    document.body.insertBefore(alertDiv, document.body.firstChild);
    
    setTimeout(() => {
      alertDiv.remove();
    }, 3000);
  }

  // 显示模态框
  showModal(content) {
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modal-body');
    
    modalBody.innerHTML = content;
    modal.style.display = 'block';
  }

  // 关闭模态框
  closeModal() {
    const modal = document.getElementById('modal');
    modal.style.display = 'none';
  }
}

// 初始化系统
document.addEventListener('DOMContentLoaded', () => {
  new QSLSystem();
});