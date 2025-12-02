# 定时任务调度平台前端

这是一个基于Vue 3 + Element Plus的定时任务调度平台前端项目。

## 功能特性

- 🎨 现代化的UI设计，使用Element Plus组件库
- 🔐 用户登录和注册功能
- 🏢 组织管理功能
- 📱 响应式设计，支持移动端
- 🚀 基于Vue 3 + Vite构建

## 技术栈

- Vue 3
- Element Plus
- Vue Router
- Pinia
- Axios
- Vite

## 项目结构

```
src/
├── api/           # API接口
├── views/         # 页面组件
├── router/        # 路由配置
├── stores/        # 状态管理
├── utils/         # 工具函数
└── main.js        # 入口文件
```

## 开发指南

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

## API接口

### 组织接口

- `POST /auth/organization/create` - 创建组织
- `POST /auth/organization/listByUsername` - 根据用户名获取组织列表

### 用户接口

- `POST /auth/user/login` - 用户登录

## 环境配置

在项目根目录创建 `.env.local` 文件：

```
VUE_APP_API_BASE_URL=http://localhost:8080
```

## 页面说明

### 登录页面 (`/login`)
- 用户名输入（格式：组织编码_用户名）
- 组织选择（根据用户名动态加载）
- 密码输入

### 注册页面 (`/register`)
- 组织名称
- 组织编码
- 管理员用户名
- 管理员密码
- 密码确认

## 注意事项

1. 确保后端API服务正在运行
2. 根据实际后端地址修改API基础URL
3. 登录成功后会跳转到 `/dashboard` 页面（需要后续开发）

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd) 
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```
