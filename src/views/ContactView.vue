<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import gsap from 'gsap'
import { PROFILE } from '@/data/portfolio'

const pageRef = ref<HTMLElement | null>(null)
const copiedEmail = ref(false)
const submitting = ref(false)
const feedback = ref('')

const form = reactive({
  name: '',
  contact: '',
  projectType: 'Site ou Landing Page',
  message: '',
})

const errors = reactive({
  name: '',
  message: '',
})

const PROJECT_TYPES = [
  'Site ou Landing Page',
  'Sistema Web Full Stack',
  'Vaga / Oportunidade',
  'Outro assunto',
]

let ctx: gsap.Context | null = null
let copyTimer = 0

function validate(): boolean {
  errors.name = ''
  errors.message = ''

  if (form.name.trim().length < 2) {
    errors.name = 'Informe seu nome para continuarmos.'
  }
  if (form.message.trim().length < 10) {
    errors.message = 'Escreva pelo menos alguns detalhes sobre o projeto ou oportunidade.'
  }

  return !errors.name && !errors.message
}

function buildMessageText(): string {
  const lines = [
    `Olá Lucas! Meu nome é ${form.name.trim()}.`,
    `Assunto: ${form.projectType}.`,
  ]
  if (form.contact.trim()) {
    lines.push(`Contato: ${form.contact.trim()}`)
  }
  lines.push('', form.message.trim())
  return lines.join('\n')
}

function sendViaWhatsApp() {
  if (submitting.value || !validate()) return
  submitting.value = true
  const text = encodeURIComponent(buildMessageText())
  window.open(`https://wa.me/5541988188085?text=${text}`, '_blank', 'noopener,noreferrer')
  feedback.value = 'Conversa aberta no WhatsApp com sua mensagem pronta.'
  window.setTimeout(() => {
    submitting.value = false
  }, 600)
}

function sendViaEmail() {
  if (submitting.value || !validate()) return
  submitting.value = true
  const subject = encodeURIComponent(`[Portfólio] ${form.projectType} - ${form.name.trim()}`)
  const body = encodeURIComponent(buildMessageText())
  window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`
  feedback.value = 'Cliente de e-mail aberto com sua mensagem preenchida.'
  window.setTimeout(() => {
    submitting.value = false
  }, 600)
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

    gsap.from('.contact-reveal', {
      y: 26,
      opacity: 0,
      duration: 0.78,
      stagger: 0.08,
      ease: 'power3.out',
    })
  }, pageRef.value ?? undefined)
})

onBeforeUnmount(() => {
  window.clearTimeout(copyTimer)
  ctx?.revert()
})
</script>

<template>
  <main ref="pageRef" class="contact-page">
    <section class="contact-section">
      <div class="page-container">
        <div class="header-stack">
          <h1 class="page-title contact-reveal">
            Vamos conversar sobre o seu <span class="accent">próximo projeto</span>.
          </h1>
          <p class="page-lead contact-reveal">
            Se você procura um desenvolvedor Full Stack para construir um site com personalidade,
            uma aplicação web completa ou integrar seu time, me chama pelo canal que preferir.
          </p>
        </div>

        <div class="contact-grid">
          <!-- Coluna esquerda: Formulário que abre WhatsApp ou E-mail já montado -->
          <form class="contact-form contact-reveal" novalidate @submit.prevent="sendViaWhatsApp">
            <div class="field-group">
              <label for="c-name" class="field-label">Seu nome</label>
              <input
                id="c-name"
                v-model="form.name"
                type="text"
                class="field-input"
                :class="{ 'has-error': errors.name }"
                placeholder="Como posso te chamar?"
                maxlength="80"
                required
              />
              <p v-if="errors.name" class="field-error">{{ errors.name }}</p>
            </div>

            <div class="field-row">
              <div class="field-group">
                <label for="c-contact" class="field-label">Seu e-mail ou WhatsApp (opcional)</label>
                <input
                  id="c-contact"
                  v-model="form.contact"
                  type="text"
                  class="field-input"
                  placeholder="voce@empresa.com"
                  maxlength="120"
                />
              </div>

              <div class="field-group">
                <label for="c-type" class="field-label">Assunto</label>
                <select id="c-type" v-model="form.projectType" class="field-input">
                  <option v-for="t in PROJECT_TYPES" :key="t" :value="t">{{ t }}</option>
                </select>
              </div>
            </div>

            <div class="field-group">
              <label for="c-msg" class="field-label">Mensagem</label>
              <textarea
                id="c-msg"
                v-model="form.message"
                rows="5"
                class="field-input field-textarea"
                :class="{ 'has-error': errors.message }"
                placeholder="Conte brevemente o que você precisa construir, prazo ou detalhes da vaga..."
                maxlength="1200"
                required
              />
              <p v-if="errors.message" class="field-error">{{ errors.message }}</p>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn-primary" :disabled="submitting">
                Enviar pelo WhatsApp ↗
              </button>
              <button type="button" class="btn-outline" :disabled="submitting" @click="sendViaEmail">
                Enviar por e-mail ↗
              </button>
            </div>

            <p v-if="feedback" class="form-feedback" role="status">{{ feedback }}</p>
          </form>

          <!-- Coluna direita: Canais diretos -->
          <aside class="channels-col contact-reveal">
            <a
              :href="PROFILE.whatsappUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="direct-card is-highlight"
            >
              <span class="direct-label">WHATSAPP</span>
              <strong class="direct-value">{{ PROFILE.whatsappDisplay }}</strong>
              <span class="direct-note">Resposta rápida para orçamentos e conversas ↗</span>
            </a>

            <div class="direct-card">
              <span class="direct-label">E-MAIL</span>
              <a :href="`mailto:${PROFILE.email}`" class="direct-value email-link">
                {{ PROFILE.email }}
              </a>
              <button type="button" class="inline-copy" @click="copyEmail">
                {{ copiedEmail ? 'E-mail copiado ✓' : 'Copiar endereço' }}
              </button>
            </div>

            <a
              :href="PROFILE.linkedin"
              target="_blank"
              rel="noopener noreferrer"
              class="direct-card"
            >
              <span class="direct-label">LINKEDIN</span>
              <strong class="direct-value">/in/lucaspivovar</strong>
              <span class="direct-note">Trajetória, projetos e artigos ↗</span>
            </a>

            <div class="direct-card">
              <span class="direct-label">LOCALIZAÇÃO</span>
              <strong class="direct-value">{{ PROFILE.location }}</strong>
              <span class="direct-note">Atendimento remoto para todo o Brasil e presencial em Curitiba.</span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.contact-page {
  padding-top: 74px;
  min-height: calc(100vh - 74px);
  background-color: var(--bg-paper);
}

.page-container {
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 clamp(1.1rem, 3vw, 2.5rem);
}

.contact-section {
  padding: clamp(3rem, 6vw, 5.2rem) 0 clamp(4.5rem, 8vw, 6.5rem);
}

.header-stack {
  max-width: 860px;
  margin-bottom: clamp(2.4rem, 4.5vw, 3.6rem);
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

.accent {
  color: var(--accent-red);
}

.page-lead {
  margin-top: 1.15rem;
  max-width: 640px;
  font-size: 1rem;
  line-height: 1.72;
  color: var(--ink-secondary);
}

.contact-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: clamp(2rem, 4vw, 3.5rem);
  align-items: start;
}

@media (min-width: 920px) {
  .contact-grid {
    grid-template-columns: minmax(0, 1.15fr) minmax(320px, 0.85fr);
  }
}

.contact-form {
  padding: clamp(1.4rem, 3vw, 2.25rem);
  border-radius: 12px;
  border: 1px solid var(--line-strong);
  background-color: var(--bg-surface);
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.field-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
}

@media (min-width: 600px) {
  .field-row {
    grid-template-columns: 1fr 1fr;
  }
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.field-label {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--ink-primary);
}

.field-input {
  width: 100%;
  padding: 0.82rem 0.95rem;
  border-radius: 8px;
  border: 1px solid var(--line-strong);
  background-color: var(--bg-paper);
  color: var(--ink-primary);
  font-family: var(--font-body);
  font-size: 0.94rem;
  outline: none;
  transition:
    border-color 180ms ease,
    background-color 180ms ease;
}

.field-input:focus {
  border-color: var(--ink-primary);
  background-color: #ffffff;
}

.field-input.has-error {
  border-color: var(--accent-red);
}

.field-textarea {
  resize: vertical;
  min-height: 130px;
}

.field-error {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--accent-red);
}

.form-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-top: 0.35rem;
}

.btn-primary,
.btn-outline {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.92rem 1.55rem;
  border-radius: 8px;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 200ms ease,
    border-color 200ms ease,
    transform 180ms ease;
}

.btn-primary {
  border: none;
  background-color: var(--accent-red);
  color: #ffffff;
}

.btn-primary:hover {
  background-color: #c80010;
  transform: translateY(-1px);
}

.btn-outline {
  border: 1px solid var(--line-strong);
  background-color: var(--bg-surface);
  color: var(--ink-primary);
}

.btn-outline:hover {
  border-color: var(--ink-primary);
  transform: translateY(-1px);
}

@media (max-width: 520px) {
  .btn-primary,
  .btn-outline {
    width: 100%;
  }
}

.form-feedback {
  font-size: 0.86rem;
  font-weight: 600;
  color: #15803d;
}

/* Canais diretos */
.channels-col {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.direct-card {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 1.35rem 1.45rem;
  border-radius: 10px;
  border: 1px solid var(--line-strong);
  background-color: var(--bg-surface);
  text-decoration: none;
  color: var(--ink-primary);
  transition:
    border-color 200ms ease,
    transform 200ms ease;
}

a.direct-card:hover {
  border-color: var(--ink-primary);
  transform: translateY(-2px);
}

.direct-card.is-highlight {
  background-color: #111110;
  color: #f7f6f2;
  border-color: #111110;
}

.direct-card.is-highlight .direct-note {
  color: rgba(247, 246, 242, 0.7);
}

.direct-label {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: var(--accent-red);
}

.direct-value {
  font-family: var(--font-heading);
  font-size: 1.22rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-decoration: none;
  color: inherit;
}

.email-link {
  word-break: break-word;
}

.email-link:hover {
  color: var(--accent-red);
}

.direct-note {
  font-size: 0.84rem;
  line-height: 1.5;
  color: var(--ink-secondary);
}

.inline-copy {
  align-self: flex-start;
  margin-top: 0.25rem;
  padding: 0;
  border: none;
  border-bottom: 1.5px solid var(--line-strong);
  background: transparent;
  color: var(--ink-secondary);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.inline-copy:hover {
  color: var(--accent-red);
  border-color: var(--accent-red);
}
</style>
