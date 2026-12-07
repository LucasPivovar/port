<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import lucasPortrait from '@/assets/lucas-pivovar.jpg'
import { MARQUEE_ITEMS, PROFILE } from '@/data/portfolio'

gsap.registerPlugin(ScrollTrigger)

const props = defineProps<{
  revealed?: boolean
}>()

const heroRef = ref<HTMLElement | null>(null)
const portraitWrapRef = ref<HTMLDivElement | null>(null)
const portraitBlobRef = ref<HTMLDivElement | null>(null)
const portraitImgRef = ref<HTMLImageElement | null>(null)
const backdropShapeRef = ref<HTMLDivElement | null>(null)
const primaryBtnRef = ref<HTMLAnchorElement | null>(null)
const marqueeTrackRef = ref<HTMLDivElement | null>(null)

let ctx: gsap.Context | null = null
let hasEntered = false
let quickBlobX: gsap.QuickToFunc | null = null
let quickBlobY: gsap.QuickToFunc | null = null
let quickImgX: gsap.QuickToFunc | null = null
let quickImgY: gsap.QuickToFunc | null = null
let quickBackX: gsap.QuickToFunc | null = null
let quickBackY: gsap.QuickToFunc | null = null
let quickBtnX: gsap.QuickToFunc | null = null
let quickBtnY: gsap.QuickToFunc | null = null
let marqueeTween: gsap.core.Tween | null = null

function playEntrance() {
  if (hasEntered || !heroRef.value) return
  hasEntered = true

  const mm = gsap.matchMedia()
  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set('.hero-reveal-line, .hero-fade, .portrait-organic', {
      yPercent: 0,
      y: 0,
      opacity: 1,
      scale: 1,
    })
  })

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })

    tl.to('.hero-reveal-line', {
      yPercent: 0,
      duration: 0.92,
      stagger: 0.09,
    })
      .to(
        '.hero-fade',
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.08,
        },
        '-=0.55',
      )
      .to(
        '.portrait-organic',
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 1.05,
          ease: 'expo.out',
        },
        '-=0.82',
      )
  })
}

function onPortraitMove(e: MouseEvent) {
  const wrap = portraitWrapRef.value
  if (!wrap) return
  const rect = wrap.getBoundingClientRect()
  const relX = (e.clientX - rect.left) / rect.width - 0.5
  const relY = (e.clientY - rect.top) / rect.height - 0.5

  quickBlobX?.(relX * 14)
  quickBlobY?.(relY * 12)
  quickImgX?.(-relX * 12)
  quickImgY?.(-relY * 10)
  quickBackX?.(-relX * 18)
  quickBackY?.(-relY * 16)
}

function onPortraitLeave() {
  quickBlobX?.(0)
  quickBlobY?.(0)
  quickImgX?.(0)
  quickImgY?.(0)
  quickBackX?.(0)
  quickBackY?.(0)
}

function onPrimaryMove(e: MouseEvent) {
  const el = primaryBtnRef.value
  if (!el || !quickBtnX || !quickBtnY) return
  const rect = el.getBoundingClientRect()
  const dx = e.clientX - (rect.left + rect.width / 2)
  const dy = e.clientY - (rect.top + rect.height / 2)
  quickBtnX(dx * 0.22)
  quickBtnY(dy * 0.26)
}

function onPrimaryLeave() {
  quickBtnX?.(0)
  quickBtnY?.(0)
}

onMounted(() => {
  ctx = gsap.context(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

    if (!prefersReduced) {
      gsap.set('.hero-reveal-line', { yPercent: 115 })
      gsap.set('.hero-fade', { y: 22, opacity: 0 })
      gsap.set('.portrait-organic', {
        scale: 0.9,
        y: 28,
        opacity: 0,
      })

      if (portraitBlobRef.value) {
        quickBlobX = gsap.quickTo(portraitBlobRef.value, 'x', { duration: 0.5, ease: 'power3.out' })
        quickBlobY = gsap.quickTo(portraitBlobRef.value, 'y', { duration: 0.5, ease: 'power3.out' })
      }
      if (portraitImgRef.value) {
        quickImgX = gsap.quickTo(portraitImgRef.value, 'x', { duration: 0.55, ease: 'power3.out' })
        quickImgY = gsap.quickTo(portraitImgRef.value, 'y', { duration: 0.55, ease: 'power3.out' })
      }
      if (backdropShapeRef.value) {
        quickBackX = gsap.quickTo(backdropShapeRef.value, 'x', { duration: 0.65, ease: 'power3.out' })
        quickBackY = gsap.quickTo(backdropShapeRef.value, 'y', { duration: 0.65, ease: 'power3.out' })
      }
      if (primaryBtnRef.value) {
        quickBtnX = gsap.quickTo(primaryBtnRef.value, 'x', { duration: 0.35, ease: 'power3.out' })
        quickBtnY = gsap.quickTo(primaryBtnRef.value, 'y', { duration: 0.35, ease: 'power3.out' })
      }

      const mm = gsap.matchMedia()
      mm.add('(min-width: 980px)', () => {
        gsap.to('.hero-visual', {
          y: -48,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.value,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })

        gsap.to('.hero-copy', {
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.value,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
      })

      if (marqueeTrackRef.value) {
        marqueeTween = gsap.to(marqueeTrackRef.value, {
          xPercent: -50,
          duration: 26,
          ease: 'none',
          repeat: -1,
        })

        ScrollTrigger.create({
          trigger: heroRef.value,
          start: 'top top',
          end: 'bottom top',
          onUpdate(self) {
            if (!marqueeTween) return
            const boost = 1 + Math.min(3.2, Math.abs(self.getVelocity()) / 750)
            gsap.to(marqueeTween, { timeScale: boost, duration: 0.2, overwrite: true })
            gsap.to(marqueeTween, { timeScale: 1, duration: 0.85, delay: 0.15, overwrite: 'auto' })
          },
        })
      }
    }
  }, heroRef.value ?? undefined)

  if (props.revealed) {
    playEntrance()
  }
})

watch(
  () => props.revealed,
  (val) => {
    if (val) {
      playEntrance()
    }
  },
)

onBeforeUnmount(() => {
  ctx?.revert()
})
</script>

<template>
  <section id="topo" ref="heroRef" class="hero-section">
    <div class="hero-grid-bg" aria-hidden="true" />
    <div class="hero-glow" aria-hidden="true" />

    <div class="hero-container">
      <div class="hero-layout">
        <div class="hero-copy">
          <h1 class="hero-headline">
            <span class="line-mask">
              <span class="hero-reveal-line">Design autêntico,</span>
            </span>
            <span class="line-mask">
              <span class="hero-reveal-line">
                engenharia <span class="accent-word">ponta a ponta</span>.
              </span>
            </span>
          </h1>

          <p class="hero-lead hero-fade">
            Sou <strong>{{ PROFILE.name }}</strong>, desenvolvedor Full Stack focado em
            <strong>Vue.js, TypeScript, Node.js (NestJS)</strong> e <strong>Laravel</strong>.
            Gosto de fugir do genérico e construir sites e sistemas com personalidade própria,
            interfaces fluidas e back-end sólido em produção.
          </p>

          <div class="hero-actions hero-fade">
            <a
              ref="primaryBtnRef"
              href="#projetos"
              class="btn-primary"
              @mousemove="onPrimaryMove"
              @mouseleave="onPrimaryLeave"
            >
              <span>Explorar projetos</span>
              <span class="btn-arrow" aria-hidden="true">↓</span>
            </a>

            <a
              :href="PROFILE.whatsappUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-outline"
            >
              <span>WhatsApp</span>
              <span aria-hidden="true">↗</span>
            </a>

            <a :href="`mailto:${PROFILE.email}`" class="btn-text-link">
              E-mail ↗
            </a>
          </div>

          <div class="hero-metrics hero-fade">
            <div class="metric-item">
              <span class="metric-value">+50</span>
              <span class="metric-label">Sites construídos</span>
            </div>
            <div class="metric-item">
              <span class="metric-value">3 anos</span>
              <span class="metric-label">Experiência</span>
            </div>
            <div class="metric-item">
              <span class="metric-value">PUCPR</span>
              <span class="metric-label">ADS &amp; Técnico em DS</span>
            </div>
          </div>
        </div>

        <!-- Foto solta em silhueta orgânica fluida (sem card nem borda dura) -->
        <div class="hero-visual">
          <div
            ref="portraitWrapRef"
            class="portrait-organic"
            @mousemove="onPortraitMove"
            @mouseleave="onPortraitLeave"
          >
            <div ref="backdropShapeRef" class="organic-backdrop" aria-hidden="true" />

            <div ref="portraitBlobRef" class="organic-frame">
              <img
                ref="portraitImgRef"
                :src="lucasPortrait"
                alt="Retrato de Lucas Pivovar, Desenvolvedor Full Stack"
                class="portrait-img"
                width="420"
                height="420"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="marquee-band" aria-hidden="true">
      <div ref="marqueeTrackRef" class="marquee-track">
        <div v-for="copy in 2" :key="copy" class="marquee-group">
          <span v-for="item in MARQUEE_ITEMS" :key="`${copy}-${item}`" class="marquee-item">
            <span>{{ item }}</span>
            <span class="marquee-sep" />
          </span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-section {
  position: relative;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-top: 4.8rem;
  overflow: hidden;
  background-color: var(--bg-paper);
}

.hero-grid-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(17, 17, 16, 0.038) 1px, transparent 1px),
    linear-gradient(90deg, rgba(17, 17, 16, 0.038) 1px, transparent 1px);
  background-size: 72px 72px;
  mask-image: radial-gradient(ellipse 78% 68% at 50% 40%, black 25%, transparent 100%);
}

.hero-glow {
  position: absolute;
  top: -140px;
  right: -80px;
  width: 540px;
  height: 540px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(230, 0, 18, 0.06), transparent 68%);
  pointer-events: none;
}

.hero-container {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1320px;
  margin: auto;
  padding: clamp(1.8rem, 4vw, 3.6rem) clamp(1.1rem, 3vw, 2.5rem) clamp(2.4rem, 4.5vw, 3.8rem);
}

.hero-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: clamp(2.4rem, 5vw, 4.5rem);
  align-items: center;
}

@media (min-width: 980px) {
  .hero-layout {
    grid-template-columns: minmax(0, 1.18fr) minmax(360px, 0.88fr);
  }
}

.hero-headline {
  font-family: var(--font-heading);
  font-size: clamp(2.2rem, 4.4vw, 4.25rem);
  font-weight: 800;
  line-height: 1.04;
  letter-spacing: -0.038em;
  color: var(--ink-primary);
  text-wrap: balance;
}

.line-mask {
  display: block;
  overflow: hidden;
  padding-bottom: 0.06em;
}

.hero-reveal-line {
  display: inline-block;
  will-change: transform;
}

.accent-word {
  color: var(--accent-red);
}

@media (min-width: 480px) {
  .accent-word {
    white-space: nowrap;
  }
}

.hero-lead {
  margin-top: 1.55rem;
  max-width: 610px;
  font-size: clamp(1.02rem, 1.4vw, 1.16rem);
  line-height: 1.72;
  color: var(--ink-secondary);
}

.hero-lead strong {
  color: var(--ink-primary);
  font-weight: 700;
}

.hero-actions {
  margin-top: 2rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.8rem 1rem;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.7rem;
  padding: 0.92rem 1.6rem;
  border-radius: 8px;
  background-color: var(--ink-primary);
  color: #ffffff;
  text-decoration: none;
  font-size: 0.92rem;
  font-weight: 600;
  will-change: transform;
  transition: background-color 220ms ease;
}

.btn-primary:hover {
  background-color: var(--accent-red);
}

.btn-arrow {
  display: inline-grid;
  place-items: center;
  font-size: 0.95rem;
  transition: transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.btn-primary:hover .btn-arrow {
  transform: translateY(3px);
}

.btn-outline {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.9rem 1.35rem;
  border-radius: 8px;
  border: 1px solid var(--line-strong);
  background-color: var(--bg-surface);
  color: var(--ink-primary);
  text-decoration: none;
  font-size: 0.92rem;
  font-weight: 600;
  transition:
    border-color 200ms ease,
    transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.btn-outline:hover {
  border-color: var(--ink-primary);
  transform: translateY(-2px);
}

.btn-text-link {
  padding: 0.4rem 0.25rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--ink-secondary);
  text-decoration: none;
  border-bottom: 1.5px solid var(--line-strong);
  transition:
    color 180ms ease,
    border-color 180ms ease;
}

.btn-text-link:hover {
  color: var(--accent-red);
  border-color: var(--accent-red);
}

@media (max-width: 480px) {
  .btn-primary,
  .btn-outline {
    flex: 1 1 140px;
  }
}

.hero-metrics {
  margin-top: 2.4rem;
  padding-top: 1.4rem;
  border-top: 1px solid var(--line-subtle);
  display: grid;
  grid-template-columns: repeat(3, minmax(0, auto));
  gap: 1rem 2rem;
  max-width: 520px;
}

@media (max-width: 520px) {
  .hero-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.metric-item {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.metric-value {
  font-family: var(--font-heading);
  font-size: clamp(1.15rem, 1.9vw, 1.45rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--ink-primary);
}

.metric-label {
  font-size: 0.82rem;
  color: var(--ink-muted);
}

/* Foto solta em forma orgânica fluida (sem card retangular) */
.hero-visual {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

.portrait-organic {
  position: relative;
  width: min(90vw, 490px);
  aspect-ratio: 1 / 1.04;
  display: grid;
  place-items: center;
  will-change: transform, opacity;
}

.organic-backdrop {
  position: absolute;
  inset: 4% 2% -2% 6%;
  background: radial-gradient(circle at 35% 30%, rgba(230, 0, 18, 0.14), rgba(20, 20, 19, 0.05) 75%);
  border-radius: 58% 42% 44% 56% / 44% 54% 46% 56%;
  animation: organic-morph 13s ease-in-out infinite alternate-reverse;
  will-change: transform;
  pointer-events: none;
}

.organic-frame {
  position: relative;
  width: 92%;
  height: 92%;
  overflow: hidden;
  border-radius: 54% 46% 49% 51% / 43% 49% 51% 57%;
  animation: organic-morph 10s ease-in-out infinite alternate;
  box-shadow: 0 28px 60px rgba(17, 17, 16, 0.11);
  background-color: #efefef;
  will-change: transform;
}

@keyframes organic-morph {
  0% {
    border-radius: 54% 46% 49% 51% / 43% 49% 51% 57%;
  }
  50% {
    border-radius: 45% 55% 56% 44% / 52% 43% 57% 48%;
  }
  100% {
    border-radius: 58% 42% 45% 55% / 48% 55% 45% 52%;
  }
}

.portrait-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
  transform: scale(1.04);
  will-change: transform;
}

/* Marquee inferior */
.marquee-band {
  width: 100%;
  background-color: var(--ink-primary);
  color: var(--bg-paper);
  padding: 0.9rem 0;
  overflow: hidden;
}

.marquee-track {
  display: flex;
  width: max-content;
  will-change: transform;
}

.marquee-group {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.marquee-item {
  display: inline-flex;
  align-items: center;
  gap: 1.5rem;
  padding-right: 1.5rem;
  font-family: var(--font-heading);
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.marquee-sep {
  width: 6px;
  height: 6px;
  background-color: var(--accent-red);
  transform: rotate(45deg);
}
</style>
