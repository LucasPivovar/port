<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROFILE } from '@/data/portfolio'

gsap.registerPlugin(ScrollTrigger)

const footerRef = ref<HTMLElement | null>(null)
const ctaBtnRef = ref<HTMLAnchorElement | null>(null)
const copiedEmail = ref(false)

let ctx: gsap.Context | null = null
let quickX: gsap.QuickToFunc | null = null
let quickY: gsap.QuickToFunc | null = null
let copyTimer = 0

function onCtaMove(e: MouseEvent) {
  const el = ctaBtnRef.value
  if (!el || !quickX || !quickY) return
  const rect = el.getBoundingClientRect()
  const dx = e.clientX - (rect.left + rect.width / 2)
  const dy = e.clientY - (rect.top + rect.height / 2)
  quickX(dx * 0.22)
  quickY(dy * 0.26)
}

function onCtaLeave() {
  quickX?.(0)
  quickY?.(0)
}

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(PROFILE.email)
    copiedEmail.value = true
    window.clearTimeout(copyTimer)
    copyTimer = window.setTimeout(() => {
      copiedEmail.value = false
    }, 2200)
  } catch {
    window.location.href = `mailto:${PROFILE.email}`
  }
}

onMounted(() => {
  ctx = gsap.context(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    if (prefersReduced) return

    if (ctaBtnRef.value) {
      quickX = gsap.quickTo(ctaBtnRef.value, 'x', { duration: 0.35, ease: 'power3.out' })
      quickY = gsap.quickTo(ctaBtnRef.value, 'y', { duration: 0.35, ease: 'power3.out' })
    }

    gsap.from('.footer-reveal', {
      y: 32,
      opacity: 0,
      duration: 0.85,
      stagger: 0.09,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: footerRef.value,
        start: 'top 82%',
        once: true,
      },
    })
  }, footerRef.value ?? undefined)
})

onBeforeUnmount(() => {
  window.clearTimeout(copyTimer)
  ctx?.revert()
})
</script>

<template>
  <footer id="contato" ref="footerRef" class="contact-footer">
    <div class="footer-inner">
      <div class="footer-top">
        <h2 class="footer-headline footer-reveal">
          Pronto para o próximo<br />
          <span class="headline-accent">produto em produção?</span>
        </h2>
        <p class="footer-sub footer-reveal">
          Aberto para oportunidades Full Stack e projetos sob medida, da arquitetura de APIs até a
          entrega final no navegador.
        </p>

        <div class="footer-actions footer-reveal">
          <a
            ref="ctaBtnRef"
            :href="PROFILE.whatsappUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="footer-cta"
            @mousemove="onCtaMove"
            @mouseleave="onCtaLeave"
          >
            <span>Chamar no WhatsApp</span>
            <span aria-hidden="true">↗</span>
          </a>

          <a :href="`mailto:${PROFILE.email}`" class="secondary-btn">
            Enviar e-mail ↗
          </a>

          <button type="button" class="copy-btn" @click="copyEmail">
            {{ copiedEmail ? 'E-mail copiado ✓' : 'Copiar e-mail' }}
          </button>
        </div>
      </div>

      <!-- Grade direta de canais de contato -->
      <div class="channels-grid footer-reveal">
        <a
          :href="PROFILE.whatsappUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="channel-card"
        >
          <span class="channel-label">WHATSAPP</span>
          <span class="channel-value">{{ PROFILE.whatsappDisplay }}</span>
          <span class="channel-hint">Resposta rápida ↗</span>
        </a>

        <a :href="`mailto:${PROFILE.email}`" class="channel-card">
          <span class="channel-label">E-MAIL</span>
          <span class="channel-value email-value">{{ PROFILE.email }}</span>
          <span class="channel-hint">Propostas e projetos ↗</span>
        </a>

        <a
          :href="PROFILE.linkedin"
          target="_blank"
          rel="noopener noreferrer"
          class="channel-card"
        >
          <span class="channel-label">LINKEDIN</span>
          <span class="channel-value">/in/lucaspivovar</span>
          <span class="channel-hint">Perfil e artigos ↗</span>
        </a>
      </div>

      <div class="footer-bottom">
        <div class="bottom-left">
          <span class="pixel-badge" aria-hidden="true" />
          <span>{{ PROFILE.name }} · {{ PROFILE.location }}</span>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.contact-footer {
  background-color: #111110;
  color: #f7f6f2;
  padding: clamp(4rem, 8vw, 6.8rem) 0 2.4rem;
}

.footer-inner {
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 clamp(1.1rem, 3vw, 2.5rem);
}

.footer-top {
  max-width: 900px;
}

.footer-headline {
  font-family: var(--font-heading);
  font-size: clamp(2.1rem, 4.4vw, 3.9rem);
  font-weight: 800;
  line-height: 1.04;
  letter-spacing: -0.038em;
  color: #f7f6f2;
  text-wrap: balance;
}

.headline-accent {
  color: #ff4d5a;
}

.footer-sub {
  margin-top: 1.35rem;
  max-width: 560px;
  font-size: 0.98rem;
  line-height: 1.68;
  color: rgba(247, 246, 242, 0.72);
}

.footer-actions {
  margin-top: 2rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.8rem;
}

.footer-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  padding: 0.95rem 1.7rem;
  border-radius: 8px;
  background-color: var(--accent-red);
  color: #ffffff;
  text-decoration: none;
  font-size: 0.94rem;
  font-weight: 700;
  will-change: transform;
  transition: background-color 200ms ease;
}

.footer-cta:hover {
  background-color: #ff1e30;
}

.secondary-btn,
.copy-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.93rem 1.4rem;
  border-radius: 8px;
  border: 1px solid rgba(247, 246, 242, 0.22);
  background-color: transparent;
  color: #f7f6f2;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    border-color 180ms ease,
    background-color 180ms ease;
}

.secondary-btn:hover,
.copy-btn:hover {
  border-color: #f7f6f2;
  background-color: rgba(247, 246, 242, 0.08);
}

@media (max-width: 520px) {
  .footer-cta,
  .secondary-btn,
  .copy-btn {
    width: 100%;
  }
}

/* Canais diretos */
.channels-grid {
  margin-top: clamp(2.8rem, 5vw, 4rem);
  display: grid;
  grid-template-columns: 1fr;
  border-top: 1px solid rgba(247, 246, 242, 0.14);
  border-left: 1px solid rgba(247, 246, 242, 0.14);
}

@media (min-width: 820px) {
  .channels-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.channel-card {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 1.45rem 1.5rem;
  border-right: 1px solid rgba(247, 246, 242, 0.14);
  border-bottom: 1px solid rgba(247, 246, 242, 0.14);
  text-decoration: none;
  color: #f7f6f2;
  transition: background-color 200ms ease;
}

.channel-card:hover {
  background-color: rgba(255, 255, 255, 0.045);
}

.channel-label {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: #ff4d5a;
}

.channel-value {
  font-family: var(--font-heading);
  font-size: clamp(1.05rem, 1.6vw, 1.25rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #ffffff;
}

.email-value {
  word-break: break-word;
}

.channel-hint {
  font-size: 0.8rem;
  color: rgba(247, 246, 242, 0.55);
}

.footer-bottom {
  margin-top: 2.2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: rgba(247, 246, 242, 0.58);
}

.bottom-left {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
}

.pixel-badge {
  width: 9px;
  height: 9px;
  background-color: var(--accent-red);
}
</style>
