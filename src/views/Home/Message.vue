<template>
  <div class="message-config">
    <el-tabs v-model="activeTab" class="config-tabs" @tab-change="handleTabChange">
      <!-- 交换机 Tab -->
      <el-tab-pane label="交换机" name="exchange">
        <div class="tab-content">
          <div class="toolbar">
            <div class="search-box">
              <el-input
                v-model="exchangeSearchForm.name"
                placeholder="请输入交换机名称搜索"
                clearable
                style="width: 300px"
                @keyup.enter="loadExchangeList"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              <el-button type="primary" @click="loadExchangeList">
                <el-icon><Search /></el-icon>
                搜索
              </el-button>
              <el-button @click="resetExchangeSearch">
                <el-icon><Refresh /></el-icon>
                重置
              </el-button>
            </div>
            <div class="action-buttons">
              <el-button type="primary" @click="openExchangeDialog">
                <el-icon><Plus /></el-icon>
                创建交换机
              </el-button>
              <el-button
                type="danger"
                :disabled="exchangeSelectedRows.length === 0"
                @click="handleBatchDeleteExchange"
              >
                <el-icon><Delete /></el-icon>
                批量删除
              </el-button>
            </div>
          </div>

          <el-table
            v-loading="exchangeLoading"
            :data="exchangeList"
            stripe
            @selection-change="handleExchangeSelectionChange"
            class="data-table"
          >
            <el-table-column type="selection" width="55" />
            <el-table-column prop="name" label="名称" min-width="150" />
            <el-table-column prop="uniqueId" label="唯一ID" min-width="200" />
            <el-table-column prop="type" label="类型" width="120">
              <template #default="{ row }">
                <el-tag>{{ row.type || '-' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip />
            <el-table-column prop="arguments" label="参数" min-width="200">
              <template #default="{ row }">
                <span v-if="row.arguments && Object.keys(row.arguments).length > 0">
                  {{ JSON.stringify(row.arguments) }}
                </span>
                <span v-else>-</span>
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
            <el-table-column label="操作" width="320" fixed="right">
              <template #default="{ row }">
                <el-button
                  type="primary"
                  size="small"
                  link
                  @click="handleViewBindInfo('exchange', row)"
                >
                  <el-icon><View /></el-icon>
                  查看绑定
                </el-button>
                <el-button
                  type="primary"
                  size="small"
                  link
                  @click="handleBindExchange(row)"
                >
                  <el-icon><Connection /></el-icon>
                  绑定
                </el-button>
                <el-button
                  type="warning"
                  size="small"
                  link
                  @click="openSendDialog('exchange', row)"
                >
                  <el-icon><ChatDotRound /></el-icon>
                  发送消息
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  link
                  @click="handleDeleteExchange(row)"
                >
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div v-if="exchangeList.length === 0 && !exchangeLoading" class="empty-state">
            <el-empty description="暂无交换机数据" />
          </div>
        </div>
      </el-tab-pane>

      <!-- 队列 Tab -->
      <el-tab-pane label="队列" name="queue">
        <div class="tab-content">
          <div class="toolbar">
            <div class="search-box">
              <el-input
                v-model="queueSearchForm.name"
                placeholder="请输入队列名称搜索"
                clearable
                style="width: 300px"
                @keyup.enter="loadQueueList"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              <el-button type="primary" @click="loadQueueList">
                <el-icon><Search /></el-icon>
                搜索
              </el-button>
              <el-button @click="resetQueueSearch">
                <el-icon><Refresh /></el-icon>
                重置
              </el-button>
            </div>
            <div class="action-buttons">
              <el-button type="primary" @click="openQueueDialog">
                <el-icon><Plus /></el-icon>
                创建队列
              </el-button>
              <el-button
                type="danger"
                :disabled="queueSelectedRows.length === 0"
                @click="handleBatchDeleteQueue"
              >
                <el-icon><Delete /></el-icon>
                批量删除
              </el-button>
            </div>
          </div>

          <el-table
            v-loading="queueLoading"
            :data="queueList"
            stripe
            @selection-change="handleQueueSelectionChange"
            class="data-table"
          >
            <el-table-column type="selection" width="55" />
            <el-table-column prop="name" label="名称" min-width="150" />
            <el-table-column prop="uniqueId" label="唯一ID" min-width="200" />
            <el-table-column prop="type" label="类型" width="120">
              <template #default="{ row }">
                <el-tag>{{ row.type || '-' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="exchangeId" label="交换机ID" width="120">
              <template #default="{ row }">
                {{ row.exchangeId || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip />
            <el-table-column prop="arguments" label="参数" min-width="200">
              <template #default="{ row }">
                <span v-if="row.arguments && Object.keys(row.arguments).length > 0">
                  {{ JSON.stringify(row.arguments) }}
                </span>
                <span v-else>-</span>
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
            <el-table-column label="操作" width="340" fixed="right">
              <template #default="{ row }">
                <el-button
                  type="primary"
                  size="small"
                  link
                  @click="handleViewBindInfo('queue', row)"
                >
                  <el-icon><View /></el-icon>
                  查看绑定
                </el-button>
                <el-button
                  type="info"
                  size="small"
                  link
                  @click="openMessageListDialog(row)"
                >
                  <el-icon><Message /></el-icon>
                  当前消息
                </el-button>
                <el-button
                  type="warning"
                  size="small"
                  link
                  @click="openSendDialog('queue', row)"
                >
                  <el-icon><ChatDotRound /></el-icon>
                  发送消息
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  link
                  @click="handleDeleteQueue(row)"
                >
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div v-if="queueList.length === 0 && !queueLoading" class="empty-state">
            <el-empty description="暂无队列数据" />
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 创建/编辑交换机对话框 -->
    <el-dialog
      v-model="exchangeDialogVisible"
      :title="exchangeDialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="exchangeFormRef"
        :model="exchangeForm"
        :rules="exchangeRules"
        label-width="100px"
      >
        <el-form-item label="名称" prop="name">
          <el-input
            v-model="exchangeForm.name"
            placeholder="请输入交换机名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="exchangeForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="参数" prop="arguments">
          <el-input
            v-model="exchangeForm.argumentsText"
            type="textarea"
            :rows="4"
            placeholder='请输入JSON格式参数，例如：{"key1":"value1","key2":"value2"}'
          />
          <div class="form-tip">
            <el-icon><InfoFilled /></el-icon>
            <span>请输入有效的JSON格式，留空则无参数</span>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="exchangeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitExchangeForm" :loading="exchangeDialogLoading">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 创建/编辑队列对话框 -->
    <el-dialog
      v-model="queueDialogVisible"
      :title="queueDialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="queueFormRef"
        :model="queueForm"
        :rules="queueRules"
        label-width="100px"
      >
        <el-form-item label="名称" prop="name">
          <el-input
            v-model="queueForm.name"
            placeholder="请输入队列名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="queueForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="参数" prop="arguments">
          <el-input
            v-model="queueForm.argumentsText"
            type="textarea"
            :rows="4"
            placeholder='请输入JSON格式参数，例如：{"key1":"value1","key2":"value2"}'
          />
          <div class="form-tip">
            <el-icon><InfoFilled /></el-icon>
            <span>请输入有效的JSON格式，留空则无参数</span>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="queueDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitQueueForm" :loading="queueDialogLoading">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 绑定对话框 -->
    <el-dialog
      v-model="bindDialogVisible"
      title="绑定队列"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="bindFormRef"
        :model="bindForm"
        :rules="bindRules"
        label-width="120px"
      >
        <el-form-item label="交换机名称">
          <el-input
            v-model="currentExchangeName"
            disabled
          />
        </el-form-item>
        <el-form-item label="选择队列" prop="queueUniqueId">
          <el-select
            v-model="bindForm.queueUniqueId"
            placeholder="请选择队列"
            filterable
            style="width: 100%"
            :loading="queueOptionsLoading"
          >
            <el-option
              v-for="item in queueOptions"
              :key="item.uniqueId"
              :label="item.name"
              :value="item.uniqueId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="路由键" prop="routingKey">
          <el-input
            v-model="bindForm.routingKey"
            placeholder="请输入路由键"
            maxlength="200"
            show-word-limit
          />
          <div class="form-tip">
            <el-icon><InfoFilled /></el-icon>
            <span>路由键用于消息路由，可以为空</span>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="bindDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitBindForm" :loading="bindDialogLoading">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 发送消息对话框 -->
    <el-dialog
      v-model="sendDialogVisible"
      :title="sendDialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="sendFormRef"
        :model="sendForm"
        :rules="sendRules"
        label-width="120px"
      >
        <el-form-item label="目标名称">
          <el-input :model-value="sendDialogTargetName" disabled />
        </el-form-item>
        <el-form-item label="唯一ID">
          <el-input :model-value="sendDialogTargetUniqueId" disabled />
        </el-form-item>
        <el-form-item
          v-if="sendDialogType === 'exchange'"
          label="路由键"
          prop="routingKey"
        >
          <el-input
            v-model="sendForm.routingKey"
            placeholder="请输入路由键"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="消息内容" prop="message">
          <el-input
            v-model="sendForm.message"
            type="textarea"
            :rows="6"
            placeholder="请输入要发送的消息内容"
            maxlength="2000"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="sendDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitSendForm" :loading="sendDialogLoading">
          发送
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看绑定信息对话框 -->
    <el-dialog
      v-model="bindInfoDialogVisible"
      :title="bindInfoDialogTitle"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-table
        v-loading="bindInfoDialogLoading"
        :data="bindInfoList"
        border
        style="width: 100%"
      >
        <el-table-column prop="uniqueId" label="绑定ID" min-width="180" />
        <el-table-column label="交换机" min-width="160">
          <template #default="{ row }">
            {{ row.messageExchange?.name || row.exchangeUniqueId || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="队列" min-width="160">
          <template #default="{ row }">
            {{ row.messageQueue?.name || row.queueUniqueId || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="routingKey" label="路由键" min-width="160">
          <template #default="{ row }">
            {{ row.routingKey || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="创建时间" min-width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.createdAt) }}
          </template>
        </el-table-column>
      </el-table>
      <div v-if="bindInfoList.length === 0 && !bindInfoDialogLoading" class="empty-state">
        <el-empty description="暂无绑定信息" />
      </div>
      <template #footer>
        <el-button @click="bindInfoDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 队列消息列表对话框 -->
    <el-dialog
      v-model="messageListDialogVisible"
      :title="messageListDialogTitle"
      width="900px"
      :close-on-click-modal="false"
    >
      <el-table
        v-loading="messageListLoading"
        :data="messageList"
        border
        style="width: 100%"
        max-height="500"
      >
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column label="消息内容" min-width="600" show-overflow-tooltip>
          <template #default="{ row }">
            <div style="white-space: pre-wrap; word-break: break-all; max-width: 100%;">{{ row }}</div>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="messageList.length === 0 && !messageListLoading" class="empty-state">
        <el-empty description="暂无消息" />
      </div>
      <el-pagination
        v-model:current-page="messageListPagination.pageNum"
        v-model:page-size="messageListPagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="messageListTotal"
        layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 20px; justify-content: flex-end"
        @size-change="handleMessageListSizeChange"
        @current-change="handleMessageListCurrentChange"
      />
      <template #footer>
        <el-button @click="messageListDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
</div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Delete, InfoFilled, Connection, View, ChatDotRound, Message } from '@element-plus/icons-vue'
import { ExchangeApi, QueueApi, BindApi } from '../../api/message'

// Tab 切换
const activeTab = ref('exchange')

// 交换机相关
const exchangeList = ref([])
const exchangeLoading = ref(false)
const exchangeSearchForm = reactive({
  name: ''
})
const exchangeSelectedRows = ref([])
const exchangeDialogVisible = ref(false)
const exchangeDialogLoading = ref(false)
const exchangeDialogTitle = ref('创建交换机')
const exchangeFormRef = ref(null)
const exchangeForm = reactive({
  name: '',
  remark: '',
  argumentsText: ''
})

// 表单验证规则
const exchangeRules = {
  name: [
    { required: true, message: '请输入交换机名称', trigger: 'blur' },
    { max: 100, message: '名称长度不能超过100个字符', trigger: 'blur' }
  ]
}

// 加载交换机列表
const loadExchangeList = async () => {
  exchangeLoading.value = true
  try {
    const params = {}
    if (exchangeSearchForm.name) {
      params.name = exchangeSearchForm.name
    }
    const res = await ExchangeApi.list(params)
    exchangeList.value = Array.isArray(res) ? res : []
  } catch (error) {
    console.error('加载交换机列表失败:', error)
    exchangeList.value = []
  } finally {
    exchangeLoading.value = false
  }
}

// 重置搜索
const resetExchangeSearch = () => {
  exchangeSearchForm.name = ''
  loadExchangeList()
}

// 打开创建对话框
const openExchangeDialog = () => {
  exchangeDialogTitle.value = '创建交换机'
  Object.assign(exchangeForm, {
    name: '',
    remark: '',
    argumentsText: ''
  })
  exchangeDialogVisible.value = true
  // 清除表单验证状态
  if (exchangeFormRef.value) {
    exchangeFormRef.value.clearValidate()
  }
}

// 提交表单
const submitExchangeForm = () => {
  exchangeFormRef.value.validate(async (valid) => {
    if (!valid) return

    exchangeDialogLoading.value = true
    try {
      // 处理 arguments
      let argumentsObj = {}
      if (exchangeForm.argumentsText && exchangeForm.argumentsText.trim()) {
        try {
          argumentsObj = JSON.parse(exchangeForm.argumentsText.trim())
        } catch (e) {
          ElMessage.error('参数格式错误，请输入有效的JSON格式')
          exchangeDialogLoading.value = false
          return
        }
      }

      const params = {
        name: exchangeForm.name,
        remark: exchangeForm.remark || '',
        arguments: argumentsObj
      }

      await ExchangeApi.add(params)
      ElMessage.success('创建成功')
      exchangeDialogVisible.value = false
      loadExchangeList()
    } catch (error) {
      console.error('创建交换机失败:', error)
    } finally {
      exchangeDialogLoading.value = false
    }
  })
}

// 删除单个交换机
const handleDeleteExchange = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除交换机 "${row.name}" 吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    try {
      await ExchangeApi.delete([row.uniqueId])
      ElMessage.success('删除成功')
      loadExchangeList()
    } catch (error) {
      console.error('删除交换机失败:', error)
    }
  } catch (error) {
    // 用户取消
  }
}

// 批量删除
const handleBatchDeleteExchange = async () => {
  if (exchangeSelectedRows.value.length === 0) {
    ElMessage.warning('请选择要删除的交换机')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${exchangeSelectedRows.value.length} 个交换机吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const uniqueIdList = exchangeSelectedRows.value.map(row => row.uniqueId)
    try {
      await ExchangeApi.delete(uniqueIdList)
      ElMessage.success('删除成功')
      exchangeSelectedRows.value = []
      loadExchangeList()
    } catch (error) {
      console.error('批量删除交换机失败:', error)
    }
  } catch (error) {
    // 用户取消
  }
}

// 表格选择变化
const handleExchangeSelectionChange = (selection) => {
  exchangeSelectedRows.value = selection
}

// 绑定相关
const bindDialogVisible = ref(false)
const bindDialogLoading = ref(false)
const bindFormRef = ref(null)
const currentExchangeUniqueId = ref('')
const currentExchangeName = ref('')
const queueOptions = ref([])
const queueOptionsLoading = ref(false)
const bindForm = reactive({
  queueUniqueId: '',
  routingKey: ''
})

// 绑定表单验证规则
const bindRules = {
  queueUniqueId: [
    { required: true, message: '请选择队列', trigger: 'change' }
  ]
}

// 打开绑定对话框
const handleBindExchange = async (row) => {
  currentExchangeUniqueId.value = row.uniqueId
  currentExchangeName.value = row.name
  Object.assign(bindForm, {
    queueUniqueId: '',
    routingKey: ''
  })
  bindDialogVisible.value = true
  
  // 加载队列列表
  await loadQueueOptions()
  
  // 清除表单验证状态
  if (bindFormRef.value) {
    bindFormRef.value.clearValidate()
  }
}

// 加载队列选项
const loadQueueOptions = async () => {
  queueOptionsLoading.value = true
  try {
    const res = await QueueApi.list({})
    queueOptions.value = Array.isArray(res) ? res : []
  } catch (error) {
    console.error('加载队列列表失败:', error)
    queueOptions.value = []
  } finally {
    queueOptionsLoading.value = false
  }
}

// 提交绑定表单
const submitBindForm = () => {
  bindFormRef.value.validate(async (valid) => {
    if (!valid) return

    bindDialogLoading.value = true
    try {
      const params = {
        exchangeUniqueId: currentExchangeUniqueId.value,
        queueUniqueId: bindForm.queueUniqueId,
        routingKey: bindForm.routingKey || ''
      }

      await BindApi.add(params)
      ElMessage.success('绑定成功')
      bindDialogVisible.value = false
    } catch (error) {
      console.error('绑定失败:', error)
    } finally {
      bindDialogLoading.value = false
    }
  })
}

// 查看绑定信息
const bindInfoDialogVisible = ref(false)
const bindInfoDialogLoading = ref(false)
const bindInfoDialogTitle = ref('绑定信息')
const bindInfoList = ref([])

const handleViewBindInfo = async (type, row) => {
  bindInfoDialogTitle.value =
    type === 'exchange'
      ? `交换机「${row.name || row.uniqueId}」的绑定信息`
      : `队列「${row.name || row.uniqueId}」的绑定信息`
  bindInfoDialogVisible.value = true
  bindInfoList.value = []

  const params =
    type === 'exchange'
      ? { exchangeUniqueId: row.uniqueId }
      : { queueUniqueId: row.uniqueId }

  await loadBindInfoData(params)
}

const loadBindInfoData = async (params) => {
  bindInfoDialogLoading.value = true
  try {
    const res = await BindApi.list(params)
    bindInfoList.value = Array.isArray(res) ? res : []
  } catch (error) {
    console.error('加载绑定信息失败:', error)
    bindInfoList.value = []
  } finally {
    bindInfoDialogLoading.value = false
  }
}

// 发送消息
const sendDialogVisible = ref(false)
const sendDialogLoading = ref(false)
const sendDialogTitle = ref('发送消息')
const sendDialogType = ref('exchange')
const sendDialogTargetName = ref('')
const sendDialogTargetUniqueId = ref('')
const sendFormRef = ref(null)
const sendForm = reactive({
  routingKey: '',
  message: ''
})

const validateRoutingKey = (rule, value, callback) => {
  if (sendDialogType.value === 'exchange' && (!value || !value.trim())) {
    callback(new Error('请输入路由键'))
  } else {
    callback()
  }
}

const validateMessage = (rule, value, callback) => {
  if (!value || !value.trim()) {
    callback(new Error('请输入消息内容'))
  } else {
    callback()
  }
}

const sendRules = {
  routingKey: [{ validator: validateRoutingKey, trigger: 'blur' }],
  message: [{ validator: validateMessage, trigger: 'blur' }]
}

const openSendDialog = (type, row) => {
  sendDialogType.value = type
  sendDialogTargetName.value = row.name || row.uniqueId || '-'
  sendDialogTargetUniqueId.value = row.uniqueId || ''
  sendDialogTitle.value =
    type === 'exchange'
      ? `向交换机「${sendDialogTargetName.value}」发送消息`
      : `向队列「${sendDialogTargetName.value}」发送消息`
  Object.assign(sendForm, {
    routingKey: '',
    message: ''
  })
  sendDialogVisible.value = true
  nextTick(() => {
    if (sendFormRef.value) {
      sendFormRef.value.clearValidate()
    }
  })
}

const submitSendForm = () => {
  if (!sendFormRef.value) return
  sendFormRef.value.validate(async (valid) => {
    if (!valid) return

    sendDialogLoading.value = true
    try {
      const trimmedMessage = (sendForm.message || '').trim()
      if (sendDialogType.value === 'exchange') {
        await ExchangeApi.sendMessage({
          exchangeUniqueId: sendDialogTargetUniqueId.value,
          routingKey: (sendForm.routingKey || '').trim(),
          message: trimmedMessage
        })
      } else {
        await QueueApi.sendMessage({
          queueUniqueId: sendDialogTargetUniqueId.value,
          message: trimmedMessage
        })
      }
      ElMessage.success('发送成功')
      sendDialogVisible.value = false
    } catch (error) {
      console.error('发送消息失败:', error)
    } finally {
      sendDialogLoading.value = false
    }
  })
}

// 队列相关
const queueList = ref([])
const queueLoading = ref(false)
const queueSearchForm = reactive({
  name: ''
})
const queueSelectedRows = ref([])
const queueDialogVisible = ref(false)
const queueDialogLoading = ref(false)
const queueDialogTitle = ref('创建队列')
const queueFormRef = ref(null)
const queueForm = reactive({
  name: '',
  remark: '',
  argumentsText: ''
})

// 队列表单验证规则
const queueRules = {
  name: [
    { required: true, message: '请输入队列名称', trigger: 'blur' },
    { max: 100, message: '名称长度不能超过100个字符', trigger: 'blur' }
  ]
}

// 加载队列列表
const loadQueueList = async () => {
  queueLoading.value = true
  try {
    const params = {}
    if (queueSearchForm.name) {
      params.name = queueSearchForm.name
    }
    const res = await QueueApi.list(params)
    queueList.value = Array.isArray(res) ? res : []
  } catch (error) {
    console.error('加载队列列表失败:', error)
    queueList.value = []
  } finally {
    queueLoading.value = false
  }
}

// 重置队列搜索
const resetQueueSearch = () => {
  queueSearchForm.name = ''
  loadQueueList()
}

// 打开创建队列对话框
const openQueueDialog = () => {
  queueDialogTitle.value = '创建队列'
  Object.assign(queueForm, {
    name: '',
    remark: '',
    argumentsText: ''
  })
  queueDialogVisible.value = true
  // 清除表单验证状态
  if (queueFormRef.value) {
    queueFormRef.value.clearValidate()
  }
}

// 提交队列表单
const submitQueueForm = () => {
  queueFormRef.value.validate(async (valid) => {
    if (!valid) return

    queueDialogLoading.value = true
    try {
      // 处理 arguments
      let argumentsObj = {}
      if (queueForm.argumentsText && queueForm.argumentsText.trim()) {
        try {
          argumentsObj = JSON.parse(queueForm.argumentsText.trim())
        } catch (e) {
          ElMessage.error('参数格式错误，请输入有效的JSON格式')
          queueDialogLoading.value = false
          return
        }
      }

      const params = {
        name: queueForm.name,
        remark: queueForm.remark || '',
        arguments: argumentsObj
      }

      await QueueApi.add(params)
      ElMessage.success('创建成功')
      queueDialogVisible.value = false
      loadQueueList()
    } catch (error) {
      console.error('创建队列失败:', error)
    } finally {
      queueDialogLoading.value = false
    }
  })
}

// 删除单个队列
const handleDeleteQueue = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除队列 "${row.name}" 吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    try {
      await QueueApi.delete([row.uniqueId])
      ElMessage.success('删除成功')
      loadQueueList()
    } catch (error) {
      console.error('删除队列失败:', error)
    }
  } catch (error) {
    // 用户取消
  }
}

// 批量删除队列
const handleBatchDeleteQueue = async () => {
  if (queueSelectedRows.value.length === 0) {
    ElMessage.warning('请选择要删除的队列')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${queueSelectedRows.value.length} 个队列吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const uniqueIdList = queueSelectedRows.value.map(row => row.uniqueId)
    try {
      await QueueApi.delete(uniqueIdList)
      ElMessage.success('删除成功')
      queueSelectedRows.value = []
      loadQueueList()
    } catch (error) {
      console.error('批量删除队列失败:', error)
    }
  } catch (error) {
    // 用户取消
  }
}

// 队列表格选择变化
const handleQueueSelectionChange = (selection) => {
  queueSelectedRows.value = selection
}

// 队列消息列表相关
const messageListDialogVisible = ref(false)
const messageListLoading = ref(false)
const messageListDialogTitle = ref('队列消息列表')
const currentQueueUniqueId = ref('')
const messageList = ref([])
const messageListTotal = ref(0)
const messageListPagination = reactive({
  pageNum: 1,
  pageSize: 10
})

// 打开消息列表对话框
const openMessageListDialog = (row) => {
  currentQueueUniqueId.value = row.uniqueId
  messageListDialogTitle.value = `队列「${row.name || row.uniqueId}」的消息列表`
  messageList.value = []
  messageListTotal.value = 0
  messageListPagination.pageNum = 1
  messageListPagination.pageSize = 10
  messageListDialogVisible.value = true
  loadMessageList()
}

// 加载消息列表
const loadMessageList = async () => {
  messageListLoading.value = true
  try {
    const params = {
      queueUniqueId: currentQueueUniqueId.value,
      pageNum: messageListPagination.pageNum,
      pageSize: messageListPagination.pageSize
    }
    const res = await QueueApi.messageList(params)
    messageList.value = Array.isArray(res?.dataList) ? res.dataList : []
    messageListTotal.value = res?.total || 0
  } catch (error) {
    console.error('加载消息列表失败:', error)
    messageList.value = []
    messageListTotal.value = 0
  } finally {
    messageListLoading.value = false
  }
}

// 分页大小变化
const handleMessageListSizeChange = (size) => {
  messageListPagination.pageSize = size
  messageListPagination.pageNum = 1
  loadMessageList()
}

// 当前页变化
const handleMessageListCurrentChange = (page) => {
  messageListPagination.pageNum = page
  loadMessageList()
}

// Tab切换处理
const handleTabChange = (tabName) => {
  if (tabName === 'queue' && queueList.value.length === 0) {
    loadQueueList()
  }
}

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return '-'
  try {
    const date = new Date(dateTime)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  } catch (e) {
    return dateTime
  }
}

// 初始化
onMounted(() => {
  loadExchangeList()
  // 如果默认是队列tab，则加载队列列表
  if (activeTab.value === 'queue') {
    loadQueueList()
  }
})
</script>

<style scoped>
.message-config {
  height: 100%;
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

.config-tabs {
  height: calc(100% - 100px);
}

.tab-content {
  padding: 20px 0;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.data-table {
  width: 100%;
}

.empty-state {
  margin-top: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
}

.form-tip {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  color: #909399;
  font-size: 12px;
}

.form-tip .el-icon {
  font-size: 14px;
}

:deep(.el-tabs__content) {
  height: calc(100% - 55px);
  overflow-y: auto;
}

:deep(.el-tabs__content::-webkit-scrollbar) {
  width: 6px;
}

:deep(.el-tabs__content::-webkit-scrollbar-track) {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
}

:deep(.el-tabs__content::-webkit-scrollbar-thumb) {
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 3px;
}
</style>
