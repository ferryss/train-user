<template>
  <router-view/>
</template>

<style>
/* 全局基础样式 - 高端明亮风格 */
#app {
  font-family: -apple-system, 'PingFang SC', 'Microsoft YaHei', 'Segoe UI', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background: #FDFCF9;
  min-height: 100vh;
}

/* 覆盖 Ant Design Vue 默认样式 */
.ant-layout {
  background: #FDFCF9 !important;
}

.ant-layout-sider {
  background: #FFFFFF !important;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.04);
}

.ant-layout-header {
  background: #FFFFFF !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.ant-layout-content {
  background: #FDFCF9 !important;
}

/* 菜单样式优化 */
.ant-menu {
  background: #FFFFFF !important;
  border-right: none !important;
}

.ant-menu-item {
  color: #4A4742 !important;
  margin: 4px 12px !important;
  border-radius: 8px !important;
  height: 44px !important;
  line-height: 44px !important;
}

.ant-menu-item:hover {
  color: #D4AF37 !important;
  background: #FDF8E8 !important;
}

.ant-menu-item-selected {
  color: #D4AF37 !important;
  background: #FDF8E8 !important;
  font-weight: 500;
}

.ant-menu-item-selected::after {
  display: none !important;
}

/* 按钮样式优化 */
.ant-btn-primary {
  background: linear-gradient(135deg, #D4AF37 0%, #C4A77D 100%) !important;
  border: none !important;
  box-shadow: 0 4px 16px rgba(212, 175, 55, 0.3) !important;
  font-weight: 500;
}

.ant-btn-primary:hover {
  background: linear-gradient(135deg, #DCC060 0%, #D4B88A 100%) !important;
  box-shadow: 0 8px 24px rgba(212, 175, 55, 0.4) !important;
  transform: translateY(-1px);
}

/* 卡片样式优化 */
.ant-card {
  border-radius: 12px !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04) !important;
  border: 1px solid #EBE9E4 !important;
}

.ant-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08) !important;
}

.ant-card-head {
  border-bottom: 1px solid #EBE9E4 !important;
  font-weight: 600;
  color: #2C2A26;
}

/* 表格样式优化 */
.ant-table {
  background: #FFFFFF !important;
  border-radius: 12px !important;
}

.ant-table-thead > tr > th {
  background: #FAFAF8 !important;
  color: #4A4742 !important;
  font-weight: 600;
  border-bottom: 1px solid #EBE9E4 !important;
}

.ant-table-tbody > tr:hover > td {
  background: #FDF8E8 !important;
}

/* 输入框样式优化 */
.ant-input,
.ant-select-selector,
.ant-picker {
  border-radius: 8px !important;
  border: 1px solid #DDDAD2 !important;
}

.ant-input:focus,
.ant-input-focused,
.ant-select-focused .ant-select-selector,
.ant-picker-focused {
  border-color: #D4AF37 !important;
  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.15) !important;
}

/* 分页样式优化 */
.ant-pagination-item {
  border-radius: 6px !important;
  border: 1px solid #EBE9E4 !important;
}

.ant-pagination-item-active {
  background: #D4AF37 !important;
  border-color: #D4AF37 !important;
}

.ant-pagination-item-active a {
  color: #FFFFFF !important;
}

/* 模态框样式优化 */
.ant-modal-content {
  border-radius: 16px !important;
  overflow: hidden;
}

.ant-modal-header {
  border-bottom: 1px solid #EBE9E4 !important;
  padding: 20px 24px !important;
}

.ant-modal-title {
  font-weight: 600;
  color: #2C2A26;
}

.ant-modal-footer {
  border-top: 1px solid #EBE9E4 !important;
  padding: 16px 24px !important;
}

/* 标签样式优化 */
.ant-tag {
  border-radius: 4px !important;
  font-size: 12px !important;
}

/* 头像样式优化 */
.ant-avatar {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

/* 全局滚动条 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #F5F4F1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: #DDDAD2;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #8C897F;
}

/* 选择文字颜色 */
::selection {
  background: #F4E8C1;
  color: #2C2A26;
}
</style>
