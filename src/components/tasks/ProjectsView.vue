<template>
  <div class="projects-view">
    <div class="view-header">
      <h3>项目列表</h3>
      <div class="header-actions">
        <el-button @click="$emit('back-to-groups')">
          <el-icon><ArrowLeft /></el-icon>
          返回分组
        </el-button>
        <el-button type="primary" @click="openProjectCreateDialog">
          <el-icon><Document /></el-icon>
          创建项目
        </el-button>
        <el-button type="primary" @click="loadProjects">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <div v-if="projectsList.length > 0" class="projects-grid">
      <el-card 
        v-for="project in projectsList" 
        :key="project.id"
        class="project-card"
        shadow="hover"
        @click="$emit('enter-project', project)"
      >
        <div class="card-content">
          <div class="card-icon">
            <el-icon size="32" color="#67C23A"><Document /></el-icon>
          </div>
          <div class="card-info">
            <h4>{{ project.name }}</h4>
            <p>{{ project.description || '暂无描述' }}</p>
            <div class="card-meta">
              <span class="meta-item">
                <el-icon><Calendar /></el-icon>
                {{ formatDate(project.createdAt) }}
              </span>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <div v-else class="empty-state">
      <el-empty :image-size="120" description="暂无项目">
        <template #image>
          <el-icon size="120" color="#C0C4CC"><Document /></el-icon>
        </template>
        <template #description>
          <p>该分组下还没有创建任何项目</p>
        </template>
      </el-empty>
    </div>

    <el-dialog v-model="projectDialogVisible" title="创建项目" width="500px" :close-on-click-modal="false">
      <el-form :model="projectForm" label-width="90px" :rules="projectRules" ref="projectFormRef">
        <el-form-item label="项目名称" prop="name" required>
          <el-input v-model="projectForm.name" maxlength="50" />
        </el-form-item>
        <el-form-item label="编码" prop="code" required>
          <el-input v-model="projectForm.code" maxlength="50" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="projectForm.description" type="textarea" rows="3" maxlength="200" show-word-limit />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="projectDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitProjectForm" :loading="projectDialogLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, Document, Calendar, ArrowLeft } from '@element-plus/icons-vue'
import { projectApi } from '../../api/job'

const props = defineProps({
  groupId: { type: Number, required: true }
})

const projectsList = ref([])
const projectsTotal = ref(0)
const projectsPagination = ref({
  pageNum: 1,
  pageSize: 20,
  groupId: props.groupId,
  myCreated: false
})

watch(() => props.groupId, (val) => {
  projectsPagination.value.groupId = val
  loadProjects()
})

const projectDialogVisible = ref(false)
const projectDialogLoading = ref(false)
const projectForm = reactive({
  projectGroupId: null,
  name: '',
  code: '',
  description: ''
})
const projectFormRef = ref(null)
const projectRules = {
  name: [ { required: true, message: '请输入项目名称', trigger: 'blur' } ],
  code: [ { required: true, message: '请输入编码', trigger: 'blur' } ]
}

const loadProjects = async () => {
  try {
    const response = await projectApi.list(projectsPagination.value)
    projectsList.value = response.dataList || []
    projectsTotal.value = response.total || 0
  } catch (error) {
    ElMessage.error('加载项目列表失败')
    console.error('Load projects error:', error)
  }
}

const openProjectCreateDialog = () => {
  projectForm.name = ''
  projectForm.code = ''
  projectForm.description = ''
  projectForm.projectGroupId = props.groupId
  projectDialogVisible.value = true
}

const submitProjectForm = () => {
  projectFormRef.value.validate(async (valid) => {
    if (!valid) return
    projectDialogLoading.value = true
    try {
      await projectApi.add({ ...projectForm })
      ElMessage.success('创建成功')
      projectDialogVisible.value = false
      loadProjects()
    } finally {
      projectDialogLoading.value = false
    }
  })
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('zh-CN')
}

onMounted(() => {
  loadProjects()
})
</script>

<style scoped>
.view-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; padding: 16px 0; border-bottom: 1px solid #f0f0f0; }
.header-actions { display: flex; gap: 12px; }
.projects-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; margin-bottom: 24px; }
.project-card { border: none; border-radius: 12px; transition: all 0.3s ease; cursor: pointer; background: linear-gradient(135deg, #f8f9fa, #ffffff); }
.project-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15); }
.card-content { display: flex; align-items: flex-start; gap: 16px; padding: 8px; }
.card-info h4 { font-size: 16px; font-weight: 600; color: #2c3e50; margin: 0 0 8px 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.card-info p { font-size: 14px; color: #909399; margin: 0 0 12px 0; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.card-meta { display: flex; align-items: center; gap: 16px; }
.empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 400px; color: #909399; background: linear-gradient(135deg, #f8f9fa, #ffffff); border-radius: 12px; margin: 20px 0; }
</style>

