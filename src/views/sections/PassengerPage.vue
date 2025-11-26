<template>
  <div class="passenger-page">
    <a-card title="新增乘车人" style="margin-bottom:12px">
      <a-form layout="inline">
        <a-form-item label="姓名">
          <a-input v-model:value="formAdd.name" placeholder="请输入姓名" />
        </a-form-item>
        <a-form-item label="证件号">
          <a-input v-model:value="formAdd.idCard" placeholder="请输入证件号" />
        </a-form-item>
        <a-form-item label="类型">
          <a-select v-model:value="formAdd.type" style="width:120px">
            <a-select-option value="1">成人</a-select-option>
            <a-select-option value="2">儿童</a-select-option>
            <a-select-option value="3">学生</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item>
          <a-button type="primary" @click="addPassenger">新增</a-button>
        </a-form-item>
      </a-form>
    </a-card>
    <a-spin :spinning="listLoading">
      <a-row :gutter="16">
        <a-col :span="8" v-for="p in passengers" :key="p.id">
          <a-card>
            <p>姓名：{{ p.name }}</p>
            <p>证件号：{{ p.idCard }}</p>
            <p>类型：{{ typeText(String(p.type)) }}</p>
            <div style="display:flex;gap:8px;">
              <a-button size="small" @click="openEdit(p)"><edit-outlined /> 编辑</a-button>
              <a-button size="small" danger @click="removePassenger(p)"><delete-outlined /> 删除</a-button>
            </div>
          </a-card>
        </a-col>
      </a-row>
    </a-spin>
    <div style="margin-top:12px; display:flex; align-items:center; justify-content:flex-end;">
      <a-pagination
        v-model:current="page"
        v-model:pageSize="size"
        :total="total"
        :pageSizeOptions="[6,9,12]"
        :show-size-changer="true"
        :show-quick-jumper="true"
        @change="onPageChange"
        @showSizeChange="onSizeChange"
      />
    </div>
    <a-modal v-model:open="editVisible" title="编辑乘车人" @ok="submitEdit" @cancel="() => editVisible=false">
      <a-form layout="vertical">
        <a-form-item label="姓名">
          <a-input v-model:value="editForm.name" />
        </a-form-item>
        <a-form-item label="证件号">
          <a-input v-model:value="editForm.idCard" />
        </a-form-item>
        <a-form-item label="类型">
          <a-select v-model:value="editForm.type">
            <a-select-option value="1">成人</a-select-option>
            <a-select-option value="2">儿童</a-select-option>
            <a-select-option value="3">学生</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script>
 
import { message, Modal } from 'ant-design-vue'
import { listPassengers, savePassenger, updatePassenger, deletePassenger, getPassenger } from '@/api/member'
import { EditOutlined, DeleteOutlined } from '@ant-design/icons-vue'

export default {
  name: 'PassengerPage',
  components: { EditOutlined, DeleteOutlined },
  data() {
    return {
      passengers: [],
      listLoading: false,
      formAdd: { name: '', idCard: '', type: '1' },
      editVisible: false,
      editForm: { id: null, name: '', idCard: '', type: '1' },
      page: 1,
      size: 9,
      pages: 1,
      total: 0
    }
  },
  computed: {
  },
  created() {
    const q = this.$route && this.$route.query || {}
    const qp = Number(q.page)
    const qs = Number(q.size)
    if (qp && qp > 0) this.page = qp
    if (qs && qs > 0) this.size = qs
    this.fetchPassengers()
  },
  methods: {
    typeText(t) {
      return t === '1' ? '成人' : t === '2' ? '儿童' : '学生'
    },
    async fetchPassengers() {
      this.listLoading = true
      try {
        const data = await listPassengers(this.size, this.page)
        const content = (data && data.content) || {}
        const records = content.records || []
        this.passengers = Array.isArray(records) ? records.map(p => ({
          ...p,
          id: p && p.id != null ? String(p.id) : p.id,
          type: p && p.type != null ? String(p.type) : p.type
        })) : []
        this.pages = Number(content.pages || 1)
        this.total = Number(content.total || 0)
        this.page = Number(content.current || this.page)
      } catch (e) {
        message.error('获取乘车人失败')
      } finally {
        this.listLoading = false
      }
    },
    onPageChange(current, pageSize) {
      this.page = Number(current)
      this.size = Number(pageSize)
      this.updateQueryAndFetch()
    },
    onSizeChange(current, size) {
      this.page = Number(current)
      this.size = Number(size)
      this.updateQueryAndFetch()
    },
    updateQueryAndFetch() {
      const query = { ...this.$route.query, page: String(this.page), size: String(this.size) }
      this.$router.replace({ path: this.$route.path, query })
      this.fetchPassengers()
    },
    async addPassenger() {
      if (!this.formAdd.name.trim()) { message.error('请输入姓名'); return }
      if (!this.formAdd.idCard.trim()) { message.error('请输入证件号'); return }
      if (!['1','2','3'].includes(this.formAdd.type)) { message.error('请选择类型'); return }
      const payload = {
        name: this.formAdd.name.trim(),
        idCard: this.formAdd.idCard.trim(),
        type: this.formAdd.type
      }
      try {
        const resp = await savePassenger(payload)
        const ok = resp && (resp.success === true || resp.success === 'true')
        if (ok) {
          message.success('新增成功')
          this.formAdd = { name: '', idCard: '', type: '1' }
          this.fetchPassengers()
        } else {
          message.error((resp && resp.message) || '新增失败')
        }
      } catch (e) {
        message.error('新增失败')
      }
    },
    async openEdit(p) {
      try {
        const resp = await getPassenger(String(p.id))
        const info = (resp && resp.content) || p
        this.editForm = { id: info && info.id != null ? String(info.id) : info.id, name: info.name, idCard: info.idCard, type: String(info.type || '1') }
        this.editVisible = true
      } catch (e) {
        message.error('获取乘车人详情失败')
      }
    },
    async submitEdit() {
      if (!this.editForm.name.trim()) { message.error('请输入姓名'); return }
      if (!this.editForm.idCard.trim()) { message.error('请输入证件号'); return }
      if (!['1','2','3'].includes(this.editForm.type)) { message.error('请选择类型'); return }
      const payload = {
        id: String(this.editForm.id),
        name: this.editForm.name.trim(),
        idCard: this.editForm.idCard.trim(),
        type: this.editForm.type
      }
      try {
        const resp = await updatePassenger(payload)
        const ok = resp && (resp.success === true || resp.success === 'true')
        if (ok) {
          message.success('编辑成功')
          this.editVisible = false
          this.fetchPassengers()
        } else {
          message.error((resp && resp.message) || '编辑失败')
        }
      } catch (e) {
        message.error('编辑失败')
      }
    },
    async removePassenger(p) {
      Modal.confirm({
        title: '确认删除该乘车人？',
        content: `姓名：${p.name}\n证件号：${p.idCard}`,
        okText: '删除',
        cancelText: '取消',
        centered: true,
        onOk: async () => {
          try {
            const resp = await deletePassenger(String(p.id))
            const ok = resp && (resp.success === true || resp.success === 'true')
            if (ok) {
              message.success('删除成功')
              this.fetchPassengers()
            } else {
              message.error((resp && resp.message) || '删除失败')
            }
          } catch (e) {
            message.error('删除失败')
          }
        }
      })
    }
  }
}
</script>

<style scoped>
.passenger-page { font-size: 16px; }
</style>
