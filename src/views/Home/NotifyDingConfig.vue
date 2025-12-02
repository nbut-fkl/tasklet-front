<template>
  <div class="page">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>钉钉通知配置</span>
        </div>
      </template>

      <!-- 查询区域 -->
      <el-form :inline="true" :model="query" class="query-bar" @submit.prevent>
        <el-form-item label="标题关键字">
          <el-input
            v-model="query.titleKey"
            placeholder="请输入标题关键字"
            clearable
            @keyup.enter.native="handleSearch"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="密钥">
          <el-input
            v-model="query.secret"
            placeholder="请输入密钥"
            clearable
            @keyup.enter.native="handleSearch"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="Token">
          <el-input
            v-model="query.token"
            placeholder="请输入Token"
            clearable
            @keyup.enter.native="handleSearch"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
          <el-button type="success" @click="openAdd">新增</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table
        :data="tableData"
        v-loading="loading"
        border
        style="width: 100%"
        :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
      >
        <el-table-column prop="id" label="ID" width="90" />
        <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip />
        <el-table-column prop="remark" label="备注" min-width="200" show-overflow-tooltip />
        <el-table-column prop="secret" label="密钥" min-width="200" show-overflow-tooltip />
        <el-table-column prop="token" label="Token" min-width="200" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="updatedAt" label="更新时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.updatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">修改</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="page.total"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="page.pageSize"
          :current-page="page.pageNum"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>

      <!-- 新增/编辑弹窗 -->
      <el-dialog
        v-model="dialog.visible"
        :title="dialog.mode === 'add' ? '新增钉钉配置' : '修改钉钉配置'"
        width="600px"
        destroy-on-close
      >
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="120px"
        >
          <el-form-item label="标题" prop="title">
            <el-input v-model="form.title" placeholder="请输入标题" clearable />
          </el-form-item>
          <el-form-item label="备注" prop="remark">
            <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
          </el-form-item>
          <el-form-item label="密钥" prop="secret">
            <el-input v-model="form.secret" placeholder="请输入钉钉群聊机器人密钥" clearable />
          </el-form-item>
          <el-form-item label="Token" prop="token">
            <el-input v-model="form.token" placeholder="请输入钉钉群聊机器人token" clearable />
          </el-form-item>
        </el-form>

        <template #footer>
          <span class="dialog-footer">
            <el-button @click="dialog.visible = false">取消</el-button>
            <el-button type="primary" :loading="dialog.saving" @click="handleSave">保存</el-button>
          </span>
        </template>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { noticeDingConfigApi } from '../../api/notice'

const loading = ref(false)
const tableData = ref([])

const query = reactive({
  titleKey: '',
  secret: '',
  token: ''
})

const page = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

function formatDateTime(v) {
  if (!v) return ''
  try {
    // v 可能为字符串或时间戳，尽量以字符串处理
    const d = typeof v === 'string' ? new Date(v) : new Date(Number(v))
    if (Number.isNaN(d.getTime())) return String(v)
    const pad = (n) => (n < 10 ? `0${n}` : `${n}`)
    const yyyy = d.getFullYear()
    const MM = pad(d.getMonth() + 1)
    const dd = pad(d.getDate())
    const hh = pad(d.getHours())
    const mm = pad(d.getMinutes())
    const ss = pad(d.getSeconds())
    return `${yyyy}-${MM}-${dd} ${hh}:${mm}:${ss}`
  } catch (e) {
    return String(v)
  }
}

async function fetchList() {
  loading.value = true
  try {
    const req = {
      titleKey: query.titleKey || '',
      secret: query.secret || '',
      token: query.token || '',
      pageNum: page.pageNum,
      pageSize: page.pageSize
    }
    const res = await noticeDingConfigApi.page(req)
    tableData.value = res?.dataList || []
    page.total = res?.total || 0
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  page.pageNum = 1
  fetchList()
}

function resetSearch() {
  query.titleKey = ''
  query.secret = ''
  query.token = ''
  page.pageNum = 1
  fetchList()
}

function handleSizeChange(size) {
  page.pageSize = size
  page.pageNum = 1
  fetchList()
}

function handleCurrentChange(cur) {
  page.pageNum = cur
  fetchList()
}

onMounted(() => {
  fetchList()
})

// 弹窗与表单
const dialog = reactive({
  visible: false,
  mode: 'add',
  saving: false
})

const formRef = ref()

const form = reactive({
  id: undefined,
  title: '',
  remark: '',
  secret: '',
  token: ''
})

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  secret: [{ required: true, message: '请输入密钥', trigger: 'blur' }],
  token: [{ required: true, message: '请输入Token', trigger: 'blur' }]
}

function resetForm() {
  form.id = undefined
  form.title = ''
  form.remark = ''
  form.secret = ''
  form.token = ''
}

function openAdd() {
  dialog.mode = 'add'
  resetForm()
  dialog.visible = true
}

function openEdit(row) {
  dialog.mode = 'edit'
  resetForm()
  form.id = row.id
  form.title = row.title || ''
  form.remark = row.remark || ''
  form.secret = row.secret || ''
  form.token = row.token || ''
  dialog.visible = true
}

function validate() {
  return new Promise((resolve) => {
    formRef.value?.validate((valid) => {
      resolve(valid)
    })
  })
}

async function handleSave() {
  const valid = await validate()
  if (!valid) return
  dialog.saving = true
  try {
    const payload = {
      id: form.id,
      title: form.title,
      remark: form.remark,
      secret: form.secret,
      token: form.token
    }
    if (dialog.mode === 'add') {
      await noticeDingConfigApi.add(payload)
      ElMessage.success('新增成功')
    } else {
      await noticeDingConfigApi.update(payload)
      ElMessage.success('修改成功')
    }
    dialog.visible = false
    fetchList()
  } catch (error) {
    // 错误信息已在 request.js 中处理
  } finally {
    dialog.saving = false
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(
      `确定要删除配置"${row.title}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await noticeDingConfigApi.delete(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch (error) {
    if (error !== 'cancel') {
      // 错误信息已在 request.js 中处理
    }
  }
}
</script>

<style scoped>
.page {
  padding: 0;
}
.card-header {
  font-weight: 600;
}
.query-bar {
  margin-bottom: 12px;
}
.pagination {
  display: flex;
  justify-content: flex-end;
  padding: 12px 0 4px;
}
</style>

