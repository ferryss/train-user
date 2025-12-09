import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import store from '@/store'
import WelcomePage from '@/views/sections/WelcomePage.vue'
import PassengerPage from '@/views/sections/PassengerPage.vue'
import LeftTicketPage from '@/views/sections/LeftTicketPage.vue'
import MyTicketsPage from '@/views/sections/MyTicketsPage.vue'
import SalesChartPage from '@/views/sections/SalesChartPage.vue'
import ConsolePage from '@/views/sections/ConsolePage.vue'
import BuySeatPage from '@/views/sections/BuySeatPage.vue'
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
    component: DashboardView,
    children: [
      { path: 'welcome', name: 'welcome', component: WelcomePage },
      { path: 'passenger', name: 'passenger', component: PassengerPage },
      { path: 'left-ticket', name: 'left-ticket', component: LeftTicketPage },
      { path: 'buy-seat', name: 'buy-seat', component: BuySeatPage },
      { path: 'my-tickets', name: 'my-tickets', component: MyTicketsPage },
      { path: 'sales-chart', name: 'sales-chart', component: SalesChartPage },
      { path: 'console', name: 'console', component: ConsolePage },
      { path: '', redirect: 'welcome' }
    ]
  },
  {
    path: '/',
    redirect: '/login'
  }
  ,{
    path: '/welcome',
    redirect: '/dashboard/welcome'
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
