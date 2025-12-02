<template>
  <div class="executors">
    <div class="page-header">
      <h2>执行器管理</h2>
      <p class="page-description">创建、编辑和管理调度执行器</p>
      <el-button type="primary" style="float: right; margin-top: -48px;" @click="dialogVisible = true">
        新增执行器
      </el-button>
    </div>

    <!-- 查询表单 -->
    <el-card shadow="never" class="search-card">
      <el-form :model="searchForm" :inline="true" class="search-form">
        <el-form-item label="执行器名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入执行器名称"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :loading="loading">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>·

    <!-- 数据表格 -->
    <el-card shadow="never" class="table-card">
      <el-table
        v-loading="loading"
        :data="executorList"
        stripe
        style="width: 100%"
        empty-text="暂无数据"
      >
        <el-table-column prop="name" label="执行器名称" />
        <el-table-column prop="type" label="类型">
          <template #default="{ row }">
            <el-tag :type="row.type === 1 ? 'success' : 'warning'">
              {{ row.type === 1 ? '自动注册' : '手动创建' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="address" label="执行器地址"/>
        <el-table-column prop="createTime" label="创建时间">
          <template #default="{ row }">
            {{ formatDateTime(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="lastHeartbeat" label="最后心跳">
          <template #default="{ row }">
            <span :class="{ 'heartbeat-offline': isOffline(row.lastHeartbeat) }">
              {{ formatDateTime(row.lastHeartbeat) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="状态" >
          <template #default="{ row }">
            <el-tag v-if="row.type == 1" :type="isOffline(row.lastHeartbeat) ? 'danger' : 'success'">
              {{ isOffline(row.lastHeartbeat) ? '离线' : '在线' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.pageNum"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增执行器弹窗 -->
    <el-dialog v-model="dialogVisible" title="新增执行器" width="600px" :close-on-click-modal="false">
      <el-form :model="executorForm" label-width="80px">
        <el-form-item label="名称" prop="name" required>
          <el-input v-model="executorForm.name" maxlength="50" />
        </el-form-item>
        <el-form-item label="地址" prop="address" required>
          <el-input placeholder="多个地址;分号隔开" v-model="executorForm.address" maxlength="200" />
        </el-form-item>
        <el-form-item label="注册类型" prop="type" >
          <el-radio-group :disabled="true" v-model="executorForm.type">
    <el-radio :value="1">自动注册</el-radio>
    <el-radio :value="2">手动注册</el-radio>
  </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitExecutor" :loading="dialogLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import { executorApi } from '@/api/job'
// 新增执行器弹窗相关
const dialogVisible = ref(false)
const dialogLoading = ref(false)
const executorForm = reactive({
  name: '',
  address: '',
  type:2
})
const submitExecutor = async () => {
  if (!executorForm.name || !executorForm.address) {
    ElMessage.warning('名称和地址不能为空')
    return
  }
  dialogLoading.value = true
  try {
    await executorApi.add({
      name: executorForm.name,
      address: executorForm.address,
      type: 2 // 固定为手动创建
    })
    ElMessage.success('新增成功')
    dialogVisible.value = false
    executorForm.name = ''
    executorForm.address = ''
    getExecutorList()
  } catch (e) {
    ElMessage.error('新增失败')
  } finally {
    dialogLoading.value = false
  }
}

// 响应式数据
const loading = ref(false)
const executorList = ref([])

// 查询表单
const searchForm = reactive({
  name: ''
})

// 分页信息
const pagination = reactive({
  pageNum: 1,
  pageSize: 20,
  total: 0
})

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

// 判断是否离线（超过5分钟没有心跳）
const isOffline = (lastHeartbeat) => {
  if (!lastHeartbeat) return true
  const now = new Date()
  const heartbeat = new Date(lastHeartbeat)
  const diffMinutes = (now - heartbeat) / (1000 * 60)
  return diffMinutes > 5
}

// 获取执行器列表
const getExecutorList = async () => {
  try {
    loading.value = true
    const params = {
      name: searchForm.name,
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize
    }
    
    const response = await executorApi.list(params)
    
      executorList.value = response.dataList || []
      pagination.total = response.total || 0

  } catch (error) {
    console.error('获取执行器列表失败:', error)
    ElMessage.error('获取执行器列表失败')
  } finally {
    loading.value = false
  }
}

// 查询
const handleSearch = () => {
  pagination.pageNum = 1
  getExecutorList()
}

// 重置
const handleReset = () => {
  searchForm.name = ''
  pagination.pageNum = 1
  getExecutorList()
}

// 分页大小改变
const handleSizeChange = (val) => {
  pagination.pageSize = val
  pagination.pageNum = 1
  getExecutorList()
}

// 当前页改变
const handleCurrentChange = (val) => {
  pagination.pageNum = val
  getExecutorList()
}

// 组件挂载时获取数据
onMounted(() => {
  getExecutorList()
})
</script>

<style scoped>
.executors {
  height: 100%;
  padding: 20px;
}

.page-header {
  margin-bottom: 24px;
  text-align: center;
}

.page-header h2 {
  font-size: 28px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 8px 0;
  background: linear-gradient(135deg, #667eea, #764ba2);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.page-description {
  color: #909399;
  font-size: 16px;
  margin: 0;
}

.search-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  border-radius: 8px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.heartbeat-offline {
  color: #f56c6c;
}

:deep(.el-table) {
  border-radius: 8px;
}

:deep(.el-table th) {
  background-color: #f8f9fa;
  color: #606266;
  font-weight: 600;
}

:deep(.el-table--striped .el-table__body tr.el-table__row--striped td) {
  background-color: #fafafa;
}

:deep(.el-card__body) {
  padding: 20px;
}
</style>


