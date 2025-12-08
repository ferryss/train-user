<template>
  <a-select
    :value="modelValue"
    @update:value="onUpdate"
    @change="onChange"
    :options="options"
    showSearch
    :filterOption="filterOption"
    :allowClear="true"
    :placeholder="placeholder"
    :disabled="disabled"
    :style="{ width: typeof width === 'number' ? width + 'px' : width }"
  />
</template>

<script>
import { queryAllStations } from '@/api/station'

export default {
  name: 'StationSelect',
  props: {
    modelValue: { type: String, default: '' },
    placeholder: { type: String, default: '请选择站名' },
    disabled: { type: Boolean, default: false },
    width: { type: [String, Number], default: '100%' }
  },
  emits: ['update:modelValue', 'change'],
  data() {
    return {
      stations: []
    }
  },
  computed: {
    options() {
      return (this.stations || []).map((s) => ({ label: s.name, value: s.name, record: s }))
    }
  },
  created() {
    this.loadStations()
  },
  methods: {
    async loadStations() {
      try {
        const data = await queryAllStations()
        const ok = data && (data.success === true || data.success === 'true')
        this.stations = ok ? (data.content || []) : []
      } catch (e) {
        this.stations = []
      }
    },
    filterOption(input, option) {
      const text = (option && option.label) ? String(option.label) : ''
      return text.toLowerCase().includes(String(input).toLowerCase())
    },
    onUpdate(val) {
      this.$emit('update:modelValue', val)
    },
    onChange(val) {
      const rec = (this.options || []).find((o) => o.value === val)?.record
      this.$emit('change', rec || null)
    }
  }
}
</script>

