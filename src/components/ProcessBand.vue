<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROCESS_PILLARS, PROFILE } from '@/data/portfolio'

gsap.registerPlugin(ScrollTrigger)

const bandRef = ref<HTMLElement | null>(null)
const watermarkRef = ref<HTMLDivElement | null>(null)

const HIGHLIGHT_WORDS = new Set(['identidade', 'própria.', 'design', 'autenticidade'])

const manifestoWords = computed(() =>
  PROFILE.manifesto.split(' ').map((word, index) => ({
    id: `${index}-${word}`,
    word,
    isAccent: HIGHLIGHT_WORDS.has(word.toLowerCase()),
  })),
)

let ctx: gsap.Context | null = null

onMounted(() => {
  ctx = gsap.context(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    if (prefersReduced) {
      gsap.set('.manifesto-word', { opacity: 1 })
      return
    }

    // Marca d'água tipográfica correndo suavemente com o scroll
    if (watermarkRef.value) {
      gsap.fromTo(
        watermarkRef.value,
        { xPercent: 8 },
        {
          xPercent: -16,
          ease: 'none',
          scrollTrigger: {
            trigger: bandRef.value,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        },
      )
    }

    // Manifesto acendendo palavra por palavra conforme o usuário rola a página!
    gsap.fromTo(
      '.manifesto-word',
      { opacity: 0.22 },
      {
        opacity: 1,
        stagger: 0.06,
        ease: 'none',
        scrollTrigger: {
          trigger: '.manifesto-block',
          start: 'top 78%',
          end: 'bottom 48%',
          scrub: 0.5,
        },
      },
    )

    gsap.from('.pillar-card', {
      y: 34,
      opacity: 0,
      clipPath: 'inset(12% 0% 0% 0%)',
      duration: 0.85,
      stagger: 0.14,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: '.pillars-grid',
        start: 'top 84%',
        once: true,
      },
    })
  }, bandRef.value ?? undefined)
})

onBeforeUnmount(() => {
  ctx?.revert()
})
</script>

<template>
  <section ref="bandRef" class="process-band" aria-label="Design autêntico e processo">
    <div ref="watermarkRef" class="process-watermark" aria-hidden="true">
      DESIGN AUTÊNTICO · PERSONALIDADE · FULL STACK ·
    </div>

    <div class="process-container">
      <!-- Manifesto cinético palavra por palavra -->
      <div class="manifesto-block">
        <p class="manifesto-text">
          <span
            v-for="item in manifestoWords"
            :key="item.id"
            class="manifesto-word"
            :class="{ 'is-accent': item.isAccent }"
          >
            {{ item.word }}&nbsp;
          </span>
        </p>
      </div>

      <div class="band-divider" aria-hidden="true" />

      <div class="process-head">
        <h2 class="process-title">Como eu trabalho</h2>
        <p class="process-lead">
          Cada projeto une identidade visual marcante com decisões técnicas pensadas para escalar
          sem dor de cabeça.
        </p>
      </div>

      <div class="pillars-grid">
        <article v-for="pillar in PROCESS_PILLARS" :key="pillar.code" class="pillar-card">
          <div class="pillar-top">
            <span class="pillar-code">{{ pillar.code }}</span>
            <span class="pillar-bar" aria-hidden="true" />
          </div>
          <h3 class="pillar-title">{{ pillar.title }}</h3>
          <p class="pillar-desc">{{ pillar.description }}</p>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.process-band {
  position: relative;
  overflow: hidden;
  background-color: #111110;
  color: #f7f6f2;
  padding: clamp(4.5rem, 8vw, 7.5rem) 0;
}

.process-watermark {
  position: absolute;
  top: 8%;
  left: -10%;
  white-space: nowrap;
  font-family: var(--font-heading);
  font-size: clamp(4.5rem, 11vw, 9.5rem);
  font-weight: 800;
  letter-spacing: -0.04em;
  color: rgba(247, 246, 242, 0.032);
  pointer-events: none;
  user-select: none;
  will-change: transform;
}

.process-container {
  position: relative;
  z-index: 1;
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 clamp(1.1rem, 3vw, 2.5rem);
}

.manifesto-block {
  max-width: 1040px;
}

.manifesto-text {
  font-family: var(--font-heading);
  font-size: clamp(1.75rem, 3.8vw, 3.35rem);
  font-weight: 700;
  line-height: 1.18;
  letter-spacing: -0.035em;
  color: #f7f6f2;
}

.manifesto-word {
  display: inline-block;
  will-change: opacity;
}

.manifesto-word.is-accent {
  color: #ff4d5a;
}

.band-divider {
  width: 100%;
  height: 1px;
  background-color: rgba(247, 246, 242, 0.14);
  margin: clamp(2.8rem, 5vw, 4.4rem) 0;
}

.process-head {
  max-width: 640px;
  margin-bottom: clamp(2rem, 3.8vw, 3rem);
}

.process-title {
  font-family: var(--font-heading);
  font-size: clamp(1.8rem, 3.2vw, 2.55rem);
  font-weight: 800;
  line-height: 1.06;
  letter-spacing: -0.035em;
  color: #ffffff;
}

.process-lead {
  margin-top: 0.75rem;
  font-size: 0.98rem;
  line-height: 1.66;
  color: rgba(247, 246, 242, 0.68);
}

.pillars-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
}

@media (min-width: 860px) {
  .pillars-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.5rem;
  }
}

.pillar-card {
  padding: clamp(1.45rem, 2.5vw, 2rem);
  border-radius: 10px;
  border: 1px solid rgba(247, 246, 242, 0.12);
  background-color: rgba(255, 255, 255, 0.03);
  transition:
    border-color 220ms ease,
    background-color 220ms ease,
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.pillar-card:hover {
  border-color: rgba(230, 0, 18, 0.55);
  background-color: rgba(255, 255, 255, 0.055);
  transform: translateY(-4px);
}

.pillar-top {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  margin-bottom: 1.2rem;
}

.pillar-code {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  font-weight: 600;
  color: #ff4d5a;
}

.pillar-bar {
  flex: 1;
  height: 1px;
  background-color: rgba(247, 246, 242, 0.14);
}

.pillar-title {
  font-family: var(--font-heading);
  font-size: 1.28rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: #ffffff;
}

.pillar-desc {
  margin-top: 0.65rem;
  font-size: 0.92rem;
  line-height: 1.66;
  color: rgba(247, 246, 242, 0.72);
}
</style>
