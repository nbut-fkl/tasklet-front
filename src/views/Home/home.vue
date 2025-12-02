<template>
  <div class="scheduler-platform">
    <!-- 顶部导航栏 -->
    <el-header class="header">
      <div class="header-content">
        <div class="logo">
          <el-icon size="24" color="#409EFF">
            <Setting />
          </el-icon>
          <span class="logo-text">Tasklet 调度平台</span>
        </div>
        <div class="header-actions">
          <el-dropdown @command="handleCommand">
            <el-button type="text" class="user-info">
              <el-icon><User /></el-icon>
              {{ realName }}
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </el-header>

    <!-- 主体内容区域 -->
    <el-container class="main-container">
      <!-- 侧边导航栏 -->
      <el-aside width="240px" class="sidebar">
        <el-menu
          :default-active="$route.path"
          class="sidebar-menu"
          background-color="#f8f9fa"
          text-color="#606266"
          active-text-color="#409EFF"
          router
        >
          <el-menu-item index="/dashboard">
            <el-icon><DataBoard /></el-icon>
            <span>运行报表</span>
          </el-menu-item>
          <el-menu-item index="/users">
            <el-icon><UserFilled /></el-icon>
            <span>用户管理</span>
          </el-menu-item>
          <el-menu-item index="/tasks">
            <el-icon><List /></el-icon>
            <span>任务管理</span>
          </el-menu-item>
          <el-menu-item index="/logs">
            <el-icon><Document /></el-icon>
            <span>调度日志</span>
          </el-menu-item>
          <el-menu-item index="/executors">
            <el-icon><Cpu /></el-icon>
            <span>执行器管理</span>
          </el-menu-item>
          <el-menu-item index="/notify-config">
            <el-icon><Bell /></el-icon>
            <span>通知配置</span>
          </el-menu-item>
          <el-menu-item index="/notify-ding-config">
            <el-icon><ChatDotRound /></el-icon>
            <span>钉钉通知配置</span>
          </el-menu-item>
          <el-menu-item index="/notify-logs">
            <el-icon><Message /></el-icon>
            <span>通知日志</span>
          </el-menu-item>
          <el-menu-item index="/message">
            <el-icon><Connection /></el-icon>
            <span>消息队列配置</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <!-- 主内容区域 -->
      <el-main class="main-content">
        <div class="content-wrapper">
          <router-view />
        </div>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { 
  Setting, 
  User, 
  DataBoard, 
  UserFilled, 
  List, 
  Document, 
  Cpu,
  Bell,
  Message,
  Connection,
  ChatDotRound,
  ArrowDown,
  SwitchButton
} from '@element-plus/icons-vue'
import {ref, onMounted} from 'vue'
import { useRouter } from 'vue-router'
import { userApi } from '../../api/auth'
import { ElMessage } from 'element-plus'

const router = useRouter()
const realName = ref("")

onMounted(()=>{
  realName.value = localStorage.getItem("realName")
})


const handleCommand =  async (command)=> {
  if (command === 'logout') {
    await userApi.logout(localStorage.getItem("userId"))
    localStorage.removeItem("userId")
    localStorage.removeItem("realName")

    ElMessage.success("退出登录")
    router.push("/login")
  }
}
</script>

<style scoped>
.scheduler-platform {
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;;
}

.header {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
  height: 60px;
  padding: 0;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  padding: 0 24px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-text {
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
  background: linear-gradient(135deg, #667eea, #764ba2);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  color: #606266;
  font-weight: 500;
}

.main-container {
  flex: 1;
  background: transparent;
  overflow-y: hidden;
}

.sidebar {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-right: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 2px 0 20px rgba(0, 0, 0, 0.1);
  overflow-y: hidden;
}

.sidebar-menu {
  border: none;
  height: 100%;
}

.sidebar-menu .el-menu-item {
  height: 56px;
  line-height: 56px;
  margin: 4px 12px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.sidebar-menu .el-menu-item:hover {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  transform: translateX(4px);
}

.sidebar-menu .el-menu-item.is-active {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.main-content {
  background: transparent;
  padding: 0;
  overflow-y: hidden;
}

.content-wrapper {
  height: 100%;
  padding: 24px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  margin: 16px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
}


/* 响应式设计 */
@media (max-width: 768px) {
  .sidebar {
    width: 200px !important;
  }
  
  .content-wrapper {
    margin: 8px;
    padding: 16px;
  }
  
}

/* 滚动条样式 */
.content-wrapper::-webkit-scrollbar {
  width: 6px;
}

.content-wrapper::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
}

.content-wrapper::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 3px;
}

.content-wrapper::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #5a6fd8, #6a4190);
}
</style>
  
  
  