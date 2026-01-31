<template>
  <a-layout class="layout-luxury">
    <!-- 侧边栏 - 明亮优雅风格 -->
    <a-layout-sider 
      collapsible 
      v-model:collapsed="collapsed"
      :width="240"
      class="sider-luxury"
    >
      <!-- Logo区域 -->
      <div class="logo-luxury">
        <div class="logo-icon">
          <train-icon />
        </div>
        <span v-if="!collapsed" class="logo-text">铁路之旅</span>
      </div>
      
      <!-- 菜单 -->
      <a-menu 
        :selectedKeys="[activeKey]" 
        @click="onMenuClick"
        class="menu-luxury"
      >
        <a-menu-item key="welcome">
          <home-outlined />
          <span>首页</span>
        </a-menu-item>
        <a-menu-item key="left-ticket">
          <search-outlined />
          <span>车票查询</span>
        </a-menu-item>
        <a-menu-item key="passenger">
          <user-outlined />
          <span>乘车人管理</span>
        </a-menu-item>
        <a-menu-item key="my-tickets">
          <ticket-outlined />
          <span>我的车票</span>
        </a-menu-item>
        <a-menu-item key="sales-chart">
          <bar-chart-outlined />
          <span>销售图表</span>
        </a-menu-item>
        <a-menu-item key="console">
          <setting-outlined />
          <span>控制台</span>
        </a-menu-item>
      </a-menu>
      
      <!-- 侧边栏底部信息 -->
      <div v-if="!collapsed" class="sider-footer">
        <div class="divider"></div>
        <div class="version">Version 2.0</div>
      </div>
    </a-layout-sider>
    
    <!-- 主内容区 -->
    <a-layout class="main-layout">
      <!-- 顶部导航栏 -->
      <a-layout-header class="header-luxury">
        <div class="header-left">
          <h2 class="page-title">{{ pageTitle }}</h2>
        </div>
        <div class="header-right">
          <!-- 用户信息 -->
          <div class="user-info">
            <a-avatar 
              :style="{ 
                background: 'linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%)',
                verticalAlign: 'middle',
                boxShadow: '0 2px 8px rgba(212, 175, 55, 0.3)'
              }"
              :size="40"
            >
              <user-outlined />
            </a-avatar>
            <div class="user-details">
              <span class="user-name">{{ mobile }}</span>
              <span class="user-role">尊贵旅客</span>
            </div>
          </div>
          
          <!-- 操作按钮 -->
          <a-divider type="vertical" style="height: 24px; background: #EBE9E4;" />
          
          <a-button 
            type="link" 
            @click="testApi"
            class="action-btn"
          >
            <api-outlined />
            测试接口
          </a-button>
          
          <a-button 
            type="link" 
            @click="logout"
            class="action-btn logout-btn"
          >
            <logout-outlined />
            退出
          </a-button>
        </div>
      </a-layout-header>
      
      <!-- 内容区域 -->
      <a-layout-content class="content-luxury">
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
  HomeOutlined,
  SearchOutlined,
  UserOutlined,
  TicketOutlined,
  BarChartOutlined,
  SettingOutlined,
  LogoutOutlined,
  ApiOutlined
} from '@ant-design/icons-vue'

export default {
  name: 'DashboardView',
  components: {
    HomeOutlined,
    SearchOutlined,
    UserOutlined,
    TicketOutlined,
    BarChartOutlined,
    SettingOutlined,
    LogoutOutlined,
    ApiOutlined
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
      const keys = ['welcome', 'passenger', 'left-ticket', 'my-tickets', 'sales-chart', 'console']
      return keys.includes(seg) ? seg : 'welcome'
    },
    pageTitle() {
      const titles = {
        'welcome': '首页',
        'left-ticket': '车票查询',
        'passenger': '乘车人管理',
        'my-tickets': '我的车票',
        'sales-chart': '销售图表',
        'console': '控制台',
        'buy-seat': '预订座位'
      }
      return titles[this.activeKey] || '首页'
    }
  },
  methods: {
    onMenuClick(e) {
      this.$router.push(`/dashboard/${e.key}`)
    },
    async testApi() {
      try {
        const data = await get('/member/test')
        message.success('接口测试成功')
        console.log('test', data)
      } catch (e) {
        message.error('接口测试失败')
      }
    },
    logout() {
      this.$store.dispatch('logout')
      message.success('已安全退出登录')
      this.$router.push('/login')
    }
  }
}
</script>

<style scoped>
/* 布局容器 */
.layout-luxury {
  min-height: 100vh;
  background: #FDFCF9;
}

/* 侧边栏样式 */
.sider-luxury {
  background: #FFFFFF !important;
  box-shadow: 2px 0 12px rgba(0, 0, 0, 0.04);
  position: relative;
  z-index: 10;
}

.sider-luxury :deep(.ant-layout-sider-trigger) {
  background: #FDFCF9;
  border-top: 1px solid #EBE9E4;
  color: #8C897F;
}

.sider-luxury :deep(.ant-layout-sider-trigger:hover) {
  color: #D4AF37;
}

/* Logo区域 */
.logo-luxury {
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 0 20px;
  border-bottom: 1px solid #F5F4F1;
}

.logo-icon {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
}

.logo-icon svg {
  width: 24px;
  height: 24px;
}

.logo-text {
  font-size: 20px;
  font-weight: 600;
  color: #2C2A26;
  letter-spacing: 1px;
  background: linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* 菜单样式 */
.menu-luxury {
  background: #FFFFFF !important;
  border-right: none !important;
  padding: 16px 0;
}

.menu-luxury :deep(.ant-menu-item) {
  color: #4A4742 !important;
  margin: 4px 12px !important;
  border-radius: 8px !important;
  height: 48px !important;
  line-height: 48px !important;
  padding-left: 20px !important;
  font-size: 14px;
  transition: all 0.3s ease;
}

.menu-luxury :deep(.ant-menu-item:hover) {
  color: #D4AF37 !important;
  background: #FDF8E8 !important;
}

.menu-luxury :deep(.ant-menu-item-selected) {
  color: #D4AF37 !important;
  background: linear-gradient(135deg, #FDF8E8 0%, #F4E8C1 100%) !important;
  font-weight: 500;
  box-shadow: 0 2px 8px rgba(212, 175, 55, 0.15);
}

.menu-luxury :deep(.ant-menu-item-selected::after) {
  display: none !important;
}

.menu-luxury :deep(.ant-menu-item .anticon) {
  font-size: 18px;
  margin-right: 12px;
}

/* 侧边栏底部 */
.sider-footer {
  position: absolute;
  bottom: 48px;
  left: 0;
  right: 0;
  padding: 0 24px;
}

.divider {
  height: 1px;
  background: linear-gradient(90deg, transparent, #EBE9E4 20%, #EBE9E4 80%, transparent);
  margin-bottom: 16px;
}

.version {
  text-align: center;
  font-size: 11px;
  color: #B8B5AC;
  letter-spacing: 1px;
}

/* 主布局 */
.main-layout {
  background: #FDFCF9;
}

/* 顶部导航栏 */
.header-luxury {
  background: #FFFFFF !important;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  height: 72px;
  line-height: 72px;
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 9;
}

.page-title {
  font-size: 22px;
  font-weight: 600;
  color: #2C2A26;
  margin: 0;
  letter-spacing: -0.5px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* 用户信息 */
.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-details {
  display: flex;
  flex-direction: column;
  line-height: 1.4;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #2C2A26;
}

.user-role {
  font-size: 11px;
  color: #D4AF37;
  letter-spacing: 0.5px;
}

/* 操作按钮 */
.action-btn {
  color: #8C897F !important;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.3s ease;
  padding: 4px 8px;
  border-radius: 6px;
}

.action-btn:hover {
  color: #D4AF37 !important;
  background: #FDF8E8;
}

.logout-btn:hover {
  color: #D97B7B !important;
  background: #FDF3F0;
}

/* 内容区域 */
.content-luxury {
  margin: 24px;
  min-height: calc(100vh - 120px);
}

/* 响应式适配 */
@media (max-width: 768px) {
  .header-luxury {
    padding: 0 16px;
  }
  
  .content-luxury {
    margin: 16px;
  }
  
  .user-details {
    display: none;
  }
}
</style>
