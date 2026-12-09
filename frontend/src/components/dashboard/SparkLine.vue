<template>
  <!-- chart.update merges options, so area-only ones (threshold: null) would leak into columns: remount per mode -->
  <highcharts :key="chartMode" :options="options" />
</template>
<script setup lang="ts">
import { computed } from 'vue'
import type { Options } from 'highcharts'
import { accentColor } from '@/services/helpers'
import { gains, trendColors } from '@/services/metrics'
import { usePeriod } from '@/composables/usePeriod'

const props = withDefaults(defineProps<{ values: (number | null)[]; height?: number }>(), { height: 40 })

// values are raw totals; the chart mode toggle decides whether to plot them or their per-interval change
const { chartMode } = usePeriod()

const options = computed<Options>(() => ({
  chart: { height: props.height, backgroundColor: 'transparent', margin: [2, 0, 2, 0], animation: false },
  title: { text: undefined },
  xAxis: { visible: false },
  yAxis: { visible: false },
  legend: { enabled: false },
  tooltip: { enabled: false },
  credits: { enabled: false },
  plotOptions: { series: { animation: false, enableMouseTracking: false }, column: { pointPadding: 0.05, groupPadding: 0, borderWidth: 0 } },
  series: [
    chartMode.value === 'gains'
      ? { type: 'column', data: gains(props.values), ...trendColors() }
      : { type: 'area', data: props.values, color: accentColor(), fillOpacity: 0.25, threshold: null, lineWidth: 1.5, marker: { enabled: false } },
  ],
}))
</script>
