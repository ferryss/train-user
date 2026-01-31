<template>
  <div class="booking-page">
    <!-- 返回按钮 -->
    <div class="page-header">
      <a-button class="btn-back" @click="goBack">
        <arrow-left-outlined />
        返回查询
      </a-button>
    </div>

    <!-- 行程信息卡片 -->
    <div class="trip-card">
      <div class="trip-header">
        <div class="train-badge">{{ ticket.trainCode }}</div>
        <div class="trip-date">
          <calendar-outlined />
          {{ ticket.date }}
        </div>
      </div>

      <div class="trip-route">
        <div class="route-station start">
          <div class="station-dot"></div>
          <div class="station-info">
            <div class="station-name">{{ ticket.start }}</div>
            <div class="station-time">{{ formatTime(ticket.startTime) }}</div>
          </div>
        </div>

        <div class="route-divider">
          <div class="divider-line">
            <div class="train-icon-small">
              <train-icon />
            </div>
          </div>
          <div class="duration-info">
            {{ durationText(ticket.startTime, ticket.endTime, ticket.dayOffset) }}
          </div>
        </div>

        <div class="route-station end">
          <div class="station-dot end"></div>
          <div class="station-info">
            <div class="station-name">{{ ticket.end }}</div>
            <div class="station-time">{{ formatTime(ticket.endTime) }}</div>
            <div class="arrival-tag" v-if="ticket.dayOffset > 0">
              +{{ ticket.dayOffset }}天
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 座位选择 -->
    <div class="section-card">
      <div class="section-header">
        <div class="section-title">
          <seat-icon />
          选择座位类型
        </div>
        <div class="section-subtitle">请选择您偏好的座位类型</div>
      </div>

      <div class="seat-options">
        <div
          v-for="seat in seatBlocks"
          :key="seat.key"
          class="seat-card"
          :class="{ 
            'selected': isSeatSelected(seat), 
            'disabled': !canSelectSeat(seat),
            'unavailable': seat.qty === -1 
          }"
          @click="canSelectSeat(seat) && onSeatClick(seat)"
        >
          <div class="seat-status" v-if="isSeatSelected(seat)">
            <check-circle-filled />
          </div>
          <div class="seat-content">
            <div class="seat-class">{{ seat.label }}</div>
            <div class="seat-remaining" v-if="seat.qty > 0">
              <span v-if="seat.qty < 20" class="limited">仅剩 {{ seat.qty }} 张</span>
              <span v-else class="available">有票</span>
            </div>
            <div class="seat-remaining soldout" v-else-if="seat.qty === 0">
              已售罄
            </div>
            <div class="seat-price" v-if="seat.price">
              <span class="currency">¥</span>
              <span class="amount">{{ seat.price }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 乘车人选择 -->
    <div class="section-card" v-if="selectedSeatKey">
      <div class="section-header">
        <div class="section-title">
          <user-icon />
          选择乘车人
        </div>
        <div class="section-subtitle">
          已选择 {{ selectedPassengerIds.length }}/{{ maxTickets }} 人
        </div>
      </div>

      <a-spin :spinning="loadingPassengers">
        <div class="passenger-grid">
          <div
            v-for="p in passengers"
            :key="p.id"
            class="passenger-card"
            :class="{ 
              'selected': isSelected(p),
              'disabled': !isSelected(p) && selectedPassengerIds.length >= maxTickets
            }"
            @click="togglePassenger(p)"
          >
            <div class="passenger-avatar">
              {{ p.name.charAt(0) }}
            </div>
            <div class="passenger-info">
              <div class="passenger-name">{{ p.name }}</div>
              <div class="passenger-type">{{ typeText(p.type) }}</div>
              <div class="passenger-id">{{ maskIdCard(p.idCard) }}</div>
            </div>
            <div class="passenger-check" v-if="isSelected(p)">
              <check-circle-filled />
            </div>
          </div>
        </div>

        <div class="passenger-empty" v-if="passengers.length === 0 && !loadingPassengers">
          <div class="empty-icon">
            <user-add-outlined />
          </div>
          <p>暂无乘车人</p>
          <a-button type="link" @click="goToPassengers">添加乘车人</a-button>
        </div>
      </a-spin>
    </div>

    <!-- 订单确认区 -->
    <div class="section-card order-section" v-if="orderItems.length > 0">
      <div class="section-header">
        <div class="section-title">
          <file-text-icon />
          订单确认
        </div>
      </div>

      <div class="order-list">
        <div
          v-for="(item, index) in orderItems"
          :key="index"
          class="order-item"
        >
          <div class="item-number">{{ index + 1 }}</div>
          <div class="item-info">
            <div class="item-name">{{ item.name }}</div>
            <div class="item-detail">{{ typeText(item.type) }} · {{ seatLabel(item.seatKey) }}</div>
          </div>
          <div class="item-price" v-if="getSeatPrice(item.seatKey)">
            ¥{{ getSeatPrice(item.seatKey) }}
          </div>
        </div>
      </div>

      <div class="order-summary">
        <div class="summary-row">
          <span>共 {{ orderItems.length }} 张车票</span>
          <span class="total-price">
            合计 <strong>¥{{ totalPrice }}</strong>
          </span>
        </div>
      </div>

      <!-- 选座（仅当有余票时） -->
      <div class="seat-selection" v-if="canSelectSeatPosition">
        <div class="section-subtitle">选座服务</div>
        <div class="seat-layout">
          <div class="seat-window">窗</div>
          <div class="seat-aisle">
            <div
              v-for="col in seatColumns"
              :key="col"
              class="seat-col-header"
            >{{ col }}</div>
          </div>
          <div class="seat-aisle">过道</div>
          <div class="seat-rows">
            <div
              v-for="row in seatRowsCount"
              :key="row"
              class="seat-row"
            >
              <div class="row-number">{{ row }}</div>
              <div class="row-seats">
                <div
                  v-for="col in seatColumns"
                  :key="`${col}-${row}`"
                  class="seat-cell"
                  :class="{ 
                    'selected': isSeatCellSelected(col, row),
                    'occupied': false
                  }"
                  @click="toggleSeat(col, row)"
                >
                  {{ col }}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="seat-hint">
          已选 {{ selectedSeats.length }}/{{ orderItems.length }} 个座位 · 点击座位进行选择
        </div>
      </div>

      <a-button
        type="primary"
        size="large"
        class="btn-submit"
        :disabled="!canSubmit"
        @click="openConfirm"
      >
        提交订单
        <arrow-right-outlined />
      </a-button>
    </div>

    <!-- 确认弹窗 -->
    <a-modal
      v-model:open="confirmVisible"
      title="确认订单信息"
      :width="600"
      :footer="null"
      class="confirm-modal"
    >
      <div class="confirm-content">
        <div class="confirm-trip">
          <div class="confirm-train">{{ ticket.trainCode }}</div>
          <div class="confirm-route">
            {{ ticket.start }} → {{ ticket.end }}
          </div>
          <div class="confirm-time">
            {{ ticket.date }} {{ formatTime(ticket.startTime) }} 出发
          </div>
        </div>

        <div class="confirm-list">
          <div
            v-for="(item, index) in orderItems"
            :key="index"
            class="confirm-item"
          >
            <div class="item-passenger">
              <span class="passenger-name">{{ item.name }}</span>
              <span class="passenger-type">{{ typeText(item.type) }}</span>
            </div>
            <div class="item-seat">
              <span class="seat-type">{{ seatLabel(item.seatKey) }}</span>
              <span class="seat-position" v-if="getSelectedSeat(index)">
                {{ getSelectedSeat(index) }}
              </span>
            </div>
            <div class="item-price" v-if="getSeatPrice(item.seatKey)">
              ¥{{ getSeatPrice(item.seatKey) }}
            </div>
          </div>
        </div>

        <div class="confirm-total">
          <div class="total-label">订单总额</div>
          <div class="total-amount">¥{{ totalPrice }}</div>
        </div>

        <div class="confirm-actions">
          <a-button class="btn-cancel" @click="closeConfirm">
            取消
          </a-button>
          <a-button
            type="primary"
            class="btn-confirm"
            :loading="submitting"
            @click="submitOrder"
          >
            确认支付
          </a-button>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script>
import { getAllPassengers } from '@/api/member'
import { message } from 'ant-design-vue'
import { BOOKING_TICKET } from '@/constants/keys'
import { post } from '@/api/request'
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  CheckCircleFilled,
  UserAddOutlined,
  ArrowRightOutlined
} from '@ant-design/icons-vue'

export default {
  name: 'BuySeatPage',
  components: {
    ArrowLeftOutlined,
    CalendarOutlined,
    CheckCircleFilled,
    UserAddOutlined,
    ArrowRightOutlined,
    'train-icon': {
      template: `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="20" height="20">
          <path d="M8 3H16C18.7614 3 21 5.23858 21 8V13C21 15.7614 18.7614 18 16 18H8C5.23858 18 3 15.7614 3 13V8C3 5.23858 5.23858 3 8 3Z"/>
          <path d="M7 18V21"/>
          <path d="M17 18V21"/>
          <path d="M3 13H21"/>
          <path d="M12 3V13"/>
        </svg>
      `
    },
    'seat-icon': {
      template: `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="20" height="20">
          <rect x="4" y="5" width="16" height="14" rx="2"/>
          <path d="M4 10H20"/>
          <path d="M8 5V3"/>
          <path d="M16 5V3"/>
        </svg>
      `
    },
    'user-icon': {
      template: `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="20" height="20">
          <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
      `
    },
    'file-text-icon': {
      template: `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="20" height="20">
          <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"/>
          <path d="M14 2V8H20"/>
          <path d="M16 13H8"/>
          <path d="M16 17H8"/>
          <path d="M10 9H8"/>
        </svg>
      `
    }
  },
  data() {
    return {
      ticket: { id: null, date: null, trainCode: '', start: '', startTime: '', end: '', endTime: '', dayOffset: 0, ydz: 0, edz: 0, rw: 0, yw: 0 },
      passengers: [],
      loadingPassengers: false,
      selectedSeatKey: '',
      selectedPassengerIds: [],
      orderItems: [],
      confirmVisible: false,
      submitting: false,
      maxTickets: 5,
      selectedSeats: []
    }
  },
  computed: {
    seatBlocks() {
      return [
        { key: 'ydz', code: 1, label: '一等座', qty: Number(this.ticket.ydz || 0), price: this.safePrice(this.ticket.ydzPrice) },
        { key: 'edz', code: 2, label: '二等座', qty: Number(this.ticket.edz || 0), price: this.safePrice(this.ticket.edzPrice) },
        { key: 'rw', code: 3, label: '软卧', qty: Number(this.ticket.rw || 0), price: this.safePrice(this.ticket.rwPrice) },
        { key: 'yw', code: 4, label: '硬卧', qty: Number(this.ticket.yw || 0), price: this.safePrice(this.ticket.ywPrice) }
      ]
    },
    canSelectSeatPosition() {
      if (!this.orderItems.length) return false
      const keys = Array.from(new Set(this.orderItems.map(i => i.seatKey)))
      if (keys.length !== 1) return false
      const k = keys[0]
      const block = this.seatBlocks.find(b => b.key === k)
      const stock = Number(block && block.qty || 0)
      if (stock < 20) return false
      const codes = Array.from(new Set(this.orderItems.map(i => Number(i.seatTypeCode || 0))))
      if (codes.length !== 1) return false
      const code = codes[0]
      return code === 1 || code === 2
    },
    seatColumns() {
      if (!this.canSelectSeatPosition) return []
      const keys = Array.from(new Set(this.orderItems.map(i => i.seatKey)))
      const k = keys[0]
      return k === 'ydz' ? ['A', 'C', 'D', 'F'] : ['A', 'B', 'C', 'D', 'F']
    },
    seatRowsCount() {
      return Math.min(this.orderItems.length, 2)
    },
    totalPrice() {
      let total = 0
      for (const item of this.orderItems) {
        const price = this.getSeatPrice(item.seatKey)
        if (price) total += price
      }
      return total
    },
    canSubmit() {
      return this.orderItems.length > 0 && this.selectedSeatKey
    }
  },
  created() {
    this.restoreTicket()
    this.fetchPassengers()
  },
  methods: {
    restoreTicket() {
      try {
        const raw = sessionStorage.getItem(BOOKING_TICKET)
        const payload = raw ? JSON.parse(raw) : null
        if (payload) this.ticket = Object.assign({}, this.ticket, payload)
        if (payload && payload.selectedSeatType) {
          this.selectedSeatKey = payload.selectedSeatType
          this.rebuildOrderItems()
        }
      } catch (e) { console.warn(e) }
    },
    formatTime(s) {
      if (!s || typeof s !== 'string') return ''
      const m = s.match(/^([0-9]{2}):([0-9]{2})(?::([0-9]{2}))?$/)
      if (!m) return s
      return `${m[1]}:${m[2]}`
    },
    durationText(startTime, endTime, dayOffset) {
      const toSec = (x) => {
        if (!x || typeof x !== 'string') return 0
        const m = x.match(/^([0-9]{2}):([0-9]{2})(?::([0-9]{2}))?$/)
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
      return `${h}小时${m}分钟`
    },
    async fetchPassengers() {
      this.loadingPassengers = true
      try {
        const data = await getAllPassengers()
        const content = data && data.content
        let arr = []
        if (Array.isArray(content)) arr = content
        else if (content && Array.isArray(content.records)) arr = content.records
        else if (Array.isArray(data)) arr = data
        this.passengers = arr.map(p => ({
          id: p && p.id != null ? String(p.id) : p.id,
          name: p && p.name,
          idCard: p && p.idCard,
          type: String((p && p.type) || '1')
        }))
      } catch (e) {
        this.passengers = []
      } finally {
        this.loadingPassengers = false
      }
    },
    typeText(t) { return t === '1' ? '成人' : t === '2' ? '儿童' : '学生' },
    safePrice(p) {
      const n = Number(p)
      return isNaN(n) ? null : n
    },
    canSelectSeat(b) { return Number(b && b.qty || 0) > 0 },
    isSeatSelected(b) { return this.selectedSeatKey === (b && b.key) },
    onSeatClick(b) {
      if (this.canSelectSeat(b)) {
        this.selectedSeatKey = b.key
        this.rebuildOrderItems()
      }
    },
    isSelected(item) { return this.selectedPassengerIds.includes(String(item.id)) },
    togglePassenger(item) {
      const id = String(item.id)
      if (this.selectedPassengerIds.includes(id)) {
        this.selectedPassengerIds = this.selectedPassengerIds.filter(x => x !== id)
      } else {
        if (this.selectedPassengerIds.length >= this.maxTickets) {
          message.warning(`最多可预订${this.maxTickets}张票`)
          return
        }
        this.selectedPassengerIds = [...this.selectedPassengerIds, id]
      }
      this.rebuildOrderItems()
    },
    maskIdCard(idCard) {
      if (!idCard || idCard.length < 8) return idCard
      return idCard.slice(0, 4) + '****' + idCard.slice(-4)
    },
    rebuildOrderItems() {
      if (!this.selectedSeatKey || this.selectedPassengerIds.length === 0) {
        this.orderItems = []
        return
      }
      const items = []
      for (const pid of this.selectedPassengerIds) {
        const p = (this.passengers || []).find(x => String(x.id) === String(pid))
        if (!p) continue
        const block = this.seatBlocks.find(b => b.key === this.selectedSeatKey)
        const code = Number(block && block.code || 0)
        items.push({
          id: String(p.id),
          name: p.name,
          idCard: p.idCard || '',
          type: String(p.type || '1'),
          seatKey: this.selectedSeatKey,
          seatTypeCode: code
        })
      }
      this.orderItems = items
      this.selectedSeats = []
    },
    seatLabel(key) {
      const found = this.seatBlocks.find(b => b.key === key)
      return found ? found.label : key
    },
    getSeatPrice(key) {
      const found = this.seatBlocks.find(b => b.key === key)
      return found ? found.price : null
    },
    isSeatCellSelected(col, row) {
      return this.selectedSeats.some(s => s.col === col && s.row === row)
    },
    toggleSeat(col, row) {
      if (!this.canSelectSeatPosition) return
      const idx = this.selectedSeats.findIndex(s => s.col === col && s.row === row)
      if (idx >= 0) {
        this.selectedSeats.splice(idx, 1)
      } else {
        if (this.selectedSeats.length >= this.orderItems.length) return
        this.selectedSeats.push({ col, row })
      }
    },
    getSelectedSeat(index) {
      if (index >= this.selectedSeats.length) return null
      const s = this.selectedSeats[index]
      return s ? `${s.col}${s.row}` : null
    },
    goBack() {
      this.$router.push('/dashboard/left-ticket')
    },
    goToPassengers() {
      this.$router.push('/dashboard/passenger')
    },
    openConfirm() {
      if (!this.orderItems.length) return
      for (const it of this.orderItems) {
        if (!it.seatKey) { message.error('有乘车人的席别未选择'); return }
      }
      const needByKey = {}
      for (const it of this.orderItems) {
        const k = it.seatKey
        needByKey[k] = (needByKey[k] || 0) + 1
      }
      for (const b of this.seatBlocks) {
        const need = needByKey[b.key] || 0
        if (need > 0) {
          const stock = Number(b.qty || 0)
          if (!stock || need > stock) {
            message.error(`席别${b.label}余票不足，余票${stock}, 已选${need}`)
            return
          }
        }
      }
      this.confirmVisible = true
    },
    closeConfirm() { this.confirmVisible = false },
    async submitOrder() {
      this.submitting = true
      const result = []
      const seatSelections = []
      if (this.canSelectSeatPosition) {
        const max = this.orderItems.length
        for (let i = 0; i < this.selectedSeats.length && i < max; i++) {
          const s = this.selectedSeats[i]
          const rowNum = Number(s.row || 1)
          seatSelections.push(`${s.col}${rowNum}`)
        }
      }
      for (let i = 0; i < this.orderItems.length; i++) {
        const it = this.orderItems[i]
        const seat = seatSelections[i] || ""
        result.push({
          passengerId: it.id,
          passengerType: it.type,
          seatTypeCode: Number(it.seatTypeCode || 0),
          passengerName: it.name,
          seat,
        })
      }
      try {
        const requestBody = {
          date: this.ticket.date,
          trainCode: this.ticket.trainCode,
          start: this.ticket.start,
          end: this.ticket.end,
          dailyTrainTicketId: this.ticket.id || null,
          tickets: result
        }
        await post('/business/confirm-order/do', requestBody)
        message.success('订单提交成功')
        this.confirmVisible = false
        this.$router.push('/dashboard/my-tickets')
      } catch (e) {
        const msg = (e && (e.message || e.msg || e.error)) || '订单提交失败'
        message.error(msg)
      } finally {
        this.submitting = false
      }
    }
  },
  watch: {
    selectedSeatKey() { this.rebuildOrderItems() },
    selectedPassengerIds() { this.rebuildOrderItems() }
  }
}
</script>

<style scoped>
/* 页面容器 */
.booking-page {
  max-width: 900px;
  margin: 0 auto;
}

/* 页面头部 */
.page-header {
  margin-bottom: 24px;
}

.btn-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #8C897F;
  padding: 8px 16px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.btn-back:hover {
  color: #D4AF37;
  background: #FDF8E8;
}

/* 行程卡片 */
.trip-card {
  background: linear-gradient(145deg, #FFFFFF 0%, #FDF8E8 100%);
  border-radius: 16px;
  padding: 28px;
  margin-bottom: 24px;
  box-shadow: 0 4px 16px rgba(212, 175, 55, 0.1);
  border: 1px solid #F4E8C1;
}

.trip-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.train-badge {
  font-family: 'SF Mono', monospace;
  font-size: 20px;
  font-weight: 600;
  color: #D4AF37;
  background: rgba(212, 175, 55, 0.1);
  padding: 8px 16px;
  border-radius: 8px;
  letter-spacing: 1px;
}

.trip-date {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #8C897F;
  background: #FFFFFF;
  padding: 8px 16px;
  border-radius: 8px;
}

/* 行程路线 */
.trip-route {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.route-station {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.route-station.end {
  flex-direction: row-reverse;
  text-align: right;
}

.station-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: linear-gradient(135deg, #7BA7B8 0%, #7CB8A8 100%);
  box-shadow: 0 0 0 4px rgba(123, 167, 184, 0.2);
  flex-shrink: 0;
}

.station-dot.end {
  background: linear-gradient(135deg, #E8927C 0%, #E8B87D 100%);
  box-shadow: 0 0 0 4px rgba(232, 146, 124, 0.2);
}

.station-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.station-name {
  font-size: 20px;
  font-weight: 600;
  color: #2C2A26;
}

.station-time {
  font-family: 'SF Mono', monospace;
  font-size: 24px;
  font-weight: 500;
  color: #2C2A26;
  letter-spacing: -0.5px;
}

.arrival-tag {
  font-size: 11px;
  color: #E8927C;
  background: #FDF3F0;
  padding: 2px 8px;
  border-radius: 4px;
  display: inline-block;
  margin-top: 4px;
}

/* 路线分隔 */
.route-divider {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex: 1;
  max-width: 200px;
}

.divider-line {
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, #7BA7B8 0%, #D4AF37 50%, #E8927C 100%);
  border-radius: 1px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.train-icon-small {
  width: 32px;
  height: 32px;
  background: #FFFFFF;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #D4AF37;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.duration-info {
  font-size: 13px;
  color: #8C897F;
  font-weight: 500;
}

/* 区块卡片 */
.section-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid #F5F4F1;
}

.section-header {
  margin-bottom: 20px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 600;
  color: #2C2A26;
  margin-bottom: 4px;
}

.section-subtitle {
  font-size: 13px;
  color: #8C897F;
  margin-left: 30px;
}

/* 座位选项 */
.seat-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 16px;
}

.seat-card {
  background: #FAFAF8;
  border: 2px solid transparent;
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  text-align: center;
}

.seat-card:hover:not(.disabled):not(.unavailable) {
  background: #FDF8E8;
  border-color: #F4E8C1;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.15);
}

.seat-card.selected {
  background: linear-gradient(145deg, #FDF8E8 0%, #F4E8C1 100%);
  border-color: #D4AF37;
  box-shadow: 0 4px 16px rgba(212, 175, 55, 0.25);
}

.seat-card.disabled,
.seat-card.unavailable {
  opacity: 0.5;
  cursor: not-allowed;
}

.seat-status {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 28px;
  height: 28px;
  background: #D4AF37;
  color: #FFFFFF;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  box-shadow: 0 2px 8px rgba(212, 175, 55, 0.4);
}

.seat-class {
  font-size: 16px;
  font-weight: 600;
  color: #2C2A26;
  margin-bottom: 8px;
}

.seat-remaining {
  font-size: 12px;
  margin-bottom: 12px;
}

.seat-remaining .limited {
  color: #E8927C;
  background: #FDF3F0;
  padding: 2px 8px;
  border-radius: 4px;
}

.seat-remaining .available {
  color: #7CB8A8;
}

.seat-remaining.soldout {
  color: #D97B7B;
}

.seat-price {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 2px;
}

.currency {
  font-size: 14px;
  color: #D4AF37;
  font-weight: 500;
}

.amount {
  font-family: 'SF Mono', monospace;
  font-size: 24px;
  font-weight: 600;
  color: #D4AF37;
}

/* 乘车人网格 */
.passenger-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.passenger-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: #FAFAF8;
  border: 2px solid transparent;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.passenger-card:hover:not(.disabled) {
  background: #FDF8E8;
  border-color: #F4E8C1;
}

.passenger-card.selected {
  background: linear-gradient(145deg, #EEF5F7 0%, #C5D9E0 100%);
  border-color: #7BA7B8;
}

.passenger-card.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.passenger-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 500;
  flex-shrink: 0;
}

.passenger-card.selected .passenger-avatar {
  background: linear-gradient(135deg, #7BA7B8 0%, #7CB8A8 100%);
}

.passenger-info {
  flex: 1;
  min-width: 0;
}

.passenger-name {
  font-size: 15px;
  font-weight: 600;
  color: #2C2A26;
  margin-bottom: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.passenger-type {
  font-size: 12px;
  color: #8C897F;
  margin-bottom: 2px;
}

.passenger-id {
  font-size: 11px;
  color: #B8B5AC;
  font-family: 'SF Mono', monospace;
}

.passenger-check {
  width: 24px;
  height: 24px;
  background: #7BA7B8;
  color: #FFFFFF;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

/* 空状态 */
.passenger-empty {
  text-align: center;
  padding: 48px;
  color: #8C897F;
}

.empty-icon {
  width: 64px;
  height: 64px;
  background: #F5F4F1;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #B8B5AC;
  font-size: 28px;
  margin: 0 auto 16px;
}

/* 订单区 */
.order-section {
  background: linear-gradient(145deg, #FFFFFF 0%, #FDF8E8 100%);
  border: 1px solid #F4E8C1;
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.order-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #FFFFFF;
  border-radius: 10px;
  border: 1px solid #F5F4F1;
}

.item-number {
  width: 28px;
  height: 28px;
  background: #D4AF37;
  color: #FFFFFF;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
}

.item-info {
  flex: 1;
}

.item-name {
  font-size: 15px;
  font-weight: 600;
  color: #2C2A26;
  margin-bottom: 2px;
}

.item-detail {
  font-size: 12px;
  color: #8C897F;
}

.item-price {
  font-family: 'SF Mono', monospace;
  font-size: 18px;
  font-weight: 600;
  color: #D4AF37;
}

.order-summary {
  padding: 16px 0;
  border-top: 1px solid #F4E8C1;
  margin-bottom: 20px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: #8C897F;
}

.total-price {
  font-size: 16px;
}

.total-price strong {
  font-family: 'SF Mono', monospace;
  font-size: 24px;
  color: #D4AF37;
  font-weight: 600;
  margin-left: 8px;
}

/* 选座布局 */
.seat-selection {
  margin-bottom: 20px;
}

.seat-layout {
  background: #FAFAF8;
  border-radius: 12px;
  padding: 24px;
  display: inline-flex;
  flex-direction: column;
  gap: 12px;
}

.seat-window {
  text-align: center;
  font-size: 12px;
  color: #8C897F;
  padding: 8px;
  background: #F5F4F1;
  border-radius: 6px;
}

.seat-aisle {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.seat-col-header {
  width: 44px;
  text-align: center;
  font-size: 14px;
  font-weight: 500;
  color: #8C897F;
}

.seat-rows {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.seat-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.row-number {
  width: 24px;
  font-size: 12px;
  color: #8C897F;
  text-align: center;
}

.row-seats {
  display: flex;
  gap: 12px;
}

.seat-cell {
  width: 44px;
  height: 44px;
  border: 2px solid #DDDAD2;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 500;
  color: #4A4742;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #FFFFFF;
}

.seat-cell:hover:not(.occupied) {
  border-color: #D4AF37;
  background: #FDF8E8;
}

.seat-cell.selected {
  background: #D4AF37;
  border-color: #D4AF37;
  color: #FFFFFF;
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
}

.seat-cell.occupied {
  background: #F5F4F1;
  border-color: #EBE9E4;
  color: #B8B5AC;
  cursor: not-allowed;
}

.seat-hint {
  font-size: 12px;
  color: #8C897F;
  margin-top: 12px;
}

/* 提交按钮 */
.btn-submit {
  width: 100%;
  height: 52px;
  background: linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%);
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 4px 16px rgba(212, 175, 55, 0.3);
}

.btn-submit:hover:not(:disabled) {
  background: linear-gradient(135deg, #DCC060 0%, #D4B88A 100%);
  box-shadow: 0 8px 24px rgba(212, 175, 55, 0.4);
  transform: translateY(-1px);
}

.btn-submit:disabled {
  background: #DDDAD2;
  box-shadow: none;
}

/* 确认弹窗 */
:deep(.confirm-modal .ant-modal-content) {
  border-radius: 16px;
  overflow: hidden;
}

:deep(.confirm-modal .ant-modal-header) {
  background: linear-gradient(145deg, #FDF8E8 0%, #FFFFFF 100%);
  border-bottom: 1px solid #F4E8C1;
  padding: 20px 24px;
}

:deep(.confirm-modal .ant-modal-title) {
  font-weight: 600;
  color: #2C2A26;
}

:deep(.confirm-modal .ant-modal-body) {
  padding: 24px;
}

.confirm-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.confirm-trip {
  text-align: center;
  padding: 20px;
  background: #FAFAF8;
  border-radius: 12px;
}

.confirm-train {
  font-family: 'SF Mono', monospace;
  font-size: 24px;
  font-weight: 600;
  color: #D4AF37;
  margin-bottom: 8px;
}

.confirm-route {
  font-size: 16px;
  color: #2C2A26;
  font-weight: 500;
  margin-bottom: 4px;
}

.confirm-time {
  font-size: 13px;
  color: #8C897F;
}

.confirm-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.confirm-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #FFFFFF;
  border: 1px solid #F5F4F1;
  border-radius: 10px;
}

.item-passenger {
  flex: 1;
}

.passenger-name {
  font-size: 15px;
  font-weight: 600;
  color: #2C2A26;
  margin-right: 8px;
}

.passenger-type {
  font-size: 12px;
  color: #8C897F;
}

.item-seat {
  text-align: center;
}

.seat-type {
  font-size: 13px;
  color: #4A4742;
  display: block;
}

.seat-position {
  font-size: 12px;
  color: #D4AF37;
  font-weight: 500;
  background: #FDF8E8;
  padding: 2px 8px;
  border-radius: 4px;
  display: inline-block;
  margin-top: 4px;
}

.confirm-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: linear-gradient(145deg, #FDF8E8 0%, #F4E8C1 100%);
  border-radius: 12px;
}

.total-label {
  font-size: 14px;
  color: #8C897F;
}

.total-amount {
  font-family: 'SF Mono', monospace;
  font-size: 28px;
  font-weight: 600;
  color: #D4AF37;
}

.confirm-actions {
  display: flex;
  gap: 12px;
}

.btn-cancel,
.btn-confirm {
  flex: 1;
  height: 48px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
}

.btn-cancel {
  border-color: #EBE9E4;
  color: #8C897F;
}

.btn-confirm {
  background: linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%);
  border: none;
  box-shadow: 0 4px 16px rgba(212, 175, 55, 0.3);
}

/* 响应式适配 */
@media (max-width: 768px) {
  .trip-route {
    flex-direction: column;
    gap: 24px;
  }

  .route-station,
  .route-station.end {
    flex-direction: row;
    text-align: left;
    width: 100%;
  }

  .route-divider {
    max-width: 100%;
    width: 100%;
  }

  .seat-options {
    grid-template-columns: repeat(2, 1fr);
  }

  .passenger-grid {
    grid-template-columns: 1fr;
  }

  .seat-layout {
    padding: 16px;
  }

  .seat-cell {
    width: 36px;
    height: 36px;
    font-size: 12px;
  }

  .seat-col-header {
    width: 36px;
    font-size: 12px;
  }
}
</style>
