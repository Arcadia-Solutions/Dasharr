<template>
  <div id="nav-bar-container">
    <div id="nav-bar">
      <div class="left">
        <RouterLink class="app-name" to="/"> Dasharr </RouterLink>
      </div>
      <div class="right">
        <Button :icon="dark ? 'pi pi-sun' : 'pi pi-moon'" size="small" @click="dark = !dark" />
        <RouterLink to="/settings">
          <Button icon="pi pi-cog" size="small" />
        </RouterLink>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { Button } from 'primevue'
import { ref, watch } from 'vue'

const dark = ref(document.documentElement.classList.contains('darkmode'))
watch(dark, (isDark) => {
  document.documentElement.classList.toggle('darkmode', isDark)
  localStorage.setItem('theme', isDark ? 'dark' : 'light')
})
</script>
<style scoped>
#nav-bar-container {
  display: flex;
  justify-content: center;
  padding-top: 10px;
  padding-bottom: 20px;
}
#nav-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: var(--background-primary);
  width: 95%;
  padding: 10px;
  border-radius: 10px;
}
.right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.app-name {
  font-weight: bolder;
  font-size: 1.5em;
  text-decoration: none;
  color: var(--p-button-primary-border-color);
}
</style>
