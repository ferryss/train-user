<template>
  <a-layout class="layout">
    <a-layout-sider collapsible v-model:collapsed="collapsed">
      <div class="logo">铁路购票系统</div>
      <a-menu theme="dark" mode="inline" :selectedKeys="[activeKey]" @click="onMenuClick">
        <a-menu-item key="welcome">
          <smile-outlined />
          <span>欢迎</span>
        </a-menu-item>
        <a-menu-item key="passenger">
          <team-outlined />
          <span>乘车人管理</span>
        </a-menu-item>
        <a-menu-item key="left-ticket">
          <search-outlined />
          <span>余票查询</span>
        </a-menu-item>
        <a-menu-item key="my-tickets">
          <profile-outlined />
          <span>我的车票</span>
        </a-menu-item>
        <a-menu-item key="sales-chart">
          <bar-chart-outlined />
          <span>销售图</span>
        </a-menu-item>
        <a-menu-item key="console">
          <setting-outlined />
          <span>控台管理</span>
        </a-menu-item>
      </a-menu>
    </a-layout-sider>
    <a-layout>
      <a-layout-header class="header">
        <div class="right">
          <a-avatar :style="avatarStyle"><user-outlined /></a-avatar>
          <span class="mobile">{{ mobile }}</span>
          <a-button type="link" @click="testApi">测试接口</a-button>
          <a-button type="link" @click="logout"><logout-outlined /> 退出登录</a-button>
        </div>
      </a-layout-header>
      <a-layout-content class="content">
        <router-view />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script>
import { mapGetters } from 'vuex'
import { message } from 'ant-design-vue'
import { get } from '@/api/request'
 
import {
  SmileOutlined,
  TeamOutlined,
  SearchOutlined,
  ProfileOutlined,
  BarChartOutlined,
  SettingOutlined,
  UserOutlined,
  LogoutOutlined
} from '@ant-design/icons-vue'

export default {
  name: 'DashboardView',
  components: {
    SmileOutlined,
    TeamOutlined,
    SearchOutlined,
    ProfileOutlined,
    BarChartOutlined,
    SettingOutlined,
    UserOutlined,
    LogoutOutlined
  },
  data() {
    return {
      collapsed: false,
      
    }
  },
  computed: {
    ...mapGetters(['mobile']),
    activeKey() {
      const seg = this.$route.path.split('/').pop()
      const keys = ['welcome','passenger','left-ticket','my-tickets','sales-chart','console']
      return keys.includes(seg) ? seg : 'welcome'
    },
    avatarStyle() {
      return { backgroundColor: '#1890ff', verticalAlign: 'middle' }
    }
  },
  methods: {
    onMenuClick(e) {
      this.$router.push(`/dashboard/${e.key}`)
    },
    async testApi() {
      try {
        const data = await get('/member/test')
        message.success('测试成功')
        console.log('test', data)
      } catch (e) {
        message.error('测试失败')
      }
    },
    logout() {
      this.$store.dispatch('logout')
      message.success('已退出登录')
      this.$router.push('/login')
    }
  }
}
</script>

<style scoped>
.layout { min-height: 100vh; }
.logo { height: 32px; margin: 16px; color: #fff; font-weight: 600; }
.header { background: #fff; display: flex; justify-content: flex-end; align-items: center; }
.right { display: flex; align-items: center; gap: 12px; }
.mobile { font-weight: 600; }
.content { margin: 16px; background: #fff; padding: 16px; }
.pane { font-size: 16px; }
</style>
