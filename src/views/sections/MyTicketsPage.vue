<template>
  <div class="my-tickets-page">
    <a-table :dataSource="list" :loading="loading" :rowKey="rowKey" :pagination="false">
      <a-table-column title="乘客姓名" dataIndex="passengerName" key="passengerName" />
      <a-table-column title="日期" dataIndex="trainDate" key="trainDate" />
      <a-table-column title="车次" dataIndex="trainCode" key="trainCode" />
      <a-table-column title="车厢序号" dataIndex="carriageIndex" key="carriageIndex" />
      <a-table-column title="排号" dataIndex="seatRow" key="seatRow" />
      <a-table-column title="列号" dataIndex="seatCol" key="seatCol" />
      <a-table-column title="出发站" dataIndex="startStation" key="startStation" />
      <a-table-column title="出发时间" dataIndex="startTime" key="startTime" />
      <a-table-column title="到达站" dataIndex="endStation" key="endStation" />
      <a-table-column title="到达时间" dataIndex="endTime" key="endTime" />
      <a-table-column title="座位类型" key="seatType">
        <template #default="{ record }">
          {{ seatTypeDesc(record.seatType) }}
        </template>
      </a-table-column>
      <a-table-column title="下单时间" dataIndex="createTime" key="createTime" />
    </a-table>
    <div class="pager">
      <a-pagination :current="page" :pageSize="size" :total="total" show-size-changer @change="onPageChange" @showSizeChange="onPageSizeChange" />
    </div>
  </div>
</template>

<script>
import { message } from 'ant-design-vue'
import { queryMemberTicketList } from '@/api/member'

export default {
  name: 'MyTicketsPage',
  data() {
    return {
      list: [],
      total: 0,
      page: 1,
      size: 10,
      loading: false
    }
  },
  created() {
    this.loadList()
  },
  methods: {
    async loadList() {
      this.loading = true
      try {
        const data = await queryMemberTicketList(this.page, this.size)
        if (data && data.success) {
          const content = data.content || {}
          this.list = content.list || []
          this.total = content.total || 0
        } else {
          message.error(data.message || '查询失败')
        }
      } catch (e) {
        message.error('查询失败')
      } finally {
        this.loading = false
      }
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
    rowKey(record) {
      return record.id || (record.memberId + '-' + record.passengerId + '-' + record.createTime)
    },
    seatTypeDesc(type) {
      switch (type) {
        case '1': return '一等座'
        case '2': return '二等座'
        case '3': return '软卧'
        case '4': return '硬卧'
        default: return type
      }
    }
  }
}
</script>

<style scoped>
.my-tickets-page { display: flex; flex-direction: column; gap: 12px; }
.pager { display: flex; justify-content: flex-end; }
</style>
