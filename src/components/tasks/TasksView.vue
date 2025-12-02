<template>
  <div class="tasks-view">
    <div class="view-header">
      <h3>任务列表</h3>
      <div class="header-actions">
        <el-button @click="$emit('back-to-projects')">
          <el-icon><ArrowLeft /></el-icon>
          返回项目
        </el-button>
        <el-button type="primary" @click="openTaskCreateDialog">
          <el-icon><Timer /></el-icon>
          创建任务
        </el-button>
        <el-button type="primary" @click="loadTasks">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <div v-if="tasksList.length > 0" class="tasks-table">
      <el-table :data="tasksList" stripe>
        <el-table-column
          prop="id"
          label="任务ID"
        />
        <el-table-column prop="name" label="任务名称" min-width="150">
          <template #default="{ row }">
            <div class="task-name">
              <el-icon><Timer /></el-icon>
              <span>{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="code" label="任务编码" min-width="120" />
        <el-table-column
          prop="cronExpression"
          label="Cron表达式"
          min-width="150"
        />
        <el-table-column
          prop="executorAddress"
          label="执行器地址"
          min-width="120"
        />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? "启用" : "停用" }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="jobType" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getJobTypeTag(row.jobType)">
              {{ getJobTypeText(row.jobType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-dropdown trigger="hover" @command="handleCommand">
              <el-button type="primary" size="small">
                操作
                <el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="{ action: 'execute', row }">
                    <el-icon><VideoPlay /></el-icon>
                    执行一次
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'logs', row }">
                    <el-icon><Document /></el-icon>
                    查询日志
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'nextTime', row }">
                    <el-icon><Clock /></el-icon>
                    下次执行时间
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'edit', row }">
                    <el-icon><Edit /></el-icon>
                    编辑
                  </el-dropdown-item>
                  <el-dropdown-item
                    :command="{ action: 'delete', row }"
                    divided
                  >
                    <el-icon><Delete /></el-icon>
                    删除
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'copy', row }">
                    <el-icon><CopyDocument /></el-icon>
                    复制
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'view', row }">
                    <el-icon><View /></el-icon>
                    查看
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div v-else class="empty-state">
      <el-empty :image-size="120" description="暂无任务">
        <template #image>
          <el-icon size="120" color="#C0C4CC"><Timer /></el-icon>
        </template>
        <template #description>
          <p>该项目下还没有创建任何任务</p>
        </template>
      </el-empty>
    </div>

    <div v-if="tasksList.length > 0" class="pagination-wrapper">
      <el-pagination
        v-model:current-page="tasksPagination.pageNum"
        v-model:page-size="tasksPagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="tasksTotal"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadTasks"
        @current-change="loadTasks"
      />
    </div>

    <el-dialog
      v-model="taskDetailVisible"
      title="任务详情"
      width="800px"
      class="task-detail-dialog"
    >
      <div class="task-detail-content" v-if="currentTask">
        <el-card class="detail-section" shadow="never">
          <template #header>
            <div class="section-header">
              <el-icon><InfoFilled /></el-icon>
              基本信息
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="任务名称">{{
              currentTask.name
            }}</el-descriptions-item>
            <el-descriptions-item label="任务编码">{{
              currentTask.code
            }}</el-descriptions-item>
            <el-descriptions-item label="Cron">{{
              currentTask.cronExpression
            }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="currentTask.status === 1 ? 'success' : 'danger'">
                {{ currentTask.status === 1 ? "启用" : "停用" }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="类型">
              <el-tag :type="getJobTypeTag(currentTask.jobType)">
                {{ getJobTypeText(currentTask.jobType) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="类名称">{{
              currentTask.jobHandler
            }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <el-card class="detail-section" shadow="never">
          <template #header>
            <div class="section-header">
              <el-icon><Setting /></el-icon>
              参数与脚本
            </div>
          </template>
          <!-- 手动创建类型：显示各阶段参数 -->
          <template v-if="currentTask.jobType === 2">
            <div class="job-params" v-if="currentTask.initParams">
              <div class="section-header" style="margin-bottom: 8px">
                <el-icon><User /></el-icon>
                初始化参数
              </div>
              <el-input
                class="params-textarea"
                type="textarea"
                :rows="4"
                v-model="currentTask.initParams"
                readonly
              />
            </div>
            <div class="job-params" v-if="currentTask.preParams">
              <div class="section-header" style="margin-bottom: 8px; margin-top: 16px">
                <el-icon><User /></el-icon>
                前置参数
              </div>
              <el-input
                class="params-textarea"
                type="textarea"
                :rows="4"
                v-model="currentTask.preParams"
                readonly
              />
            </div>
            <div class="job-params" v-if="currentTask.processParams">
              <div class="section-header" style="margin-bottom: 8px; margin-top: 16px">
                <el-icon><User /></el-icon>
                调用参数
              </div>
              <el-input
                class="params-textarea"
                type="textarea"
                :rows="4"
                v-model="currentTask.processParams"
                readonly
              />
            </div>
            <div class="job-params" v-if="currentTask.postParams">
              <div class="section-header" style="margin-bottom: 8px; margin-top: 16px">
                <el-icon><User /></el-icon>
                后置参数
              </div>
              <el-input
                class="params-textarea"
                type="textarea"
                :rows="4"
                v-model="currentTask.postParams"
                readonly
              />
            </div>
            <div class="job-params" v-if="currentTask.killParams">
              <div class="section-header" style="margin-bottom: 8px; margin-top: 16px">
                <el-icon><User /></el-icon>
                任务销毁参数
              </div>
              <el-input
                class="params-textarea"
                type="textarea"
                :rows="4"
                v-model="currentTask.killParams"
                readonly
              />
            </div>
          </template>
          <!-- Glue脚本类型：显示Glue类型和Glue源码 -->
          <template v-if="currentTask.jobType === 3">
            <div class="glue-info" v-if="currentTask.glueType" style="margin-bottom: 16px">
              <div class="section-header" style="margin-bottom: 8px">
                <el-icon><Setting /></el-icon>
                Glue 类型
              </div>
              <div style="padding-left: 24px">
                <el-tag type="info">
                  {{ currentTask.glueType === 'LAZY' ? '懒编译(执行器首次执行时编译)' : '预编译(创建/修改任务时编译)' }}
                </el-tag>
              </div>
            </div>
            <div
              class="glue-source"
              v-if="currentTask.glueSource"
            >
              <div class="section-header" style="margin-bottom: 8px">
                <el-icon><Setting /></el-icon>
                Glue 源码
              </div>
              <el-input
                class="glue-textarea"
                type="textarea"
                :rows="6"
                v-model="currentTask.glueSource"
                readonly
              />
            </div>
          </template>
        </el-card>
        <el-card class="detail-section" shadow="never" style="margin-top: 16px">
          <template #header>
            <div class="section-header">
              <el-icon><Setting /></el-icon>
              高级配置
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="路由策略">{{ currentTask.routing || '-' }}</el-descriptions-item>
            <el-descriptions-item label="子任务(跨执行器)">{{ currentTask.childrenId || '-' }}</el-descriptions-item>
            <el-descriptions-item label="阻塞处理策略">{{ currentTask.blockHandle || '-' }}</el-descriptions-item>
            <el-descriptions-item label="任务超时时间(秒)">{{ currentTask.timeoutPeriod ?? '-' }}</el-descriptions-item>
            <el-descriptions-item label="重试次数">{{ currentTask.retryNumber ?? '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </div>
      <template #footer>
        <el-button type="primary" @click="taskDetailVisible = false"
          >关闭</el-button
        >
      </template>
    </el-dialog>

    <el-dialog
      v-model="taskDialogVisible"
      :title="isEditMode ? '编辑任务' : '创建任务'"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        :model="taskForm"
        label-width="130px"
        :rules="taskRules"
        ref="taskFormRef"
      >
        <el-form-item label="执行器" prop="executorId" required>
          <el-select
            v-model="taskForm.executorId"
            placeholder="请选择执行器"
            filterable
          >
            <el-option
              v-for="item in executorOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="通知配置" prop="noticeConfigId" required>
          <el-select
            v-model="taskForm.noticeConfigId"
            placeholder="请选择通知配置"
            filterable
          >
            <el-option
              v-for="item in noticeConfigOptions"
              :key="item.id"
              :label="item.title"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="任务名称" prop="name" required>
          <el-input v-model="taskForm.name" maxlength="50" />
        </el-form-item>
        <el-form-item label="任务编码" prop="code" required>
          <el-input v-model="taskForm.code" maxlength="50" />
        </el-form-item>
        <el-form-item label="Cron表达式" prop="cronExpression" required>
          <div style="display: flex">
            <el-input
              v-model="taskForm.cronExpression"
              style="width: 300px"
              maxlength="100"
            />
            <el-popover width="700px" trigger="click">
              <div>
                <vue3Cron i18n="cn"></vue3Cron>
                <el-button @click="selectCron" type="primary">确定</el-button>
              </div>
              <template #reference>
                <el-button style="margin-left: 20px" type="primary"
                  >Cron选择器</el-button
                >
              </template>
            </el-popover>
          </div>
        </el-form-item>
        <el-form-item label="类名称" prop="jobHandler" required>
          <el-input v-model="taskForm.jobHandler" maxlength="100" />
        </el-form-item>
        <el-form-item label="状态" prop="status" required>
          <el-radio-group v-model="taskForm.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="类型" prop="jobType" required>
          <el-radio-group v-model="taskForm.jobType">
            <el-radio :label="2">手动创建</el-radio>
            <el-radio :label="3">Glue脚本</el-radio>
          </el-radio-group>
        </el-form-item>
        <!-- 手动创建类型：显示各阶段参数 -->
        <template v-if="taskForm.jobType === 2 || taskForm.jobType === 3">
          <el-form-item label="初始化参数" prop="initParams">
            <el-input
              v-model="taskForm.initParams"
              type="textarea"
              maxlength="500"
              rows="3"
              placeholder="请输入JSON格式参数"
            />
          </el-form-item>
          <el-form-item label="前置参数" prop="preParams">
            <el-input
              v-model="taskForm.preParams"
              type="textarea"
              maxlength="500"
              rows="3"
              placeholder="请输入JSON格式参数"
            />
          </el-form-item>
          <el-form-item label="调用参数" prop="processParams">
            <el-input
              v-model="taskForm.processParams"
              type="textarea"
              maxlength="500"
              rows="3"
              placeholder="请输入JSON格式参数"
            />
          </el-form-item>
          <el-form-item label="后置参数" prop="postParams">
            <el-input
              v-model="taskForm.postParams"
              type="textarea"
              maxlength="500"
              rows="3"
              placeholder="请输入JSON格式参数"
            />
          </el-form-item>
          <el-form-item label="任务销毁参数" prop="killParams">
            <el-input
              v-model="taskForm.killParams"
              type="textarea"
              maxlength="500"
              rows="3"
              placeholder="请输入JSON格式参数"
            />
          </el-form-item>
        </template>
        <!-- Glue脚本类型：显示Glue类型和Glue源码 -->
        <template v-if="taskForm.jobType === 3">
          <el-form-item label="Glue类型" prop="glueType" required>
            <el-select
              v-model="taskForm.glueType"
              placeholder="请选择Glue类型"
            >
              <el-option label="懒编译(执行器首次执行时编译)" value="LAZY" />
              <el-option label="预编译(创建/修改任务时编译)" value="EAGER" />
            </el-select>
          </el-form-item>
          <el-form-item label="编译后bean名称" prop="glueBeanName">
            <el-input
              v-model="taskForm.glueBeanName"
              maxlength="100"
              placeholder="请输入glue编译后bean名称"
            />
          </el-form-item>
          <el-form-item
            label="Glue源码"
            prop="glueSource"
          >
            <el-input
              v-model="taskForm.glueSource"
              type="textarea"
              rows="6"
              placeholder="请输入Glue脚本源码"
            />
          </el-form-item>
        </template>
      </el-form>
      <!-- 高级配置 -->
      <el-form
        v-if="taskDialogVisible"
        :model="taskForm"
        label-width="130px"
        style="margin-top: 8px"
      >
        <el-form-item label="路由策略" prop="routing">
          <el-select v-model="taskForm.routing" placeholder="请选择路由策略">
            <el-option label="第一个" value="FIRST" />
            <el-option label="最后一个" value="LAST" />
            <el-option label="轮询" value="ROUND" />
            <el-option label="随机" value="RANDOM" />
            <el-option label="一致性HASH" value="CONSISTENT_HASH" />
            <el-option label="最不经常使用" value="LEAST_FREQUENTLY_USED" />
            <el-option label="最近最久未使用" value="LEAST_RECENTLY_USED" />
            <el-option label="故障转移" value="FAILOVER" />
            <el-option label="忙碌转移" value="BUSYOVER" />
            <el-option label="分片广播" value="SHARDING_BROADCAST" />
          </el-select>
        </el-form-item>
        <el-form-item label="子任务(跨执行器)" prop="childrenId">
          <el-input v-model="taskForm.childrenId" maxlength="200" placeholder="例如: 12,34,56" />
        </el-form-item>
        <el-form-item label="阻塞处理策略" prop="blockHandle">
          <el-select v-model="taskForm.blockHandle" placeholder="请选择阻塞处理策略">
            <el-option label="单机串行" value="SERIAL_EXECUTION" />
            <el-option label="并行执行" value="PARALLEL_EXECUTION" />
            <el-option label="丢弃后续调度" value="DISCARD_LATER" />
            <el-option label="覆盖之前调度" value="COVER_EARLY" />
          </el-select>
        </el-form-item>
        <el-form-item label="任务超时时间(秒)" prop="timeoutPeriod">
          <el-input-number v-model="taskForm.timeoutPeriod" :min="0" :max="86400" :step="1" controls-position="right" />
          <div class="form-tip" style="margin-left: 10px;">为空或0时不生效</div>
        </el-form-item>
        <el-form-item label="重试次数" prop="retryNumber">
          <el-input-number v-model="taskForm.retryNumber" :min="0" :max="100" :step="1" controls-position="right" />
          <div class="form-tip" style="margin-left: 10px;">为空或0时不生效</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="taskDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="submitTaskForm"
          :loading="taskDialogLoading"
          >确定</el-button
        >
      </template>
    </el-dialog>

    <!-- 下次执行时间对话框 -->
    <el-dialog
      v-model="nextTimeDialogVisible"
      title="下次执行时间"
      width="600px"
    >
      <div v-if="nextTimeList.length > 0" class="time-list">
        <el-timeline>
          <el-timeline-item
            v-for="(time, index) in nextTimeList"
            :key="index"
            :timestamp="time"
            placement="top"
          >
            <div class="time-item">{{ time }}</div>
          </el-timeline-item>
        </el-timeline>
      </div>
      <el-empty v-else description="暂无数据" />
      <template #footer>
        <el-button type="primary" @click="nextTimeDialogVisible = false"
          >关闭</el-button
        >
      </template>
    </el-dialog>

    <!-- 执行一次对话框 -->
    <el-dialog
      v-model="executeDialogVisible"
      v-if="executeDialogVisible"
      title="执行任务"
      width="80%"
      :close-on-click-modal="false"
    >
      <div>
        <el-form
          :model="executeForm"
          label-width="120px"
          :rules="executeRules"
          ref="executeFormRef"
        >
          <!-- jobType = 1 (自动注册) 只显示 params -->
          <template v-if="currentExecuteTask?.jobType === 1">
            <el-form-item label="参数 (JSON)" prop="params">
              <el-input
                v-model="executeForm.params"
                type="textarea"
                :rows="6"
                placeholder='请输入JSON格式参数，例如: {"key": "value"}'
              />
              <div class="form-tip">自动注册类型任务只需填写此参数</div>
            </el-form-item>
          </template>

          <!-- jobType = 2 (手动创建) 或 3 (Glue脚本) 显示所有参数 -->
          <template
            v-if="
              currentExecuteTask?.jobType === 2 ||
              currentExecuteTask?.jobType === 3
            "
          >
            <el-form-item label="初始化参数" prop="initParams">
              <el-input
                v-model="executeForm.initParams"
                type="textarea"
                :rows="4"
                placeholder="请输入JSON格式参数"
              />
            </el-form-item>
            <el-form-item label="前置参数" prop="preParams">
              <el-input
                v-model="executeForm.preParams"
                type="textarea"
                :rows="4"
                placeholder="请输入JSON格式参数"
              />
            </el-form-item>
            <el-form-item label="处理参数" prop="processParams">
              <el-input
                v-model="executeForm.processParams"
                type="textarea"
                :rows="4"
                placeholder="请输入JSON格式参数"
              />
            </el-form-item>
            <el-form-item label="后置参数" prop="postParams">
              <el-input
                v-model="executeForm.postParams"
                type="textarea"
                :rows="4"
                placeholder="请输入JSON格式参数"
              />
            </el-form-item>
            <el-form-item label="销毁参数" prop="killParams">
              <el-input
                v-model="executeForm.killParams"
                type="textarea"
                :rows="4"
                placeholder="请输入JSON格式参数"
              />
            </el-form-item>
          </template>

          <!-- 其他类型提示 -->
          <template
            v-if="
              currentExecuteTask?.jobType !== 1 &&
              currentExecuteTask?.jobType !== 2 &&
              currentExecuteTask?.jobType !== 3
            "
          >
            <el-alert type="warning" :closable="false">
              <template #title> 该任务类型暂不支持执行 </template>
            </el-alert>
          </template>
        </el-form>
        <TasksHandle ref="tasksHandleRef" :jobSchedule="currentExecuteTask"></TasksHandle>
      </div>
      <template #footer>
        <el-button @click="executeDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="submitExecuteForm"
          :loading="executeDialogLoading"
          >执行</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import TasksHandle from "./TasksHandle.vue";
import {
  Refresh,
  Timer,
  ArrowLeft,
  InfoFilled,
  Setting,
  User,
  ArrowDown,
  VideoPlay,
  Document,
  Clock,
  Edit,
  Delete,
  CopyDocument,
  View,
} from "@element-plus/icons-vue";
import { scheduledApi, executorApi } from "../../api/job";
import router from "@/router";

const props = defineProps({
  projectId: { type: Number, required: true },
});

const tasksList = ref([]);
const tasksTotal = ref(0);
const tasksPagination = ref({
  pageNum: 1,
  pageSize: 20,
  projectId: props.projectId,
  myCreated: false,
});

watch(
  () => props.projectId,
  (val) => {
    tasksPagination.value.projectId = val;
    loadTasks();
  }
);

const taskDetailVisible = ref(false);
const currentTask = ref(null);

const loadTasks = async () => {
  try {
    const response = await scheduledApi.list(tasksPagination.value);
    tasksList.value = response.dataList || [];
    tasksTotal.value = response.total || 0;
  } catch (error) {
    console.error("Load tasks error:", error);
  }
};

const viewTask = async (task) => {
  try {
    const response = await scheduledApi.detail(task.id);
    currentTask.value = response;
    taskDetailVisible.value = true;
  } catch (error) {
    console.error("Get task detail error:", error);
  }
};

// 处理下拉菜单操作
const handleCommand = (command) => {
  const { action, row } = command;
  switch (action) {
    case "execute":
      executeTask(row);
      break;
    case "logs":
      queryLogs(row);
      break;
    case "nextTime":
      getNextExecuteTime(row);
      break;
    case "edit":
      editTask(row);
      break;
    case "delete":
      deleteTask(row);
      break;
    case "copy":
      copyTask(row);
      break;
    case "view":
      viewTask(row);
      break;
    default:
      break;
  }
};

// 执行一次
const executeTask = (task) => {
  currentExecuteTask.value = task;
  // 重置表单
  Object.assign(executeForm, {
    jobId: task.id,
    params: "",
    initParams: "",
    preParams: "",
    processParams: "",
    postParams: "",
    killParams: "",
  });
  executeDialogVisible.value = true;
};

// 查询日志
const queryLogs = (task) => {
  router.push("/logs/" + task.id)
};

// 下次执行时间
const nextTimeDialogVisible = ref(false);
const nextTimeList = ref([]);

const getNextExecuteTime = async (task) => {
  try {
    const response = await scheduledApi.nextTriggerTime(task.id);
    // 假设返回的数据结构可能是 { data: [...] } 或直接是数组
    nextTimeList.value = Array.isArray(response) 
      ? response 
      : (response?.dataList || response?.data || []);
    
    if (nextTimeList.value.length === 0) {
      ElMessage.warning("暂无执行时间");
      return;
    }
    
    nextTimeDialogVisible.value = true;
  } catch (error) {
    console.error("Get next execute time error:", error);
  }
};

// 编辑
const isEditMode = ref(false);
const editTask = async (task) => {
  try {
    // 获取任务详情
    const response = await scheduledApi.detail(task.id);
    const taskDetail = response;
    
    // 填充表单
    Object.assign(taskForm, {
      id: taskDetail.id,
      projectId: taskDetail.projectId,
      executorId: taskDetail.executorId,
      noticeConfigId: taskDetail.noticeConfigId ?? null,
      name: taskDetail.name || "",
      code: taskDetail.code || "",
      cronExpression: taskDetail.cronExpression || "",
      jobHandler: taskDetail.jobHandler || "",
      status: taskDetail.status ?? 1,
      jobType: taskDetail.jobType ?? 2,
      glueType: taskDetail.glueType || "LAZY",
      glueBeanName: taskDetail.glueBeanName || "",
      glueSource: taskDetail.glueSource || "",
      initParams: taskDetail.initParams || "",
      preParams: taskDetail.preParams || "",
      processParams: taskDetail.processParams || "",
      postParams: taskDetail.postParams || "",
      killParams: taskDetail.killParams || "",
      routing: taskDetail.routing || "FIRST",
      childrenId: taskDetail.childrenId || "",
      blockHandle: taskDetail.blockHandle || "SERIAL_EXECUTION",
      timeoutPeriod: taskDetail.timeoutPeriod ?? null,
      retryNumber: taskDetail.retryNumber ?? null,
    });
    
    await loadNoticeConfigOptions();
    isEditMode.value = true;
    taskDialogVisible.value = true;
    
    // 加载执行器列表
    try {
      const res = await executorApi.list({});
      executorOptions.value = Array.isArray(res) ? res : res?.dataList || [];
    } catch (e) {

    }
  } catch (error) {
    console.error("Get task detail error:", error);
  }
};

// 删除
const deleteTask = async (task) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除任务 "${task.name}" 吗？此操作不可恢复。`,
      "确认删除",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }
    );
    
    // 用户确认删除
    await scheduledApi.delete(task.id);
    ElMessage.success("删除成功");
    loadTasks();
  } catch (error) {
    // 用户取消删除或删除失败
    if (error === "cancel") {
      // 用户点击取消，不显示错误消息
      return;
    }
    console.error("Delete task error:", error);
  }
};

// 复制
const copyTask = async (task) => {
  try {
    // 获取任务详情
    const response = await scheduledApi.detail(task.id);
    const taskDetail = response;
    
    // 填充表单，但清除 id 和 code（因为是创建新任务）
    Object.assign(taskForm, {
      id: null, // 清空 id，因为这是创建新任务
      projectId: taskDetail.projectId,
      executorId: taskDetail.executorId,
      noticeConfigId: taskDetail.noticeConfigId ?? null,
      name: taskDetail.name ? `${taskDetail.name}_副本` : "",
      code: "", // 清空 code，让用户填写新的编码
      cronExpression: taskDetail.cronExpression || "",
      jobHandler: taskDetail.jobHandler || "",
      status: taskDetail.status ?? 1,
      jobType: taskDetail.jobType ?? 2,
      glueType: taskDetail.glueType || "LAZY",
      glueBeanName: taskDetail.glueBeanName || "",
      glueSource: taskDetail.glueSource || "",
      initParams: taskDetail.initParams || "",
      preParams: taskDetail.preParams || "",
      processParams: taskDetail.processParams || "",
      postParams: taskDetail.postParams || "",
      killParams: taskDetail.killParams || "",
      routing: taskDetail.routing || "FIRST",
      childrenId: taskDetail.childrenId || "",
      blockHandle: taskDetail.blockHandle || "SERIAL_EXECUTION",
      timeoutPeriod: taskDetail.timeoutPeriod ?? null,
      retryNumber: taskDetail.retryNumber ?? null,
    });
    
    await loadNoticeConfigOptions();
    // 设置为创建模式
    isEditMode.value = false;
    taskDialogVisible.value = true;
    
    // 加载执行器列表
    try {
      const res = await executorApi.list({});
      executorOptions.value = Array.isArray(res) ? res : res?.dataList || [];
    } catch (e) {
      console.error("Get executor list error:", e);
    }
  } catch (error) {
    console.error("Copy task error:", error);
  }
};

const getJobTypeTag = (type) => {
  const typeMap = { 1: "success", 2: "primary", 3: "warning" };
  return typeMap[type] || "info";
};
const getJobTypeText = (type) => {
  const typeMap = { 1: "自动注册", 2: "手动创建", 3: "Glue脚本" };
  return typeMap[type] || "未知";
};
const formatDate = (dateString) => {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleString("zh-CN");
};

const taskDialogVisible = ref(false);
const taskDialogLoading = ref(false);
const taskForm = reactive({
  id: null,
  projectId: null,
  executorId: "",
  noticeConfigId: null,
  name: "",
  code: "",
  cronExpression: "",
  jobHandler: "",
  status: 1,
  jobType: 2,
  glueType: "LAZY",
  glueBeanName: "",
  glueSource: "",
  initParams: "",
  preParams: "",
  processParams: "",
  postParams: "",
  killParams: "",
  routing: "FIRST",
  childrenId: "",
  blockHandle: "SERIAL_EXECUTION",
  timeoutPeriod: null,
  retryNumber: null,
});
const selectCron = ()=>{
  const item = document.querySelector('.vue3-cron-div .bottom .value span:nth-child(2) span')
  taskForm.cronExpression = item.textContent
}
const taskFormRef = ref(null);
const taskRules = {
  executorId: [{ required: true, message: "请选择执行器", trigger: "change" }],
  noticeConfigId: [{ required: true, message: "请选择通知配置", trigger: "change" }],
  name: [{ required: true, message: "请输入任务名称", trigger: "blur" }],
  code: [{ required: true, message: "请输入任务编码", trigger: "blur" }],
  cronExpression: [
    { required: true, message: "请输入Cron表达式", trigger: "blur" },
  ],
  jobHandler: [
    { required: true, message: "请输入类名称", trigger: "blur" },
  ],
  status: [{ required: true, message: "请选择状态", trigger: "change" }],
  jobType: [{ required: true, message: "请选择类型", trigger: "change" }],
  glueType: [
    {
      validator: (rule, value, callback) => {
        if (taskForm.jobType === 3 && !value) {
          callback(new Error("请选择Glue类型"));
        } else {
          callback();
        }
      },
      trigger: "change",
    },
  ],
  initParams: [
    {
      validator: (rule, value, callback) => {
        if (value) {
          try {
            JSON.parse(value);
            callback();
          } catch (e) {
            callback(new Error("参数必须是有效的JSON格式"));
          }
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  preParams: [
    {
      validator: (rule, value, callback) => {
        if (value) {
          try {
            JSON.parse(value);
            callback();
          } catch (e) {
            callback(new Error("参数必须是有效的JSON格式"));
          }
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  processParams: [
    {
      validator: (rule, value, callback) => {
        if (value) {
          try {
            JSON.parse(value);
            callback();
          } catch (e) {
            callback(new Error("参数必须是有效的JSON格式"));
          }
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  postParams: [
    {
      validator: (rule, value, callback) => {
        if (value) {
          try {
            JSON.parse(value);
            callback();
          } catch (e) {
            callback(new Error("参数必须是有效的JSON格式"));
          }
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  killParams: [
    {
      validator: (rule, value, callback) => {
        if (value) {
          try {
            JSON.parse(value);
            callback();
          } catch (e) {
            callback(new Error("参数必须是有效的JSON格式"));
          }
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  timeoutPeriod: [
    {
      validator: (rule, value, callback) => {
        if (value === null || value === undefined || value === "") return callback();
        if (Number.isInteger(value) && value >= 0) return callback();
        callback(new Error("请输入不小于0的整数"));
      },
      trigger: "change",
    },
  ],
  retryNumber: [
    {
      validator: (rule, value, callback) => {
        if (value === null || value === undefined || value === "") return callback();
        if (Number.isInteger(value) && value >= 0) return callback();
        callback(new Error("请输入不小于0的整数"));
      },
      trigger: "change",
    },
  ],
};
const noticeConfigOptions = ref([]);
const executorOptions = ref([]);

const loadNoticeConfigOptions = async () => {
  try {
    const res = await scheduledApi.noticeConfig();
    const data = Array.isArray(res)
      ? res
      : res?.dataList || res?.data?.dataList || res?.records || res?.data || [];
    noticeConfigOptions.value = Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Get notice config list error:", error);
  }
};

// 执行任务相关
const executeDialogVisible = ref(false);
const executeDialogLoading = ref(false);
const currentExecuteTask = ref(null);
const executeForm = reactive({
  jobId: null,
  params: "",
  initParams: "",
  preParams: "",
  processParams: "",
  postParams: "",
  killParams: "",
});
const executeFormRef = ref(null);
const executeRules = {
  params: [
    {
      validator: (rule, value, callback) => {
        if (currentExecuteTask.value?.jobType === 1 && !value) {
          callback(new Error("自动注册类型任务必须填写参数"));
        } else if (value) {
          try {
            JSON.parse(value);
            callback();
          } catch (e) {
            callback(new Error("参数必须是有效的JSON格式"));
          }
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  initParams: [
    {
      validator: (rule, value, callback) => {
        if (value) {
          try {
            JSON.parse(value);
            callback();
          } catch (e) {
            callback(new Error("参数必须是有效的JSON格式"));
          }
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  preParams: [
    {
      validator: (rule, value, callback) => {
        if (value) {
          try {
            JSON.parse(value);
            callback();
          } catch (e) {
            callback(new Error("参数必须是有效的JSON格式"));
          }
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  processParams: [
    {
      validator: (rule, value, callback) => {
        if (value) {
          try {
            JSON.parse(value);
            callback();
          } catch (e) {
            callback(new Error("参数必须是有效的JSON格式"));
          }
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  postParams: [
    {
      validator: (rule, value, callback) => {
        if (value) {
          try {
            JSON.parse(value);
            callback();
          } catch (e) {
            callback(new Error("参数必须是有效的JSON格式"));
          }
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  killParams: [
    {
      validator: (rule, value, callback) => {
        if (value) {
          try {
            JSON.parse(value);
            callback();
          } catch (e) {
            callback(new Error("参数必须是有效的JSON格式"));
          }
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
};

const tasksHandleRef = ref(null)

// 提交执行表单
const submitExecuteForm = () => {
  // 通知子组件清除数据
  if(tasksHandleRef.value){
    tasksHandleRef.value.clearData()
  }

  executeFormRef.value.validate(async (valid) => {
    if (!valid) return;

    executeDialogLoading.value = true;
    try {
      // 根据 jobType 构建请求参数
      const requestData = {
        jobId: executeForm.jobId,
      };

      if (currentExecuteTask.value?.jobType === 1) {
        // 自动注册类型，只需要 params
        requestData.params = executeForm.params || null;
      } else if (
        currentExecuteTask.value?.jobType === 2 ||
        currentExecuteTask.value?.jobType === 3
      ) {
        // 手动创建或Glue脚本类型，需要各个阶段的参数
        requestData.initParams = executeForm.initParams || null;
        requestData.preParams = executeForm.preParams || null;
        requestData.processParams = executeForm.processParams || null;
        requestData.postParams = executeForm.postParams || null;
        requestData.killParams = executeForm.killParams || null;
      } else {
        ElMessage.warning("该任务类型暂不支持执行");
        return;
      }

      await scheduledApi.handleOne(requestData);
      ElMessage.success("任务执行成功");
    } catch (error) {
      console.error("Execute task error:", error);
    } finally {
      executeDialogLoading.value = false;
    }
  });
};

const openTaskCreateDialog = async () => {
  isEditMode.value = false;
  Object.assign(taskForm, {
    id: null,
    projectId: props.projectId,
    executorId: "",
    noticeConfigId: null,
    name: "",
    code: "",
    cronExpression: "",
    jobHandler: "",
    status: 1,
    jobType: 2,
    glueType: "LAZY",
    glueBeanName: "",
    glueSource: "",
    initParams: "",
    preParams: "",
    processParams: "",
    postParams: "",
    killParams: "",
    routing: "FIRST",
    childrenId: "",
    blockHandle: "SERIAL_EXECUTION",
    timeoutPeriod: null,
    retryNumber: null,
  });
  await loadNoticeConfigOptions();
  taskDialogVisible.value = true;
  try {
    const res = await executorApi.list({});
    executorOptions.value = Array.isArray(res) ? res : res?.dataList || [];
  } catch (e) {

  }
};

const submitTaskForm = () => {
  taskFormRef.value.validate(async (valid) => {
    if (!valid) return;
    taskDialogLoading.value = true;
    try {
      if (isEditMode.value) {
        // 编辑模式
        await scheduledApi.update({ ...taskForm });
        ElMessage.success("更新成功");
      } else {
        // 创建模式
        await scheduledApi.add({ ...taskForm });
        ElMessage.success("创建成功");
      }
      taskDialogVisible.value = false;
      loadTasks();
    } catch (error) {
      console.error("Submit task form error:", error);
    } finally {
      taskDialogLoading.value = false;
    }
  });
};

onMounted(() => {
  loadTasks();
  loadNoticeConfigOptions();
});
</script>

<style scoped>
:deep(.buttonDiv) {
  display: none !important;
}
.view-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}
.header-actions {
  display: flex;
  gap: 12px;
}
.tasks-table {
  margin-bottom: 24px;
}
.task-name {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}
.pagination-wrapper {
  display: flex;
  justify-content: center;
  padding: 20px 0;
  border-top: 1px solid #f0f0f0;
}
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
  color: #909399;
  background: linear-gradient(135deg, #f8f9fa, #ffffff);
  border-radius: 12px;
  margin: 20px 0;
}
.task-detail-dialog .el-dialog__body {
  padding: 20px;
  max-height: 70vh;
  overflow-y: auto;
}
.detail-section {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background: #fafbfc;
}
.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #2c3e50;
  font-size: 16px;
}
.form-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
}
.time-list {
  max-height: 400px;
  overflow-y: auto;
  padding: 10px 0;
}
.time-item {
  font-size: 14px;
  color: #303133;
  padding: 4px 0;
}
</style>
