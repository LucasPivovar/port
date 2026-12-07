<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { ENGINEERING_HIGHLIGHTS, WEB_PROJECTS } from '@/data/portfolio'

type FilterId = 'todos' | 'ecommerce' | 'fitness' | 'servicos'

const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'todos', label: 'Todos (7)' },
  { id: 'ecommerce', label: 'Lojas & Marcas' },
  { id: 'fitness', label: 'Fitness' },
  { id: 'servicos', label: 'Serviços & Institucional' },
]

const CATEGORY_MAP: Record<string, FilterId> = {
  'thiago-advincula': 'ecommerce',
  encantadas: 'ecommerce',
  'surf-burguer': 'ecommerce',
  'academia-spartans': 'fitness',
  'dont-stop': 'fitness',
  'oficina-403': 'servicos',
  'vale-das-araucarias': 'servicos',
}

const pageRef = ref<HTMLElement | null>(null)
const activeFilter = ref<FilterId>('todos')
const copiedCmd = ref(false)
let copyTimer = 0
let ctx: gsap.Context | null = null

const filteredProjects = computed(() => {
  if (activeFilter.value === 'todos') return WEB_PROJECTS
  return WEB_PROJECTS.filter((p) => CATEGORY_MAP[p.id] === activeFilter.value)
})

async function setFilter(id: FilterId) {
  if (activeFilter.value === id) return
  activeFilter.value = id
  await nextTick()

  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  if (prefersReduced || !pageRef.value) return

  gsap.fromTo(
    pageRef.value.querySelectorAll('.catalog-card'),
    { y: 20, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.48,
      stagger: 0.06,
      ease: 'power3.out',
      overwrite: true,
    },
  )
}

async function copyInstallCommand() {
  try {
    await navigator.clipboard.writeText('npx skills add secure-fullstack-forms')
    copiedCmd.value = true
    window.clearTimeout(copyTimer)
    copyTimer = window.setTimeout(() => {
      copiedCmd.value = false
    }, 2000)
  } catch {
    // Ignora caso clipboard não esteja disponível
  }
}

onMounted(() => {
  ctx = gsap.context(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    if (prefersReduced) return

    gsap.from('.proj-page-reveal', {
      y: 26,
      opacity: 0,
      duration: 0.75,
      stagger: 0.08,
      ease: 'power3.out',
    })

    gsap.from('.catalog-card', {
      y: 30,
      opacity: 0,
      duration: 0.7,
      stagger: 0.07,
      ease: 'power3.out',
      delay: 0.15,
    })
  }, pageRef.value ?? undefined)
})

onBeforeUnmount(() => {
  window.clearTimeout(copyTimer)
  ctx?.revert()
})
</script>

<template>
  <main ref="pageRef" class="projects-page">
    <section class="projects-header-section">
      <div class="page-container">
        <div class="header-stack">
          <h1 class="page-title proj-page-reveal">
            Sites construídos.<br />
            <span class="title-muted">Projetos reais em produção.</span>
          </h1>
          <p class="page-lead proj-page-reveal">
            Seleção de alguns dos mais de 50 sites e sistemas que desenvolvi, além de projetos
            próprios de engenharia e código aberto.
          </p>
        </div>

        <!-- Filtro em abas com sublinhado limpo (sem pills) -->
        <div class="filter-bar proj-page-reveal" role="tablist" aria-label="Filtrar projetos">
          <button
            v-for="f in FILTERS"
            :key="f.id"
            type="button"
            role="tab"
            :aria-selected="activeFilter === f.id"
            class="filter-tab"
            :class="{ 'is-active': activeFilter === f.id }"
            @click="setFilter(f.id)"
          >
            {{ f.label }}
          </button>
        </div>

        <!-- Grade responsiva dos sites com prints reais -->
        <div class="catalog-grid">
          <article
            v-for="project in filteredProjects"
            :key="project.id"
            class="catalog-card"
            :style="{ '--card-accent': project.accent }"
          >
            <a
              :href="project.url"
              target="_blank"
              rel="noopener noreferrer"
              class="card-preview"
              :aria-label="`Abrir site ${project.name} em nova aba`"
            >
              <div class="browser-chrome">
                <span class="chrome-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span class="chrome-url">{{ project.domain }}</span>
                <span class="chrome-status" aria-hidden="true" />
              </div>

              <div class="screenshot-frame">
                <img
                  :src="project.image"
                  :alt="`Print do projeto ${project.name}`"
                  class="preview-screenshot"
                  loading="lazy"
                  width="1280"
                  height="800"
                />
              </div>
            </a>

            <div class="card-body">
              <div class="card-meta">
                <span class="card-category">{{ project.category }}</span>
                <span class="card-year">{{ project.year }}</span>
              </div>

              <h2 class="card-title">{{ project.name }}</h2>
              <p class="card-summary">{{ project.summary }}</p>

              <div class="card-footer">
                <p class="card-tags-line">{{ project.tags.join(' · ') }}</p>
                <a
                  :href="project.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="card-link"
                >
                  Visitar ↗
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Projetos autorais de Engenharia & Open Source -->
    <section class="oss-section">
      <div class="page-container">
        <div class="header-stack">
          <h2 class="sub-title">Engenharia &amp; Open Source</h2>
          <p class="sub-lead">
            Projetos próprios focados em arquitetura offline-first, Clean Code e segurança web.
          </p>
        </div>

        <div class="oss-grid">
          <article
            v-for="item in ENGINEERING_HIGHLIGHTS"
            :key="item.id"
            class="oss-card"
            :style="{ '--item-accent': item.accent }"
          >
            <div class="oss-bar" aria-hidden="true" />
            <div class="oss-body">
              <p class="oss-kind">{{ item.badge }}</p>
              <h3 class="oss-title">{{ item.title }}</h3>
              <p class="oss-desc">{{ item.description }}</p>
              <p class="oss-note">{{ item.highlightNote }}</p>

              <button
                v-if="item.id === 'secure-forms'"
                type="button"
                class="cmd-bar"
                @click="copyInstallCommand"
              >
                <code>$ npx skills add secure-fullstack-forms</code>
                <span class="cmd-action">{{ copiedCmd ? 'Copiado ✓' : 'Copiar' }}</span>
              </button>
            </div>
            <p class="oss-stack">{{ item.stack.join(' · ') }}</p>
          </article>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.projects-page {
  padding-top: 74px;
  background-color: var(--bg-paper);
}

.page-container {
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 clamp(1.1rem, 3vw, 2.5rem);
}

.projects-header-section {
  padding: clamp(3rem, 6vw, 5.2rem) 0 clamp(4rem, 7vw, 6rem);
  border-bottom: 1px solid var(--line-subtle);
}

.header-stack {
  max-width: 840px;
}

.page-title {
  font-family: var(--font-heading);
  font-size: clamp(2.1rem, 4.2vw, 3.6rem);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.038em;
  color: var(--ink-primary);
  text-wrap: balance;
}

.title-muted {
  color: var(--ink-muted);
  font-weight: 600;
}

.page-lead {
  margin-top: 1.15rem;
  max-width: 640px;
  font-size: 1rem;
  line-height: 1.7;
  color: var(--ink-secondary);
}

.filter-bar {
  margin-top: 2.2rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1.6rem;
  border-bottom: 1px solid var(--line-strong);
}

.filter-tab {
  position: relative;
  padding: 0.65rem 0 0.8rem;
  border: none;
  background: transparent;
  color: var(--ink-muted);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: color 180ms ease;
}

.filter-tab::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background-color: var(--accent-red);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.filter-tab:hover,
.filter-tab.is-active {
  color: var(--ink-primary);
}

.filter-tab.is-active::after {
  transform: scaleX(1);
}

.catalog-grid {
  margin-top: 2.2rem;
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.65rem;
}

@media (min-width: 780px) {
  .catalog-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.catalog-card {
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  border: 1px solid var(--line-strong);
  background-color: var(--bg-surface);
  overflow: hidden;
  transition:
    border-color 220ms ease,
    box-shadow 240ms ease,
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.catalog-card:hover {
  border-color: var(--card-accent);
  transform: translateY(-4px);
  box-shadow: 0 22px 48px rgba(17, 17, 16, 0.09);
}

.card-preview {
  display: block;
  text-decoration: none;
  border-bottom: 1px solid var(--line-subtle);
}

.browser-chrome {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7rem;
  padding: 0.58rem 0.9rem;
  background-color: #faf9f6;
  border-bottom: 1px solid var(--line-subtle);
}

.chrome-dots {
  display: inline-flex;
  gap: 5px;
}

.chrome-dots i {
  display: block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: var(--ink-primary);
  opacity: 0.2;
}

.chrome-url {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--ink-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chrome-status {
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  background-color: var(--card-accent);
}

.screenshot-frame {
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background-color: #111110;
}

.preview-screenshot {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  display: block;
  transition: transform 540ms cubic-bezier(0.22, 1, 0.36, 1);
}

.catalog-card:hover .preview-screenshot {
  transform: scale(1.035);
}

.card-body {
  padding: 1.35rem 1.45rem 1.45rem;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.45rem;
}

.card-category {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--card-accent);
}

.card-year {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--ink-muted);
}

.card-title {
  font-family: var(--font-heading);
  font-size: 1.45rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--ink-primary);
}

.card-summary {
  margin-top: 0.5rem;
  font-size: 0.92rem;
  line-height: 1.64;
  color: var(--ink-secondary);
  flex: 1;
}

.card-footer {
  margin-top: 1.15rem;
  padding-top: 0.95rem;
  border-top: 1px solid var(--line-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.card-tags-line {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--ink-muted);
}

.card-link {
  flex-shrink: 0;
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--ink-primary);
  text-decoration: none;
}

.card-link:hover {
  color: var(--accent-red);
}

/* Open Source */
.oss-section {
  padding: clamp(4rem, 7vw, 6rem) 0;
  background-color: var(--bg-surface);
}

.sub-title {
  font-family: var(--font-heading);
  font-size: clamp(1.85rem, 3.4vw, 2.7rem);
  font-weight: 800;
  letter-spacing: -0.035em;
  color: var(--ink-primary);
}

.sub-lead {
  margin-top: 0.65rem;
  font-size: 0.96rem;
  line-height: 1.66;
  color: var(--ink-secondary);
}

.oss-grid {
  margin-top: 2.2rem;
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.6rem;
}

@media (min-width: 860px) {
  .oss-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.oss-card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: clamp(1.5rem, 3vw, 2.2rem);
  border-radius: 10px;
  border: 1px solid var(--line-strong);
  background-color: var(--bg-paper);
  overflow: hidden;
}

.oss-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background-color: var(--item-accent);
}

.oss-kind {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--item-accent);
  margin-bottom: 0.6rem;
}

.oss-title {
  font-family: var(--font-heading);
  font-size: 1.65rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--ink-primary);
}

.oss-desc {
  margin-top: 0.75rem;
  font-size: 0.94rem;
  line-height: 1.68;
  color: var(--ink-secondary);
}

.oss-note {
  margin-top: 0.95rem;
  padding-left: 0.85rem;
  border-left: 2px solid var(--item-accent);
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--ink-primary);
}

.cmd-bar {
  margin-top: 1.1rem;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.7rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--line-strong);
  background-color: var(--bg-surface);
  color: var(--ink-primary);
  font-family: var(--font-mono);
  font-size: 0.74rem;
  cursor: pointer;
  overflow: hidden;
}

.cmd-bar code {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.cmd-action {
  flex-shrink: 0;
  font-weight: 600;
  color: var(--accent-red);
}

.oss-stack {
  margin-top: 1.4rem;
  padding-top: 0.95rem;
  border-top: 1px solid var(--line-subtle);
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--ink-muted);
}
</style>
