<template>
  <RouterLink :to="{ path: `/indexer/${indexer.id}`, query }" class="card indexer-card" :class="{ muted: !overview }">
    <div class="header">
      <SiteIcon :name="indexer.name" />
      <span class="name">{{ indexer.name }}</span>
      <Tag
        v-tooltip.top="warned === null ? 'Warning status unknown' : warned ? 'Warned' : 'Not warned'"
        :severity="warned === null ? 'secondary' : warned ? 'warn' : 'success'"
        :value="warned === null ? '?' : warned ? 'Warned' : 'OK'"
        :class="{ muted: warned === null }"
      />
      <Tag v-if="indexer.error" v-tooltip.top="indexer.error" severity="danger" value="error" />
    </div>
    <template v-if="overview">
      <SparkLine :metric :values="overview.values" />
      <div class="row">
        <i v-tooltip.top="metricInfo(metric).label" :class="metricInfo(metric).icon" class="metric-icon" />
        <span class="value">
          <span v-tooltip.top="'Current value'">{{ formatMetric(metric, overview.metric?.current ?? null) }}</span>
          <span v-if="overview.metric" v-tooltip.top="'Change over the period'" class="current"
            >({{ formatMetric(metric, overview.metric.change, true) }})</span
          >
        </span>
      </div>
      <div v-if="extras.length" class="extras">
        <div v-for="extra in extras" :key="extra.metric" class="extra">
          <i v-tooltip.top="metricInfo(extra.metric).label" :class="metricInfo(extra.metric).icon" />
          <div class="stack">
            <span v-tooltip.top="'Current value'" class="main">{{ formatMetric(extra.metric, extra.value.current) }}</span>
            <span v-tooltip.top="'Change over the period'" class="delta" :class="trendClass(extra.metric, extra.value.change) || 'muted'">{{
              formatMetric(extra.metric, extra.value.change, true)
            }}</span>
          </div>
        </div>
      </div>
    </template>
    <div v-else class="no-data">No data in this period</div>
  </RouterLink>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { Tag } from 'primevue'
import type { LocationQuery } from 'vue-router'
import type { IndexerEnriched, IndexerOverview, StatMetric, ValueChange } from '@/services/api-schema'
import { formatMetric, metricInfo, trendClass } from '@/services/metrics'
import SparkLine from './SparkLine.vue'
import SiteIcon from './SiteIcon.vue'

const props = defineProps<{ indexer: IndexerEnriched; overview?: IndexerOverview; query: LocationQuery; metric: StatMetric }>()

// ratio and bonus points, when the site stores them and they aren't already the graphed stat
const extras = computed(() => {
  const list: { metric: StatMetric; value: ValueChange }[] = []
  if (props.metric !== 'ratio' && props.overview?.ratio) list.push({ metric: 'ratio', value: props.overview.ratio })
  if (props.metric !== 'bonus_points' && props.overview?.bonus_points) list.push({ metric: 'bonus_points', value: props.overview.bonus_points })
  return list
})
const warned = computed(() => props.overview?.warned ?? null)
</script>
<style scoped>
.indexer-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.header {
  display: flex;
  align-items: center;
  gap: 8px;
}
.name {
  font-weight: bold;
  font-size: 1.15em;
}
.extras {
  display: flex;
  gap: 24px;
  border-top: 2px solid color-mix(in srgb, var(--fg) 9%, transparent);
  margin-top: 6px;
  padding-top: 14px;
}
.extra {
  display: flex;
  align-items: center;
  gap: 8px;
  i {
    font-size: 1.6em;
    opacity: 0.7;
  }
}
.stack {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}
.delta {
  font-size: 0.9em;
}
.main {
  font-weight: 600;
  font-size: 1.1em;
}
.metric-icon {
  font-size: 1.2em;
  opacity: 0.7;
}
.row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.value {
  font-weight: 600;
}
.current {
  margin-left: 4px;
  font-weight: normal;
  opacity: 0.6;
}
.no-data {
  padding: 24px 0;
  text-align: center;
}
</style>
