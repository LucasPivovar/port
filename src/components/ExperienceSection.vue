<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROFILE, RECOMMENDATION, STACK_GROUPS, TIMELINE } from '@/data/portfolio'

gsap.registerPlugin(ScrollTrigger)

const sectionRef = ref<HTMLElement | null>(null)
const spineFillRef = ref<HTMLDivElement | null>(null)
const activeStackId = ref<(typeof STACK_GROUPS)[number]['id']>('frontend')

let ctx: gsap.Context | null = null

const activeStack = computed(
  () => STACK_GROUPS.find((g) => g.id === activeStackId.value) ?? STACK_GROUPS[0],
)

async function selectStack(id: (typeof STACK_GROUPS)[number]['id']) {
  if (activeStackId.value === id) return
  activeStackId.value = id
  await nextTick()

  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  if (prefersReduced || !sectionRef.value) return

  gsap.fromTo(
    sectionRef.value.querySelectorAll('.stack-item'),
    { y: 10, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.34,
      stagger: 0.028,
      ease: 'power3.out',
      overwrite: true,
    },
  )
}

onMounted(() => {
  ctx = gsap.context(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    if (prefersReduced) return

    if (spineFillRef.value) {
      gsap.to(spineFillRef.value, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.timeline-list',
          start: 'top 72%',
          end: 'bottom 68%',
          scrub: 0.6,
        },
      })
    }

    gsap.utils.toArray<HTMLElement>('.timeline-card').forEach((card) => {
      gsap.from(card, {
        y: 28,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 84%',
          once: true,
        },
      })

      const node = card.querySelector<HTMLElement>('.timeline-node')
      if (node) {
        gsap.to(node, {
          backgroundColor: '#e60012',
          scale: 1.2,
          duration: 0.3,
          ease: 'back.out(2)',
          scrollTrigger: {
            trigger: card,
            start: 'top 68%',
            toggleActions: 'play none none reverse',
          },
        })
      }
    })

    gsap.from('.quote-block', {
      y: 28,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.quote-block',
        start: 'top 85%',
        once: true,
      },
    })
  }, sectionRef.value ?? undefined)
})

onBeforeUnmount(() => {
  ctx?.revert()
})
</script>

<template>
  <section id="sobre" ref="sectionRef" class="experience-section">
    <div class="exp-container">
      <div class="exp-grid">
        <!-- Coluna esquerda fixa: Sobre + Stack em abas limpas (sem pills) -->
        <div class="exp-sticky">
          <h2 class="section-title">
            Código limpo,<br />
            <span class="title-muted">entrega previsível.</span>
          </h2>

          <p class="bio-paragraph">{{ PROFILE.bioLead }}</p>
          <p class="bio-paragraph muted">{{ PROFILE.bioSecondary }}</p>

          <div class="stack-box">
            <div class="stack-tabs" role="tablist" aria-label="Categorias de tecnologias">
              <button
                v-for="group in STACK_GROUPS"
                :key="group.id"
                type="button"
                role="tab"
                :aria-selected="activeStackId === group.id"
                class="stack-tab"
                :class="{ 'is-active': activeStackId === group.id }"
                @click="selectStack(group.id)"
              >
                {{ group.label }}
              </button>
            </div>

            <ul class="stack-grid" role="tabpanel">
              <li v-for="skill in activeStack.items" :key="skill" class="stack-item">
                <span class="stack-bullet" aria-hidden="true" />
                <span>{{ skill }}</span>
              </li>
            </ul>
          </div>
        </div>

        <!-- Coluna direita: Timeline desenhada pelo scroll -->
        <div class="timeline-col">
          <div class="timeline-list">
            <div class="timeline-spine" aria-hidden="true">
              <div ref="spineFillRef" class="timeline-spine-fill" />
            </div>

            <article v-for="entry in TIMELINE" :key="entry.id" class="timeline-card">
              <span class="timeline-node" aria-hidden="true" />
              <div class="timeline-meta">
                <span class="timeline-period">{{ entry.period }}</span>
                <span class="timeline-type">{{ entry.type }}</span>
              </div>
              <h3 class="timeline-role">{{ entry.role }}</h3>
              <p class="timeline-org">{{ entry.org }}</p>
              <p class="timeline-desc">{{ entry.description }}</p>

              <p class="timeline-skills-line">{{ entry.skills.join(' · ') }}</p>
            </article>
          </div>

          <!-- Recomendação real do LinkedIn -->
          <blockquote class="quote-block">
            <span class="quote-mark" aria-hidden="true">“</span>
            <p class="quote-text">{{ RECOMMENDATION.quote }}</p>
            <footer class="quote-footer">
              <strong>{{ RECOMMENDATION.author }}</strong>
              <span>{{ RECOMMENDATION.role }} · {{ RECOMMENDATION.date }}</span>
            </footer>
          </blockquote>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.experience-section {
  padding: clamp(4.5rem, 8vw, 7rem) 0;
}

.exp-container {
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 clamp(1.1rem, 3vw, 2.5rem);
}

.exp-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: clamp(2.5rem, 5vw, 4.5rem);
  align-items: start;
}

@media (min-width: 960px) {
  .exp-grid {
    grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  }

  .exp-sticky {
    position: sticky;
    top: 6.5rem;
  }
}

.section-title {
  font-family: var(--font-heading);
  font-size: clamp(1.9rem, 3.2vw, 2.85rem);
  font-weight: 800;
  line-height: 1.06;
  letter-spacing: -0.038em;
  color: var(--ink-primary);
  margin-bottom: 1.4rem;
  text-wrap: balance;
}

.title-muted {
  color: var(--ink-muted);
  font-weight: 600;
}

.bio-paragraph {
  font-size: 0.98rem;
  line-height: 1.72;
  color: var(--ink-primary);
  margin-bottom: 1rem;
}

.bio-paragraph.muted {
  color: var(--ink-secondary);
}

/* Stack em abas com sublinhado limpo e lista tipográfica */
.stack-box {
  margin-top: 2rem;
  padding-top: 0.5rem;
}

.stack-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 1.4rem;
  border-bottom: 1px solid var(--line-strong);
  margin-bottom: 1.25rem;
}

.stack-tab {
  position: relative;
  padding: 0.55rem 0 0.7rem;
  border: none;
  background: transparent;
  color: var(--ink-muted);
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: color 180ms ease;
}

.stack-tab::after {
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

.stack-tab:hover {
  color: var(--ink-primary);
}

.stack-tab.is-active {
  color: var(--ink-primary);
}

.stack-tab.is-active::after {
  transform: scaleX(1);
}

.stack-grid {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem 1.25rem;
}

@media (max-width: 440px) {
  .stack-grid {
    grid-template-columns: 1fr;
  }
}

.stack-item {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--ink-primary);
}

.stack-bullet {
  width: 5px;
  height: 5px;
  background-color: var(--accent-red);
  flex-shrink: 0;
}

/* Timeline com espinha animada no scroll */
.timeline-list {
  position: relative;
  padding-left: 1.85rem;
  display: flex;
  flex-direction: column;
  gap: 1.35rem;
}

@media (max-width: 520px) {
  .timeline-list {
    padding-left: 1.45rem;
  }
}

.timeline-spine {
  position: absolute;
  top: 14px;
  bottom: 14px;
  left: 6px;
  width: 2px;
  background-color: var(--line-subtle);
}

.timeline-spine-fill {
  width: 100%;
  height: 100%;
  background-color: var(--accent-red);
  transform-origin: top center;
  transform: scaleY(0);
}

.timeline-card {
  position: relative;
  padding: clamp(1.15rem, 2.5vw, 1.55rem);
  border-radius: 10px;
  border: 1px solid var(--line-strong);
  background-color: var(--bg-surface);
}

.timeline-node {
  position: absolute;
  left: -1.85rem;
  top: 1.6rem;
  width: 14px;
  height: 14px;
  border-radius: 2px;
  background-color: var(--bg-paper);
  border: 2.5px solid var(--accent-red);
}

@media (max-width: 520px) {
  .timeline-node {
    left: -1.45rem;
    width: 12px;
    height: 12px;
  }
}

.timeline-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.45rem;
  font-family: var(--font-mono);
  font-size: 0.72rem;
}

.timeline-period {
  font-weight: 600;
  color: var(--accent-red);
}

.timeline-type {
  color: var(--ink-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.timeline-role {
  font-family: var(--font-heading);
  font-size: 1.24rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ink-primary);
}

.timeline-org {
  margin-top: 0.15rem;
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--ink-muted);
}

.timeline-desc {
  margin-top: 0.7rem;
  font-size: 0.92rem;
  line-height: 1.66;
  color: var(--ink-secondary);
}

.timeline-skills-line {
  margin-top: 0.95rem;
  padding-top: 0.8rem;
  border-top: 1px solid var(--line-subtle);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--ink-muted);
}

/* Pull-quote da recomendação */
.quote-block {
  position: relative;
  margin-top: 2rem;
  padding: 1.8rem 1.85rem 1.65rem;
  border-radius: 12px;
  border: 1px solid var(--line-strong);
  background-color: var(--bg-subtle);
}

.quote-mark {
  display: block;
  font-family: var(--font-heading);
  font-size: 3.4rem;
  font-weight: 800;
  line-height: 0.7;
  color: var(--accent-red);
  margin-bottom: 0.65rem;
}

.quote-text {
  font-family: var(--font-body);
  font-size: clamp(1rem, 1.4vw, 1.12rem);
  font-weight: 500;
  line-height: 1.7;
  color: var(--ink-primary);
}

.quote-footer {
  margin-top: 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  font-size: 0.84rem;
  color: var(--ink-secondary);
}

.quote-footer strong {
  color: var(--ink-primary);
  font-weight: 700;
}
</style>
