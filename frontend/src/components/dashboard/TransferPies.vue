<template>
  <div v-if="pies.length" class="card">
    <div class="pies">
      <div v-for="pie in pies" :key="pie.title">
        <span class="title"><i :class="pie.icon" /> {{ pie.title }}</span>
        <highcharts :options="pieOptions(pie.title, pie.slices)" />
      </div>
    </div>
    <div class="toggles">
      <button
        v-for="site in toggleableSites"
        :key="site.id"
        v-tooltip.top="site.name"
        :aria-label="site.name"
        :aria-pressed="!hidden.has(site.id)"
        :class="{ off: hidden.has(site.id) }"
        @click="toggle(site.id)"
      >
        <SiteIcon :name="site.name" />
      </button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Options } from 'highcharts'
import type { IndexerEnriched, IndexerOverview, ValueChange } from '@/services/api-schema'
import { formatMetric } from '@/services/metrics'
import SiteIcon from './SiteIcon.vue'

const props = defineProps<{ sites: IndexerEnriched[]; stats: Map<number, IndexerOverview> }>()

type Slice = { id: number; name: string; y: number }

// sites whose value grew in the period, from biggest to smallest
const slices = (value: (overview: IndexerOverview) => ValueChange | null | undefined): Slice[] =>
  props.sites
    .flatMap((site) => {
      const overview = props.stats.get(site.id)
      const change = overview && value(overview)?.change
      return change && change > 0 ? [{ id: site.id, name: site.name, y: change }] : []
    })
    .sort((a, b) => b.y - a.y)

const pies = computed(() =>
  [
    { title: 'Upload during the period', icon: 'pi pi-upload', slices: slices((o) => o.uploaded) },
    { title: 'Download during the period', icon: 'pi pi-download', slices: slices((o) => o.downloaded) },
  ].filter((pie) => pie.slices.length),
)
const toggleableSites = computed(() => props.sites.filter((site) => pies.value.some((pie) => pie.slices.some((slice) => slice.id === site.id))))

const hidden = ref(new Set<number>())
const toggle = (id: number) => (hidden.value.has(id) ? hidden.value.delete(id) : hidden.value.add(id))

// hidden slices stay in the data with visible: false, removing them would make highcharts re-add them at the wrong place
const pieOptions = (seriesName: string, data: Slice[]): Options => ({
  chart: { type: 'pie', height: 260, backgroundColor: 'transparent' },
  title: { text: undefined },
  credits: { enabled: false },
  tooltip: {
    pointFormatter: function () {
      return `${formatMetric('uploaded', this.y ?? null)} (${this.percentage?.toFixed(1)}%)`
    },
  },
  plotOptions: { pie: { borderWidth: 0, startAngle: 0, dataLabels: { format: '{point.name}', style: { textOutline: 'none' } } } },
  series: [{ type: 'pie', name: seriesName, data: data.map(({ id, name, y }) => ({ name, y, visible: !hidden.value.has(id) })) }],
})
</script>
<style scoped>
.pies {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 16px;
}
.title {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  i {
    margin-right: 4px;
    opacity: 0.7;
  }
}
.toggles {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 12px;
  gap: 6px;
  button {
    display: flex;
    padding: 4px;
    border: none;
    border-radius: 6px;
    background: color-mix(in srgb, var(--fg) 9%, transparent);
    font-size: 1.3em;
    cursor: pointer;
  }
  .off {
    opacity: 0.3;
  }
}
</style>
