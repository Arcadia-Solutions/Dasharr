<template>
  <main class="page">
    <ProgressSpinner v-if="!sites || (sites.length && !stats)" />
    <div v-else-if="sites.length === 0" class="card empty">No indexer has data yet. <RouterLink to="/settings">Set them up in the settings</RouterLink></div>
    <template v-else>
      <TransferPies v-if="stats" :sites :stats />
      <PeriodToolbar class="toolbar">
        <Select v-model="cardMetric" v-tooltip.top="'Card graph'" :options="metricOptions" optionLabel="label" optionValue="value" size="small" />
      </PeriodToolbar>
      <div class="grid">
        <IndexerCard v-for="site in sites" :key="site.id" :indexer="site" :overview="stats?.get(site.id)" :query="route.query" :metric="cardMetric" />
      </div>
    </template>
  </main>
</template>
<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ProgressSpinner, Select } from 'primevue'
import { metricInfo } from '@/services/metrics'
import { getUserStatsOverview, StatMetric, type IndexerEnriched, type IndexerOverview } from '@/services/api-schema'
import { fetchSites } from '@/services/sites'
import { toStatsRequest } from '@/services/period'
import { usePeriod } from '@/composables/usePeriod'
import PeriodToolbar from '@/components/dashboard/PeriodToolbar.vue'
import IndexerCard from '@/components/dashboard/IndexerCard.vue'
import TransferPies from '@/components/dashboard/TransferPies.vue'

const route = useRoute()
const { range, interval } = usePeriod()
const sites = ref<IndexerEnriched[]>()
const stats = ref<Map<number, IndexerOverview>>()

const METRIC_KEYS = Object.values(StatMetric)
const cardMetric = ref<StatMetric>(METRIC_KEYS.find((m) => m === localStorage.getItem('dashCardMetric')) ?? 'uploaded')
watch(cardMetric, (m) => localStorage.setItem('dashCardMetric', m))
const metricOptions = METRIC_KEYS.map((m) => ({ label: metricInfo(m).label, value: m }))

let lastRequest = 0
const fetchStats = () => {
  if (!sites.value?.length) return
  const request = ++lastRequest
  getUserStatsOverview({
    ...toStatsRequest(
      { ...range.value, interval: interval.value },
      sites.value.map((s) => s.id),
    ),
    metric: cardMetric.value,
  })
    .then((data) => {
      if (request === lastRequest) stats.value = new Map(data.map((s) => [s.indexer_id, s]))
    })
    .catch(() => {
      // the api interceptor already shows a toast, just stop the spinner
      if (request === lastRequest) stats.value ??= new Map()
    })
}

onMounted(() =>
  fetchSites()
    .then((s) => (sites.value = s))
    .catch(() => (sites.value = [])),
)
// compare by value: every route change produces a new range object
watch(() => [range.value.from.getTime(), range.value.to.getTime(), interval.value, cardMetric.value], fetchStats)
watch(sites, fetchStats)
</script>
<style scoped>
.page {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 32px;
}
.page .toolbar {
  justify-content: center;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}
.empty {
  text-align: center;
}
</style>
