<template>
  <div v-if="!hasChange(values)" class="card no-change">
    <span class="label"><i :class="info.icon" /> {{ info.label }}</span>
    <span>No change ({{ formatMetric(metric, lastValue(values)) }})</span>
  </div>
  <div v-else class="card">
    <span class="label title"><i :class="info.icon" /> {{ info.label }}</span>
    <!-- chart.update merges options, so area-only ones (threshold: null) would leak into columns: remount per mode -->
    <highcharts :key="mode" :options="options" />
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import type { Options } from 'highcharts'
import { formatMetric, gains, hasChange, lastValue, metricInfo, trendColors, type MetricKey } from '@/services/metrics'
import { bucketStart, type Interval } from '@/services/period'
import type { ChartMode } from '@/composables/usePeriod'
import { accentColor } from '@/services/helpers'

const props = defineProps<{ metric: MetricKey; values: (number | null)[]; timestamps: string[]; interval: Interval; mode: ChartMode }>()
const info = computed(() => metricInfo(props.metric))

const options = computed<Options>(() => {
  const metric = props.metric
  const showGains = props.mode === 'gains'
  const points = showGains ? gains(props.values) : props.values
  const data = points.map((v, i): [number, number | null] => [bucketStart(props.timestamps[i], props.interval), v])
  const series: Options['series'] = showGains
    ? [{ type: 'column', name: info.value.label, data, ...trendColors(metric) }]
    : [{ type: 'area', name: info.value.label, data, color: accentColor(), fillOpacity: 0.25, threshold: null, marker: { enabled: false } }]
  return {
    chart: { height: 220, backgroundColor: 'transparent' },
    // buckets are UTC days/weeks/months (Postgres date_trunc), label them as such
    time: { timezone: 'UTC' },
    title: { text: undefined },
    xAxis: { type: 'datetime' },
    yAxis: { title: { text: undefined }, labels: { formatter: (ctx) => formatMetric(metric, Number(ctx.value)) } },
    tooltip: {
      formatter: function () {
        return `<b>${this.series.chart.time.dateFormat('%A, %b %e', Number(this.x))}</b><br/>${formatMetric(metric, this.y ?? null, showGains)}`
      },
    },
    legend: { enabled: false },
    credits: { enabled: false },
    plotOptions: { column: { borderWidth: 0, borderRadius: 2 } },
    series,
  }
})
</script>
<style scoped>
.no-change {
  display: flex;
  justify-content: space-between;
  opacity: 0.6;
}
.label {
  font-weight: 600;
  i {
    margin-right: 4px;
    opacity: 0.7;
  }
}
.title {
  display: block;
  margin-bottom: 8px;
}
</style>
