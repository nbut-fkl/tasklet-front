<template>
  <div class="page">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>通知日志</span>
        </div>
      </template>

      <!-- 查询区域 -->
      <el-form :inline="true" :model="query" class="query-bar" @submit.prevent>
        <el-form-item label="应用">
          <el-select
            v-model="query.application"
            filterable
            placeholder="请选择应用"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="item in enumData.applicationList"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="标题关键字">
          <el-input
            v-model="query.titleKey"
            placeholder="请输入标题关键字"
            clearable
            @keyup.enter.native="handleSearch"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="警告级别">
          <el-select
            v-model="query.levelType"
            filterable
            placeholder="请选择警告级别"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="item in enumData.levelTypeList"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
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
        <el-table-column prop="application" label="应用" min-width="120" show-overflow-tooltip />
        <el-table-column prop="orgId" label="组织ID" width="100" />
        <el-table-column prop="jobId" label="任务ID" width="100" />
        <el-table-column prop="executorId" label="执行器ID" width="110" />
        <el-table-column prop="groupName" label="分组名称" min-width="120" show-overflow-tooltip />
        <el-table-column prop="projectName" label="项目名称" min-width="120" show-overflow-tooltip />
        <el-table-column prop="jobName" label="任务名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip />
        <el-table-column prop="content" label="通知内容" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            <el-popover
              v-if="row.content && row.content.length > 50"
              placement="top"
              :width="400"
              trigger="hover"
            >
              <template #reference>
                <span>{{ row.content.substring(0, 50) }}...</span>
              </template>
              <div style="white-space: pre-wrap; word-break: break-all;">{{ row.content }}</div>
            </el-popover>
            <span v-else>{{ row.content }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="level" label="通知级别" width="100">
          <template #default="{ row }">
            <el-tag
              :type="getLevelTagType(row.level)"
              effect="light"
            >
              {{ row.level }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="levelType" label="警告级别类型" min-width="130" show-overflow-tooltip />
        <el-table-column prop="jobNoticeConfig" label="通知配置" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">
            <el-popover
              v-if="row.jobNoticeConfig"
              placement="top"
              :width="500"
              trigger="hover"
            >
              <template #reference>
                <el-button link type="primary">查看配置</el-button>
              </template>
              <pre style="max-height: 300px; overflow: auto; white-space: pre-wrap; word-break: break-all;">{{ formatJson(row.jobNoticeConfig) }}</pre>
            </el-popover>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.createdAt) }}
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
    </el-card>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { noticeRecordApi } from '../../api/notice'

const loading = ref(false)
const tableData = ref([])

const query = reactive({
  application: '',
  titleKey: '',
  levelType: ''
})

const page = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const enumData = reactive({
  applicationList: [],
  levelTypeList: []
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

function formatJson(jsonStr) {
  if (!jsonStr) return ''
  try {
    if (typeof jsonStr === 'string') {
      const parsed = JSON.parse(jsonStr)
      return JSON.stringify(parsed, null, 2)
    }
    return JSON.stringify(jsonStr, null, 2)
  } catch (e) {
    return jsonStr
  }
}

function getLevelTagType(level) {
  if (level === null || level === undefined) return 'info'
  if (level >= 4) return 'danger'
  if (level >= 3) return 'warning'
  if (level >= 2) return 'info'
  return 'success'
}

async function fetchEnumData() {
  try {
    const res = await noticeRecordApi.getEnum()
    const data = res?.data || res
    enumData.applicationList = data?.applicationList || []
    enumData.levelTypeList = data?.levelTypeList || []
  } catch (error) {
    ElMessage.error('加载枚举数据失败')
  }
}

async function fetchList() {
  loading.value = true
  try {
    const req = {
      application: query.application || '',
      titleKey: query.titleKey || '',
      levelType: query.levelType || '',
      pageNum: page.pageNum,
      pageSize: page.pageSize
    }
    const res = await noticeRecordApi.page(req)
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
  query.application = ''
  query.titleKey = ''
  query.levelType = ''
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

onMounted(async () => {
  await fetchEnumData()
  fetchList()
})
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
