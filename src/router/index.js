import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'
import Home from '../views/Home/home.vue'
import Dashboard from '../views/Home/Dashboard.vue'
import Users from '../views/Home/Users.vue'
import Tasks from '../views/Home/Tasks.vue'
import Logs from '../views/Home/handler.vue'
import Executors from '../views/Home/Executors.vue'
import NotifyConfig from '../views/Home/NotifyConfig.vue'
import NotifyDingConfig from '../views/Home/NotifyDingConfig.vue'
import NotifyLogs from '../views/Home/NotifyLogs.vue'
import Message from '../views/Home/Message.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: Home,
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: Dashboard
        },
        {
          path: 'users',
          name: 'Users',
          component: Users
        },
        {
          path: 'tasks',
          name: 'Tasks',
          component: Tasks
        },
        {
          path: 'logs/:id?',
          name: 'Logs',
          component: Logs
        },
        {
          path: 'executors',
          name: 'Executors',
          component: Executors
        },
        {
          path: 'notify-config',
          name: 'NotifyConfig',
          component: NotifyConfig
        },
        {
          path: 'notify-ding-config',
          name: 'NotifyDingConfig',
          component: NotifyDingConfig
        },
        {
          path: 'notify-logs',
          name: 'NotifyLogs',
          component: NotifyLogs
        },
        {
          path: 'message',
          name: 'message',
          component: Message
        }
      ]
    },
    {
      path: '/login',
      name: 'Login',
      component: Login
    },
    {
      path: '/register',
      name: 'Register',
      component: Register
    }
  ],
})

export default router
