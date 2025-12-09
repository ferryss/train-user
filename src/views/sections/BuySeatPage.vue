<template>
  <div class="buy-seat-page">
    <div class="topbar">
      <a-button type="link" @click="goBack">🔙返回</a-button>
    </div>
    <a-card class="trip-card">
      <div class="trip">
        <div class="seg">
          <div class="station">{{ ticket.start }}</div>
          <div class="time">{{ timeText(ticket.startTime) }}</div>
          <div class="date">{{ dateText(ticket.date) }}</div>
        </div>
        <div class="arrow">
          <div class="top">{{ ticket.trainCode }}</div>
          <div class="icon">→</div>
          <div class="bottom">{{ durationText(ticket.startTime, ticket.endTime, ticket.dayOffset) }}</div>
        </div>
        <div class="seg">
          <div class="station">{{ ticket.end }}</div>
          <div class="time">{{ timeText(ticket.endTime) }}</div>
          <div class="date">{{ dateText(arrivalDate(ticket.date, ticket.dayOffset)) }}</div>
        </div>
      </div>
    </a-card>
    <a-card title="座位类型">
      <div class="seats">
        <div
          v-for="b in seatBlocks"
          :key="b.key"
          :class="['seat-block', { selected: isSeatSelected(b), disabled: !canSelectSeat(b) }]"
          @click="onSeatClick(b)"
          v-show="b.qty !== -1"
        >
          <div class="label">{{ b.label }}</div>
          <div class="price" v-if="b.price != null">￥{{ b.price }}</div>
          <div class="qty" :class="qtyClass(b.qty)">{{ qtyText(b.qty) }}</div>
        </div>
      </div>
    </a-card>
    <a-card title="选择乘车人">
      <a-spin :spinning="loadingPassengers">
        <div class="passenger-grid">
          <div
            v-for="p in passengers"
            :key="p.id"
            class="passenger-card"
            :class="{ selected: isSelected(p) }"
            @click="togglePassenger(p)"
          >
            <div class="name">{{ p.name }}</div>
            <div class="type">{{ typeText(p.type) }}</div>
          </div>
        </div>
      </a-spin>
    </a-card>
  </div>
</template>

<script>
import { listPassengers } from '@/api/member'
import { BOOKING_TICKET } from '@/constants/keys'

export default {
  name: 'BuySeatPage',
  data() {
    return {
      ticket: { date: null, trainCode: '', start: '', startTime: '', end: '', endTime: '', dayOffset: 0, ydz: 0, edz: 0, rw: 0, yw: 0 },
      passengers: [],
      loadingPassengers: false,
      selectedSeatKey: '',
      selectedPassengerIds: []
    }
  },
  computed: {
    seatBlocks() {
      return [
        { key: 'ydz', label: '一等座', qty: Number(this.ticket.ydz || 0), price: this.safePrice(this.ticket.ydzPrice) },
        { key: 'edz', label: '二等座', qty: Number(this.ticket.edz || 0), price: this.safePrice(this.ticket.edzPrice) },
        { key: 'rw', label: '软卧', qty: Number(this.ticket.rw || 0), price: this.safePrice(this.ticket.rwPrice) },
        { key: 'yw', label: '硬卧', qty: Number(this.ticket.yw || 0), price: this.safePrice(this.ticket.ywPrice) }
      ]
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
      } catch (e) { console.warn(e && e.message) }
    },
    timeText(s) {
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
    dateText(s) {
      if (!s) return ''
      return String(s)
    },
    arrivalDate(s, offset) {
      if (!s) return ''
      const d = new Date(String(s) + 'T00:00:00')
      const add = Number(offset || 0)
      if (!isNaN(add)) d.setDate(d.getDate() + add)
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      return `${y}-${m}-${day}`
    },
    async fetchPassengers() {
      this.loadingPassengers = true
      try {
        const data = await listPassengers(6, 1)
        const content = (data && data.content) || {}
        const records = content.records || []
        this.passengers = Array.isArray(records) ? records.map(p => ({
          id: p && p.id != null ? String(p.id) : p.id,
          name: p.name,
          type: String(p.type || '1')
        })) : []
      } catch (e) {
        this.passengers = []
      } finally {
        this.loadingPassengers = false
      }
    },
    typeText(t) { return t === '1' ? '成人' : t === '2' ? '儿童' : '学生' },
    qtyText(q) { return q === 0 ? '无' : (q > 20 ? '有' : String(q)) },
    qtyClass(q) { return q === 0 ? 'qty-none' : 'qty-yes' },
    safePrice(p) {
      const n = Number(p)
      return isNaN(n) ? null : n
    },
    canSelectSeat(b) { return Number(b && b.qty || 0) > 0 },
    isSeatSelected(b) { return this.selectedSeatKey === (b && b.key) },
    onSeatClick(b) { if (this.canSelectSeat(b)) this.selectedSeatKey = b.key },
    isSelected(item) { return this.selectedPassengerIds.includes(String(item.id)) },
    togglePassenger(item) {
      const id = String(item.id)
      if (this.selectedPassengerIds.includes(id)) {
        this.selectedPassengerIds = this.selectedPassengerIds.filter(x => x !== id)
      } else {
        this.selectedPassengerIds = [...this.selectedPassengerIds, id]
      }
    },
    goBack() {
      this.$router.push('/dashboard/left-ticket')
    }
  }
}
</script>

<style scoped>
.buy-seat-page { display: flex; flex-direction: column; gap: 12px; }
.topbar { display:flex; align-items:center; }
.trip { display: flex; align-items: center; justify-content: space-between; }
.seg { display: flex; flex-direction: column; align-items: center; }
.station { font-size: 18px; font-weight: 600; }
.time { color: #595959; }
.date { color: #8c8c8c; font-size: 12px; }
.arrow { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.arrow .top { font-weight: 600; }
.arrow .icon { font-size: 22px; line-height: 22px; }
.arrow .bottom { color: #8c8c8c; font-size: 12px; }
.seats { display: flex; gap: 8px; flex-wrap: wrap; }
.seat-block { border: 1px solid #d9d9d9; border-radius: 8px; padding: 10px; min-width: 100px; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.seat-block .label { font-weight: 600; }
.seat-block .price { color: #8c8c8c; font-size: 12px; }
.seat-block .qty { font-weight: 600; }
.seat-block .qty-yes { color: #389e0d; }
.seat-block .qty-none { color: #cf1322; }
.seat-block.selected { border-color: #1890ff; box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2); }
.seat-block.disabled { opacity: 0.6; cursor: not-allowed; }
.passenger-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.passenger-card { border: 1px solid #d9d9d9; border-radius: 8px; padding: 10px; display: flex; flex-direction: column; align-items: center; cursor: pointer; }
.passenger-card.selected { border-color: #1890ff; box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2); }
.passenger-card .name { font-weight: 600; }
.passenger-card .type { color:#8c8c8c; }
</style>
