# Tasklet - 定时任务调度平台前端

<div align="center">

![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vue.js)
![Element Plus](https://img.shields.io/badge/Element%20Plus-2.8-409EFF?logo=element)
![Vite](https://img.shields.io/badge/Vite-7.1-646CFF?logo=vite)
![License](https://img.shields.io/badge/license-MIT-blue)

一个功能完善的定时任务调度平台前端应用，基于 Vue 3 + Element Plus 构建。

[功能特性](#功能特性) • [快速开始](#快速开始) • [项目结构](#项目结构) • [开发指南](#开发指南)

</div>

---

## 📖 项目简介

Tasklet 是一个现代化的定时任务调度平台前端应用，提供完整的任务管理、执行监控、通知配置等功能。采用 Vue 3 Composition API 开发，使用 Element Plus 构建美观的用户界面，支持多组织管理、任务分组、执行器管理等核心功能。

## ✨ 功能特性

### 🔐 用户认证与权限
- ✅ 用户登录/注册
- ✅ 多组织支持
- ✅ 用户管理（增删改查）
- ✅ 密码修改

### 📊 运行监控
- ✅ 实时运行报表（Dashboard）
- ✅ 内存使用情况监控
- ✅ 任务调度统计（成功/失败/运行中）
- ✅ 消息队列统计
- ✅ 通知发送统计（钉钉/邮箱/短信/企业微信）

### 📋 任务管理
- ✅ 任务分组管理（ProjectGroups）
- ✅ 项目管理（Projects）
- ✅ 定时任务配置（支持 Cron 表达式）
- ✅ 任务详情查看
- ✅ 任务手动触发
- ✅ 下次触发时间预览
- ✅ 任务删除

### ⚙️ 执行器管理
- ✅ 执行器列表查看
- ✅ 执行器添加

### 📝 调度日志
- ✅ 任务执行记录查看
- ✅ 执行状态追踪

### 🔔 通知系统
- ✅ 通知配置管理
- ✅ 钉钉通知配置
- ✅ 通知日志查看
- ✅ 支持多种通知方式（钉钉/邮箱/短信/企业微信）

### 💬 消息队列
- ✅ 消息队列配置管理
- ✅ 消息发送统计

### 🎨 UI/UX
- ✅ 现代化渐变设计
- ✅ 毛玻璃效果（Glassmorphism）
- ✅ 响应式布局，支持移动端
- ✅ 流畅的动画过渡
- ✅ 优雅的卡片式布局

## 🛠 技术栈

### 核心框架
- **Vue 3.5** - 渐进式 JavaScript 框架
- **Vite 7.1** - 下一代前端构建工具
- **Vue Router 4** - 官方路由管理器
- **Pinia 3.0** - Vue 官方状态管理库

### UI 组件库
- **Element Plus 2.8** - 基于 Vue 3 的组件库
- **@element-plus/icons-vue** - Element Plus 图标库

### 工具库
- **Axios 1.7** - HTTP 客户端
- **vue3-cron 1.1** - Cron 表达式组件
- **js-cookie 3.0** - Cookie 操作库
- **file-saver 2.0** - 文件保存工具

### 开发工具
- **@vitejs/plugin-vue** - Vite Vue 插件
- **vite-plugin-vue-devtools** - Vue DevTools 插件

## 📁 项目结构

```
tasklet-front/
├── public/                 # 静态资源
│   └── favicon.ico
├── src/
│   ├── api/               # API 接口模块
│   │   ├── auth.js        # 认证相关（登录、注册、用户管理）
│   │   ├── dashboard.js   # 仪表盘统计
│   │   ├── job.js         # 任务相关（分组、项目、任务、执行器、执行记录）
│   │   ├── message.js     # 消息队列
│   │   └── notice.js      # 通知相关
│   ├── components/        # 公共组件
│   │   └── tasks/         # 任务相关组件
│   │       ├── GroupsView.vue
│   │       ├── ProjectsView.vue
│   │       ├── TasksView.vue
│   │       └── TasksHandle.vue
│   ├── router/           # 路由配置
│   │   └── index.js
│   ├── stores/           # Pinia 状态管理
│   ├── utils/            # 工具函数
│   │   └── request.js    # Axios 请求封装
│   ├── views/            # 页面组件
│   │   ├── Login.vue     # 登录页
│   │   ├── Register.vue  # 注册页
│   │   └── Home/         # 主应用页面
│   │       ├── home.vue           # 主布局（侧边栏+顶部栏）
│   │       ├── Dashboard.vue      # 运行报表
│   │       ├── Users.vue          # 用户管理
│   │       ├── Tasks.vue          # 任务管理
│   │       ├── handler.vue        # 调度日志
│   │       ├── Executors.vue      # 执行器管理
│   │       ├── NotifyConfig.vue   # 通知配置
│   │       ├── NotifyDingConfig.vue # 钉钉通知配置
│   │       ├── NotifyLogs.vue     # 通知日志
│   │       └── Message.vue        # 消息队列配置
│   ├── App.vue           # 根组件
│   └── main.js           # 入口文件
├── index.html            # HTML 模板
├── vite.config.js        # Vite 配置
├── jsconfig.json         # JavaScript 配置
├── package.json          # 项目依赖
└── README.md             # 项目文档
```

## 🔧 环境要求

- **Node.js**: `^20.19.0` 或 `>=22.12.0`
- **npm**: `>=9.0.0` (或使用 yarn/pnpm)
- **浏览器**: 支持 ES6+ 的现代浏览器（Chrome、Firefox、Edge、Safari 等）

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd tasklet-front
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境

项目使用 Vite 代理配置，默认代理到 `http://127.0.0.1:9090`。

如需修改后端地址，请编辑 `vite.config.js`：

```javascript
server: {
  proxy: {
    '/api/v1': {
      target: 'http://your-backend-url:port',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api\/v1/, '')
    }
  }
}
```

### 4. 启动开发服务器

```bash
npm run dev
```

启动后访问：`http://localhost:5173`

### 5. 构建生产版本

```bash
npm run build
```

构建产物将输出到 `dist/` 目录。

### 6. 预览生产构建

```bash
npm run preview
```

## 📚 开发指南

### 代码规范

- 使用 Vue 3 Composition API (`<script setup>`)
- 遵循 Vue 3 官方风格指南
- 使用 ESLint 进行代码检查（如已配置）

### API 请求封装

所有 API 请求通过 `src/utils/request.js` 统一封装，包含：

- 请求/响应拦截器
- 统一错误处理
- 401 自动跳转登录
- 请求超时处理

使用示例：

```javascript
import { userApi } from '@/api/auth'

// 登录
const res = await userApi.login({
  username: 'admin',
  password: '123456'
})
```

### 路由配置

路由配置位于 `src/router/index.js`，主要路由包括：

- `/login` - 登录页
- `/register` - 注册页
- `/` - 主应用（默认跳转 `/dashboard`）
  - `/dashboard` - 运行报表
  - `/users` - 用户管理
  - `/tasks` - 任务管理
  - `/logs/:id?` - 调度日志
  - `/executors` - 执行器管理
  - `/notify-config` - 通知配置
  - `/notify-ding-config` - 钉钉通知配置
  - `/notify-logs` - 通知日志
  - `/message` - 消息队列配置

### 状态管理

项目使用 Pinia 进行状态管理，状态存储位于 `src/stores/` 目录。

### 样式规范

- 使用 Scoped CSS 避免样式污染
- 支持响应式设计（移动端适配）
- 使用 CSS 变量统一主题色

## 🔌 API 接口说明

### 认证模块 (`/api/v1/auth`)

#### 组织相关
- `POST /auth/organization/create` - 创建组织
- `POST /auth/organization/listByUsername` - 根据用户名获取组织列表

#### 用户相关
- `POST /auth/user/login` - 用户登录
- `POST /auth/user/logout/:id` - 用户登出
- `POST /auth/user/updatePassword` - 修改密码
- `POST /auth/user/page` - 用户分页查询
- `POST /auth/user/create` - 创建用户
- `POST /auth/user/update` - 更新用户
- `POST /auth/user/delete/:id` - 删除用户

### 仪表盘模块 (`/api/v1/dashboard`)

- `POST /dashboard/statistics` - 获取统计数据

### 任务模块 (`/api/v1/job`)

#### 分组相关
- `POST /job/projectGroups/list` - 分组列表
- `POST /job/projectGroups/add` - 添加分组

#### 项目相关
- `POST /job/projects/list` - 项目列表
- `POST /job/projects/add` - 添加项目

#### 任务相关
- `POST /job/scheduled/list` - 任务列表
- `POST /job/scheduled/detail/:id` - 任务详情
- `POST /job/scheduled/add` - 添加任务
- `POST /job/scheduled/update` - 更新任务
- `POST /job/scheduled/delete/:jobId` - 删除任务
- `POST /job/scheduled/handleOne` - 手动触发任务
- `POST /job/scheduled/nextTriggerTime/:jobId` - 获取下次触发时间
- `POST /job/scheduled/noticeConfig` - 通知配置

#### 执行器相关
- `POST /job/executor/list` - 执行器列表
- `POST /job/executor/add` - 添加执行器

#### 执行记录相关
- `POST /job/handler/list` - 执行记录列表

### 消息模块 (`/api/v1/message`)

详见 `src/api/message.js`

### 通知模块 (`/api/v1/notice`)

详见 `src/api/notice.js`

## 🎯 功能模块说明

### 登录页面

- 用户名登录（支持字母、数字、下划线）
- 密码输入（6-20 个字符）
- 表单验证
- 登录成功后跳转到 Dashboard

### 注册页面

- 组织名称和编码
- 管理员账号创建
- 密码确认验证

### 运行报表（Dashboard）

实时展示系统运行状态：

- **内存监控**: 总大小、占用、使用率
- **任务统计**: 成功数、失败数、运行中、总数
- **消息队列**: 发送总数、队列中消息数
- **通知统计**: 钉钉、邮箱、短信、企业微信发送量

### 任务管理

- 分组/项目/任务三级结构
- Cron 表达式配置（使用 vue3-cron 组件）
- 任务详情查看和编辑
- 手动触发任务
- 查看下次触发时间

### 调度日志

- 任务执行记录列表
- 执行状态和结果查看
- 支持按任务 ID 筛选

## 🛠 开发工具推荐

### IDE 配置

推荐使用 **VS Code**，并安装以下插件：

- [Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar) - Vue 3 官方插件（**禁用 Vetur**）
- [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) - 代码检查
- [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode) - 代码格式化

### 浏览器扩展

#### Chrome/Edge/Brave 等 Chromium 浏览器
- [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
- [启用 Chrome DevTools 自定义对象格式化器](http://bit.ly/object-formatters)

#### Firefox
- [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
- [启用 Firefox DevTools 自定义对象格式化器](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## 📝 注意事项

1. **后端服务**: 确保后端 API 服务正在运行（默认 `http://127.0.0.1:9090`）
2. **API 地址**: 根据实际后端地址修改 `vite.config.js` 中的代理配置
3. **登录状态**: 登录信息存储在 `localStorage`，包含 `userId` 和 `realName`
4. **Token 管理**: 当前版本使用 localStorage 存储 token（如有）
5. **跨域问题**: 开发环境通过 Vite 代理解决，生产环境需要配置 CORS

## 🔗 相关链接

- [Vue 3 文档](https://cn.vuejs.org/)
- [Element Plus 文档](https://element-plus.org/zh-CN/)
- [Vite 文档](https://cn.vitejs.dev/)
- [Vue Router 文档](https://router.vuejs.org/zh/)
- [Pinia 文档](https://pinia.vuejs.org/zh/)

## 📄 许可证

MIT License

---

<div align="center">

**Made with ❤️ by Tasklet Team**

如有问题或建议，欢迎提交 Issue 或 Pull Request。

</div>
