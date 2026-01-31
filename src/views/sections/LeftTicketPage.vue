<template>
  <div class="ticket-query-page">
    <!-- 搜索条件栏 -->
    <div class="search-bar-luxury">
      <div class="search-content">
        <!-- 路线显示 -->
        <div class="route-display">
          <div class="route-main">
            <span class="route-city">{{ queryStart || '出发地' }}</span>
            <div class="route-arrow">
              <arrow-right-outlined />
            </div>
            <span class="route-city">{{ queryEnd || '目的地' }}</span>
          </div>
          <div class="route-date">
            <calendar-outlined />
            <span>{{ queryDate || '请选择日期' }}</span>
          </div>
        </div>
        
        <!-- 搜索表单 -->
        <div class="search-form-compact">
          <div class="form-row">
            <div class="form-item">
              <label>出发站</label>
              <StationSelect v-model="queryStart" :width="180" />
            </div>
            <div class="form-item">
              <label>到达站</label>
              <StationSelect v-model="queryEnd" :width="180" />
            </div>
            <div class="form-item">
              <label>出发日期</label>
              <a-date-picker 
                v-model:value="queryDate" 
                valueFormat="YYYY-MM-DD"
                :disabledDate="disabledQueryDate"
                style="width: 150px"
              />
            </div>
            <div class="form-actions">
              <a-button class="btn-reset" @click="onClickReset">
                <reload-outlined />
                重置
              </a-button>
              <a-button type="primary" class="btn-search" :disabled="!canQuery" @click="onClickQuery">
                <search-outlined />
                查询
              </a-button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 车次列表 -->
    <div class="train-list">
      <div v-if="loading" class="loading-state">
        <a-spin size="large">
          <template #indicator>
            <loading-outlined style="font-size: 48px; color: #D4AF37;" spin />
          </template>
        </a-spin>
        <p class="loading-text">正在查询车次信息...</p>
      </div>
      
      <div v-else-if="list.length === 0" class="empty-state">
        <div class="empty-icon">
          <inbox-outlined />
        </div>
        <h3 class="empty-title">暂无车次信息</h3>
        <p class="empty-desc">请调整查询条件或选择其他日期</p>
      </div>
      
      <template v-else>
        <!-- 统计信息 -->
        <div class="list-header">
          <div class="result-count">
            共找到 <span class="count-number">{{ total }}</span> 个车次
          </div>
          <div class="list-filters">
            <a-tag class="filter-tag active">全部</a-tag>
            <a-tag class="filter-tag">高铁/动车</a-tag>
            <a-tag class="filter-tag">普快</a-tag>
          </div>
        </div>
        
        <!-- 车次卡片列表 -->
        <div class="train-cards">
          <div 
            v-for="item in list" 
            :key="rowKey(item)"
            class="train-card"
          >
            <!-- 车次头部 -->
            <div class="train-header">
              <div class="train-number-section">
                <span class="train-code">{{ item.trainCode }}</span>
                <span class="train-type">{{ getTrainType(item.trainCode) }}</span>
              </div>
              <div class="train-price" v-if="getMinPrice(item)">
                <span class="price-label">起</span>
                <span class="price-value">¥{{ getMinPrice(item) }}</span>
              </div>
            </div>
            
            <!-- 行程信息 -->
            <div class="train-route">
              <div class="station-info start">
                <div class="station-badge" :class="{ 'is-start': isStartMatch(item.trainCode, item.start) }">
                  {{ isStartMatch(item.trainCode, item.start) ? '始' : '过' }}
                </div>
                <div class="station-details">
                  <div class="station-name">{{ item.start }}</div>
                  <div class="station-time">{{ formatTime(item.startTime) }}</div>
                </div>
              </div>
              
              <div class="route-duration">
                <div class="duration-line">
                  <div class="line-track"></div>
                  <div class="line-progress"></div>
                  <arrow-right-outlined class="line-arrow" />
                </div>
                <div class="duration-text">{{ durationDesc(item.startTime, item.endTime, item.dayOffset) }}</div>
                <div class="duration-days">{{ arrivalDayLabel(item.dayOffset) }}</div>
              </div>
              
              <div class="station-info end">
                <div class="station-badge" :class="{ 'is-end': isEndMatch(item.trainCode, item.end) }">
                  {{ isEndMatch(item.trainCode, item.end) ? '终' : '过' }}
                </div>
                <div class="station-details">
                  <div class="station-name">{{ item.end }}</div>
                  <div class="station-time">{{ formatTime(item.endTime) }}</div>
                </div>
              </div>
            </div>
            
            <!-- 座位信息 -->
            <div class="seat-section">
              <div class="seat-grid">
                <div 
                  v-for="seat in getSeatOptions(item)" 
                  :key="seat.key"
                  class="seat-option"
                  :class="{ 
                    'has-ticket': seat.qty > 0, 
                    'no-ticket': seat.qty === 0,
                    'unknown': seat.qty === -1
                  }"
                  @click="seat.qty > 0 && reserve(item, seat.key)"
                >
                  <div class="seat-type">{{ seat.label }}</div>
                  <div class="seat-qty">
                    <span v-if="seat.qty === -1">--</span>
                    <span v-else-if="seat.qty === 0" class="sold-out">无票</span>
                    <span v-else-if="seat.qty < 20" class="limited">{{ seat.qty }}张</span>
                    <span v-else class="available">有票</span>
                  </div>
                  <div class="seat-price" v-if="seat.price">
                    <span class="price-symbol">¥</span>
                    <span class="price-num">{{ seat.price }}</span>
                  </div>
                </div>
              </div>
              
              <a-button 
                type="primary" 
                class="btn-book"
                @click="reserve(item)"
              >
                预订
                <right-outlined />
              </a-button>
            </div>
          </div>
        </div>
        
        <!-- 分页 -->
        <div class="pagination-bar">
          <a-pagination
            v-model:current="page"
            v-model:pageSize="size"
            :total="total"
            :pageSizeOptions="[5, 10, 20]"
            show-size-changer
            show-quick-jumper
            @change="onPageChange"
            @showSizeChange="onPageSizeChange"
          />
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import { message } from 'ant-design-vue'
import { queryDailyTrainTicketList } from '@/api/daily-train-ticket'
import { queryAllTrains } from '@/api/train'
import { LEFT_TICKET_QUERY, BOOKING_TICKET } from '@/constants/keys'
import StationSelect from '@/components/StationSelect.vue'
import {
  SearchOutlined,
  ReloadOutlined,
  ArrowRightOutlined,
  CalendarOutlined,
  LoadingOutlined,
  InboxOutlined,
  RightOutlined
} from '@ant-design/icons-vue'

export default {
  name: 'LeftTicketPage',
  components: { 
    StationSelect,
    SearchOutlined,
    ReloadOutlined,
    ArrowRightOutlined,
    CalendarOutlined,
    LoadingOutlined,
    InboxOutlined,
    RightOutlined
  },
  data() {
    return {
      list: [],
      total: 0,
      page: 1,
      size: 10,
      loading: false,
      queryDate: null,
      queryStart: '',
      queryEnd: '',
      trainsByCode: {}
    }
  },
  computed: {
    canQuery() {
      return !!(this.queryDate && this.queryStart && this.queryEnd)
    }
  },
  created() {
    this.loadAllTrains()
    this.restoreQueryFromSession()
    // 检查URL参数
    this.checkQueryParams()
    if (this.canQuery) {
      this.onClickQuery()
    }
  },
  methods: {
    checkQueryParams() {
      const { start, end, date } = this.$route.query
      if (start) this.queryStart = start
      if (end) this.queryEnd = end
      if (date) this.queryDate = date
    },
    disabledQueryDate(current) {
      if (!current) return true
      const now = new Date()
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0)
      const end = new Date(start)
      end.setDate(end.getDate() + 14)
      end.setHours(23, 59, 59, 999)
      const ts = typeof current.valueOf === 'function' ? current.valueOf() : new Date(current).getTime()
      return ts < start.getTime() || ts > end.getTime()
    },
    async loadAllTrains() {
      try {
        const data = await queryAllTrains()
        const ok = data && (data.success === true || data.success === 'true')
        const arr = ok ? (data.content || []) : []
        const map = {}
        for (const t of arr) {
          if (t && t.code) map[t.code] = t
        }
        this.trainsByCode = map
      } catch (e) {
        this.trainsByCode = {}
      }
    },
    saveQueryToSession() {
      const payload = { date: this.queryDate, start: this.queryStart, end: this.queryEnd }
      try { sessionStorage.setItem(LEFT_TICKET_QUERY, JSON.stringify(payload)) } catch (e) { console.warn(e) }
    },
    restoreQueryFromSession() {
      try {
        const raw = sessionStorage.getItem(LEFT_TICKET_QUERY)
        if (!raw) return
        const payload = JSON.parse(raw)
        if (payload && payload.date) this.queryDate = payload.date
        if (payload && payload.start) this.queryStart = payload.start
        if (payload && payload.end) this.queryEnd = payload.end
      } catch (e) { console.warn(e) }
    },
    isStartMatch(code, start) {
      const t = this.trainsByCode && this.trainsByCode[code]
      return !!(t && t.start === start)
    },
    isEndMatch(code, end) {
      const t = this.trainsByCode && this.trainsByCode[code]
      return !!(t && t.end === end)
    },
    formatTime(s) {
      if (!s || typeof s !== 'string') return ''
      const m = s.match(/^([0-9]{2}):([0-9]{2})(?::([0-9]{2}))?$/)
      if (!m) return s
      return `${m[1]}:${m[2]}`
    },
    durationDesc(startTime, endTime, dayOffset) {
      const toSec = (s) => {
        if (!s || typeof s !== 'string') return 0
        const m = s.match(/^([0-9]{2}):([0-9]{2})(?::([0-9]{2}))?$/)
        if (!m) return 0
        const h = Number(m[1] || 0)
        const mm = Number(m[2] || 0)
        const ss = Number(m[3] || 0)
        return h * 3600 + mm * 60 + ss
      }
      const a = toSec(startTime)
      const b = toSec(endTime)
      const extra = Number(dayOffset || 0) * 24 * 3600
      let total = b + extra - a
      if (total < 0) total = 0
      const h = Math.floor(total / 3600)
      const m = Math.floor((total % 3600) / 60)
      return `${h}时${m}分`
    },
    arrivalDayLabel(dayOffset) {
      const offset = Number(dayOffset || 0)
      if (offset === 0) return '当日达'
      if (offset === 1) return '次日达'
      return `${offset+1}日达`
    },
    getTrainType(code) {
      if (!code) return ''
      if (code.startsWith('G')) return '高速动车'
      if (code.startsWith('D')) return '动车组'
      if (code.startsWith('C')) return '城际高铁'
      if (code.startsWith('Z')) return '直达特快'
      if (code.startsWith('T')) return '特快列车'
      if (code.startsWith('K')) return '快速列车'
      return '普快列车'
    },
    getSeatOptions(item) {
      const options = []
      if (item.ydzPrice || item.ydz !== -1) {
        options.push({ key: 'ydz', label: '一等座', qty: item.ydz, price: item.ydzPrice })
      }
      if (item.edzPrice || item.edz !== -1) {
        options.push({ key: 'edz', label: '二等座', qty: item.edz, price: item.edzPrice })
      }
      if (item.rwPrice || item.rw !== -1) {
        options.push({ key: 'rw', label: '软卧', qty: item.rw, price: item.rwPrice })
      }
      if (item.ywPrice || item.yw !== -1) {
        options.push({ key: 'yw', label: '硬卧', qty: item.yw, price: item.ywPrice })
      }
      return options
    },
    getMinPrice(item) {
      const prices = []
      if (item.ydzPrice > 0) prices.push(item.ydzPrice)
      if (item.edzPrice > 0) prices.push(item.edzPrice)
      if (item.rwPrice > 0) prices.push(item.rwPrice)
      if (item.ywPrice > 0) prices.push(item.ywPrice)
      return prices.length > 0 ? Math.min(...prices) : null
    },
    rowKey(record) {
      return record.id != null ? String(record.id) : `${record.date}-${record.trainCode}-${record.start}-${record.end}`
    },
    async loadList() {
      if (!this.canQuery) { message.error('请先填写日期、始发站、终到站'); return }
      this.loading = true
      try {
        const params = { date: this.queryDate, start: this.queryStart, end: this.queryEnd, page: this.page, size: this.size }
        const data = await queryDailyTrainTicketList(params)
        const ok = data && (data.success === true || data.success === 'true')
        const content = ok ? data.content : null
        this.total = (content && content.total) || 0
        this.list = (content && content.list) || []
      } catch (e) {
        message.error('查询失败')
      } finally {
        this.loading = false
      }
    },
    onClickReset() {
      this.queryDate = null
      this.queryStart = ''
      this.queryEnd = ''
      this.page = 1
      this.list = []
      this.total = 0
      this.saveQueryToSession()
    },
    onClickQuery() {
      this.page = 1
      this.saveQueryToSession()
      this.loadList()
    },
    onPageChange(p) {
      this.page = p
      this.loadList()
    },
    onPageSizeChange(p, s) {
      this.page = 1
      this.size = s
      this.loadList()
    },
    reserve(record, seatType = null) {
      try {
        const payload = { ...record, selectedSeatType: seatType }
        sessionStorage.setItem(BOOKING_TICKET, JSON.stringify(payload))
      } catch (e) { console.warn(e) }
      this.$router.push('/dashboard/buy-seat')
    }
  },
  watch: {
    queryDate() { this.saveQueryToSession() },
    queryStart() { this.saveQueryToSession() },
    queryEnd() { this.saveQueryToSession() }
  }
}
</script>

<style scoped>
/* 页面容器 */
.ticket-query-page {
  min-height: 100%;
}

/* 搜索栏 */
.search-bar-luxury {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.search-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 路线显示 */
.route-display {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 20px;
  border-bottom: 1px solid #F5F4F1;
}

.route-main {
  display: flex;
  align-items: center;
  gap: 16px;
}

.route-city {
  font-size: 24px;
  font-weight: 600;
  color: #2C2A26;
}

.route-arrow {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #FDF8E8 0%, #F4E8C1 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #D4AF37;
  font-size: 18px;
}

.route-date {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #8C897F;
  background: #FAFAF8;
  padding: 8px 16px;
  border-radius: 8px;
}

/* 搜索表单 */
.form-row {
  display: flex;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-item label {
  font-size: 12px;
  color: #8C897F;
  font-weight: 500;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-left: auto;
}

.btn-reset {
  border-radius: 8px;
  height: 44px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  gap: 6px;
  border-color: #EBE9E4;
  color: #8C897F;
}

.btn-reset:hover {
  border-color: #D4AF37;
  color: #D4AF37;
}

.btn-search {
  border-radius: 8px;
  height: 44px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  gap: 6px;
  background: linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%);
  border: none;
  box-shadow: 0 4px 16px rgba(212, 175, 55, 0.3);
}

.btn-search:hover {
  background: linear-gradient(135deg, #DCC060 0%, #D4B88A 100%);
  box-shadow: 0 8px 24px rgba(212, 175, 55, 0.4);
}

.btn-search:disabled {
  background: #DDDAD2;
  box-shadow: none;
}

/* 车次列表 */
.train-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 加载状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  background: #FFFFFF;
  border-radius: 16px;
}

.loading-text {
  margin-top: 16px;
  color: #8C897F;
  font-size: 14px;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  background: #FFFFFF;
  border-radius: 16px;
}

.empty-icon {
  width: 80px;
  height: 80px;
  background: #FAFAF8;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #DDDAD2;
  font-size: 36px;
  margin-bottom: 20px;
}

.empty-title {
  font-size: 18px;
  font-weight: 600;
  color: #2C2A26;
  margin: 0 0 8px 0;
}

.empty-desc {
  font-size: 14px;
  color: #8C897F;
  margin: 0;
}

/* 列表头部 */
.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 8px;
}

.result-count {
  font-size: 14px;
  color: #8C897F;
}

.count-number {
  color: #D4AF37;
  font-weight: 600;
  font-size: 18px;
}

.list-filters {
  display: flex;
  gap: 8px;
}

.filter-tag {
  cursor: pointer;
  border-radius: 4px;
  padding: 4px 12px;
  border: 1px solid #EBE9E4;
  background: #FFFFFF;
  color: #8C897F;
  font-size: 12px;
}

.filter-tag.active {
  background: #FDF8E8;
  border-color: #D4AF37;
  color: #D4AF37;
}

/* 车次卡片 */
.train-cards {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.train-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
  border: 1px solid #F5F4F1;
}

.train-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  border-color: #F4E8C1;
}

/* 车次头部 */
.train-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #F5F4F1;
}

.train-number-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.train-code {
  font-family: 'SF Mono', monospace;
  font-size: 22px;
  font-weight: 600;
  color: #2C2A26;
  letter-spacing: 1px;
}

.train-type {
  font-size: 12px;
  color: #D4AF37;
  background: #FDF8E8;
  padding: 4px 10px;
  border-radius: 4px;
  font-weight: 500;
}

.train-price {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price-label {
  font-size: 12px;
  color: #8C897F;
}

.price-value {
  font-family: 'SF Mono', monospace;
  font-size: 28px;
  font-weight: 600;
  background: linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* 行程路线 */
.train-route {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 20px;
}

.station-info {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  flex: 1;
}

.station-info.end {
  flex-direction: row-reverse;
  text-align: right;
}

.station-badge {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
  background: #F5F4F1;
  color: #8C897F;
  flex-shrink: 0;
}

.station-badge.is-start {
  background: linear-gradient(135deg, #EEF5F7 0%, #C5D9E0 100%);
  color: #7BA7B8;
}

.station-badge.is-end {
  background: linear-gradient(135deg, #FDF3F0 0%, #FADCD4 100%);
  color: #E8927C;
}

.station-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.station-name {
  font-size: 18px;
  font-weight: 600;
  color: #2C2A26;
}

.station-time {
  font-family: 'SF Mono', monospace;
  font-size: 20px;
  font-weight: 500;
  color: #2C2A26;
  letter-spacing: -0.5px;
}

/* 行程时间 */
.route-duration {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex: 1;
  max-width: 200px;
}

.duration-line {
  width: 100%;
  height: 2px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.line-track {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: #EBE9E4;
  border-radius: 1px;
}

.line-progress {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, #7BA7B8 0%, #D4AF37 50%, #E8927C 100%);
  border-radius: 1px;
}

.line-arrow {
  position: relative;
  z-index: 1;
  color: #D4AF37;
  font-size: 14px;
  background: #FFFFFF;
  padding: 0 8px;
}

.duration-text {
  font-size: 13px;
  color: #4A4742;
  font-weight: 500;
}

.duration-days {
  font-size: 11px;
  color: #7BA7B8;
  background: #EEF5F7;
  padding: 2px 8px;
  border-radius: 4px;
}

/* 座位信息区 */
.seat-section {
  display: flex;
  align-items: center;
  gap: 20px;
  padding-top: 16px;
  border-top: 1px solid #F5F4F1;
}

.seat-grid {
  display: flex;
  gap: 12px;
  flex: 1;
}

.seat-option {
  flex: 1;
  background: #FAFAF8;
  border-radius: 10px;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid transparent;
  min-width: 100px;
}

.seat-option:hover.has-ticket {
  background: #FDF8E8;
  border-color: #D4AF37;
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.15);
}

.seat-type {
  font-size: 13px;
  font-weight: 500;
  color: #4A4742;
}

.seat-qty {
  font-size: 12px;
}

.seat-qty .sold-out {
  color: #D97B7B;
}

.seat-qty .limited {
  color: #E8927C;
  background: #FDF3F0;
  padding: 2px 6px;
  border-radius: 4px;
}

.seat-qty .available {
  color: #7CB8A8;
}

.seat-price {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.price-symbol {
  font-size: 12px;
  color: #D4AF37;
}

.price-num {
  font-family: 'SF Mono', monospace;
  font-size: 18px;
  font-weight: 600;
  color: #D4AF37;
}

.btn-book {
  background: linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%);
  border: none;
  border-radius: 10px;
  height: 48px;
  padding: 0 32px;
  font-size: 15px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 4px 16px rgba(212, 175, 55, 0.3);
}

.btn-book:hover {
  background: linear-gradient(135deg, #DCC060 0%, #D4B88A 100%);
  box-shadow: 0 8px 24px rgba(212, 175, 55, 0.4);
  transform: translateY(-1px);
}

/* 分页栏 */
.pagination-bar {
  display: flex;
  justify-content: center;
  padding: 24px;
  background: #FFFFFF;
  border-radius: 12px;
}

/* 响应式适配 */
@media (max-width: 1024px) {
  .train-route {
    flex-direction: column;
    gap: 16px;
  }
  
  .station-info,
  .station-info.end {
    flex-direction: row;
    text-align: left;
    width: 100%;
  }
  
  .route-duration {
    max-width: 100%;
    width: 100%;
  }
  
  .seat-section {
    flex-direction: column;
    align-items: stretch;
  }
  
  .seat-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
  }
  
  .btn-book {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .search-bar-luxury {
    padding: 16px;
  }
  
  .route-display {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .form-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .form-actions {
    margin-left: 0;
    width: 100%;
  }
  
  .btn-reset,
  .btn-search {
    flex: 1;
    justify-content: center;
  }
  
  .train-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .train-card {
    padding: 16px;
  }
  
  .list-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
}
</style>
