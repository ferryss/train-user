<template>
  <div class="daily-train-ticket-page">
    <div class="filter-bar">
      <span>日期</span>
      <a-date-picker v-model:value="queryDate" valueFormat="YYYY-MM-DD" placeholder="请选择日期" style="width: 150px" :disabledDate="disabledQueryDate" />
      <span style="margin-left: 10px">始发站</span>
      <StationSelect v-model="queryStart" :width="180" />
      <span style="margin-left: 10px">终到站</span>
      <StationSelect v-model="queryEnd" :width="180" />
      <div class="btns">
        <a-button @click="onClickReset">重置</a-button>
        <a-button type="primary" :disabled="!canQuery" @click="onClickQuery">查询</a-button>
      </div>
    </div>
    <a-table :dataSource="list" :loading="loading" :rowKey="rowKey" :pagination="false">
      <a-table-column title="日期" dataIndex="date" key="date" />
      <a-table-column title="出发站到达站" key="stations">
        <template #default="{ record }">
          <div class="stations-cell">
            <div class="row">
              <span class="badge" :style="startBadgeStyle(record.trainCode, record.start)">{{ isStartMatch(record.trainCode, record.start) ? '始' : '过' }}</span>
              <span class="station">{{ record.start }}</span>
            </div>
            <div class="row">
              <span class="badge" :style="endBadgeStyle(record.trainCode, record.end)">{{ isEndMatch(record.trainCode, record.end) ? '终' : '过' }}</span>
              <span class="station">{{ record.end }}</span>
            </div>
          </div>
        </template>
      </a-table-column>
      <a-table-column title="出发到达时间" key="times">
        <template #default="{ record }">
          <div class="times-cell">
            <div class="row">{{ formatTime(record.startTime) }}</div>
            <div class="row">{{ formatTime(record.endTime) }}</div>
          </div>
        </template>
      </a-table-column>
      <a-table-column title="到达日" key="arriveDay">
        <template #default="{ record }">{{ arrivalDayLabel(record.dayOffset) }}</template>
      </a-table-column>
      <a-table-column title="历时" key="duration">
        <template #default="{ record }">{{ durationDesc(record.startTime, record.endTime, record.dayOffset) }}</template>
      </a-table-column>
      
      <a-table-column title="一等座" key="ydz">
        <template #default="{ record }">{{ formatSeat(record.ydz) }}</template>
      </a-table-column>
      <a-table-column title="二等座" key="edz">
        <template #default="{ record }">{{ formatSeat(record.edz) }}</template>
      </a-table-column>
      <a-table-column title="软卧" key="rw">
        <template #default="{ record }">{{ formatSeat(record.rw) }}</template>
      </a-table-column>
      <a-table-column title="硬卧" key="yw">
        <template #default="{ record }">{{ formatSeat(record.yw) }}</template>
      </a-table-column>
      <a-table-column title="操作" key="action">
        <template #default="{ record }">
          <a-button type="primary" size="small" @click="reserve(record)">预定</a-button>
        </template>
      </a-table-column>
    </a-table>
    <div class="pager">
      <a-pagination :current="page" :pageSize="size" :total="total" show-size-changer @change="onPageChange" @showSizeChange="onPageSizeChange" />
    </div>
  </div>
 </template>

 <script>
 import { message } from 'ant-design-vue'
 import { queryDailyTrainTicketList } from '@/api/daily-train-ticket'
 import { queryAllTrains } from '@/api/train'
 import { LEFT_TICKET_QUERY, BOOKING_TICKET } from '@/constants/keys'
 import StationSelect from '@/components/StationSelect.vue'

export default {
  name: 'LeftTicketPage',
  components: { StationSelect },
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
    if (this.canQuery) {
      this.onClickQuery()
    }
  },
  methods: {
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
    startBadgeStyle(code, start) {
      const match = this.isStartMatch(code, start)
      return { backgroundColor: match ? '#e6fffb' : '#f5f5f5', color: match ? '#08979c' : '#595959', border: '1px solid ' + (match ? '#13c2c2' : '#d9d9d9'), padding: '0 6px', borderRadius: '10px', fontSize: '12px', lineHeight: '20px' }
    },
    endBadgeStyle(code, end) {
      const match = this.isEndMatch(code, end)
      return { backgroundColor: match ? '#fff1f0' : '#f5f5f5', color: match ? '#cf1322' : '#595959', border: '1px solid ' + (match ? '#ff4d4f' : '#d9d9d9'), padding: '0 6px', borderRadius: '10px', fontSize: '12px', lineHeight: '20px' }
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
      try { sessionStorage.setItem(LEFT_TICKET_QUERY, JSON.stringify(payload)) } catch (e) { console.warn(e && e.message) }
    },
    restoreQueryFromSession() {
      try {
        const raw = sessionStorage.getItem(LEFT_TICKET_QUERY)
        if (!raw) return
        const payload = JSON.parse(raw)
        if (payload && payload.date) this.queryDate = payload.date
        if (payload && payload.start) this.queryStart = payload.start
        if (payload && payload.end) this.queryEnd = payload.end
      } catch (e) { console.warn(e && e.message) }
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
      return `${h}小时${m}分钟`
    },
    arrivalDayLabel(dayOffset) {
      const offset = Number(dayOffset || 0)
      if (offset === 0) return '当日到达'
      if (offset === 1) return '次日到达'
      return `第${offset+1}日到达`
    },
    formatSeat(qty) {
      if (qty === -1) return '--'
      let label = ''
      if (qty === 0) label = '无'
      else if (qty > 0 && qty < 20) label = String(qty)
      else label = '有'
      return label
    },
    rowKey(record) { return record.id != null ? String(record.id) : `${record.date}-${record.trainCode}-${record.start}-${record.end}` },
    async loadList() {
      if (!this.canQuery) { message.error('请先填写日期、始发站、终到站'); return }
      this.loading = true
      try {
        const params = {}
        if (this.queryDate) params.date = this.queryDate
        if (this.queryStart) params.start = this.queryStart
        if (this.queryEnd) params.end = this.queryEnd
        params.page = this.page
        params.size = this.size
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
    reserve(record) {
      try {
        const payload = {
          id: record.id,
          date: record.date,
          trainCode: record.trainCode,
          start: record.start,
          startTime: record.startTime,
          end: record.end,
          endTime: record.endTime,
          dayOffset: record.dayOffset,
          ydz: record.ydz,
          edz: record.edz,
          rw: record.rw,
          yw: record.yw,
          ydzPrice: record.ydzPrice,
          edzPrice: record.edzPrice,
          rwPrice: record.rwPrice,
          ywPrice: record.ywPrice
        }
        sessionStorage.setItem(BOOKING_TICKET, JSON.stringify(payload))
      } catch (e) { console.warn(e && e.message) }
      this.$router.push('/dashboard/buy-seat')
    }
  }
  ,watch: {
    queryDate() { this.saveQueryToSession() },
    queryStart() { this.saveQueryToSession() },
    queryEnd() { this.saveQueryToSession() }
  }
}
 </script>

 <style scoped>
.daily-train-ticket-page { display: flex; flex-direction: column; gap: 12px; }
.filter-bar { display: flex; align-items: center; gap: 8px; }
.filter-bar .btns { margin-left: auto; display: flex; gap: 8px; }
.pager { display: flex; justify-content: flex-end; }
.stations-cell { display: inline-flex; align-items: center; gap: 6px; }
.stations-cell .row { display: inline-flex; align-items: center; gap: 6px; }
.stations-cell .station { color: #262626; }
.times-cell .row { line-height: 20px; font-weight: 600; }
 </style>
