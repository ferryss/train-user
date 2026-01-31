<template>
  <div class="welcome-page">
    <!-- Hero区域 - 带搜索功能 -->
    <div class="hero-section">
      <!-- 背景装饰 -->
      <div class="hero-background">
        <div class="gradient-overlay"></div>
        <div class="pattern-overlay"></div>
      </div>
      
      <!-- 内容区 -->
      <div class="hero-content">
        <!-- 标语 -->
        <div class="hero-text">
          <h1 class="main-title">
            <span class="title-line">探索中国铁路</span>
            <span class="title-line highlight">尊享之旅</span>
          </h1>
          <p class="subtitle">安全 · 舒适 · 高效 · 尊贵体验</p>
        </div>
        
        <!-- 搜索卡片 - Glass效果 -->
        <div class="search-card glass-elevated">
          <div class="search-header">
            <compass-outlined class="search-icon" />
            <span class="search-title">查询车次</span>
          </div>
          
          <div class="search-form">
            <!-- 出发站 -->
            <div class="form-group">
              <label class="form-label">
                <environment-outlined />
                出发地
              </label>
              <StationSelect 
                v-model="searchForm.start" 
                :width="'100%'"
                placeholder="请选择出发城市"
              />
            </div>
            
            <!-- 交换按钮 -->
            <div class="swap-btn" @click="swapStations">
              <swap-outlined />
            </div>
            
            <!-- 到达站 -->
            <div class="form-group">
              <label class="form-label">
                <flag-outlined />
                目的地
              </label>
              <StationSelect 
                v-model="searchForm.end" 
                :width="'100%'"
                placeholder="请选择目的城市"
              />
            </div>
            
            <!-- 日期选择 -->
            <div class="form-group date-group">
              <label class="form-label">
                <calendar-outlined />
                出发日期
              </label>
              <a-date-picker 
                v-model:value="searchForm.date" 
                valueFormat="YYYY-MM-DD"
                placeholder="选择出行日期"
                style="width: 100%"
                :disabledDate="disabledDate"
                :allowClear="false"
              />
            </div>
            
            <!-- 查询按钮 -->
            <div class="search-action">
              <a-button 
                type="primary" 
                size="large"
                class="search-btn"
                :disabled="!canSearch"
                @click="onSearch"
              >
                <search-outlined />
                查询车次
              </a-button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 快捷入口区域 -->
    <div class="quick-access-section">
      <div class="section-header">
        <h3 class="section-title">热门路线</h3>
        <p class="section-subtitle">精选热门目的地，开启您的旅程</p>
      </div>
      
      <div class="route-cards">
        <div 
          v-for="route in hotRoutes" 
          :key="route.id"
          class="route-card"
          @click="selectRoute(route)"
        >
          <div class="route-icon">
            <component :is="route.icon" />
          </div>
          <div class="route-info">
            <div class="route-name">{{ route.start }} → {{ route.end }}</div>
            <div class="route-tag">热门</div>
          </div>
          <right-outlined class="route-arrow" />
        </div>
      </div>
    </div>
    
    <!-- 服务特色 -->
    <div class="features-section">
      <div class="features-grid">
        <div class="feature-item">
          <div class="feature-icon gold">
            <safety-certificate-outlined />
          </div>
          <h4 class="feature-title">安全保障</h4>
          <p class="feature-desc">全方位安全保障体系，让您的出行无忧</p>
        </div>
        <div class="feature-item">
          <div class="feature-icon lake">
            <thunderbolt-outlined />
          </div>
          <h4 class="feature-title">极速预订</h4>
          <p class="feature-desc">智能选座系统，3秒完成车票预订</p>
        </div>
        <div class="feature-item">
          <div class="feature-icon jade">
            <customer-service-outlined />
          </div>
          <h4 class="feature-title">尊享服务</h4>
          <p class="feature-desc">7×24小时专属客服，全程贴心陪伴</p>
        </div>
        <div class="feature-item">
          <div class="feature-icon coral">
            <gift-outlined />
          </div>
          <h4 class="feature-title">会员权益</h4>
          <p class="feature-desc">积分兑换、优先选座等专属权益</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { message } from 'ant-design-vue'
import StationSelect from '@/components/StationSelect.vue'
import {
  CompassOutlined,
  EnvironmentOutlined,
  FlagOutlined,
  CalendarOutlined,
  SearchOutlined,
  SwapOutlined,
  RightOutlined,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
  CustomerServiceOutlined,
  GiftOutlined
} from '@ant-design/icons-vue'

export default {
  name: 'WelcomePage',
  components: {
    StationSelect,
    CompassOutlined,
    EnvironmentOutlined,
    FlagOutlined,
    CalendarOutlined,
    SearchOutlined,
    SwapOutlined,
    RightOutlined,
    SafetyCertificateOutlined,
    ThunderboltOutlined,
    CustomerServiceOutlined,
    GiftOutlined
  },
  data() {
    return {
      searchForm: {
        start: '',
        end: '',
        date: this.getDefaultDate()
      },
      hotRoutes: [
        { id: 1, start: '北京', end: '上海', icon: 'BankOutlined' },
        { id: 2, start: '北京', end: '广州', icon: 'ShoppingOutlined' },
        { id: 3, start: '上海', end: '杭州', icon: 'ExperimentOutlined' },
        { id: 4, start: '广州', end: '深圳', icon: 'HomeOutlined' },
        { id: 5, start: '成都', end: '重庆', icon: 'BankOutlined' },
        { id: 6, start: '武汉', end: '长沙', icon: 'ExperimentOutlined' }
      ]
    }
  },
  computed: {
    canSearch() {
      return !!(this.searchForm.start && this.searchForm.end && this.searchForm.date)
    }
  },
  created() {
    // 恢复之前的搜索条件
    this.restoreSearchForm()
  },
  methods: {
    getDefaultDate() {
      const now = new Date()
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const day = String(now.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    },
    disabledDate(current) {
      if (!current) return true
      const now = new Date()
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0)
      const end = new Date(start)
      end.setDate(end.getDate() + 30) // 可查询30天内
      end.setHours(23, 59, 59, 999)
      const ts = typeof current.valueOf === 'function' ? current.valueOf() : new Date(current).getTime()
      return ts < start.getTime() || ts > end.getTime()
    },
    swapStations() {
      const temp = this.searchForm.start
      this.searchForm.start = this.searchForm.end
      this.searchForm.end = temp
    },
    onSearch() {
      if (!this.canSearch) {
        message.warning('请填写完整的出发地、目的地和日期')
        return
      }
      // 保存搜索条件
      this.saveSearchForm()
      // 跳转到车票查询页面
      this.$router.push({
        path: '/dashboard/left-ticket',
        query: {
          start: this.searchForm.start,
          end: this.searchForm.end,
          date: this.searchForm.date
        }
      })
    },
    selectRoute(route) {
      this.searchForm.start = route.start
      this.searchForm.end = route.end
      this.saveSearchForm()
      this.$router.push({
        path: '/dashboard/left-ticket',
        query: {
          start: route.start,
          end: route.end,
          date: this.searchForm.date
        }
      })
    },
    saveSearchForm() {
      try {
        sessionStorage.setItem('WELCOME_SEARCH_FORM', JSON.stringify(this.searchForm))
      } catch (e) {
        console.warn(e)
      }
    },
    restoreSearchForm() {
      try {
        const raw = sessionStorage.getItem('WELCOME_SEARCH_FORM')
        if (raw) {
          const saved = JSON.parse(raw)
          if (saved.start) this.searchForm.start = saved.start
          if (saved.end) this.searchForm.end = saved.end
        }
      } catch (e) {
        console.warn(e)
      }
    }
  }
}
</script>

<style scoped>
/* 页面容器 */
.welcome-page {
  min-height: 100%;
  background: #FDFCF9;
}

/* Hero区域 */
.hero-section {
  position: relative;
  min-height: 600px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 48px 24px;
}

/* 背景装饰 */
.hero-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, #FDFCF9 0%, #F5F4F1 50%, #FDF8E8 100%);
}

.gradient-overlay {
  position: absolute;
  top: -50%;
  right: -20%;
  width: 80%;
  height: 150%;
  background: radial-gradient(ellipse, rgba(212, 175, 55, 0.08) 0%, transparent 70%);
  pointer-events: none;
}

.pattern-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 200px;
  background: linear-gradient(180deg, transparent 0%, rgba(244, 232, 193, 0.3) 100%);
  pointer-events: none;
}

/* Hero内容区 */
.hero-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 48px;
}

/* 文字区 */
.hero-text {
  text-align: center;
}

.main-title {
  font-size: 48px;
  font-weight: 600;
  line-height: 1.2;
  margin: 0 0 16px 0;
  color: #2C2A26;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.title-line {
  display: block;
}

.title-line.highlight {
  background: linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  font-size: 16px;
  color: #8C897F;
  letter-spacing: 4px;
  margin: 0;
}

/* 搜索卡片 */
.search-card {
  width: 100%;
  max-width: 720px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 20px;
  padding: 32px;
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.08),
    0 20px 60px rgba(212, 175, 55, 0.1);
}

.search-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #EBE9E4;
}

.search-icon {
  font-size: 24px;
  color: #D4AF37;
}

.search-title {
  font-size: 18px;
  font-weight: 600;
  color: #2C2A26;
}

/* 搜索表单 */
.search-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  flex: 1;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #8C897F;
  margin-bottom: 8px;
  font-weight: 500;
}

.swap-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #FDF8E8;
  border: 1px solid #F4E8C1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #D4AF37;
  transition: all 0.3s ease;
  margin: 24px auto 0;
}

.swap-btn:hover {
  background: #D4AF37;
  color: #FFFFFF;
  transform: rotate(180deg);
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
}

.search-action {
  margin-top: 8px;
}

.search-btn {
  width: 100%;
  height: 52px;
  font-size: 16px;
  font-weight: 500;
  border-radius: 10px;
  background: linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%);
  border: none;
  box-shadow: 0 4px 16px rgba(212, 175, 55, 0.3);
}

.search-btn:hover {
  background: linear-gradient(135deg, #DCC060 0%, #D4B88A 100%);
  box-shadow: 0 8px 24px rgba(212, 175, 55, 0.4);
  transform: translateY(-1px);
}

.search-btn:disabled {
  background: #DDDAD2;
  box-shadow: none;
  transform: none;
}

/* 响应式表单布局 */
@media (min-width: 768px) {
  .search-form {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 16px;
    align-items: end;
  }
  
  .date-group {
    grid-column: 1 / -1;
  }
  
  .search-action {
    grid-column: 1 / -1;
    margin-top: 8px;
  }
  
  .swap-btn {
    margin: 0;
    transform: translateY(-8px);
  }
}

@media (min-width: 1024px) {
  .search-form {
    grid-template-columns: 1fr auto 1fr 1fr auto;
    align-items: flex-end;
  }
  
  .date-group {
    grid-column: auto;
  }
  
  .search-action {
    grid-column: auto;
    margin-top: 0;
  }
  
  .swap-btn {
    transform: translateY(-4px);
  }
  
  .search-btn {
    width: auto;
    padding: 0 48px;
  }
}

/* 快捷入口区域 */
.quick-access-section {
  padding: 64px 24px;
  background: #FFFFFF;
}

.section-header {
  text-align: center;
  margin-bottom: 40px;
}

.section-title {
  font-size: 28px;
  font-weight: 600;
  color: #2C2A26;
  margin: 0 0 12px 0;
}

.section-subtitle {
  font-size: 14px;
  color: #8C897F;
  margin: 0;
}

.route-cards {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.route-card {
  background: #FFFFFF;
  border: 1px solid #EBE9E4;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.route-card:hover {
  border-color: #D4AF37;
  box-shadow: 0 8px 24px rgba(212, 175, 55, 0.15);
  transform: translateY(-2px);
}

.route-icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #FDF8E8 0%, #F4E8C1 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #D4AF37;
  font-size: 24px;
}

.route-info {
  flex: 1;
}

.route-name {
  font-size: 16px;
  font-weight: 600;
  color: #2C2A26;
  margin-bottom: 4px;
}

.route-tag {
  display: inline-block;
  font-size: 11px;
  color: #D4AF37;
  background: #FDF8E8;
  padding: 2px 8px;
  border-radius: 4px;
}

.route-arrow {
  color: #DDDAD2;
  transition: all 0.3s ease;
}

.route-card:hover .route-arrow {
  color: #D4AF37;
  transform: translateX(4px);
}

/* 服务特色区域 */
.features-section {
  padding: 64px 24px;
  background: linear-gradient(180deg, #FFFFFF 0%, #FDFCF9 100%);
}

.features-grid {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 32px;
}

.feature-item {
  text-align: center;
  padding: 32px 24px;
  background: #FFFFFF;
  border-radius: 16px;
  border: 1px solid #F5F4F1;
  transition: all 0.3s ease;
}

.feature-item:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
  transform: translateY(-4px);
}

.feature-icon {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  margin: 0 auto 16px;
}

.feature-icon.gold {
  background: linear-gradient(135deg, #FDF8E8 0%, #F4E8C1 100%);
  color: #D4AF37;
}

.feature-icon.lake {
  background: linear-gradient(135deg, #EEF5F7 0%, #C5D9E0 100%);
  color: #7BA7B8;
}

.feature-icon.jade {
  background: linear-gradient(135deg, #EFF7F5 0%, #C5DDD7 100%);
  color: #7CB8A8;
}

.feature-icon.coral {
  background: linear-gradient(135deg, #FDF3F0 0%, #FADCD4 100%);
  color: #E8927C;
}

.feature-title {
  font-size: 18px;
  font-weight: 600;
  color: #2C2A26;
  margin: 0 0 8px 0;
}

.feature-desc {
  font-size: 13px;
  color: #8C897F;
  line-height: 1.6;
  margin: 0;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .hero-section {
    min-height: auto;
    padding: 32px 16px;
  }
  
  .main-title {
    font-size: 32px;
  }
  
  .search-card {
    padding: 24px;
  }
  
  .quick-access-section,
  .features-section {
    padding: 48px 16px;
  }
  
  .features-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
  
  .feature-item {
    padding: 24px 16px;
  }
}
</style>
