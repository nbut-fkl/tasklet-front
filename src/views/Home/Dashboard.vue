<template>
  <div class="dashboard">
    <div class="page-header">
      <div class="header-left">
        <h2>运行报表</h2>
        <p class="page-description">查看系统运行状态和统计信息</p>
      </div>
      <el-button 
        type="primary" 
        :icon="Refresh" 
        @click="loadStatistics"
        :loading="loading"
        class="refresh-btn"
      >
        刷新数据
      </el-button>
    </div>

    <div v-loading="loading" class="dashboard-content">
      <!-- 内存使用情况 -->
      <el-card class="section-card memory-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <el-icon size="20" color="#409EFF"><Cpu /></el-icon>
            <span>内存使用情况</span>
          </div>
        </template>
        <div class="memory-content">
          <div class="memory-stats">
            <div class="memory-stat-item">
              <div class="memory-label">内存总大小</div>
              <div class="memory-value">{{ formatNumber(statistics.memorySize) }} <span class="unit">MB</span></div>
            </div>
            <div class="memory-stat-item">
              <div class="memory-label">内存占用</div>
              <div class="memory-value">{{ formatNumber(statistics.memoryUsage) }} <span class="unit">MB</span></div>
            </div>
            <div class="memory-stat-item">
              <div class="memory-label">使用率</div>
              <div class="memory-value percentage">{{ memoryPercentage.toFixed(1) }}<span class="unit">%</span></div>
            </div>
          </div>
          <el-progress 
            :percentage="memoryPercentage" 
            :color="getMemoryColor(memoryPercentage)"
            :stroke-width="16"
            :show-text="false"
            class="memory-progress"
          />
        </div>
      </el-card>

      <!-- 任务调度统计 -->
      <el-card class="section-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <el-icon size="20" color="#67C23A"><List /></el-icon>
            <span>任务调度统计</span>
          </div>
        </template>
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-icon-wrapper success">
              <el-icon size="20"><SuccessFilled /></el-icon>
            </div>
            <div class="stat-details">
              <div class="stat-number">{{ formatNumber(statistics.taskHandleSuccess) }}</div>
              <div class="stat-label">调度成功</div>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-icon-wrapper danger">
              <el-icon size="20"><WarningFilled /></el-icon>
            </div>
            <div class="stat-details">
              <div class="stat-number">{{ formatNumber(statistics.taskHandleFail) }}</div>
              <div class="stat-label">调度失败</div>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-icon-wrapper primary">
              <el-icon size="20"><Clock /></el-icon>
            </div>
            <div class="stat-details">
              <div class="stat-number">{{ formatNumber(statistics.taskRunning) }}</div>
              <div class="stat-label">运行中/等待</div>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-icon-wrapper info">
              <el-icon size="20"><DataBoard /></el-icon>
            </div>
            <div class="stat-details">
              <div class="stat-number">{{ formatNumber(statistics.taskHandleTotal) }}</div>
              <div class="stat-label">调度总数</div>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 消息队列统计 -->
      <el-card class="section-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <el-icon size="20" color="#E6A23C"><Message /></el-icon>
            <span>消息队列统计</span>
          </div>
        </template>
        <div class="stats-grid stats-grid-2">
          <div class="stat-item">
            <div class="stat-icon-wrapper warning">
              <el-icon size="20"><Upload /></el-icon>
            </div>
            <div class="stat-details">
              <div class="stat-number">{{ formatNumber(statistics.messageSendTotal) }}</div>
              <div class="stat-label">发送消息总数</div>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-icon-wrapper info">
              <el-icon size="20"><Folder /></el-icon>
            </div>
            <div class="stat-details">
              <div class="stat-number">{{ formatNumber(statistics.messageInQueueTotal) }}</div>
              <div class="stat-label">队列中消息数</div>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 通知发送统计 -->
      <el-card class="section-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <el-icon size="20" color="#9C27B0"><Bell /></el-icon>
            <span>通知发送统计</span>
          </div>
        </template>
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-icon-wrapper dingding">
              <el-icon size="20"><ChatDotRound /></el-icon>
            </div>
            <div class="stat-details">
              <div class="stat-number">{{ formatNumber(statistics.sendDingDingTotal) }}</div>
              <div class="stat-label">钉钉通知</div>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-icon-wrapper email">
              <el-icon size="20"><Message /></el-icon>
            </div>
            <div class="stat-details">
              <div class="stat-number">{{ formatNumber(statistics.sendEmailTotal) }}</div>
              <div class="stat-label">邮箱通知</div>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-icon-wrapper sms">
              <el-icon size="20"><Message /></el-icon>
            </div>
            <div class="stat-details">
              <div class="stat-number">{{ formatNumber(statistics.sendSmsTotal) }}</div>
              <div class="stat-label">短信通知</div>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-icon-wrapper wechat">
              <el-icon size="20"><ChatLineRound /></el-icon>
            </div>
            <div class="stat-details">
              <div class="stat-number">{{ formatNumber(statistics.sendWechatTotal) }}</div>
              <div class="stat-label">企业微信通知</div>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  SuccessFilled,
  WarningFilled,
  Clock,
  Cpu,
  List,
  Message,
  Bell,
  Refresh,
  Upload,
  Folder,
  DataBoard,
  ChatDotRound,
  ChatLineRound
} from '@element-plus/icons-vue'
import { dashboardApi } from '@/api/dashboard'

const loading = ref(false)
const statistics = ref({
  memorySize: 0,
  memoryUsage: 0,
  messageSendTotal: 0,
  messageInQueueTotal: 0,
  taskHandleTotal: 0,
  taskHandleSuccess: 0,
  taskHandleFail: 0,
  taskRunning: 0,
  sendDingDingTotal: 0,
  sendEmailTotal: 0,
  sendSmsTotal: 0,
  sendWechatTotal: 0
})

const memoryPercentage = computed(() => {
  if (!statistics.value.memorySize || statistics.value.memorySize === 0) {
    return 0
  }
  console.log((statistics.value.memoryUsage / statistics.value.memorySize) * 100)
  return (statistics.value.memoryUsage / statistics.value.memorySize) * 100
})

const formatNumber = (num) => {
  if (num === null || num === undefined) return '0'
  return Number(num).toLocaleString('zh-CN')
}

const getMemoryColor = (percentage) => {
  if (percentage < 50) return '#67C23A'
  if (percentage < 80) return '#E6A23C'
  return '#F56C6C'
}

const loadStatistics = async () => {
  loading.value = true
  try {
    const data = await dashboardApi.statistics()
    if (data) {
      statistics.value = {
        memorySize: data.memorySize || 0,
        memoryUsage: data.memoryUsage || 0,
        messageSendTotal: data.messageSendTotal || 0,
        messageInQueueTotal: data.messageInQueueTotal || 0,
        taskHandleTotal: data.taskHandleTotal || 0,
        taskHandleSuccess: data.taskHandleSuccess || 0,
        taskHandleFail: data.taskHandleFail || 0,
        taskRunning: data.taskRunning || 0,
        sendDingDingTotal: data.sendDingDingTotal || 0,
        sendEmailTotal: data.sendEmailTotal || 0,
        sendSmsTotal: data.sendSmsTotal || 0,
        sendWechatTotal: data.sendWechatTotal || 0
      }
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
    ElMessage.error('加载统计数据失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadStatistics()
})
</script>

<style scoped>
.dashboard {
  height: 100%;
  padding: 20px;
  background: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.page-header {
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px;
}

.header-left h2 {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 4px 0;
}

.page-description {
  color: #909399;
  font-size: 14px;
  margin: 0;
}

.refresh-btn {
  height: 36px;
  padding: 0 20px;
}

.dashboard-content {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.section-card {
  border: none;
  border-radius: 8px;
  transition: all 0.3s ease;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.section-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.memory-card {
  grid-column: 1 / -1;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.memory-content {
  padding: 4px 0;
}

.memory-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 20px;
  padding: 0 4px;
}

.memory-stat-item {
  text-align: center;
}

.memory-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
  font-weight: 400;
}

.memory-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  line-height: 1.2;
}

.memory-value .unit {
  font-size: 14px;
  font-weight: 400;
  color: #909399;
  margin-left: 4px;
}

.memory-value.percentage {
  color: #409EFF;
}

.memory-progress {
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  padding: 4px 0;
}

.stats-grid-2 {
  grid-template-columns: repeat(2, 1fr);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  background: #fafafa;
  transition: all 0.2s ease;
  border: 1px solid #f0f0f0;
}

.stat-item:hover {
  background: #f5f5f5;
  border-color: #e4e7ed;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.stat-icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #ffffff;
}

.stat-icon-wrapper.success {
  background: linear-gradient(135deg, #67C23A, #85ce61);
}

.stat-icon-wrapper.danger {
  background: linear-gradient(135deg, #F56C6C, #f78989);
}

.stat-icon-wrapper.primary {
  background: linear-gradient(135deg, #409EFF, #66b1ff);
}

.stat-icon-wrapper.info {
  background: linear-gradient(135deg, #909399, #a6a9ad);
}

.stat-icon-wrapper.warning {
  background: linear-gradient(135deg, #E6A23C, #ebb563);
}

.stat-icon-wrapper.dingding {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.stat-icon-wrapper.email {
  background: linear-gradient(135deg, #f093fb, #f5576c);
}

.stat-icon-wrapper.sms {
  background: linear-gradient(135deg, #4facfe, #00f2fe);
}

.stat-icon-wrapper.wechat {
  background: linear-gradient(135deg, #43e97b, #38f9d7);
}

.stat-details {
  flex: 1;
  min-width: 0;
}

.stat-number {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  line-height: 1.3;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  font-weight: 400;
}

/* 响应式设计 */
@media (max-width: 1400px) {
  .dashboard-content {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .memory-card {
    grid-column: 1 / -1;
  }
}

@media (max-width: 992px) {
  .dashboard-content {
    grid-template-columns: 1fr;
  }
  
  .memory-card {
    grid-column: 1;
  }
  
  .memory-stats {
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }
}

@media (max-width: 768px) {
  .dashboard {
    padding: 16px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .refresh-btn {
    width: 100%;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .memory-stats {
    grid-template-columns: 1fr;
    gap: 20px;
  }
}
</style>
