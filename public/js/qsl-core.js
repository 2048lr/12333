const QSLSystem = {
  // 系统配置
  config: {
    apiUrl: '/api',
    refreshInterval: 5000,
    maxRetries: 3,
    timeout: 10000
  },

  // 性能监控
  metrics: {
    startTime: Date.now(),
    requests: 0,
    errors: 0,
    sentCards: 0,
    receivedCards: 0,
    
    recordRequest() {
      this.requests++;
      this.updateDisplay();
    },
    
    recordError() {
      this.errors++;
      this.updateDisplay();
    },
    
    recordSent(count = 1) {
      this.sentCards += count;
      this.updateDisplay();
    },
    
    recordReceived(count = 1) {
      this.receivedCards += count;
      this.updateDisplay();
    },
    
    updateDisplay() {
      const uptime = Math.floor((Date.now() - this.startTime) / 1000);
      const successRate = this.requests > 0 ? 
        ((this.requests - this.errors) / this.requests * 100).toFixed(1) : 100;
      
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
          <span class="metric-value">${this.sentCards}</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">已接收:</span>
          <span class="metric-value">${this.receivedCards}</span>
        </div>
      `;
      
      const metricsPanel = document.querySelector('.metrics-panel');
      if (metricsPanel) {
        metricsPanel.innerHTML = metricsHtml;
      }
    },
    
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
  },

  // API请求方法
  async apiRequest(endpoint, options = {}) {
    this.metrics.recordRequest();
    
    try {
      const response = await fetch(`${this.config.apiUrl}${endpoint}`, {
        timeout: this.config.timeout,
        ...options
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      this.metrics.recordError();
      console.error(`API请求失败: ${endpoint}`, error);
      throw error;
    }
  },

  // 获取QSL版本
  async getQSLVersions() {
    try {
      const data = await this.apiRequest('/qsl/versions');
      return data.versions;
    } catch (error) {
      console.error('获取QSL版本失败:', error);
      return [];
    }
  },

  // 发送QSL卡片
  async sendQSLCards(callsign, selectedVersions, notes) {
    try {
      const response = await this.apiRequest('/qsl/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          callsign,
          versions: selectedVersions,
          notes
        })
      });
      
      this.metrics.recordSent(selectedVersions.length);
      return response;
    } catch (error) {
      console.error('发送QSL卡片失败:', error);
      throw error;
    }
  },

  // 接收QSL卡片
  async receiveQSLCards(callsign, versions, notes) {
    try {
      const response = await this.apiRequest('/qsl/receive', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          callsign,
          versions,
          notes
        })
      });
      
      this.metrics.recordReceived(versions.length);
      return response;
    } catch (error) {
      console.error('接收QSL卡片失败:', error);
      throw error;
    }
  },

  // 显示通知
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 300);
    }, 3000);
  },

  // 初始化系统
  init() {
    console.log('QSL智能收发系统初始化...');
    
    // 初始化性能监控
    this.metrics.updateDisplay();
    
    // 定期更新性能指标
    setInterval(() => {
      this.metrics.updateDisplay();
    }, 5000);
    
    console.log('QSL智能收发系统初始化完成');
  }
};

// 页面加载完成后初始化
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    QSLSystem.init();
  });
  
  // 将QSLSystem暴露到全局作用域
  window.QSLSystem = QSLSystem;
}

// 导出给Node.js使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = QSLSystem;
}