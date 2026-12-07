<template>
  <img v-if="src && !failed" :src class="site-icon" alt="" referrerpolicy="no-referrer" @error="failed = true" />
  <span v-else class="site-icon fallback">{{ name[0] }}</span>
</template>
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { faviconUrl } from '@/services/sites'

const props = defineProps<{ name: string }>()
const src = computed(() => faviconUrl(props.name))
const failed = ref(false)
watch(src, () => (failed.value = false))
</script>
<style scoped>
.site-icon {
  width: 1.2em;
  height: 1.2em;
  border-radius: 4px;
  flex-shrink: 0;
  object-fit: contain;
}
.fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: color-mix(in srgb, var(--fg) 12%, transparent);
  font-size: 0.75em;
  font-weight: bold;
}
</style>
