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
    <a-card title="购票列表" v-if="orderItems.length">
      <a-table :dataSource="orderItems" :pagination="false" :rowKey="rowKeyOrder">
        <a-table-column title="姓名" dataIndex="name" key="name" />
        <a-table-column title="身份证号" dataIndex="idCard" key="idCard" />
        <a-table-column title="票种" key="type">
          <template #default="{ record }">
            <a-select v-model:value="record.type" style="width: 120px">
              <a-select-option value="1">成人</a-select-option>
              <a-select-option value="2">儿童</a-select-option>
              <a-select-option value="3">学生</a-select-option>
            </a-select>
          </template>
        </a-table-column>
        <a-table-column title="席别" key="seatKey">
          <template #default="{ record }">
            <a-select v-model:value="record.seatKey" style="width: 120px">
              <a-select-option v-for="opt in seatTypeOptions" :key="opt.key" :value="opt.key">{{ opt.label }}</a-select-option>
            </a-select>
          </template>
        </a-table-column>
      </a-table>
      <div class="order-actions">
        <a-button type="primary" @click="openConfirm">提交订单</a-button>
      </div>
    </a-card>
    <a-modal :open="confirmVisible" title="确认购票信息" @ok="submitOrder" @cancel="closeConfirm">
      <div class="confirm-table">
        <a-table :dataSource="orderItems" :pagination="false" :rowKey="rowKeyOrder" size="small">
          <a-table-column title="姓名" dataIndex="name" key="name" />
          <a-table-column title="身份证号" dataIndex="idCard" key="idCard" />
          <a-table-column title="票种" key="type">
            <template #default="{ record }">{{ typeText(record.type) }}</template>
          </a-table-column>
          <a-table-column title="席别" key="seatKey">
            <template #default="{ record }">{{ seatLabel(record.seatKey) }}</template>
          </a-table-column>
        </a-table>
      </div>
      <div v-if="seatSelectType !== 0" class="seat-select">
        <div class="seat-title">选座</div>
        <div class="seat-rows">
          <div class="seat-row" v-for="r in seatRowsCount" :key="'row-'+r">
            <div
              class="seat-cell"
              v-for="c in seatColumns"
              :key="c+'-'+r"
              :class="{ selected: isSeatCellSelected(c, r) }"
              @click="toggleSeat(c, r)"
            >
              <span>{{ c }}</span>
            </div>
          </div>
        </div>
        <div class="seat-hint">最多可选 {{ orderItems.length }} 个</div>
      </div>
    </a-modal>
  </div>
</template>

<script>
import { getAllPassengers } from '@/api/member'
import { message } from 'ant-design-vue'
import { BOOKING_TICKET } from '@/constants/keys'
import { post } from '@/api/request'

export default {
  name: 'BuySeatPage',
  data() {
    return {
      ticket: {id: null, date: null, trainCode: '', start: '', startTime: '', end: '', endTime: '', dayOffset: 0, ydz: 0, edz: 0, rw: 0, yw: 0 },
      passengers: [],
      loadingPassengers: false,
      selectedSeatKey: '',
      selectedPassengerIds: [],
      orderItems: [],
      confirmVisible: false,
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
    seatTypeOptions() {
      return this.seatBlocks.filter(b => Number(b.qty || 0) > 0).map(b => ({ key: b.key, label: b.label }))
    },
    selectedSeatQty() {
      const b = this.seatBlocks.find(x => x.key === this.selectedSeatKey)
      return Number(b && b.qty || 0)
    },
    seatSelectType() {
      if (!this.orderItems.length) return 0
      const keys = Array.from(new Set(this.orderItems.map(i => i.seatKey)))
      if (keys.length !== 1) return 0
      const k = keys[0]
      const block = this.seatBlocks.find(b => b.key === k)
      const stock = Number(block && block.qty || 0)
      if (stock < 20) return 0
      const codes = Array.from(new Set(this.orderItems.map(i => Number(i.seatTypeCode || 0))))
      if (codes.length !== 1) return 0
      const code = codes[0]
      if (code === 1) return 1
      if (code === 2) return 2
      return 0
    },
    seatColumns() {
      if (this.seatSelectType === 1) return ['A','C','D','F']
      if (this.seatSelectType === 2) return ['A','B','C','D','F']
      return []
    },
    seatRowsCount() {
      return this.orderItems.length > 1 ? 2 : 1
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
    qtyText(q) { return q === 0 ? '无' : (q > 20 ? '有' : String(q)) },
    qtyClass(q) { return q === 0 ? 'qty-none' : 'qty-yes' },
    safePrice(p) {
      const n = Number(p)
      return isNaN(n) ? null : n
    },
    canSelectSeat(b) { return Number(b && b.qty || 0) > 0 },
    isSeatSelected(b) { return this.selectedSeatKey === (b && b.key) },
    onSeatClick(b) { if (this.canSelectSeat(b)) { this.selectedSeatKey = b.key; this.rebuildOrderItems() } },
    isSelected(item) { return this.selectedPassengerIds.includes(String(item.id)) },
    togglePassenger(item) {
      const id = String(item.id)
      if (this.selectedPassengerIds.includes(id)) {
        this.selectedPassengerIds = this.selectedPassengerIds.filter(x => x !== id)
      } else {
        if (this.selectedPassengerIds.length >= this.maxTickets) { message.warning(`最多可预订${this.maxTickets}张票`); return }
        this.selectedPassengerIds = [...this.selectedPassengerIds, id]
      }
      this.rebuildOrderItems()
    },
    rebuildOrderItems() {
      if (!this.selectedSeatKey || this.selectedPassengerIds.length === 0) { this.orderItems = []; return }
      const items = []
      for (const pid of this.selectedPassengerIds) {
        const p = (this.passengers || []).find(x => String(x.id) === String(pid))
        if (!p) continue
        const block = this.seatBlocks.find(b => b.key === this.selectedSeatKey)
        const code = Number(block && block.code || 0)
        items.push({ id: String(p.id), name: p.name, idCard: p.idCard || '', type: String(p.type || '1'), seatKey: this.selectedSeatKey, seatTypeCode: code })
      }
      this.orderItems = items
      this.selectedSeats = []
    },
    seatLabel(key) {
      const found = this.seatBlocks.find(b => b.key === key)
      return found ? found.label : key
    },
    rowKeyOrder(rec) { return rec && rec.id ? String(rec.id) : `${rec.name}-${rec.idCard}-${rec.seatKey}` },
    isSeatCellSelected(col, row) { return this.selectedSeats.some(s => s.col === col && s.row === row) },
    toggleSeat(col, row) {
      if (this.seatSelectType === 0) return
      const idx = this.selectedSeats.findIndex(s => s.col === col && s.row === row)
      if (idx >= 0) {
        this.selectedSeats.splice(idx, 1)
      } else {
        if (this.selectedSeats.length >= this.orderItems.length) return
        this.selectedSeats.push({ col, row })
      }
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
          if (!stock || need > stock) { message.error(`席别${b.label}余票不足，余票${stock}, 已选${need}`); return }
        }
      }
      this.confirmVisible = true
    },
    closeConfirm() { this.confirmVisible = false },
    async submitOrder() {
      const result = []
      const seatSelections = []
      if (this.seatSelectType !== 0) {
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
      } catch (e) {
        const msg = (e && (e.message || e.msg || e.error)) || '订单提交失败'
        message.error(msg)
      }
      this.confirmVisible = false
    },
    goBack() {
      this.$router.push('/dashboard/left-ticket')
    }
  }
  ,watch: {
    selectedSeatKey() { this.rebuildOrderItems() },
    selectedPassengerIds() { this.rebuildOrderItems() }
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
.passenger-card { border: 1px solid #d9d9d9; border-radius: 8px; padding: 6px; display: flex; flex-direction: column; align-items: center; cursor: pointer; font-size: 12px; }
.passenger-card.selected { border-color: #1890ff; box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2); }
.passenger-card .name { font-weight: 600; font-size: 13px; }
.passenger-card .type { color:#8c8c8c; }
.order-actions { margin-top: 12px; display:flex; justify-content:flex-end; }
.confirm-table { margin-top: 8px; }
.confirm-table :deep(.ant-table) { font-size: 12px; }
.confirm-table :deep(.ant-table-thead > tr > th) { padding: 6px 8px; font-size: 12px; }
.confirm-table :deep(.ant-table-tbody > tr > td) { padding: 6px 8px; font-size: 12px; }
.seat-select { margin-top: 8px; }
.seat-title { font-weight: 600; margin-bottom: 6px; }
.seat-rows { display:flex; flex-direction: column; gap:6px; }
.seat-row { display:flex; gap:8px; }
.seat-cell { border: 1px solid #d9d9d9; border-radius: 6px; padding: 6px 10px; cursor: pointer; font-size: 12px; }
.seat-cell.selected { border-color: #1890ff; box-shadow: 0 0 0 2px rgba(24,144,255,0.2); }
.seat-hint { margin-top: 6px; color:#8c8c8c; font-size: 12px; }
</style>
    seatCodeFromKey(k) {
      const b = this.seatBlocks.find(x => x.key === k)
      return Number(b && b.code || 0)
    },
