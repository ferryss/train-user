import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import store from '@/store'
import { message } from 'ant-design-vue'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: DashboardView
  },
  {
    path: '/',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

router.beforeEach((to, from, next) => {
  const loggedIn = !!(store.getters && (store.getters.userId || store.getters.token))
  if (!loggedIn && to.path !== '/login') {
    message.error('登录超时或未登录')
    next('/login')
  } else {
    next()
  }
})

export default router
