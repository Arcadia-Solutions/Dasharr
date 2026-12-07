<template>
  <div class="toolbar">
    <slot />
    <SelectButton
      v-model="selected"
      v-tooltip.top="'Period'"
      :options="PERIOD_PRESETS"
      optionLabel="label"
      optionValue="value"
      :allowEmpty="false"
      size="small"
      @update:modelValue="onPresetChange"
    />
    <DatePicker
      v-if="selected === -1"
      v-model="dateRange"
      dateFormat="d M yy"
      selectionMode="range"
      :manualInput="false"
      showIcon
      size="small"
      @update:modelValue="onRangePicked"
    />
    <SelectButton
      v-tooltip.top="'Step'"
      :modelValue="interval"
      :options="[
        { label: 'Day', value: 'day' },
        { label: 'Week', value: 'week' },
        { label: 'Month', value: 'month' },
      ]"
      optionLabel="label"
      optionValue="value"
      :allowEmpty="false"
      size="small"
      @update:modelValue="setInterval"
    />
    <SelectButton
      v-tooltip.top="'Show'"
      :modelValue="chartMode"
      :options="[
        { label: 'Change', value: 'gains' },
        { label: 'Value', value: 'values' },
      ]"
      optionLabel="label"
      optionValue="value"
      :allowEmpty="false"
      size="small"
      @update:modelValue="setChartMode"
    />
  </div>
</template>
<script setup lang="ts">
import { ref, watch } from 'vue'
import { DatePicker, SelectButton } from 'primevue'
import { usePeriod } from '@/composables/usePeriod'
import { PERIOD_PRESETS } from '@/services/period'

const { period, interval, range, setPeriod, setInterval, chartMode, setChartMode } = usePeriod()
const selected = ref(period.value)
const dateRange = ref<(Date | null)[] | null>(period.value === -1 ? [range.value.from, range.value.to] : null)
watch(period, (p) => (selected.value = p))

const onPresetChange = (value: number) => {
  // custom waits for a full range to be picked
  if (value !== -1) setPeriod(value)
}
const onRangePicked = () => {
  const [from, to] = dateRange.value ?? []
  if (from && to) setPeriod(-1, from, to)
}
</script>
<style scoped>
.toolbar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
