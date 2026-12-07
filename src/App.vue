<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import ContactFooter from './components/ContactFooter.vue'
import MarioCheckpointLoader from './components/MarioCheckpointLoader.vue'
import PortfolioNavbar from './components/PortfolioNavbar.vue'

const route = useRoute()
const loaderRevealed = ref(false)

function handleReveal() {
  loaderRevealed.value = true
}

function handleLoaderComplete() {
  ScrollTrigger.refresh()
}

watch(
  () => route.fullPath,
  async () => {
    await nextTick()
    window.setTimeout(() => {
      ScrollTrigger.refresh()
    }, 80)
  },
)

onMounted(() => {
  document.fonts?.ready.then(() => {
    ScrollTrigger.refresh()
  })
})
</script>

<template>
  <div class="portfolio-shell">
    <MarioCheckpointLoader
      @reveal="handleReveal"
      @complete="handleLoaderComplete"
    />

    <PortfolioNavbar />

    <RouterView v-slot="{ Component }">
      <component :is="Component" :revealed="loaderRevealed" />
    </RouterView>

    <ContactFooter v-if="route.name !== 'contact'" />
  </div>
</template>

<style scoped>
.portfolio-shell {
  width: 100%;
  min-height: 100vh;
  background-color: var(--bg-paper);
}
</style>
