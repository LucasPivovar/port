<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { PROFILE } from '@/data/portfolio'

const route = useRoute()
const navRef = ref<HTMLElement | null>(null)
const progressRef = ref<HTMLDivElement | null>(null)
const isScrolled = ref(false)
const mobileOpen = ref(false)

function handleScroll() {
  isScrolled.value = window.scrollY > 24
  if (progressRef.value) {
    const doc = document.documentElement
    const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight)
    const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable))
    progressRef.value.style.transform = `scaleX(${ratio.toFixed(4)})`
  }
}

function toggleMobile() {
  mobileOpen.value = !mobileOpen.value
}

function closeMobile() {
  mobileOpen.value = false
}

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false
    requestAnimationFrame(handleScroll)
  },
)

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', handleScroll, { passive: true })
  handleScroll()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('resize', handleScroll)
})
</script>

<template>
  <header ref="navRef" class="site-nav" :class="{ 'is-scrolled': isScrolled || mobileOpen }">
    <div class="nav-inner">
      <RouterLink to="/" class="brand-mark" aria-label="Lucas Pivovar, Início" @click="closeMobile">
        <span class="brand-pixel" aria-hidden="true" />
        <span class="brand-text">{{ PROFILE.name }}</span>
      </RouterLink>

      <nav class="nav-links" aria-label="Navegação principal">
        <RouterLink to="/" class="nav-link">Início</RouterLink>
        <RouterLink to="/sobre" class="nav-link">Sobre</RouterLink>
        <RouterLink to="/projetos" class="nav-link">Projetos</RouterLink>
        <RouterLink to="/contato" class="nav-link">Contato</RouterLink>
      </nav>

      <div class="nav-right">
        <a
          :href="PROFILE.whatsappUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="nav-cta"
        >
          WhatsApp ↗
        </a>

        <button
          type="button"
          class="menu-toggle"
          :aria-expanded="mobileOpen"
          aria-label="Abrir menu de navegação"
          @click="toggleMobile"
        >
          <span class="bar" :class="{ 'is-open': mobileOpen }" />
          <span class="bar" :class="{ 'is-open': mobileOpen }" />
        </button>
      </div>
    </div>

    <!-- Drawer mobile limpo e responsivo -->
    <div v-if="mobileOpen" class="mobile-drawer">
      <nav class="mobile-nav" aria-label="Menu mobile">
        <RouterLink to="/" class="mobile-link" @click="closeMobile">Início</RouterLink>
        <RouterLink to="/sobre" class="mobile-link" @click="closeMobile">Sobre</RouterLink>
        <RouterLink to="/projetos" class="mobile-link" @click="closeMobile">Projetos</RouterLink>
        <RouterLink to="/contato" class="mobile-link" @click="closeMobile">Contato</RouterLink>
      </nav>

      <div class="mobile-contacts">
        <a
          :href="PROFILE.whatsappUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="mobile-contact-btn primary"
          @click="closeMobile"
        >
          WhatsApp · {{ PROFILE.whatsappDisplay }} ↗
        </a>
        <a :href="`mailto:${PROFILE.email}`" class="mobile-contact-btn" @click="closeMobile">
          {{ PROFILE.email }}
        </a>
      </div>
    </div>

    <div class="scroll-progress-track" aria-hidden="true">
      <div ref="progressRef" class="scroll-progress-fill" />
    </div>
  </header>
</template>

<style scoped>
.site-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 120;
  background-color: rgba(247, 246, 242, 0.82);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid transparent;
  transition:
    background-color 240ms ease,
    border-color 240ms ease;
}

.site-nav.is-scrolled {
  background-color: rgba(247, 246, 242, 0.96);
  border-bottom-color: var(--line-subtle);
}

.nav-inner {
  max-width: 1320px;
  margin: 0 auto;
  height: 74px;
  padding: 0 clamp(1.1rem, 3vw, 2.5rem);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  text-decoration: none;
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 1.2rem;
  letter-spacing: -0.03em;
  color: var(--ink-primary);
}

.brand-pixel {
  width: 11px;
  height: 11px;
  background-color: var(--accent-red);
  transition: transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.brand-mark:hover .brand-pixel {
  transform: rotate(90deg) scale(1.1);
}

.nav-links {
  display: none;
  align-items: center;
  gap: 2.3rem;
}

@media (min-width: 820px) {
  .nav-links {
    display: inline-flex;
  }
}

.nav-link {
  position: relative;
  text-decoration: none;
  font-size: 1rem;
  font-weight: 600;
  color: var(--ink-secondary);
  transition: color 180ms ease;
}

.nav-link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -4px;
  height: 1.5px;
  background-color: var(--accent-red);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.nav-link:hover,
.nav-link.router-link-exact-active {
  color: var(--ink-primary);
}

.nav-link:hover::after,
.nav-link.router-link-exact-active::after {
  transform: scaleX(1);
}

.nav-right {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
}

.nav-cta {
  display: inline-flex;
  align-items: center;
  padding: 0.6rem 1.15rem;
  border-radius: 6px;
  background-color: var(--ink-primary);
  color: #ffffff;
  text-decoration: none;
  font-size: 0.92rem;
  font-weight: 600;
  transition:
    background-color 200ms ease,
    transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.nav-cta:hover {
  background-color: var(--accent-red);
  transform: translateY(-1px);
}

@media (max-width: 440px) {
  .nav-cta {
    display: none;
  }
}

.menu-toggle {
  display: inline-flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 38px;
  height: 38px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid var(--line-strong);
  background-color: var(--bg-surface);
  cursor: pointer;
}

@media (min-width: 820px) {
  .menu-toggle {
    display: none;
  }
}

.bar {
  display: block;
  width: 100%;
  height: 2px;
  background-color: var(--ink-primary);
  transition: transform 200ms ease;
}

.bar:first-child.is-open {
  transform: translateY(3.5px) rotate(45deg);
}

.bar:last-child.is-open {
  transform: translateY(-3.5px) rotate(-45deg);
}

.mobile-drawer {
  padding: 1rem clamp(1.1rem, 3vw, 2.5rem) 1.5rem;
  border-top: 1px solid var(--line-subtle);
  background-color: var(--bg-paper);
}

@media (min-width: 820px) {
  .mobile-drawer {
    display: none;
  }
}

.mobile-nav {
  display: flex;
  flex-direction: column;
}

.mobile-link {
  padding: 0.85rem 0;
  border-bottom: 1px solid var(--line-subtle);
  font-family: var(--font-heading);
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--ink-primary);
  text-decoration: none;
}

.mobile-link.router-link-exact-active {
  color: var(--accent-red);
}

.mobile-contacts {
  margin-top: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.mobile-contact-btn {
  display: block;
  padding: 0.8rem 1rem;
  border-radius: 6px;
  border: 1px solid var(--line-strong);
  background-color: var(--bg-surface);
  color: var(--ink-primary);
  text-decoration: none;
  font-size: 0.86rem;
  font-weight: 600;
  text-align: center;
  word-break: break-all;
}

.mobile-contact-btn.primary {
  background-color: var(--accent-red);
  border-color: var(--accent-red);
  color: #ffffff;
}

.scroll-progress-track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background-color: transparent;
}

.scroll-progress-fill {
  width: 100%;
  height: 100%;
  background-color: var(--accent-red);
  transform-origin: left center;
  transform: scaleX(0);
}
</style>
