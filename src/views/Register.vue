<template>
  <div class="register-container">
    <div class="register-card">
      <div class="register-header">
        <h1 class="register-title">组织注册</h1>
        <p class="register-subtitle">创建您的组织账户</p>
      </div>
      
      <el-form
        ref="registerFormRef"
        :model="registerForm"
        :rules="registerRules"
        class="register-form"
        @submit.prevent="handleRegister"
      >
        <el-form-item prop="name">
          <el-input
            v-model="registerForm.name"
            placeholder="请输入组织名称"
            prefix-icon="OfficeBuilding"
            size="large"
            clearable
          />
        </el-form-item>
        
        <el-form-item prop="code">
          <el-input
            v-model="registerForm.code"
            placeholder="请输入组织编码"
            prefix-icon="Key"
            size="large"
            clearable
            @input="formatCode"
          />
          <div class="form-tip">
            <el-icon><InfoFilled /></el-icon>
            <span>组织编码将用于用户名前缀，建议使用英文和数字</span>
          </div>
        </el-form-item>
        
        <el-form-item prop="username">
          <el-input
            v-model="registerForm.username"
            placeholder="请输入管理员用户名"
            prefix-icon="User"
            size="large"
            clearable
          />
          <div class="form-tip">
            <el-icon><InfoFilled /></el-icon>
            <span>管理员用户名，生成之后默认添加前缀-组织编码，如：wbs_admin</span>
          </div>
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="请输入管理员密码"
            prefix-icon="Lock"
            size="large"
            show-password
            clearable
          />
        </el-form-item>
        
        <el-form-item prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="请确认管理员密码"
            prefix-icon="Lock"
            size="large"
            show-password
            clearable
          />
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="registerLoading"
            @click="handleRegister"
            class="register-button"
          >
            注册组织
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="register-footer">
        <p class="login-link">
          已有组织？
          <el-button type="text" @click="goToLogin" class="link-button">
            立即登录
          </el-button>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { OfficeBuilding, Key, User, Lock, InfoFilled } from '@element-plus/icons-vue'
import { organizationApi } from '../api/auth'
import { saveAs } from 'file-saver';

const router = useRouter()

// 表单数据
const registerForm = reactive({
  name: '',
  code: '',
  username: '',
  password: '',
  confirmPassword: ''
})

// 表单验证规则
const registerRules = {
  name: [
    { required: true, message: '请输入组织名称', trigger: 'blur' },
    { min: 2, message: '组织名称长度不能少于2个字符', trigger: 'blur' },
    { max: 50, message: '组织名称长度不能超过50个字符', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入组织编码', trigger: 'blur' },
    { min: 2, message: '组织编码长度不能少于2个字符', trigger: 'blur' },
    { max: 20, message: '组织编码长度不能超过20个字符', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '组织编码只能包含字母、数字和下划线', trigger: 'blur' }
  ],
  username: [
    { required: true, message: '请输入管理员用户名', trigger: 'blur' },
    { min: 2, message: '用户名长度不能少于2个字符', trigger: 'blur' },
    { max: 20, message: '用户名长度不能超过20个字符', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6个字符', trigger: 'blur' },
    { max: 20, message: '密码长度不能超过20个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const registerLoading = ref(false)
const registerFormRef = ref()

// 格式化组织编码
const formatCode = (value) => {
  registerForm.code = value.replace(/[^a-zA-Z0-9_]/g, '')
}

// 处理注册
const handleRegister = async () => {
  if (!registerFormRef.value) return
  
  try {
    await registerFormRef.value.validate()
    registerLoading.value = true
    
    const response = await organizationApi.create({
      name: registerForm.name,
      code: registerForm.code,
      username: registerForm.username,
      password: registerForm.password
    })
    
    ElMessage.success('组织注册成功！')
      if (response.fileUrl) {
        saveAs(response.fileUrl)
      }
  } catch (error) {
    console.error('注册失败:', error)
    ElMessage.error('注册失败，请检查网络连接')
  } finally {
    registerLoading.value = false
  }
}

// 跳转到登录页面
const goToLogin = () => {
  router.push('/login')
}
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.register-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 450px;
  backdrop-filter: blur(10px);
}

.register-header {
  text-align: center;
  margin-bottom: 30px;
}

.register-title {
  font-size: 28px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 8px 0;
}

.register-subtitle {
  color: #7f8c8d;
  font-size: 16px;
  margin: 0;
}

.register-form {
  margin-bottom: 20px;
}

.register-form .el-form-item {
  margin-bottom: 20px;
}

.form-tip {
  display: flex;
  align-items: center;
  margin-top: 8px;
  color: #909399;
  font-size: 12px;
}

.form-tip .el-icon {
  margin-right: 4px;
  font-size: 14px;
}

.register-button {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.register-button:hover {
  background: linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%);
}

.register-footer {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.login-link {
  color: #7f8c8d;
  font-size: 14px;
  margin: 0;
}

.link-button {
  color: #667eea;
  font-weight: 500;
  padding: 0;
  margin-left: 4px;
}

.link-button:hover {
  color: #5a6fd8;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .register-card {
    padding: 30px 20px;
    margin: 10px;
  }
  
  .register-title {
    font-size: 24px;
  }
}
</style>
