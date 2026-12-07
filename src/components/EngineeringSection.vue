<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ENGINEERING_HIGHLIGHTS, ENGINEERING_NOTES } from '@/data/portfolio'

gsap.registerPlugin(ScrollTrigger)

const sectionRef = ref<HTMLElement | null>(null)
const copiedCmd = ref(false)
let copyTimer = 0
let ctx: gsap.Context | null = null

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

    gsap.from('.eng-head-reveal', {
      y: 26,
      opacity: 0,
      duration: 0.8,
      stagger: 0.08,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: sectionRef.value,
        start: 'top 80%',
        once: true,
      },
    })

    gsap.utils.toArray<HTMLElement>('.draw-rule').forEach((rule) => {
      gsap.fromTo(
        rule,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.85,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: rule,
            start: 'top 86%',
            once: true,
          },
        },
      )
    })

    gsap.from('.case-card', {
      y: 34,
      opacity: 0,
      duration: 0.8,
      stagger: 0.14,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.cases-grid',
        start: 'top 84%',
        once: true,
      },
    })

    gsap.from('.article-cell', {
      y: 24,
      opacity: 0,
      duration: 0.65,
      stagger: 0.08,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.articles-grid',
        start: 'top 85%',
        once: true,
      },
    })
  }, sectionRef.value ?? undefined)
})

onBeforeUnmount(() => {
  window.clearTimeout(copyTimer)
  ctx?.revert()
})
</script>

<template>
  <section id="engenharia" ref="sectionRef" class="engineering-section">
    <div class="eng-container">
      <!-- Título e descrição sempre empilhados (um acima do outro, não de lado) -->
      <div class="eng-header">
        <h2 class="section-title eng-head-reveal">
          Engenharia &amp; Open Source.<br />
          <span class="title-muted">Arquitetura fora da tela.</span>
        </h2>

        <p class="eng-intro eng-head-reveal">
          Além dos sites em produção, construo projetos autorais focados em arquitetura limpa,
          segurança ponta a ponta e aplicações offline-first.
        </p>
      </div>

      <!-- Grade 2 colunas simétrica: dentro de cada projeto, título acima da descrição -->
      <div class="cases-grid">
        <article
          v-for="item in ENGINEERING_HIGHLIGHTS"
          :key="item.id"
          class="case-card"
          :style="{ '--item-accent': item.accent }"
        >
          <div class="case-accent-bar" aria-hidden="true" />

          <div class="case-body">
            <p class="case-kind">{{ item.badge }}</p>
            <h3 class="case-title">{{ item.title }}</h3>
            <p class="case-desc">{{ item.description }}</p>
            <p class="case-note">{{ item.highlightNote }}</p>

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

          <p class="case-stack-line">{{ item.stack.join(' · ') }}</p>
        </article>
      </div>

      <!-- Artigos publicados (título acima da descrição + grid 2x2) -->
      <div class="articles-section">
        <div class="draw-rule" aria-hidden="true" />

        <div class="articles-head">
          <h3 class="articles-heading">Artigos publicados</h3>
          <p class="articles-sub">
            Publicações no LinkedIn sobre arquitetura de APIs, segurança, LGPD e prática de
            engenharia.
          </p>
        </div>

        <div class="articles-grid">
          <a
            v-for="note in ENGINEERING_NOTES"
            :key="note.title"
            :href="note.url"
            target="_blank"
            rel="noopener noreferrer"
            class="article-cell"
          >
            <div class="article-top">
              <span class="article-topic">{{ note.topic }}</span>
              <span class="article-arrow" aria-hidden="true">↗</span>
            </div>
            <h4 class="article-title">{{ note.title }}</h4>
            <p class="article-takeaway">{{ note.takeaway }}</p>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.engineering-section {
  padding: clamp(4.5rem, 8vw, 7rem) 0;
  border-bottom: 1px solid var(--line-subtle);
  background-color: var(--bg-surface);
}

.eng-container {
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 clamp(1.1rem, 3vw, 2.5rem);
}

/* Cabeçalho vertical limpo: título acima da descrição */
.eng-header {
  max-width: 820px;
  margin-bottom: clamp(2.5rem, 4.5vw, 3.6rem);
}

.section-title {
  font-family: var(--font-heading);
  font-size: clamp(1.95rem, 3.7vw, 3.1rem);
  font-weight: 800;
  line-height: 1.06;
  letter-spacing: -0.038em;
  color: var(--ink-primary);
  text-wrap: balance;
}

.title-muted {
  color: var(--ink-muted);
  font-weight: 600;
}

.eng-intro {
  margin-top: 1.05rem;
  max-width: 640px;
  font-size: 1rem;
  line-height: 1.7;
  color: var(--ink-secondary);
}

.draw-rule {
  width: 100%;
  height: 1px;
  background-color: var(--line-strong);
  transform-origin: left center;
}

/* Grid 2 colunas balanceado */
.cases-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 860px) {
  .cases-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.75rem;
  }
}

.case-card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: clamp(1.6rem, 3vw, 2.25rem);
  border-radius: 10px;
  border: 1px solid var(--line-strong);
  background-color: var(--bg-paper);
  overflow: hidden;
  transition:
    border-color 220ms ease,
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 240ms ease;
}

.case-card:hover {
  border-color: var(--item-accent);
  transform: translateY(-4px);
  box-shadow: 0 20px 44px rgba(17, 17, 16, 0.07);
}

.case-accent-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background-color: var(--item-accent);
}

.case-body {
  display: flex;
  flex-direction: column;
}

.case-kind {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--item-accent);
  margin-bottom: 0.65rem;
}

.case-title {
  font-family: var(--font-heading);
  font-size: clamp(1.55rem, 2.5vw, 2rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.12;
  color: var(--ink-primary);
}

.case-desc {
  margin-top: 0.85rem;
  font-size: 0.95rem;
  line-height: 1.7;
  color: var(--ink-secondary);
}

.case-note {
  margin-top: 1rem;
  padding-left: 0.85rem;
  border-left: 2px solid var(--item-accent);
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--ink-primary);
}

.cmd-bar {
  margin-top: 1.15rem;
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
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  transition:
    border-color 180ms ease,
    background-color 180ms ease;
}

.cmd-bar code {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.cmd-bar:hover {
  border-color: var(--ink-primary);
}

.cmd-action {
  flex-shrink: 0;
  font-weight: 600;
  color: var(--accent-red);
}

.case-stack-line {
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--line-subtle);
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--ink-muted);
}

/* Artigos publicados */
.articles-section {
  margin-top: clamp(3rem, 5.5vw, 4.5rem);
}

.articles-head {
  max-width: 620px;
  padding: 2.4rem 0 1.75rem;
}

.articles-heading {
  font-family: var(--font-heading);
  font-size: clamp(1.5rem, 2.4vw, 1.9rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--ink-primary);
}

.articles-sub {
  margin-top: 0.45rem;
  font-size: 0.92rem;
  line-height: 1.6;
  color: var(--ink-secondary);
}

.articles-grid {
  display: grid;
  grid-template-columns: 1fr;
  border-top: 1px solid var(--line-subtle);
  border-left: 1px solid var(--line-subtle);
}

@media (min-width: 760px) {
  .articles-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.article-cell {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  padding: clamp(1.3rem, 2.5vw, 1.7rem);
  border-right: 1px solid var(--line-subtle);
  border-bottom: 1px solid var(--line-subtle);
  text-decoration: none;
  background-color: var(--bg-surface);
  transition: background-color 200ms ease;
}

.article-cell:hover {
  background-color: var(--bg-paper);
}

.article-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.article-topic {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--accent-red);
}

.article-arrow {
  font-size: 1rem;
  color: var(--ink-muted);
  transition:
    transform 200ms ease,
    color 200ms ease;
}

.article-cell:hover .article-arrow {
  color: var(--accent-red);
  transform: translate(3px, -3px);
}

.article-title {
  font-family: var(--font-heading);
  font-size: 1.15rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ink-primary);
  line-height: 1.28;
}

.article-takeaway {
  font-size: 0.88rem;
  line-height: 1.6;
  color: var(--ink-secondary);
}
</style>
