<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import gsap from 'gsap'
import lucasPortrait from '@/assets/lucas-pivovar.jpg'
import ExperienceSection from '@/components/ExperienceSection.vue'
import ProcessBand from '@/components/ProcessBand.vue'
import { ENGINEERING_NOTES, PROFILE } from '@/data/portfolio'

const pageRef = ref<HTMLElement | null>(null)
let ctx: gsap.Context | null = null

onMounted(() => {
  ctx = gsap.context(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    if (prefersReduced) return

    gsap.from('.about-reveal', {
      y: 28,
      opacity: 0,
      duration: 0.78,
      stagger: 0.08,
      ease: 'power3.out',
    })
  }, pageRef.value ?? undefined)
})

onBeforeUnmount(() => {
  ctx?.revert()
})
</script>

<template>
  <main ref="pageRef" class="about-page">
    <!-- Cabeçalho editorial da página Sobre -->
    <section class="about-hero">
      <div class="about-container">
        <div class="about-hero-grid">
          <div class="about-intro">
            <h1 class="page-title about-reveal">
              Sobre <span class="accent">Lucas Pivovar</span>.
            </h1>

            <p class="page-lead about-reveal">
              Sou desenvolvedor Full Stack em Curitiba, focado em construir aplicações web de ponta
              a ponta com <strong>Vue.js, TypeScript, Node.js (NestJS)</strong> e
              <strong>Laravel</strong>.
            </p>

            <p class="page-body about-reveal">
              Tenho 3 anos de experiência prática e mais de 50 sites construídos. Gosto de trabalhar
              em projetos com design autêntico e personalidade própria, cuidando tanto do acabamento
              visual no navegador quanto da arquitetura, segurança e performance no back-end.
            </p>

            <div class="about-stats about-reveal">
              <div class="stat-box">
                <span class="stat-num">+50</span>
                <span class="stat-label">Sites construídos</span>
              </div>
              <div class="stat-box">
                <span class="stat-num">3 anos</span>
                <span class="stat-label">Experiência prática</span>
              </div>
              <div class="stat-box">
                <span class="stat-num">PUCPR</span>
                <span class="stat-label">ADS &amp; Técnico em DS</span>
              </div>
            </div>

            <div class="about-actions about-reveal">
              <RouterLink to="/projetos" class="btn-primary">Ver projetos</RouterLink>
              <RouterLink to="/contato" class="btn-outline">Entrar em contato</RouterLink>
            </div>
          </div>

          <div class="about-photo-col about-reveal">
            <div class="organic-wrap">
              <div class="organic-bg" aria-hidden="true" />
              <div class="organic-photo">
                <img
                  :src="lucasPortrait"
                  alt="Retrato de Lucas Pivovar"
                  width="460"
                  height="460"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Trajetória, stack técnica e recomendação -->
    <ExperienceSection />

    <!-- Manifesto e forma de trabalho -->
    <ProcessBand />

    <!-- Artigos publicados -->
    <section class="about-articles">
      <div class="about-container">
        <div class="articles-head">
          <h2 class="section-heading">Artigos publicados</h2>
          <p class="section-sub">
            Textos sobre APIs, segurança, LGPD e decisões de engenharia no dia a dia.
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
            <h3 class="article-title">{{ note.title }}</h3>
            <p class="article-takeaway">{{ note.takeaway }}</p>
          </a>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.about-page {
  padding-top: 74px;
  background-color: var(--bg-paper);
}

.about-container {
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 clamp(1.1rem, 3vw, 2.5rem);
}

.about-hero {
  padding: clamp(3rem, 6vw, 5.5rem) 0 clamp(3rem, 5vw, 4.5rem);
  border-bottom: 1px solid var(--line-subtle);
}

.about-hero-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: clamp(2.4rem, 5vw, 4.5rem);
  align-items: center;
}

@media (min-width: 960px) {
  .about-hero-grid {
    grid-template-columns: minmax(0, 1.15fr) minmax(340px, 0.85fr);
  }
}

.page-title {
  font-family: var(--font-heading);
  font-size: clamp(2.15rem, 4.3vw, 3.75rem);
  font-weight: 800;
  line-height: 1.04;
  letter-spacing: -0.038em;
  color: var(--ink-primary);
  text-wrap: balance;
}

.accent {
  color: var(--accent-red);
}

.page-lead {
  margin-top: 1.4rem;
  font-size: clamp(1.02rem, 1.45vw, 1.16rem);
  line-height: 1.68;
  color: var(--ink-primary);
  max-width: 620px;
}

.page-lead strong {
  font-weight: 700;
}

.page-body {
  margin-top: 1rem;
  font-size: 0.98rem;
  line-height: 1.72;
  color: var(--ink-secondary);
  max-width: 620px;
}

.about-stats {
  margin-top: 2rem;
  padding-top: 1.4rem;
  border-top: 1px solid var(--line-subtle);
  display: grid;
  grid-template-columns: repeat(3, minmax(0, auto));
  gap: 1rem 2rem;
  max-width: 520px;
}

@media (max-width: 520px) {
  .about-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.stat-box {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.stat-num {
  font-family: var(--font-heading);
  font-size: 1.4rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--ink-primary);
}

.stat-label {
  font-size: 0.82rem;
  color: var(--ink-muted);
}

.about-actions {
  margin-top: 2rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
}

.btn-primary,
.btn-outline {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.9rem 1.55rem;
  border-radius: 8px;
  font-size: 0.92rem;
  font-weight: 600;
  text-decoration: none;
  transition:
    background-color 200ms ease,
    border-color 200ms ease,
    transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.btn-primary {
  background-color: var(--ink-primary);
  color: #ffffff;
}

.btn-primary:hover {
  background-color: var(--accent-red);
  transform: translateY(-2px);
}

.btn-outline {
  background-color: var(--bg-surface);
  color: var(--ink-primary);
  border: 1px solid var(--line-strong);
}

.btn-outline:hover {
  border-color: var(--ink-primary);
  transform: translateY(-2px);
}

.about-photo-col {
  display: flex;
  justify-content: center;
}

.organic-wrap {
  position: relative;
  width: min(88vw, 440px);
  aspect-ratio: 1 / 1.04;
  display: grid;
  place-items: center;
}

.organic-bg {
  position: absolute;
  inset: 4% 0 -2% 6%;
  background: radial-gradient(circle at 35% 30%, rgba(230, 0, 18, 0.13), rgba(17, 17, 16, 0.04) 75%);
  border-radius: 56% 44% 46% 54% / 44% 52% 48% 56%;
}

.organic-photo {
  position: relative;
  width: 92%;
  height: 92%;
  overflow: hidden;
  border-radius: 50% 50% 48% 52% / 44% 48% 52% 56%;
  box-shadow: 0 24px 54px rgba(17, 17, 16, 0.11);
}

.organic-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
}

.about-articles {
  padding: clamp(4rem, 7vw, 6rem) 0;
  background-color: var(--bg-surface);
}

.articles-head {
  max-width: 620px;
  margin-bottom: 2rem;
}

.section-heading {
  font-family: var(--font-heading);
  font-size: clamp(1.8rem, 3.2vw, 2.5rem);
  font-weight: 800;
  letter-spacing: -0.035em;
  color: var(--ink-primary);
}

.section-sub {
  margin-top: 0.55rem;
  font-size: 0.96rem;
  line-height: 1.65;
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
}

.article-takeaway {
  font-size: 0.88rem;
  line-height: 1.6;
  color: var(--ink-secondary);
}
</style>
