<template>
  <div class="tasks-handle">
    <el-card shadow="never" class="handle-card">
      <template #header>
        <div class="card-header">
          <span class="title">任务执行步骤</span>
          <el-tag :type="connectionStatus === 'connected' ? 'success' : 'danger'">
            {{ connectionStatus === 'connected' ? '已连接' : '未连接' }}
          </el-tag>
        </div>
      </template>
      
      <div v-if="stepsList.length === 0" class="empty-steps">
        <el-empty description="等待任务执行..." :image-size="100" />
      </div>
      
      <div v-else class="steps-container">
        <el-timeline>
          <el-timeline-item
            v-for="(step, index) in stepsList"
            :key="index"
            :timestamp="step.timestamp"
            placement="top"
            :type="getStepType(step.step)"
            :icon="getStepIcon(step.step)"  
            size="large"
          >
            <el-card shadow="hover" class="step-card">
              <div class="step-header">
                <span class="step-title">{{ step.step }}</span>
                <el-tag :type="getStepTagType(step.step)" size="small">
                  {{ getStepStatusText(step.step) }}
                </el-tag>
              </div>
              <div v-if="step.result" class="step-result">
                <div class="result-header">
                  <el-icon><Document /></el-icon>
                  <span>执行结果</span>
                </div>
                <div class="result-content">
                  <pre class="json-content">{{ formatResult(step.result) }}</pre>
                </div>
              </div>
            </el-card>
          </el-timeline-item>
        </el-timeline>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import Cookies from 'js-cookie'
import { ElMessage } from 'element-plus'
import { 
  Document,
  CircleCheck,
  CircleClose,
  Loading,
  Timer
} from '@element-plus/icons-vue'

const props = defineProps({
  jobSchedule: { type: Object, required: true },
})

const router = useRouter()
const wsUrl = 'ws://localhost:9090/websocket/job/handle/'
const socket = ref(null)
const connectionStatus = ref('disconnected')
const stepsList = ref([])

// 步骤类型映射
const stepTypeMap = {
  'start': 'primary',
  'init': 'info',
  'preProcess': 'warning',
  'process': 'success',
  'postProcess': 'warning',
  'kill': 'danger',
  'finish': 'success',
  'unknown': 'info'
}

// 获取步骤类型
const getStepType = (step) => {
  if (!step) return 'primary'
  const stepKey = step.toLowerCase()
  if (stepKey.includes('finish') || stepKey.includes('结束')) return 'success'
  if (stepKey.includes('kill') || stepKey.includes('销毁')) return 'danger'
  if (stepKey.includes('start') || stepKey.includes('开始')) return 'primary'
  return 'info'
}

// 获取步骤图标
const getStepIcon = (step) => {
  if (!step) return Timer
  const stepKey = step.toLowerCase()
  if (stepKey.includes('finish') || stepKey.includes('结束')) return CircleCheck
  if (stepKey.includes('kill') || stepKey.includes('销毁')) return CircleClose
  return Loading
}

// 获取步骤标签类型
const getStepTagType = (step) => {
  if (!step) return 'info'
  const stepKey = step.toLowerCase()
  if (stepKey.includes('finish') || stepKey.includes('结束')) return 'success'
  if (stepKey.includes('kill') || stepKey.includes('销毁')) return 'danger'
  if (stepKey.includes('start') || stepKey.includes('开始')) return 'primary'
  return 'info'
}

// 获取步骤状态文本
const getStepStatusText = (step) => {
  if (!step) return '未知'
  // 如果 step 已经是中文描述，直接返回
  if (step.includes('开始') || step.includes('初始化') || step.includes('执行') || 
      step.includes('销毁') || step.includes('结束')) {
    return step
  }
  // 否则返回 step 本身（可能已经是描述）
  return step
}

// 格式化结果 JSON
const formatResult = (result) => {
  if (!result) return ''
  try {
    // 如果是字符串，尝试解析为 JSON
    const parsed = typeof result === 'string' ? JSON.parse(result) : result
    return JSON.stringify(parsed, null, 2)
  } catch (e) {
    // 如果不是 JSON，直接返回原字符串
    return result
  }
}

// 初始化 WebSocket
const initWebSocket = () => {
  const token = Cookies.get('tasklet')
  if (!token) {
    ElMessage.error('用户登录凭证不存在')
    router.push('/login')
    return
  }

  try {
  socket.value = new WebSocket(wsUrl + token)

    socket.value.onopen = () => {
    console.log('WebSocket 连接已建立')
      connectionStatus.value = 'connected'
  }

    socket.value.onmessage = (event) => {
      try {
    const data = JSON.parse(event.data)
        if (data.jobId == props.jobSchedule.id) {
          // 添加时间戳并添加到步骤列表
          const stepData = {
            step: data.step || data.desc || '未知步骤',
            result: data.result || '',
            timestamp: new Date().toLocaleString('zh-CN')
          }
          stepsList.value.push(stepData)
          // 自动滚动到底部
          setTimeout(() => {
            const container = document.querySelector('.steps-container')
            if (container) {
              container.scrollTop = container.scrollHeight
            }
          }, 100)
        }
      } catch (error) {
        console.error('解析 WebSocket 消息失败:', error)
      }
    }

    socket.value.onerror = (error) => {
    console.error('WebSocket 错误:', error)
      connectionStatus.value = 'error'
      ElMessage.error('WebSocket 连接错误')
  }

    socket.value.onclose = () => {
    console.log('WebSocket 连接已关闭')
      connectionStatus.value = 'disconnected'
    }
  } catch (error) {
    console.error('WebSocket 初始化失败:', error)
    ElMessage.error('WebSocket 连接失败')
  }
}

// 关闭 WebSocket
const closeWebSocket = () => {
  if (socket.value) {
    socket.value.close()
    socket.value = null
  }
}

// 监听 jobSchedule 变化，重置步骤列表
watch(() => props.jobSchedule?.jobId, (newJobId, oldJobId) => {
  if (newJobId !== oldJobId) {
    stepsList.value = []
    closeWebSocket()
    initWebSocket()
  }
})

const clearData = ()=>{
  stepsList.value = []
}

defineExpose({
  clearData
})

onMounted(() => {
  initWebSocket()
})

onUnmounted(() => {
  closeWebSocket()
})
</script>

<style scoped>
.tasks-handle {
  padding: 20px;
}

.handle-card {
  border-radius: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.empty-steps {
  padding: 40px 0;
}

.steps-container {
  max-height: 600px;
  overflow-y: auto;
  padding: 20px 0;
}

.step-card {
  margin-bottom: 10px;
  border-radius: 6px;
}

.step-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.step-title {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
}

.step-result {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
}

.result-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #606266;
}

.result-content {
  background: #f5f7fa;
  border-radius: 4px;
  padding: 12px;
  border: 1px solid #e4e7ed;
}

.json-content {
  margin: 0;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;
  color: #606266;
  white-space: pre-wrap;
  word-wrap: break-word;
  max-height: 300px;
  overflow-y: auto;
}

/* 滚动条样式 */
.steps-container::-webkit-scrollbar,
.json-content::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.steps-container::-webkit-scrollbar-track,
.json-content::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.steps-container::-webkit-scrollbar-thumb,
.json-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.steps-container::-webkit-scrollbar-thumb:hover,
.json-content::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
