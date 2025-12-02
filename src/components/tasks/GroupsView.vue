<template>
  <div class="groups-view">
    <div class="view-header">
      <h3>项目分组</h3>
      <div class="header-actions">
        <el-button type="primary" @click="openGroupCreateDialog">创建分组</el-button>
        <el-button type="primary" @click="loadGroups">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <div v-if="groupsList.length > 0" class="groups-grid">
      <el-card 
        v-for="group in groupsList" 
        :key="group.id"
        class="group-card"
        shadow="hover"
        @click="$emit('enter-group', group)"
      >
        <div class="card-content">
          <div class="card-icon">
            <el-icon size="32" color="#409EFF"><Folder /></el-icon>
          </div>
          <div class="card-info">
            <h4>{{ group.name }}</h4>
            <p>{{ group.description || '暂无描述' }}</p>
            <div class="card-meta">
              <span class="meta-item">
                <el-icon><Calendar /></el-icon>
                {{ formatDate(group.createdAt) }}
              </span>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <div v-else class="empty-state">
      <el-empty :image-size="120" description="暂无分组">
        <template #image>
          <el-icon size="120" color="#C0C4CC"><Folder /></el-icon>
        </template>
        <template #description>
          <p>暂无项目分组</p>
        </template>
      </el-empty>
    </div>

    <el-dialog v-model="groupDialogVisible" title="创建项目分组" width="500px" :close-on-click-modal="false">
      <el-form :model="groupForm" label-width="90px" :rules="groupRules" ref="groupFormRef">
        <el-form-item label="执行器" prop="executorUuid" required>
          <el-select v-model="groupForm.executorUuid" placeholder="请选择执行器" filterable>
            <el-option v-for="item in executorOptions" :key="item.uniqueId" :label="item.name" :value="item.uniqueId" />
          </el-select>
        </el-form-item>
        <el-form-item label="分组名称" prop="name" required>
          <el-input v-model="groupForm.name" maxlength="50" />
        </el-form-item>
        <el-form-item label="编码" prop="code" required>
          <el-input v-model="groupForm.code" maxlength="50" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="groupForm.description" type="textarea" rows="3" maxlength="200" show-word-limit />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="groupDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitGroupForm" :loading="groupDialogLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, Folder, Calendar } from '@element-plus/icons-vue'
import { groupApi, executorApi } from '../../api/job'

const groupsList = ref([])
const groupsTotal = ref(0)
const groupsPagination = ref({
  pageNum: 1,
  pageSize: 20,
  myCreated: false
})

const groupDialogVisible = ref(false)
const groupDialogLoading = ref(false)
const groupForm = reactive({
  executorUuid: '',
  name: '',
  code: '',
  description: ''
})
const groupFormRef = ref(null)
const groupRules = {
  executorUuid: [ { required: true, message: '请选择执行器', trigger: 'change' } ],
  name: [ { required: true, message: '请输入分组名称', trigger: 'blur' } ],
  code: [ { required: true, message: '请输入编码', trigger: 'blur' } ]
}
const executorOptions = ref([])

const loadGroups = async () => {
  try {
    const response = await groupApi.list(groupsPagination.value)
    groupsList.value = response.dataList || []
    groupsTotal.value = response.total || 0
  } catch (error) {
    ElMessage.error('加载分组列表失败')
    console.error('Load groups error:', error)
  }
}

const openGroupCreateDialog = async () => {
  groupForm.executorUuid = ''
  groupForm.name = ''
  groupForm.code = ''
  groupForm.description = ''
  groupDialogVisible.value = true
  try {
    const res = await executorApi.list({})
    executorOptions.value = Array.isArray(res) ? res : (res?.dataList || [])
  } catch (e) {
    ElMessage.error('获取执行器列表失败')
  }
}

const submitGroupForm = () => {
  groupFormRef.value.validate(async (valid) => {
    if (!valid) return
    groupDialogLoading.value = true
    try {
      await groupApi.add({ ...groupForm })
      ElMessage.success('创建成功')
      groupDialogVisible.value = false
      loadGroups()
    } finally {
      groupDialogLoading.value = false
    }
  })
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('zh-CN')
}

onMounted(() => {
  loadGroups()
})
</script>

<style scoped>
.view-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; padding: 16px 0; border-bottom: 1px solid #f0f0f0; }
.header-actions { display: flex; gap: 12px; }
.groups-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; margin-bottom: 24px; }
.group-card { border: none; border-radius: 12px; transition: all 0.3s ease; cursor: pointer; background: linear-gradient(135deg, #f8f9fa, #ffffff); }
.group-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15); }
.card-content { display: flex; align-items: flex-start; gap: 16px; padding: 8px; }
.card-info h4 { font-size: 16px; font-weight: 600; color: #2c3e50; margin: 0 0 8px 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.card-info p { font-size: 14px; color: #909399; margin: 0 0 12px 0; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.card-meta { display: flex; align-items: center; gap: 16px; }
.empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 400px; color: #909399; background: linear-gradient(135deg, #f8f9fa, #ffffff); border-radius: 12px; margin: 20px 0; }
</style>

