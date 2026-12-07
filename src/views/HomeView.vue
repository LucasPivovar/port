<script setup lang="ts">
import EngineeringSection from '../components/EngineeringSection.vue'
import ExperienceSection from '../components/ExperienceSection.vue'
import HomeWelcome from '../components/HomeWelcome.vue'
import ProcessBand from '../components/ProcessBand.vue'
import ProjectsShowcase from '../components/ProjectsShowcase.vue'

defineProps<{
  revealed?: boolean
}>()
</script>

<template>
  <main>
    <HomeWelcome :revealed="revealed" />
    <ProjectsShowcase />
    <ProcessBand />
    <EngineeringSection />
    <ExperienceSection />
  </main>
</template>
