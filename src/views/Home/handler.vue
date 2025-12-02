<template>
  <div class="logs">
    <div class="page-header">
      <h2>调度日志</h2>
      <p class="page-description">查看任务执行日志与详情</p>
    </div>

    <el-card shadow="never" body-style="padding: 16px;">
      <div class="filters">
        <el-form :inline="true" :model="query" class="filter-form">
          <el-form-item label="触发时间">
            <el-date-picker
              v-model="triggerTimeRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="x"
              :default-time="['00:00:00', '23:59:59']"
              style="width: 420px"
            />
          </el-form-item>
          <el-form-item label="开始时间">
            <el-date-picker
              v-model="startTimeRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="x"
              :default-time="['00:00:00', '23:59:59']"
              style="width: 420px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="onSearch" :loading="loading"
              >查询</el-button
            >
            <el-button @click="onReset" :disabled="loading">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table
        :data="tableData"
        v-loading="loading"
        border
        stripe
        style="width: 100%; height: 50vh"
      >
        <el-table-column prop="userName" label="用户" width="120" />
        <el-table-column
          prop="jobName"
          label="任务"
          min-width="160"
          show-overflow-tooltip
        />
        <el-table-column label="项目/分组" min-width="180">
          <template #default="{ row }">
            <span>{{ row.projectGroupName }} / {{ row.projectName }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="executorName"
          label="执行器"
          min-width="160"
          show-overflow-tooltip
        />
        <el-table-column label="触发时间" width="170">
          <template #default="{ row }">{{
            formatDate(row.triggerTime)
          }}</template>
        </el-table-column>
        <el-table-column label="开始时间" width="170">
          <template #default="{ row }">{{
            formatDate(row.startTime)
          }}</template>
        </el-table-column>
        <el-table-column label="结束时间" width="170">
          <template #default="{ row }">{{ formatDate(row.endTime) }}</template>
        </el-table-column>
        <el-table-column prop="contMs" label="耗时(ms)" width="110" />
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            {{ row.lastStep }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="100">
          <template #default="{ row }">
            <el-button type="primary" link @click="openDetail(row)"
              >详情</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          :current-page="query.pageNum"
          :page-size="query.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          @size-change="onSizeChange"
          @current-change="onPageChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="detailVisible" title="日志详情" width="900px">
      <el-descriptions :column="2" border size="small" title="基础信息">
        <el-descriptions-item label="ID">{{ detail.id }}</el-descriptions-item>
        <el-descriptions-item label="唯一ID">{{
          detail.uniqueId
        }}</el-descriptions-item>
        <el-descriptions-item label="traceId">{{
          detail.traceId
        }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{
          detail.userName
        }}</el-descriptions-item>
        <el-descriptions-item label="任务"
          >{{ detail.jobName }} ({{ detail.jobCode }})</el-descriptions-item
        >
        <el-descriptions-item label="项目"
          >{{ detail.projectGroupName }} /
          {{ detail.projectName }}</el-descriptions-item
        >
        <el-descriptions-item label="执行器唯一ID">{{
          detail.executorUuid
        }}</el-descriptions-item>
        <el-descriptions-item label="执行器名称">{{
          detail.executorName
        }}</el-descriptions-item>
        <el-descriptions-item label="触发时间">{{
          formatDate(detail.triggerTime)
        }}</el-descriptions-item>
        <el-descriptions-item label="开始时间">{{
          formatDate(detail.startTime)
        }}</el-descriptions-item>
        <el-descriptions-item label="结束时间">{{
          formatDate(detail.endTime)
        }}</el-descriptions-item>
        <el-descriptions-item label="耗时(ms)">{{
          detail.contMs
        }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          {{ detail.lastStep }}
        </el-descriptions-item>
        <el-descriptions-item label="最后一步">{{
          detail.lastStep || detail.lastStep
        }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>返回值与日志</el-divider>
      <el-row :gutter="12">
        <el-col :span="12">
          <div class="field">
            <div class="field-label">返回值</div>
            <el-input
              v-model="detail.methodResponse"
              type="textarea"
              :rows="6"
              readonly
            />
          </div>
        </el-col>
        <el-col :span="12">
          <div class="field">
            <div class="field-label">日志</div>
            <el-input
              v-model="detail.capturedLogs"
              type="textarea"
              :rows="6"
              readonly
            />
          </div>
        </el-col>
      </el-row>

      <el-divider>异常信息</el-divider>
      <el-row :gutter="12">
        <el-col :span="12">
          <div class="field">
            <div class="field-label">异常</div>
            <el-input
              v-model="detail.errorMessage"
              type="textarea"
              :rows="4"
              readonly
            />
          </div>
        </el-col>
        <el-col :span="12">
          <div class="field">
            <div class="field-label">异常栈</div>
            <el-input
              v-model="detail.errorFullStack"
              type="textarea"
              :rows="4"
              readonly
            />
          </div>
        </el-col>
      </el-row>

      <el-divider>各阶段数据</el-divider>
      <el-row :gutter="12">
        <el-col :span="12">
          <div class="field">
            <div class="field-label">初始化</div>
            <el-input
              v-model="detail.initResult"
              type="textarea"
              :rows="4"
              readonly
            />
          </div>
        </el-col>
        <el-col :span="12">
          <div class="field">
            <div class="field-label">前置</div>
            <el-input
              v-model="detail.preResult"
              type="textarea"
              :rows="4"
              readonly
            />
          </div>
        </el-col>
        <el-col :span="12">
          <div class="field">
            <div class="field-label">调度过程</div>
            <el-input
              v-model="detail.processResult"
              type="textarea"
              :rows="4"
              readonly
            />
          </div>
        </el-col>
        <el-col :span="12">
          <div class="field">
            <div class="field-label">后置</div>
            <el-input
              v-model="detail.postResult"
              type="textarea"
              :rows="4"
              readonly
            />
          </div>
        </el-col>
        <el-col :span="12">
          <div class="field">
            <div class="field-label">最后异步</div>
            <el-input
              v-model="detail.lastStepResult"
              type="textarea"
              :rows="4"
              readonly
            />
          </div>
        </el-col>
        <el-col :span="12">
          <div class="field">
            <div class="field-label">销毁</div>
            <el-input
              v-model="detail.killResult"
              type="textarea"
              :rows="4"
              readonly
            />
          </div>
        </el-col>
      </el-row>

      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, watchEffect } from "vue";
import { ElMessage } from "element-plus";
import { handlerApi } from "../../api/job";
import { onMounted } from "vue";
import { useRoute } from "vue-router";

const loading = ref(false);
const tableData = ref([]);
const total = ref(0);
const route = useRoute();

const query = reactive({
  pageNum: 1,
  pageSize: 10,
  // 后端字段：
  startTimeStart: undefined,
  startTimeEnd: undefined,
  triggerTimeStart: undefined,
  triggerTimeEnd: undefined,

  jobId: null,
  projectId: null,
  groupId: null,
  executorUuid: null,
});

const startTimeRange = ref([]);
const triggerTimeRange = ref([]);

function applyRangesToQuery() {
  query.startTimeStart = startTimeRange.value?.[0]
    ? Number(startTimeRange.value[0])
    : undefined;
  query.startTimeEnd = startTimeRange.value?.[1]
    ? Number(startTimeRange.value[1])
    : undefined;
  query.triggerTimeStart = triggerTimeRange.value?.[0]
    ? Number(triggerTimeRange.value[0])
    : undefined;
  query.triggerTimeEnd = triggerTimeRange.value?.[1]
    ? Number(triggerTimeRange.value[1])
    : undefined;
}

async function fetchList() {
  loading.value = true;
  try {
    applyRangesToQuery();
    const response = await handlerApi.list({ ...query });
    tableData.value = response.dataList;
    total.value = response.total;
  } catch (e) {
    ElMessage.error("加载失败");
  } finally {
    loading.value = false;
  }
}

function onSearch() {
  query.pageNum = 1;
  fetchList();
}

function onReset() {
  startTimeRange.value = [];
  triggerTimeRange.value = [];
  query.pageNum = 1;
  query.pageSize = 10;
  query.startTimeStart = undefined;
  query.startTimeEnd = undefined;
  query.triggerTimeStart = undefined;
  query.triggerTimeEnd = undefined;
  fetchList();
}

function onPageChange(page) {
  query.pageNum = page;
  fetchList();
}

function onSizeChange(size) {
  query.pageSize = size;
  query.pageNum = 1;
  fetchList();
}

function formatDate(v) {
  if (!v) return "-";
  const d = new Date(v);
  if (isNaN(d.getTime())) return "-";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}

function statusTagType(s) {
  if (s === 1) return "success";
  if (s === 0) return "danger";
  if (s === 2) return "warning";
  return "";
}

const detailVisible = ref(false);
const detail = ref({});

function openDetail(row) {
  detail.value = { ...row };
  detailVisible.value = true;
}

onMounted(() => {
  if (route.params.id) {
    query.jobId = route.params.id;
  }
  // 初次加载
  fetchList();
});
</script>

<style scoped>
.logs {
  height: 100%;
}

.page-header {
  margin-bottom: 16px;
  text-align: left;
}

.page-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 4px 0;
}

.page-description {
  color: #909399;
  font-size: 13px;
  margin: 0;
}

.filters {
  margin-bottom: 12px;
}

.pager {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}

.field {
  margin-bottom: 8px;
}

.field-label {
  font-size: 12px;
  color: #606266;
  margin-bottom: 4px;
}
</style>
