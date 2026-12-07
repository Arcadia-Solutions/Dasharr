<template>
  <div class="indexers">
    <div class="heading">
      <Button
        label="Scrape user stats now"
        icon="pi pi-refresh"
        size="small"
        @click="scrapeUserStatsNow"
        :loading="scrapingUserStats"
        v-tooltip.top="'The request might take a while as some indexers have slow response times'"
      />
    </div>
    <div class="grid">
      <div v-for="indexer in indexers" :key="indexer.id" class="card indexer" :class="{ disabled: !indexer.enabled }">
        <div class="header">
          <SiteIcon :name="indexer.name" />
          <span class="name">{{ indexer.name }}</span>
          <i v-if="indexer.error" v-tooltip.top="indexer.error" class="pi pi-exclamation-triangle error" />
        </div>
        <span class="scraped"><i class="pi pi-history" /> scraped {{ timeAgo(indexer.last_scraped_at) }}</span>
        <div class="actions">
          <ToggleSwitch
            v-model="indexer.enabled"
            v-tooltip.top="indexer.enabled ? 'Enabled' : 'Disabled'"
            @update:modelValue="(newVal: boolean) => toggleIndexerEnabledStatus(newVal, indexer.id, indexer.name)"
          />
          <Button v-tooltip.top="'Edit'" icon="pi pi-pencil" size="small" severity="secondary" @click="editIndexer(indexer)" />
        </div>
      </div>
    </div>
    <Dialog v-model:visible="indexerSettingsDialogVisible" modal @hide="indexerBeingEdited = null">
      <template #header>
        <span v-if="indexerBeingEdited" class="header">
          <SiteIcon :name="indexerBeingEdited.name" />
          <span class="name">{{ indexerBeingEdited.name }}</span>
        </span>
      </template>
      <IndexerSettings v-if="indexerBeingEdited !== null" :indexerId="indexerBeingEdited.id" @indexer-edited="indexerEdited" />
    </Dialog>
  </div>
</template>
<script lang="ts" setup>
import { ToggleSwitch, Button, Dialog } from 'primevue'
import { toggleIndexer, getIndexersEnriched, scrapeUserStats, type IndexerEnriched } from '@/services/api-schema'
import { onMounted, ref } from 'vue'
import IndexerSettings from './IndexerSettings.vue'
import SiteIcon from '@/components/dashboard/SiteIcon.vue'
import { showToast } from '@/main'
import { timeAgo } from '@/services/helpers'

const scrapingUserStats = ref(false)

const indexers = ref<IndexerEnriched[]>([])
const indexerBeingEdited = ref<IndexerEnriched | null>(null)
const indexerSettingsDialogVisible = ref(false)

const editIndexer = (indexer: IndexerEnriched) => {
  indexerBeingEdited.value = indexer
  indexerSettingsDialogVisible.value = true
}
const toggleIndexerEnabledStatus = (newVal: boolean, id: number, name: string) => {
  toggleIndexer(id)
    .then(() => {
      showToast('', `Successfully ${newVal ? 'enabled' : 'disabled'} the indexer ${name}`, 'success', 2000)
    })
    .catch(() => {
      showToast('', `Error toggling the indexer ${name}`, 'error', 2000)
      indexers.value = indexers.value.map((obj) => (obj.id === id ? { ...obj, enabled: !obj.enabled } : obj))
    })
}
const indexerEdited = () => {
  indexerBeingEdited.value = null
  indexerSettingsDialogVisible.value = false
}
const scrapeUserStatsNow = () => {
  scrapingUserStats.value = true
  scrapeUserStats()
    .then(() => fetchIndexers())
    .finally(() => {
      scrapingUserStats.value = false
    })
}
const fetchIndexers = () => getIndexersEnriched(false).then((i) => (indexers.value = i))
onMounted(fetchIndexers)
</script>
<style scoped>
.heading {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}
.indexer {
  /* the tab panel has the same background as .card, lift the cards off it */
  background-color: var(--background-raised);
  border-color: color-mix(in srgb, var(--fg) 12%, transparent);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.disabled {
  .header,
  .scraped {
    opacity: 0.5;
  }
}
.header {
  display: flex;
  align-items: center;
  gap: 8px;
}
.name {
  font-weight: bold;
  font-size: 1.1em;
}
.error {
  margin-left: auto;
  color: var(--negative-color);
}
.scraped {
  font-size: 0.85em;
  opacity: 0.7;
  i {
    font-size: 0.85em;
  }
}
.actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
