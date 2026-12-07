<template>
  <main class="page">
    <nav class="tabs">
      <RouterLink
        v-for="site in sites"
        :key="site.id"
        :to="{ path: `/indexer/${site.id}`, query: route.query }"
        class="tab"
        :class="{ active: site.id === id }"
      >
        <SiteIcon :name="site.name" />
        {{ site.name }}
      </RouterLink>
    </nav>
    <PeriodToolbar>
      <span v-if="site" class="scrape-info">
        <i class="pi pi-history" /> updated {{ timeAgo(site.last_scraped_at) }} · <i class="pi pi-clock" /> next {{ timeUntil(nextScrape()) }}
      </span>
    </PeriodToolbar>
    <ProgressSpinner v-if="stats === undefined" />
    <div v-else-if="stats === null || metrics.length === 0" class="card empty">No data in this period</div>
    <template v-else>
      <div class="tiles">
        <StatTile v-for="metric in metrics" :key="metric" :metric :values="numericSeries(stats, metric)" />
      </div>
      <section v-for="group in groups" :key="group.name">
        <h3><i :class="GROUP_ICONS[group.name]" /> {{ group.name }}</h3>
        <div class="charts">
          <MetricChart
            v-for="metric in group.metrics"
            :key="metric"
            :metric
            :values="numericSeries(stats, metric)"
            :timestamps="stats.scraped_at"
            :interval
            :mode="chartMode"
          />
        </div>
      </section>
    </template>
  </main>
</template>
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ProgressSpinner } from 'primevue'
import { getUserStats, type IndexerEnriched, type IndexerStats } from '@/services/api-schema'
import { displayableMetrics, GROUP_ICONS, hasChange, METRIC_GROUPS, metricInfo, numericSeries } from '@/services/metrics'
import { toStatsRequest } from '@/services/period'
import { fetchSites } from '@/services/sites'
import { nextScrape, timeAgo, timeUntil } from '@/services/helpers'
import { usePeriod } from '@/composables/usePeriod'
import { showToast } from '@/main'
import PeriodToolbar from '@/components/dashboard/PeriodToolbar.vue'
import StatTile from '@/components/dashboard/StatTile.vue'
import MetricChart from '@/components/dashboard/MetricChart.vue'
import SiteIcon from '@/components/dashboard/SiteIcon.vue'

const route = useRoute()
const router = useRouter()
const { range, interval, chartMode } = usePeriod()
const sites = ref<IndexerEnriched[]>() // undefined = loading
const stats = ref<IndexerStats | null>() // undefined = loading, null = no data
const id = computed(() => Number(route.params.id))
const site = computed(() => sites.value?.find((s) => s.id === id.value))

const metrics = computed(() => (stats.value ? displayableMetrics(stats.value) : []))
const groups = computed(() =>
  METRIC_GROUPS.map((name) => {
    const inGroup = metrics.value.filter((m) => metricInfo(m).group === name)
    // charts with no change are collapsed to one line, keep them at the end of their group
    const changed = inGroup.filter((m) => stats.value && hasChange(numericSeries(stats.value, m)))
    return { name, metrics: [...changed, ...inGroup.filter((m) => !changed.includes(m))] }
  }).filter((g) => g.metrics.length),
)

let lastRequest = 0
const fetchStats = () => {
  // leaving the page updates the route before this component unmounts
  if (!sites.value || route.name !== 'Indexer') return
  if (!site.value) {
    showToast('', `No indexer with id ${route.params.id} has data`, 'error', 4000)
    router.replace({ path: '/', query: route.query })
    return
  }
  const request = ++lastRequest
  getUserStats(toStatsRequest({ ...range.value, interval: interval.value }, [id.value]))
    .then((data) => {
      if (request === lastRequest) stats.value = data[0] ?? null
    })
    .catch(() => {
      // the api interceptor already shows a toast, just stop the spinner
      if (request === lastRequest) stats.value ??= null
    })
}

onMounted(() =>
  fetchSites()
    .then((s) => (sites.value = s))
    .catch(() => (stats.value = null)),
)
// another indexer: spinner rather than the previous one's charts (declared first, runs before the fetch)
watch(id, () => (stats.value = undefined))
// compare by value: every route change produces a new range object
watch(() => [id.value, range.value.from.getTime(), range.value.to.getTime(), interval.value], fetchStats)
watch(sites, fetchStats)
</script>
<style scoped>
.page {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--fg) 12%, transparent);
  color: inherit;
  text-decoration: none;
}
.tab:hover {
  border-color: var(--p-primary-color);
  /* thicker outline without shifting the layout */
  box-shadow: 0 0 0 1px var(--p-primary-color);
}
.tab.active {
  background-color: var(--p-primary-color);
  border-color: var(--p-primary-color);
  color: var(--p-primary-contrast-color);
  font-weight: 600;
}
.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}
.charts {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
@media (max-width: 900px) {
  .charts {
    grid-template-columns: 1fr;
  }
}
h3 {
  margin: 8px 0;
  i {
    margin-right: 6px;
    color: var(--p-primary-color);
  }
}
.empty {
  text-align: center;
}
.scrape-info {
  margin-right: auto;
  font-size: 0.85em;
  opacity: 0.6;
  i {
    font-size: 0.85em;
  }
}
</style>
