<template>
  <div class="page">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>通知配置</span>
        </div>
      </template>

      <!-- 查询区域 -->
      <el-form :inline="true" :model="query" class="query-bar" @submit.prevent>
        <el-form-item label="标题">
          <el-input
            v-model="query.title"
            placeholder="请输入标题关键字"
            clearable
            @keyup.enter.native="handleSearch"
            style="width: 260px"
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
        <el-table-column prop="applicationName" label="应用" min-width="140" show-overflow-tooltip />
        <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip />
        <el-table-column prop="remark" label="备注" min-width="200" show-overflow-tooltip />
        <el-table-column prop="realName" label="创建人" width="120" />
        <el-table-column label="通知方式" min-width="200">
          <template #default="{ row }">
            <el-space wrap size="6">
              <el-tag
                v-for="name in row.noticeWayName || []"
                :key="name"
                type="info"
                effect="light"
              >
                {{ name }}
              </el-tag>
            </el-space>
          </template>
        </el-table-column>
        <el-table-column label="通知类型" min-width="220">
          <template #default="{ row }">
            <el-space wrap size="6">
              <template v-for="(name, idx) in row.noticeTypeName || []" :key="name">
                <el-tag
                  :type="tagTypeMap[row.noticeType?.[idx]] || 'info'"
                  effect="light"
                >
                  {{ name }}
                </el-tag>
              </template>
            </el-space>
          </template>
        </el-table-column>
        <el-table-column label="通知行为" min-width="240">
          <template #default="{ row }">
            <el-space wrap size="6">
              <el-tag
                v-for="name in row.noticeBehaviorName || []"
                :key="name"
                type="success"
                effect="light"
              >
                {{ name }}
              </el-tag>
            </el-space>
          </template>
        </el-table-column>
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
        <el-table-column label="操作" fixed="right" width="120">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">修改</el-button>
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
          :current-page="page.pageNumber"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>

      <!-- 新增/编辑弹窗 -->
      <el-dialog
        v-model="dialog.visible"
        :title="dialog.mode === 'add' ? '新增通知配置' : '修改通知配置'"
        width="680px"
        destroy-on-close
      >
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="92px"
        >
          <el-form-item label="应用" prop="application">
            <el-select
              v-model="form.application"
              filterable
              placeholder="请选择应用"
              style="width: 100%"
              clearable
            >
              <el-option
                v-for="item in enumData.applicationList"
                :key="item.code"
                :label="item.desc"
                :value="item.code"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="标题" prop="title">
            <el-input v-model="form.title" placeholder="请输入标题" clearable />
          </el-form-item>
          <el-form-item label="备注" prop="remark">
            <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
          </el-form-item>

          <el-form-item label="通知方式" prop="noticeWay">
            <el-select
              v-model="form.noticeWay"
              multiple
              filterable
              placeholder="请选择通知方式"
              style="width: 100%"
            >
              <el-option
                v-for="item in enumData.wayList"
                :key="item.code"
                :label="item.desc"
                :value="item.code"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="通知类型" prop="noticeType">
            <el-select
              v-model="form.noticeType"
              multiple
              filterable
              placeholder="请选择通知类型"
              style="width: 100%"
            >
              <el-option
                v-for="item in enumData.typeList"
                :key="item.code"
                :label="item.desc"
                :value="item.code"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="通知行为" prop="noticeBehavior">
            <el-select
              v-model="form.noticeBehavior"
              multiple
              filterable
              placeholder="请选择通知行为"
              style="width: 100%"
            >
              <el-option
                v-for="item in enumData.behaviorList"
                :key="item.code"
                :label="item.desc"
                :value="item.code"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="邮箱" prop="email">
            <el-input
              v-model="formInput.email"
              placeholder="请输入邮箱，多个邮箱用分号分隔"
              clearable
            />
          </el-form-item>

          <el-form-item label="短信手机号" prop="sms">
            <el-input
              v-model="formInput.sms"
              placeholder="请输入手机号，多个手机号用分号分隔"
              clearable
            />
          </el-form-item>

          <el-form-item label="钉钉" prop="dingDing">
            <el-select
              v-model="form.dingDing"
              multiple
              filterable
              placeholder="请选择钉钉配置"
              style="width: 100%"
            >
              <el-option
                v-for="item in dingConfigOptions"
                :key="item.id"
                :label="item.title"
                :value="String(item.id)"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="微信" prop="weChat">
            <el-input
              v-model="formInput.weChat"
              placeholder="请输入微信，多个用分号分隔"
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
    </el-card>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { noticeConfigApi, noticeDingConfigApi } from '../../api/notice'

const loading = ref(false)
const tableData = ref([])

const query = reactive({
  title: ''
})

const page = reactive({
  pageNumber: 1,
  pageSize: 10,
  total: 0
})

const tagTypeMap = {
  info: 'info',
  success: 'success',
  warn: 'warning',
  error: 'danger',
  all: 'primary'
}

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
      title: query.title || '',
      pageNumber: page.pageNumber,
      pageSize: page.pageSize
    }
    const res = await noticeConfigApi.list(req)
    // 约定响应结构为 PageResponse<T>
    tableData.value = res?.dataList || res?.data?.dataList || []
    page.total = res?.total ?? res?.data?.total ?? 0
    page.pageNumber = res?.pageNum ?? res?.data?.pageNum ?? page.pageNumber
    page.pageSize = res?.pageSize ?? res?.data?.pageSize ?? page.pageSize
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  page.pageNumber = 1
  fetchList()
}

function resetSearch() {
  query.title = ''
  page.pageNumber = 1
  fetchList()
}

function handleSizeChange(size) {
  page.pageSize = size
  page.pageNumber = 1
  fetchList()
}

function handleCurrentChange(cur) {
  page.pageNumber = cur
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

const enumData = reactive({
  applicationList: [],
  wayList: [],
  typeList: [],
  behaviorList: []
})

// 钉钉配置选项列表
const dingConfigOptions = ref([])

const formRef = ref()

const form = reactive({
  id: undefined,
  application: '',
  title: '',
  remark: '',
  noticeWay: [],
  noticeType: [],
  noticeBehavior: [],
  email: [], // 改为数组类型
  sms: [], // 改为数组类型
  dingDing: [], // 数组类型，存储选中的 id（字符串）
  weChat: [] // 改为数组类型
})

// 用于输入框显示的字符串（分号分隔）
const formInput = reactive({
  email: '',
  sms: '',
  weChat: ''
})

const rules = {
  application: [{ required: true, message: '请选择应用', trigger: 'change' }],
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  noticeWay: [
    { type: 'array', required: true, message: '至少选择一种通知方式', trigger: 'change' }
  ],
  noticeType: [
    { type: 'array', required: true, message: '至少选择一种通知类型', trigger: 'change' }
  ],
  noticeBehavior: [
    { type: 'array', required: true, message: '至少选择一种通知行为', trigger: 'change' }
  ]
}

function resetForm() {
  form.id = undefined
  form.application = ''
  form.title = ''
  form.remark = ''
  form.noticeWay = []
  form.noticeType = []
  form.noticeBehavior = []
  form.email = []
  form.sms = []
  form.dingDing = []
  form.weChat = []
  formInput.email = ''
  formInput.sms = ''
  formInput.weChat = ''
}

// 将分号分隔的字符串转换为数组
function stringToArray(str) {
  if (!str) return []
  if (Array.isArray(str)) return str
  return str.split(';').map(s => s.trim()).filter(s => s)
}

// 将数组转换为分号分隔的字符串
function arrayToString(arr) {
  if (!arr) return ''
  if (Array.isArray(arr)) {
    return arr.filter(s => s).join(';')
  }
  return String(arr)
}

// 获取所有钉钉配置选项（用于下拉选择）
async function fetchDingConfigOptions() {
  try {
    const res = await noticeDingConfigApi.list()
    dingConfigOptions.value = res
  } catch (error) {
    ElMessage.error('加载钉钉配置选项失败')
  }
}

async function ensureEnumLoaded() {
  if (enumData.applicationList.length || enumData.wayList.length || enumData.typeList.length || enumData.behaviorList.length) {
    return
  }
  const res = await noticeConfigApi.getEnumData()
  const data = res?.data || res
  enumData.applicationList = data?.applicationList || []
  enumData.wayList = data?.wayList || []
  enumData.typeList = data?.typeList || []
  enumData.behaviorList = data?.behaviorList || []
}

async function openAdd() {
  dialog.mode = 'add'
  resetForm()
  await ensureEnumLoaded()
  await fetchDingConfigOptions()
  dialog.visible = true
}

async function openEdit(row) {
  dialog.mode = 'edit'
  resetForm()
  await ensureEnumLoaded()
  await fetchDingConfigOptions()
  form.id = row.id
  form.application = row.application || ''
  form.title = row.title || ''
  form.remark = row.remark || ''
  form.noticeWay = Array.isArray(row.noticeWay) ? [...row.noticeWay] : []
  form.noticeType = Array.isArray(row.noticeType) ? [...row.noticeType] : []
  form.noticeBehavior = Array.isArray(row.noticeBehavior) ? [...row.noticeBehavior] : []
  
  // 处理 email, sms, weChat：如果是数组直接使用，如果是字符串按分号分隔转换为数组
  form.email = stringToArray(row.email)
  form.sms = stringToArray(row.sms)
  form.weChat = stringToArray(row.weChat)
  
  // 将数组转换为分号分隔的字符串用于输入框显示
  formInput.email = arrayToString(row.email)
  formInput.sms = arrayToString(row.sms)
  formInput.weChat = arrayToString(row.weChat)
  
  // 处理 dingDing：如果是数组直接使用，如果是字符串需要转换
  if (row.dingDing) {
    if (Array.isArray(row.dingDing)) {
      form.dingDing = row.dingDing.map(id => String(id))
    } else if (typeof row.dingDing === 'string') {
      // 可能是逗号或分号分隔的字符串
      form.dingDing = row.dingDing.split(/[,;]/).map(id => String(id.trim())).filter(id => id)
    } else {
      form.dingDing = []
    }
  } else {
    form.dingDing = []
  }
  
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
    // 将输入框的分号分隔字符串转换为数组
    form.email = stringToArray(formInput.email)
    form.sms = stringToArray(formInput.sms)
    form.weChat = stringToArray(formInput.weChat)
    
    // 确保 dingDing 是字符串数组
    const dingDingArray = Array.isArray(form.dingDing) 
      ? form.dingDing.map(id => String(id))
      : []
    
    const payload = {
      id: form.id,
      application: form.application,
      title: form.title,
      remark: form.remark,
      noticeWay: form.noticeWay,
      noticeType: form.noticeType,
      noticeBehavior: form.noticeBehavior,
      email: form.email, // 直接传数组
      sms: form.sms, // 直接传数组
      dingDing: dingDingArray, // 直接传数组（字符串数组）
      weChat: form.weChat // 直接传数组
    }
    await noticeConfigApi.addOrUpdate(payload)
    ElMessage.success('保存成功')
    dialog.visible = false
    fetchList()
  } finally {
    dialog.saving = false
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


