<template>
  <div class="page">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>用户管理</span>
        </div>
      </template>

      <!-- 查询区域 -->
      <el-form :inline="true" :model="query" class="query-bar" @submit.prevent>
        <el-form-item label="ID">
          <el-input
            v-model="query.id"
            placeholder="请输入ID"
            clearable
            @keyup.enter.native="handleSearch"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input
            v-model="query.realName"
            placeholder="请输入姓名"
            clearable
            @keyup.enter.native="handleSearch"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="角色">
          <el-input
            v-model="query.role"
            placeholder="请输入角色"
            clearable
            @keyup.enter.native="handleSearch"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input
            v-model="query.email"
            placeholder="请输入邮箱"
            clearable
            @keyup.enter.native="handleSearch"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input
            v-model="query.phone"
            placeholder="请输入手机号"
            clearable
            @keyup.enter.native="handleSearch"
            style="width: 150px"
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
        <el-table-column prop="username" label="用户名" min-width="120" show-overflow-tooltip />
        <el-table-column prop="realName" label="姓名" min-width="120" show-overflow-tooltip />
        <el-table-column prop="email" label="邮箱" min-width="180" show-overflow-tooltip />
        <el-table-column prop="phone" label="手机号" min-width="130" show-overflow-tooltip />
        <el-table-column prop="role" label="角色" min-width="120" show-overflow-tooltip />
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
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">修改</el-button>
            <el-button link type="warning" @click="openChangePassword(row)">修改密码</el-button>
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
        :title="dialog.mode === 'add' ? '新增用户' : '修改用户'"
        width="600px"
        destroy-on-close
      >
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="100px"
        >
          <el-form-item label="用户名" prop="username">
            <el-input 
              v-model="form.username" 
              placeholder="用户名前面默认以组织code开头如：aa_admin" 
              clearable
              :disabled="dialog.mode === 'edit'"
            />
          </el-form-item>
          <el-form-item label="姓名" prop="realName">
            <el-input v-model="form.realName" placeholder="请输入姓名" clearable />
          </el-form-item>
          <el-form-item label="邮箱" prop="email">
            <el-input v-model="form.email" placeholder="请输入邮箱" clearable />
          </el-form-item>
          <el-form-item label="手机号" prop="phone">
            <el-input v-model="form.phone" placeholder="请输入手机号" clearable />
          </el-form-item>
          <el-form-item label="角色" prop="role">
            <el-input v-model="form.role" placeholder="请输入角色" clearable />
          </el-form-item>
          <el-form-item v-if="dialog.mode === 'add'" label="密码" prop="password">
            <el-input 
              v-model="form.password" 
              type="password" 
              placeholder="请输入密码" 
              show-password
              clearable
            />
          </el-form-item>
        </el-form>

        <template #footer>
          <span class="dialog-footer">
            <el-button @click="dialog.visible = false">取消</el-button>
            <el-button type="primary" :loading="dialog.saving" @click="handleSave">保存</el-button>
          </span>
        </template>
      </el-dialog>

      <!-- 修改密码弹窗 -->
      <el-dialog
        v-model="passwordDialog.visible"
        title="修改密码"
        width="500px"
        destroy-on-close
      >
        <el-form
          ref="passwordFormRef"
          :model="passwordForm"
          :rules="passwordRules"
          label-width="120px"
        >
          <el-form-item label="旧密码" prop="oldPassword">
            <el-input 
              v-model="passwordForm.oldPassword" 
              type="password" 
              placeholder="请输入旧密码" 
              show-password
              clearable
            />
          </el-form-item>
          <el-form-item label="新密码" prop="newPassword">
            <el-input 
              v-model="passwordForm.newPassword" 
              type="password" 
              placeholder="请输入新密码" 
              show-password
              clearable
            />
          </el-form-item>
          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input 
              v-model="passwordForm.confirmPassword" 
              type="password" 
              placeholder="请再次输入新密码" 
              show-password
              clearable
            />
          </el-form-item>
        </el-form>

        <template #footer>
          <span class="dialog-footer">
            <el-button @click="passwordDialog.visible = false">取消</el-button>
            <el-button type="primary" :loading="passwordDialog.saving" @click="handleChangePassword">确定</el-button>
          </span>
        </template>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { userApi } from '../../api/auth'

const loading = ref(false)
const tableData = ref([])

const query = reactive({
  realName: '',
  role: '',
  email: '',
  phone: '',
  id: ''
})

const page = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

function formatDateTime(v) {
  if (!v) return ''
  try {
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
      realName: query.realName || '',
      role: query.role || '',
      email: query.email || '',
      phone: query.phone || '',
      id: query.id || '',
      pageNum: page.pageNum,
      pageSize: page.pageSize
    }
    // 如果 id 为空字符串，则不传 id 字段
    if (!req.id) {
      delete req.id
    } else {
      req.id = Number(req.id)
    }
    const res = await userApi.page(req)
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
  query.realName = ''
  query.role = ''
  query.email = ''
  query.phone = ''
  query.id = ''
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

// 新增/编辑弹窗
const dialog = reactive({
  visible: false,
  mode: 'add',
  saving: false
})

const formRef = ref()

const form = reactive({
  id: undefined,
  username: '',
  email: '',
  phone: '',
  realName: '',
  role: '',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  role: [{ required: true, message: '请输入角色', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

function resetForm() {
  form.id = undefined
  form.username = ''
  form.email = ''
  form.phone = ''
  form.realName = ''
  form.role = ''
  form.password = ''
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
  form.username = row.username || ''
  form.email = row.email || ''
  form.phone = row.phone || ''
  form.realName = row.realName || ''
  form.role = row.role || ''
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
      username: form.username,
      email: form.email,
      phone: form.phone,
      realName: form.realName,
      role: form.role
    }
    if (dialog.mode === 'add') {
      payload.password = form.password
      await userApi.create(payload)
      ElMessage.success('新增成功')
    } else {
      await userApi.update(payload)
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
      `确定要删除用户"${row.username}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await userApi.delete(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch (error) {
    if (error !== 'cancel') {
      // 错误信息已在 request.js 中处理
    }
  }
}

// 修改密码弹窗
const passwordDialog = reactive({
  visible: false,
  saving: false
})

const passwordFormRef = ref()

const passwordForm = reactive({
  id: undefined,
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入旧密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

function resetPasswordForm() {
  passwordForm.id = undefined
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
}

function openChangePassword(row) {
  resetPasswordForm()
  passwordForm.id = row.id
  passwordDialog.visible = true
}

function validatePassword() {
  return new Promise((resolve) => {
    passwordFormRef.value?.validate((valid) => {
      resolve(valid)
    })
  })
}

async function handleChangePassword() {
  const valid = await validatePassword()
  if (!valid) return
  passwordDialog.saving = true
  try {
    const payload = {
      id: passwordForm.id,
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword,
      confirmPassword: passwordForm.confirmPassword
    }
    await userApi.updatePassword(payload)
    ElMessage.success('修改密码成功')
    passwordDialog.visible = false
  } catch (error) {
    // 错误信息已在 request.js 中处理
  } finally {
    passwordDialog.saving = false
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
