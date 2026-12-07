<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { WEB_PROJECTS } from '@/data/portfolio'

gsap.registerPlugin(ScrollTrigger)

const sectionRef = ref<HTMLElement | null>(null)
const pinWrapperRef = ref<HTMLDivElement | null>(null)
const trackRef = ref<HTMLDivElement | null>(null)
const progressFillRef = ref<HTMLDivElement | null>(null)
const activeIndex = ref(1)

let ctx: gsap.Context | null = null
let activeTrigger: ScrollTrigger | null = null

function goToProject(targetIdx: number) {
  const clamped = Math.max(0, Math.min(WEB_PROJECTS.length - 1, targetIdx))

  // Desktop com ScrollTrigger pinado: rola suavemente até a posição exata do card
  if (activeTrigger) {
    const progress = clamped / Math.max(1, WEB_PROJECTS.length - 1)
    const targetScroll = activeTrigger.start + (activeTrigger.end - activeTrigger.start) * progress
    window.scrollTo({ top: targetScroll, behavior: 'smooth' })
    return
  }

  // Mobile / Tablet: rola o trilho nativo até o card correspondente
  const track = trackRef.value
  if (!track) return
  const cards = track.querySelectorAll<HTMLElement>('.project-card')
  const card = cards[clamped]
  if (card) {
    card.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' })
  }
}

function stepProject(dir: -1 | 1) {
  goToProject(activeIndex.value - 1 + dir)
}

function handleMobileScroll() {
  if (activeTrigger) return
  const track = trackRef.value
  if (!track) return
  const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth)
  const progress = Math.min(1, Math.max(0, track.scrollLeft / maxScroll))
  activeIndex.value = Math.min(
    WEB_PROJECTS.length,
    Math.max(1, Math.round(progress * (WEB_PROJECTS.length - 1)) + 1),
  )
  if (progressFillRef.value) {
    progressFillRef.value.style.transform = `scaleX(${progress.toFixed(4)})`
  }
}

onMounted(() => {
  ctx = gsap.context(() => {
    const mm = gsap.matchMedia()

    gsap.from('.projects-header-reveal', {
      y: 30,
      opacity: 0,
      duration: 0.85,
      stagger: 0.08,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: sectionRef.value,
        start: 'top 82%',
        once: true,
      },
    })

    // Desktop (>= 960px): Galeria horizontal full-bleed pinada com ScrollTrigger
    mm.add('(min-width: 960px) and (prefers-reduced-motion: no-preference)', () => {
      const track = trackRef.value
      const wrapper = pinWrapperRef.value
      if (!track || !wrapper) return

      const getScrollAmount = () => Math.max(0, track.scrollWidth - wrapper.clientWidth)
      const cards = gsap.utils.toArray<HTMLElement>('.project-card')
      const skewSetters = cards.map((card) =>
        gsap.quickTo(card, 'skewX', { duration: 0.32, ease: 'power3.out' }),
      )

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrapper,
          pin: true,
          scrub: 0.75,
          start: 'top 74px',
          end: () => `+=${Math.max(600, getScrollAmount())}`,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate(self) {
            const idx = Math.min(
              WEB_PROJECTS.length,
              Math.max(1, Math.round(self.progress * (WEB_PROJECTS.length - 1)) + 1),
            )
            activeIndex.value = idx

            if (progressFillRef.value) {
              progressFillRef.value.style.transform = `scaleX(${self.progress.toFixed(4)})`
            }

            const velocitySkew = gsap.utils.clamp(-2.8, 2.8, self.getVelocity() / -580)
            for (const setSkew of skewSetters) {
              setSkew(velocitySkew)
            }
          },
          onScrubComplete() {
            for (const setSkew of skewSetters) {
              setSkew(0)
            }
          },
        },
      })

      activeTrigger = tween.scrollTrigger ?? null

      return () => {
        activeTrigger = null
      }
    })
  }, sectionRef.value ?? undefined)
})

onBeforeUnmount(() => {
  activeTrigger = null
  ctx?.revert()
})
</script>

<template>
  <section id="projetos" ref="sectionRef" class="projects-section">
    <div ref="pinWrapperRef" class="projects-pin-stage">
      <!-- Cabeçalho alinhado ao container principal com respiro abaixo da navbar -->
      <div class="projects-head-container">
        <div class="projects-head">
          <div>
            <h2 class="section-title projects-header-reveal">
              Sites construídos.<br />
              <span class="title-muted">Alguns projetos publicados.</span>
            </h2>
          </div>

          <div class="projects-hud projects-header-reveal">
            <div class="hud-top">
              <div class="hud-counter">
                <span class="hud-current">{{ String(activeIndex).padStart(2, '0') }}</span>
                <span class="hud-slash">/</span>
                <span class="hud-total">{{ String(WEB_PROJECTS.length).padStart(2, '0') }}</span>
              </div>

              <div class="hud-controls">
                <button
                  type="button"
                  class="ctrl-btn"
                  aria-label="Projeto anterior"
                  :disabled="activeIndex <= 1"
                  @click="stepProject(-1)"
                >
                  ←
                </button>
                <button
                  type="button"
                  class="ctrl-btn"
                  aria-label="Próximo projeto"
                  :disabled="activeIndex >= WEB_PROJECTS.length"
                  @click="stepProject(1)"
                >
                  →
                </button>
              </div>
            </div>

            <div class="hud-rail" aria-hidden="true">
              <div ref="progressFillRef" class="hud-rail-fill" />
            </div>

            <!-- Navegação rápida pelos 7 projetos -->
            <div class="hud-steps" role="tablist" aria-label="Selecionar projeto">
              <button
                v-for="(p, i) in WEB_PROJECTS"
                :key="p.id"
                type="button"
                class="step-bar"
                :class="{ 'is-active': activeIndex === i + 1 }"
                :title="`${p.index} | ${p.name}`"
                :aria-label="`Ir para ${p.name}`"
                @click="goToProject(i)"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Trilho full-bleed: começa alinhado à esquerda do container e desliza limpo de ponta a ponta -->
      <div class="track-viewport">
        <div ref="trackRef" class="projects-track" @scroll.passive="handleMobileScroll">
          <article
            v-for="(project, i) in WEB_PROJECTS"
            :key="project.id"
            class="project-card"
            :class="{ 'is-focused': activeIndex === i + 1 }"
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
                  :alt="`Print da página inicial do projeto ${project.name}`"
                  class="preview-screenshot"
                  loading="lazy"
                  width="1280"
                  height="800"
                />

                <div class="preview-scrim" aria-hidden="true" />

                <div class="preview-overlay">
                  <span class="preview-index">{{ project.index }}</span>
                  <span class="preview-open-badge">Abrir site ↗</span>
                </div>
              </div>
            </a>

            <div class="card-body">
              <div class="card-meta">
                <span class="card-category">{{ project.category }}</span>
                <span class="card-year">{{ project.year }}</span>
              </div>

              <h3 class="card-title">{{ project.name }}</h3>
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
    </div>
  </section>
</template>

<style scoped>
.projects-section {
  position: relative;
  border-bottom: 1px solid var(--line-subtle);
  background-color: var(--bg-paper);
}

.projects-pin-stage {
  width: 100%;
  overflow: hidden;
  padding: clamp(2.6rem, 4.5vw, 3.8rem) 0 clamp(3rem, 5vw, 4.5rem);
  display: flex;
  flex-direction: column;
  justify-content: center;
}

@media (min-width: 960px) {
  .projects-pin-stage {
    min-height: calc(100vh - 74px);
    padding: 2.25rem 0 2.5rem;
  }
}

.projects-head-container {
  width: 100%;
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 clamp(1.1rem, 3vw, 2.5rem);
}

.projects-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.4rem 2.5rem;
  margin-bottom: clamp(1.6rem, 2.8vw, 2.3rem);
}

.section-title {
  font-family: var(--font-heading);
  font-size: clamp(1.9rem, 3.6vw, 3.05rem);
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

.projects-hud {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.65rem;
  min-width: 220px;
}

@media (min-width: 720px) {
  .projects-hud {
    align-items: flex-end;
  }
}

.hud-top {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.hud-counter {
  font-family: var(--font-mono);
  font-size: 1.15rem;
  font-weight: 600;
  display: inline-flex;
  align-items: baseline;
  gap: 0.25rem;
}

.hud-current {
  color: var(--accent-red);
}

.hud-slash,
.hud-total {
  color: var(--ink-muted);
  font-size: 0.88rem;
}

.hud-controls {
  display: inline-flex;
  gap: 0.45rem;
}

.ctrl-btn {
  width: 36px;
  height: 36px;
  border-radius: 6px;
  border: 1px solid var(--line-strong);
  background-color: var(--bg-surface);
  color: var(--ink-primary);
  font-size: 0.95rem;
  cursor: pointer;
  transition:
    border-color 180ms ease,
    background-color 180ms ease,
    color 180ms ease,
    opacity 180ms ease;
}

.ctrl-btn:hover:not(:disabled) {
  border-color: var(--ink-primary);
  background-color: var(--ink-primary);
  color: #ffffff;
}

.ctrl-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.hud-rail {
  width: 220px;
  height: 2px;
  background-color: var(--line-subtle);
  overflow: hidden;
}

.hud-rail-fill {
  width: 100%;
  height: 100%;
  background-color: var(--accent-red);
  transform-origin: left center;
  transform: scaleX(0);
}

.hud-steps {
  display: inline-flex;
  gap: 6px;
}

.step-bar {
  width: 24px;
  height: 4px;
  border: none;
  background-color: var(--line-strong);
  cursor: pointer;
  padding: 0;
  transition:
    background-color 200ms ease,
    transform 200ms ease;
}

.step-bar.is-active {
  background-color: var(--accent-red);
  transform: scaleY(1.4);
}

.track-viewport {
  width: 100%;
  overflow: visible;
}

/* Padding lateral casa exatamente com o container de 1320px! */
.projects-track {
  display: flex;
  gap: clamp(1rem, 2vw, 1.75rem);
  padding-inline: max(1.1rem, calc((100vw - 1320px) / 2 + 2.5rem));
  padding-block: 0.5rem 1.25rem;
  width: max-content;
  will-change: transform;
}

@media (max-width: 959px) {
  .projects-track {
    width: 100%;
    padding-inline: clamp(1.1rem, 3vw, 2.5rem);
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: clamp(1.1rem, 3vw, 2.5rem);
    scrollbar-width: none;
  }

  .projects-track::-webkit-scrollbar {
    display: none;
  }
}

.project-card {
  flex: 0 0 clamp(295px, 84vw, 520px);
  scroll-snap-align: start;
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  border: 1px solid var(--line-strong);
  background-color: var(--bg-surface);
  overflow: hidden;
  box-shadow: 0 14px 36px rgba(17, 17, 16, 0.05);
  transition:
    border-color 240ms ease,
    box-shadow 280ms ease,
    transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
}

@media (min-width: 960px) {
  .project-card {
    flex: 0 0 clamp(420px, 39vw, 540px);
  }

  .project-card.is-focused {
    border-color: rgba(17, 17, 16, 0.28);
    box-shadow: 0 24px 54px rgba(17, 17, 16, 0.1);
  }
}

.project-card:hover {
  border-color: var(--card-accent);
  box-shadow: 0 26px 58px rgba(17, 17, 16, 0.12);
}

.card-preview {
  display: block;
  text-decoration: none;
  background-color: #141413;
  border-bottom: 1px solid var(--line-subtle);
}

.browser-chrome {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7rem;
  padding: 0.58rem 0.9rem;
  background-color: #faf9f6;
  color: var(--ink-secondary);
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
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background-color: #111110;
}

/* 100% sem corte lateral para nunca cortar o texto dos sites nos prints */
.preview-screenshot {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  display: block;
  transition: transform 560ms cubic-bezier(0.22, 1, 0.36, 1);
}

.project-card:hover .preview-screenshot {
  transform: scale(1.035);
}

.preview-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 62%, rgba(17, 17, 16, 0.52) 100%);
  opacity: 0.45;
  transition: opacity 240ms ease;
}

.project-card:hover .preview-scrim {
  opacity: 0.78;
}

.preview-overlay {
  position: absolute;
  inset: 0;
  padding: 0.85rem 0.95rem;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  pointer-events: none;
}

.preview-index {
  font-family: var(--font-mono);
  font-size: 0.76rem;
  font-weight: 700;
  color: #ffffff;
  padding: 0.24rem 0.52rem;
  border-radius: 4px;
  background-color: rgba(17, 17, 16, 0.76);
}

.preview-open-badge {
  padding: 0.4rem 0.78rem;
  border-radius: 6px;
  background-color: #ffffff;
  color: var(--ink-primary);
  font-size: 0.75rem;
  font-weight: 700;
  opacity: 0;
  transform: translateY(8px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.22);
  transition:
    opacity 220ms ease,
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.project-card:hover .preview-open-badge {
  opacity: 1;
  transform: translateY(0);
}

.card-body {
  padding: 1.25rem 1.35rem 1.4rem;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.45rem;
}

.card-category {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--card-accent);
  letter-spacing: 0.01em;
}

.card-year {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--ink-muted);
}

.card-title {
  font-family: var(--font-heading);
  font-size: clamp(1.25rem, 1.8vw, 1.46rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--ink-primary);
}

.card-summary {
  margin-top: 0.45rem;
  font-size: 0.9rem;
  line-height: 1.6;
  color: var(--ink-secondary);
  flex: 1;
}

.card-footer {
  margin-top: 1.1rem;
  padding-top: 0.9rem;
  border-top: 1px solid var(--line-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.card-tags-line {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--ink-muted);
}

.card-link {
  flex-shrink: 0;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--ink-primary);
  text-decoration: none;
  transition: color 180ms ease;
}

.card-link:hover {
  color: var(--accent-red);
}
</style>
