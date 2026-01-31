import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import { antdLuxuryTheme } from './theme/luxury-theme'
import './assets/styles/luxury.scss'

const app = createApp(App)

// 配置 Ant Design Vue 主题
app.use(Antd, {
  theme: antdLuxuryTheme
})

app.use(store).use(router).mount('#app')
