<template>
  <div class="card tile">
    <span class="label"><i :class="metricInfo(metric).icon" /> {{ metricInfo(metric).label }}</span>
    <span class="value">{{ formatMetric(metric, lastValue(values)) }}</span>
    <span class="change" :class="trendClass(metric, change) || 'muted'">
      <i v-if="change !== 0" :class="change > 0 ? 'pi pi-arrow-up' : 'pi pi-arrow-down'" />
      {{ formatMetric(metric, change, true) }}
    </span>
    <SparkLine :metric :values :height="32" />
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { formatMetric, lastValue, metricInfo, periodChange, trendClass, type MetricKey } from '@/services/metrics'
import SparkLine from './SparkLine.vue'

const props = defineProps<{ metric: MetricKey; values: (number | null)[] }>()
const change = computed(() => periodChange(props.values) ?? 0)
</script>
<style scoped>
.tile {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.label {
  margin-bottom: 4px;
  font-size: 0.85rem;
  opacity: 0.7;
}
.value {
  font-size: 1.5em;
  font-weight: bold;
}
.change {
  font-size: 0.9em;
  font-weight: 600;
  i {
    font-size: 0.8em;
  }
}
</style>
