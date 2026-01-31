<template>
  <div class="passenger-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-title">
          <team-outlined class="title-icon" />
          <div class="title-text">
            <h1>乘车人管理</h1>
            <p>管理您的常用乘车人信息，快速完成购票</p>
          </div>
        </div>
        <a-button type="primary" class="btn-add" @click="showAddModal = true">
          <plus-outlined />
          添加乘车人
        </a-button>
      </div>
    </div>

    <!-- 添加乘车人卡片 -->
    <div class="add-card" v-if="showAddForm">
      <div class="card-header">
        <div class="card-title">
          <user-add-outlined />
          新增乘车人
        </div>
        <a-button type="link" class="btn-close" @click="showAddForm = false">
          <close-outlined />
        </a-button>
      </div>
      
      <a-form layout="vertical" :model="formAdd" class="add-form">
        <div class="form-row">
          <a-form-item label="姓名" class="form-item">
            <a-input 
              v-model:value="formAdd.name" 
              placeholder="请输入乘车人姓名"
              size="large"
              :maxLength="20"
            >
              <template #prefix>
                <user-outlined />
              </template>
            </a-input>
          </a-form-item>
          
          <a-form-item label="证件号码" class="form-item">
            <a-input 
              v-model:value="formAdd.idCard" 
              placeholder="请输入身份证号"
              size="large"
              :maxLength="18"
            >
              <template #prefix>
                <idcard-outlined />
              </template>
            </a-input>
          </a-form-item>
          
          <a-form-item label="旅客类型" class="form-item">
            <a-select 
              v-model:value="formAdd.type" 
              size="large"
              placeholder="请选择类型"
            >
              <a-select-option value="1">
                <span class="option-icon adult">成</span>
                成人
              </a-select-option>
              <a-select-option value="2">
                <span class="option-icon child">童</span>
                儿童
              </a-select-option>
              <a-select-option value="3">
                <span class="option-icon student">学</span>
                学生
              </a-select-option>
            </a-select>
          </a-form-item>
          
          <a-form-item class="form-item action-item">
            <a-button 
              type="primary" 
              size="large" 
              class="btn-save"
              :loading="adding"
              @click="addPassenger"
            >
              <check-outlined />
              保存
            </a-button>
          </a-form-item>
        </div>
      </a-form>
    </div>

    <!-- 乘车人列表 -->
    <div class="passenger-list">
      <div class="list-header">
        <div class="list-stats">
          共 <span class="stats-number">{{ total }}</span> 位乘车人
        </div>
        <a-input-search
          v-model:value="searchText"
          placeholder="搜索乘车人姓名"
          style="width: 240px"
          @search="onSearch"
        />
      </div>

      <a-spin :spinning="listLoading">
        <div v-if="filteredPassengers.length === 0" class="empty-state">
          <div class="empty-icon">
            <team-outlined />
          </div>
          <h3 class="empty-title">暂无乘车人</h3>
          <p class="empty-desc">添加常用乘车人，购票更快捷</p>
          <a-button type="primary" class="btn-empty-add" @click="showAddForm = true">
            <plus-outlined />
            立即添加
          </a-button>
        </div>

        <div v-else class="passenger-grid">
          <div
            v-for="p in filteredPassengers"
            :key="p.id"
            class="passenger-card"
          >
            <div class="card-main">
              <div class="passenger-avatar" :class="`type-${p.type}`">
                {{ p.name.charAt(0) }}
              </div>
              
              <div class="passenger-info">
                <div class="info-header">
                  <span class="passenger-name">{{ p.name }}</span>
                  <span class="passenger-type" :class="`type-${p.type}`">
                    {{ typeText(String(p.type)) }}
                  </span>
                </div>
                <div class="passenger-idcard">
                  <idcard-outlined />
                  {{ maskIdCard(p.idCard) }}
                </div>
              </div>
            </div>
            
            <div class="card-actions">
              <a-button 
                type="link" 
                class="btn-edit"
                @click="openEdit(p)"
              >
                <edit-outlined />
                编辑
              </a-button>
              <a-divider type="vertical" style="background: #EBE9E4;" />
              <a-button 
                type="link" 
                class="btn-delete"
                @click="removePassenger(p)"
              >
                <delete-outlined />
                删除
              </a-button>
            </div>
          </div>
        </div>

        <!-- 分页 -->
        <div class="pagination-bar" v-if="total > pageSize">
          <a-pagination
            v-model:current="page"
            v-model:pageSize="size"
            :total="total"
            :pageSizeOptions="[6, 9, 12, 15]"
            show-size-changer
            show-quick-jumper
            @change="onPageChange"
            @showSizeChange="onSizeChange"
          />
        </div>
      </a-spin>
    </div>

    <!-- 编辑弹窗 -->
    <a-modal
      v-model:open="editVisible"
      title="编辑乘车人"
      :width="480"
      :footer="null"
      class="edit-modal"
    >
      <a-form layout="vertical" :model="editForm" class="edit-form">
        <a-form-item label="姓名">
          <a-input 
            v-model:value="editForm.name" 
            placeholder="请输入姓名"
            size="large"
          >
            <template #prefix>
              <user-outlined />
            </template>
          </a-input>
        </a-form-item>
        
        <a-form-item label="证件号码">
          <a-input 
            v-model:value="editForm.idCard" 
            placeholder="请输入身份证号"
            size="large"
          >
            <template #prefix>
              <idcard-outlined />
            </template>
          </a-input>
        </a-form-item>
        
        <a-form-item label="旅客类型">
          <a-select v-model:value="editForm.type" size="large">
            <a-select-option value="1">成人</a-select-option>
            <a-select-option value="2">儿童</a-select-option>
            <a-select-option value="3">学生</a-select-option>
          </a-select>
        </a-form-item>
        
        <div class="form-actions">
          <a-button size="large" class="btn-cancel" @click="editVisible = false">
            取消
          </a-button>
          <a-button 
            type="primary" 
            size="large" 
            class="btn-save"
            :loading="editing"
            @click="submitEdit"
          >
            保存修改
          </a-button>
        </div>
      </a-form>
    </a-modal>
  </div>
</template>

<script>
import { message, Modal } from 'ant-design-vue'
import { listPassengers, savePassenger, updatePassenger, deletePassenger, getPassenger } from '@/api/member'
import {
  TeamOutlined,
  PlusOutlined,
  UserAddOutlined,
  UserOutlined,
  IdcardOutlined,
  CheckOutlined,
  CloseOutlined,
  EditOutlined,
  DeleteOutlined
} from '@ant-design/icons-vue'

export default {
  name: 'PassengerPage',
  components: {
    TeamOutlined,
    PlusOutlined,
    UserAddOutlined,
    UserOutlined,
    IdcardOutlined,
    CheckOutlined,
    CloseOutlined,
    EditOutlined,
    DeleteOutlined
  },
  data() {
    return {
      passengers: [],
      filteredPassengers: [],
      listLoading: false,
      searchText: '',
      showAddForm: false,
      adding: false,
      formAdd: { name: '', idCard: '', type: '1' },
      editVisible: false,
      editing: false,
      editForm: { id: null, name: '', idCard: '', type: '1' },
      page: 1,
      size: 9,
      total: 0
    }
  },
  computed: {
    showAddModal: {
      get() {
        return this.showAddForm
      },
      set(val) {
        this.showAddForm = val
        if (val) {
          this.formAdd = { name: '', idCard: '', type: '1' }
        }
      }
    }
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
    maskIdCard(idCard) {
      if (!idCard || idCard.length < 8) return idCard
      return idCard.slice(0, 4) + ' **** **** ' + idCard.slice(-4)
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
        this.filteredPassengers = this.passengers
        this.total = Number(content.total || 0)
        this.page = Number(content.current || this.page)
      } catch (e) {
        message.error('获取乘车人失败')
      } finally {
        this.listLoading = false
      }
    },
    onSearch(value) {
      if (!value) {
        this.filteredPassengers = this.passengers
        return
      }
      this.filteredPassengers = this.passengers.filter(p => 
        p.name && p.name.includes(value)
      )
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
      if (!['1', '2', '3'].includes(this.formAdd.type)) { message.error('请选择类型'); return }
      
      this.adding = true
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
          this.showAddForm = false
          this.fetchPassengers()
        } else {
          message.error((resp && resp.message) || '新增失败')
        }
      } catch (e) {
        message.error('新增失败')
      } finally {
        this.adding = false
      }
    },
    async openEdit(p) {
      try {
        const resp = await getPassenger(String(p.id))
        const info = (resp && resp.content) || p
        this.editForm = {
          id: info && info.id != null ? String(info.id) : info.id,
          name: info.name,
          idCard: info.idCard,
          type: String(info.type || '1')
        }
        this.editVisible = true
      } catch (e) {
        message.error('获取乘车人详情失败')
      }
    },
    async submitEdit() {
      if (!this.editForm.name.trim()) { message.error('请输入姓名'); return }
      if (!this.editForm.idCard.trim()) { message.error('请输入证件号'); return }
      if (!['1', '2', '3'].includes(this.editForm.type)) { message.error('请选择类型'); return }
      
      this.editing = true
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
      } finally {
        this.editing = false
      }
    },
    async removePassenger(p) {
      Modal.confirm({
        title: '确认删除该乘车人？',
        content: `姓名：${p.name}\n证件号：${p.idCard}`,
        okText: '删除',
        okType: 'danger',
        cancelText: '取消',
        centered: true,
        class: 'delete-confirm-modal',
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
/* 页面容器 */
.passenger-page {
  max-width: 1200px;
  margin: 0 auto;
}

/* 页面头部 */
.page-header {
  margin-bottom: 24px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 16px;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 16px;
}

.title-icon {
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, #FDF8E8 0%, #F4E8C1 100%);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #D4AF37;
  font-size: 28px;
}

.title-text h1 {
  font-size: 24px;
  font-weight: 600;
  color: #2C2A26;
  margin: 0 0 4px 0;
}

.title-text p {
  font-size: 13px;
  color: #8C897F;
  margin: 0;
}

.btn-add {
  height: 48px;
  padding: 0 24px;
  background: linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%);
  border: none;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 4px 16px rgba(212, 175, 55, 0.3);
}

.btn-add:hover {
  background: linear-gradient(135deg, #DCC060 0%, #D4B88A 100%);
  box-shadow: 0 8px 24px rgba(212, 175, 55, 0.4);
  transform: translateY(-1px);
}

/* 添加卡片 */
.add-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid #F5F4F1;
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 600;
  color: #2C2A26;
}

.btn-close {
  color: #B8B5AC;
  font-size: 16px;
}

.btn-close:hover {
  color: #D97B7B;
}

.add-form :deep(.ant-form-item) {
  margin-bottom: 0;
}

.form-row {
  display: flex;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
}

.form-item {
  flex: 1;
  min-width: 200px;
}

.form-item :deep(.ant-form-item-label) {
  font-weight: 500;
  color: #4A4742;
}

.action-item {
  flex: 0 0 auto;
  min-width: auto;
}

.option-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  margin-right: 8px;
}

.option-icon.adult {
  background: #EEF5F7;
  color: #7BA7B8;
}

.option-icon.child {
  background: #FDF3F0;
  color: #E8927C;
}

.option-icon.student {
  background: #EFF7F5;
  color: #7CB8A8;
}

.btn-save {
  height: 44px;
  padding: 0 24px;
  background: linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%);
  border: none;
  border-radius: 8px;
  font-weight: 500;
}

/* 乘车人列表区 */
.passenger-list {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid #F5F4F1;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.list-stats {
  font-size: 14px;
  color: #8C897F;
}

.stats-number {
  color: #D4AF37;
  font-weight: 600;
  font-size: 18px;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 64px 20px;
}

.empty-icon {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #FDF8E8 0%, #F4E8C1 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #D4AF37;
  font-size: 36px;
  margin: 0 auto 20px;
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
  margin: 0 0 20px 0;
}

.btn-empty-add {
  height: 44px;
  padding: 0 24px;
  background: linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%);
  border: none;
  border-radius: 8px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

/* 乘车人网格 */
.passenger-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.passenger-card {
  background: #FAFAF8;
  border: 1px solid #EBE9E4;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: all 0.3s ease;
}

.passenger-card:hover {
  border-color: #D4AF37;
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.1);
  transform: translateY(-2px);
}

.card-main {
  display: flex;
  align-items: center;
  gap: 16px;
}

.passenger-avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 600;
  color: #FFFFFF;
  flex-shrink: 0;
}

.passenger-avatar.type-1 {
  background: linear-gradient(135deg, #7BA7B8 0%, #7CB8A8 100%);
}

.passenger-avatar.type-2 {
  background: linear-gradient(135deg, #E8927C 0%, #E8B87D 100%);
}

.passenger-avatar.type-3 {
  background: linear-gradient(135deg, #7CB8A8 0%, #7BA7B8 100%);
}

.passenger-info {
  flex: 1;
  min-width: 0;
}

.info-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.passenger-name {
  font-size: 17px;
  font-weight: 600;
  color: #2C2A26;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.passenger-type {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 500;
  flex-shrink: 0;
}

.passenger-type.type-1 {
  background: #EEF5F7;
  color: #7BA7B8;
}

.passenger-type.type-2 {
  background: #FDF3F0;
  color: #E8927C;
}

.passenger-type.type-3 {
  background: #EFF7F5;
  color: #7CB8A8;
}

.passenger-idcard {
  font-size: 13px;
  color: #8C897F;
  display: flex;
  align-items: center;
  gap: 6px;
}

.passenger-idcard :deep(.anticon) {
  font-size: 14px;
  color: #B8B5AC;
}

.card-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid #EBE9E4;
}

.btn-edit,
.btn-delete {
  font-size: 13px;
  padding: 4px 8px;
  border-radius: 4px;
}

.btn-edit {
  color: #7BA7B8;
}

.btn-edit:hover {
  color: #7BA7B8;
  background: #EEF5F7;
}

.btn-delete {
  color: #D97B7B;
}

.btn-delete:hover {
  color: #D97B7B;
  background: #FDF3F0;
}

/* 分页栏 */
.pagination-bar {
  display: flex;
  justify-content: center;
  padding-top: 16px;
  border-top: 1px solid #F5F4F1;
}

/* 编辑弹窗 */
:deep(.edit-modal .ant-modal-content) {
  border-radius: 16px;
  overflow: hidden;
}

:deep(.edit-modal .ant-modal-header) {
  background: linear-gradient(145deg, #FDF8E8 0%, #FFFFFF 100%);
  border-bottom: 1px solid #F4E8C1;
  padding: 20px 24px;
}

:deep(.edit-modal .ant-modal-title) {
  font-weight: 600;
  color: #2C2A26;
}

:deep(.edit-modal .ant-modal-body) {
  padding: 24px;
}

.edit-form :deep(.ant-form-item-label) {
  font-weight: 500;
  color: #4A4742;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.btn-cancel,
.btn-save {
  flex: 1;
  height: 44px;
  border-radius: 8px;
  font-weight: 500;
}

.btn-cancel {
  border-color: #EBE9E4;
  color: #8C897F;
}

.btn-save {
  background: linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%);
  border: none;
}

/* 删除确认弹窗 */
:deep(.delete-confirm-modal .ant-modal-content) {
  border-radius: 16px;
}

:deep(.delete-confirm-modal .ant-modal-confirm-title) {
  font-weight: 600;
  color: #2C2A26;
}

:deep(.delete-confirm-modal .ant-modal-confirm-content) {
  color: #8C897F;
  white-space: pre-line;
}

:deep(.delete-confirm-modal .ant-btn-primary) {
  background: #D97B7B;
  border-color: #D97B7B;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: stretch;
  }
  
  .btn-add {
    width: 100%;
    justify-content: center;
  }
  
  .form-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .form-item {
    min-width: 100%;
  }
  
  .passenger-grid {
    grid-template-columns: 1fr;
  }
  
  .passenger-card {
    padding: 16px;
  }
  
  .list-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .list-header :deep(.ant-input-search) {
    width: 100% !important;
  }
}
</style>
