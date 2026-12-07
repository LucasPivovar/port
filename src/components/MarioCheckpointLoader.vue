<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

interface Props {
  oncePerSession?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  oncePerSession: false,
})

const emit = defineEmits<{
  (e: 'reveal'): void
  (e: 'complete'): void
}>()

type Phase = 'idle' | 'entering' | 'sliding' | 'hopping' | 'celebrating' | 'wiping' | 'fade' | 'done'
type MarioSpriteKey = 'jump' | 'slide' | 'victory'

interface PixelRun {
  x: number
  y: number
  w: number
  fill: string
}

interface BurstDot {
  id: number
  tx: number
  ty: number
  size: number
  color: string
  delay: number
}

const SESSION_KEY = 'portfolio_mario_wonder_stage_seen'

const PALETTE: Record<string, string> = {
  R: '#E60012', // Boné e camisa vermelho Nintendo
  S: '#FDBA74', // Pele
  B: '#6D3B1A', // Cabelo, bigode, olhos e botas
  U: '#2563EB', // Macacão azul
  Y: '#FACC15', // Botões amarelos
  W: '#FFFFFF', // Luvas brancas
}

const HEAD_ROWS = [
  '....RRRRR.......',
  '...RRRRRRRRR....',
  '...BBBSSBS......',
  '..BSBSSSBSSS....',
  '..BSBBSSSBSSS...',
]

const SPRITE_GRIDS: Record<MarioSpriteKey, string[]> = {
  jump: [
    '....RRRRR....WW.',
    '...RRRRRRRRR.WW.',
    '...BBBSSBS...RR.',
    '..BSBSSSBSSS.RR.',
    '..BSBBSSSBSSSRR.',
    '..BBSSSSBBBBRR..',
    '....SSSSSSSRR...',
    '..RRRRURRURR....',
    '.WW.RRUUUUUR....',
    '.WW..UUYUUY.....',
    '....UUUUUUUU....',
    '...UUUUUUUUUU...',
    '..BBB..UUUUUUBB.',
    '.BBB....UUU..BBB',
    '.BB..........BB.',
    '................',
  ],
  slide: [
    ...HEAD_ROWS,
    '..BBSSSSBBBBWW..',
    '....SSSSSSSRWW..',
    '...RRRRURRURR...',
    '...RRRUUUUUURWW.',
    '....RRUUYUUY.WW.',
    '.....UUUUUUU....',
    '....UUUUUUUUBB..',
    '...UUU..UUU.BBB.',
    '..BBB........BB.',
    '..BBBB..........',
    '................',
  ],
  victory: [
    '....RRRRR....WW.',
    '...RRRRRRRRR.WW.',
    '...BBBSSBS...RR.',
    '..BSBSSSBSSS.RR.',
    '..BSBBSSSBSSSRR.',
    '..BBSSSSBBBBRR..',
    '....SSSSSSSRR...',
    '...RRURRURRR....',
    '..RRRURRURRR....',
    '.WWRUUUUUUR.....',
    '.WW.UYUUYU......',
    '....UUUUUU......',
    '....UUUUUU......',
    '...UUU..UUU.....',
    '..BBB....BBB....',
    '.BBBB....BBBB...',
  ],
}

/** Agrupa pixels horizontais da mesma cor em um único <rect> para reduzir nós no DOM */
function parseSpriteRuns(rows: string[]): PixelRun[] {
  const runs: PixelRun[] = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      const fill = ch ? PALETTE[ch] : undefined
      if (!fill) {
        x++
        continue
      }
      let w = 1
      while (x + w < row.length && row[x + w] === ch) {
        w++
      }
      runs.push({ x, y, w, fill })
      x += w
    }
  })
  return runs
}

const PARSED_SPRITES: Record<MarioSpriteKey, PixelRun[]> = {
  jump: parseSpriteRuns(SPRITE_GRIDS.jump),
  slide: parseSpriteRuns(SPRITE_GRIDS.slide),
  victory: parseSpriteRuns(SPRITE_GRIDS.victory),
}

const burstDots: BurstDot[] = [
  { id: 1, tx: -86, ty: -72, size: 10, color: '#facc15', delay: 0 },
  { id: 2, tx: 88, ty: -80, size: 12, color: '#e60012', delay: 20 },
  { id: 3, tx: 104, ty: -14, size: 10, color: '#ffffff', delay: 45 },
  { id: 4, tx: -98, ty: -10, size: 10, color: '#78e850', delay: 35 },
  { id: 5, tx: 10, ty: -104, size: 12, color: '#facc15', delay: 15 },
  { id: 6, tx: 66, ty: 28, size: 8, color: '#facc15', delay: 55 },
  { id: 7, tx: -60, ty: 26, size: 8, color: '#e60012', delay: 50 },
  { id: 8, tx: -34, ty: -88, size: 8, color: '#ffffff', delay: 28 },
]

/** Deslocamento inicial da bandeira na unidade do grid 40x60 (36 = 216px abaixo do topo) */
const FLAG_BOTTOM_UNITS = 36

const visible = ref(true)
const phase = ref<Phase>('idle')
const grabbed = ref(false)
const flagRaised = ref(false)
const celebrated = ref(false)
const marioSprite = ref<MarioSpriteKey>('jump')
const viewport = ref({ width: 1440, height: 900 })
const reducedMotion = ref(false)

// Refs diretos para animar a 60fps sem re-renderizar o componente Vue a cada frame
const clippedEl = ref<HTMLDivElement | null>(null)
const marioEl = ref<HTMLDivElement | null>(null)
const flagGroupEl = ref<SVGGElement | null>(null)

let rafId = 0
let timers: number[] = []

const activeMarioRuns = computed(() => PARSED_SPRITES[marioSprite.value])

const stageScale = computed(() => {
  const byWidth = (viewport.value.width * 0.94) / 680
  const byHeight = (viewport.value.height * 0.68) / 390
  return Math.min(1.08, Math.max(0.48, Math.min(byWidth, byHeight)))
})

const stageStyle = computed(() => ({
  transform: `translateX(-50%) scale(${stageScale.value.toFixed(3)})`,
}))

function clearTimers() {
  for (const id of timers) {
    window.clearTimeout(id)
  }
  timers = []
}

function schedule(fn: () => void, ms: number) {
  const id = window.setTimeout(fn, ms)
  timers.push(id)
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

function easeInCubic(t: number): number {
  return t * t * t
}

function updateViewport() {
  viewport.value = {
    width: window.innerWidth,
    height: window.innerHeight,
  }
}

function setMarioTransform(x: number, y: number, sx = 1, sy = 1, opacity = 1) {
  const el = marioEl.value
  if (!el) return
  el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`
  el.style.opacity = opacity.toFixed(3)
}

function setFlagUnitsY(units: number) {
  const el = flagGroupEl.value
  if (!el) return
  el.setAttribute('transform', `translate(0, ${units.toFixed(2)})`)
}

function setCircleClip(radiusPx: number | null) {
  const el = clippedEl.value
  if (!el) return
  const value = radiusPx === null ? '' : `circle(${Math.max(0, radiusPx).toFixed(1)}px at 50% 50%)`
  el.style.clipPath = value
  el.style.setProperty('-webkit-clip-path', value)
}

function finish(markSeen = true) {
  window.cancelAnimationFrame(rafId)
  clearTimers()
  document.body.style.overflow = ''
  phase.value = 'done'
  visible.value = false

  if (markSeen) {
    try {
      sessionStorage.setItem(SESSION_KEY, '1')
    } catch {
      // Ignora restrições de storage
    }
  }

  emit('complete')
}

/**
 * 1) Mario salta lá de cima e agarra o topo do mastro
 * 2) A bandeira (branca lá embaixo) fica vermelha e SOBE enquanto Mario DESCE a barra
 * 3) Mario dá o pulinho de vitória e um círculo fecha suavemente das bordas ao centro
 */
function startGoalPoleSequence() {
  const enterDuration = 360
  const grabPause = 90
  const slideDuration = 600
  const hopDuration = 290

  const startX = 16
  const startY = -315
  const poleGrabX = 260
  const poleTopY = -222
  const poleBottomY = -26
  const landX = 388

  const t0 = performance.now()
  phase.value = 'entering'

  const tick = (now: number) => {
    const elapsed = now - t0

    if (elapsed < enterDuration) {
      const t = elapsed / enterDuration
      const eased = easeOutCubic(t)
      const x = startX + (poleGrabX - startX) * eased
      const y = startY + (poleTopY - startY) * (t * t) - Math.sin(t * Math.PI) * 26
      setMarioTransform(x, y, 0.96, 1.05, Math.min(1, t * 4))
      rafId = window.requestAnimationFrame(tick)
      return
    }

    if (!grabbed.value) {
      grabbed.value = true
      marioSprite.value = 'slide'
      setMarioTransform(poleGrabX, poleTopY, 1.08, 0.92, 1)
    }

    if (elapsed < enterDuration + grabPause) {
      const pt = (elapsed - enterDuration) / grabPause
      setMarioTransform(poleGrabX, poleTopY, 1.08 - pt * 0.08, 0.92 + pt * 0.08, 1)
      rafId = window.requestAnimationFrame(tick)
      return
    }

    const slideElapsed = elapsed - enterDuration - grabPause
    if (slideElapsed < slideDuration) {
      if (phase.value !== 'sliding') {
        phase.value = 'sliding'
      }
      const st = Math.min(1, slideElapsed / slideDuration)
      const eased = easeInOutQuad(st)
      const y = poleTopY + (poleBottomY - poleTopY) * eased
      setMarioTransform(poleGrabX, y, 1, 1, 1)
      setFlagUnitsY(FLAG_BOTTOM_UNITS * (1 - eased))
      rafId = window.requestAnimationFrame(tick)
      return
    }

    const hopElapsed = slideElapsed - slideDuration
    if (hopElapsed < hopDuration) {
      if (phase.value !== 'hopping') {
        phase.value = 'hopping'
        marioSprite.value = 'jump'
        flagRaised.value = true
        setFlagUnitsY(0)
      }
      const ht = Math.min(1, hopElapsed / hopDuration)
      const x = poleGrabX + (landX - poleGrabX) * ht
      const y = poleBottomY * (1 - ht) - Math.sin(ht * Math.PI) * 52
      setMarioTransform(x, y, 1, 1, 1)
      rafId = window.requestAnimationFrame(tick)
      return
    }

    phase.value = 'celebrating'
    celebrated.value = true
    flagRaised.value = true
    marioSprite.value = 'victory'
    setFlagUnitsY(0)
    setMarioTransform(landX, 0, 1.12, 0.88, 1)

    schedule(() => {
      setMarioTransform(landX, 0, 1, 1, 1)
    }, 100)

    schedule(() => {
      startClosingCircleWipe()
    }, 340)
  }

  rafId = window.requestAnimationFrame(tick)
}

/**
 * Círculo FECHANDO das bordas da tela até o centro em 2 tempos (via GPU clip-path: circle)
 */
function startClosingCircleWipe() {
  const maxRadius = Math.hypot(viewport.value.width / 2, viewport.value.height / 2) + 8
  const holdRadius = Math.min(viewport.value.width, viewport.value.height) * 0.23

  phase.value = 'wiping'
  setCircleClip(maxRadius)
  emit('reveal')

  const beat1End = 340
  const holdEnd = 480
  const totalDuration = 780
  const startTime = performance.now()

  const tick = (now: number) => {
    const elapsed = now - startTime

    if (elapsed <= beat1End) {
      const t = Math.min(1, elapsed / beat1End)
      const radius = maxRadius - easeOutCubic(t) * (maxRadius - holdRadius)
      setCircleClip(radius)
    } else if (elapsed <= holdEnd) {
      const t = (elapsed - beat1End) / (holdEnd - beat1End)
      const radius = holdRadius * (1 + Math.sin(t * Math.PI) * 0.025)
      setCircleClip(radius)
    } else {
      const t = Math.min(1, (elapsed - holdEnd) / (totalDuration - holdEnd))
      const radius = holdRadius * (1 - easeInCubic(t))
      setCircleClip(radius)
    }

    if (elapsed < totalDuration) {
      rafId = window.requestAnimationFrame(tick)
    } else {
      finish(true)
    }
  }

  rafId = window.requestAnimationFrame(tick)
}

function playSequence() {
  clearTimers()
  window.cancelAnimationFrame(rafId)
  updateViewport()

  visible.value = true
  grabbed.value = false
  flagRaised.value = false
  celebrated.value = false
  marioSprite.value = 'jump'
  phase.value = 'idle'
  document.body.style.overflow = 'hidden'

  schedule(() => {
    setCircleClip(null)
    setFlagUnitsY(FLAG_BOTTOM_UNITS)
    setMarioTransform(16, -315, 1, 1, 0)

    if (reducedMotion.value) {
      setMarioTransform(388, 0, 1, 1, 1)
      setFlagUnitsY(0)
      marioSprite.value = 'victory'
      grabbed.value = true
      flagRaised.value = true
      celebrated.value = true
      schedule(() => {
        phase.value = 'fade'
        emit('reveal')
      }, 280)
      schedule(() => {
        finish(true)
      }, 560)
      return
    }

    startGoalPoleSequence()
  }, 40)
}

function replay() {
  playSequence()
}

defineExpose({ replay })

onMounted(() => {
  reducedMotion.value = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  window.addEventListener('resize', updateViewport, { passive: true })

  if (props.oncePerSession) {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === '1') {
        visible.value = false
        phase.value = 'done'
        emit('reveal')
        emit('complete')
        return
      }
    } catch {
      // Ignora restrições de storage
    }
  }

  playSequence()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateViewport)
  window.cancelAnimationFrame(rafId)
  clearTimers()
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="mario-loader"
      :class="{
        'is-wiping': phase === 'wiping',
        'is-fading': phase === 'fade',
      }"
      role="status"
      aria-live="polite"
      aria-label="Carregando portfólio"
    >
      <!-- Cena inteira recortada diretamente na GPU por clip-path: circle() fechando ao centro -->
      <div ref="clippedEl" class="loader-clipped">
        <!-- Céu 16-bit estilo Super Mario World -->
        <div class="snes-sky" aria-hidden="true">
          <!-- Nuvens em Pixel Art autêntico -->
          <svg
            class="pixel-clouds"
            viewBox="0 0 240 68"
            preserveAspectRatio="xMidYMin slice"
            shape-rendering="crispEdges"
          >
            <g transform="translate(22, 11)">
              <g class="cloud-1">
                <rect x="6" y="0" width="10" height="2" fill="#3a7ab8" />
                <rect x="4" y="2" width="14" height="2" fill="#3a7ab8" />
                <rect x="2" y="4" width="20" height="2" fill="#3a7ab8" />
                <rect x="0" y="6" width="24" height="5" fill="#3a7ab8" />
                <rect x="2" y="11" width="20" height="1" fill="#3a7ab8" />
                <rect x="6" y="1" width="10" height="2" fill="#ffffff" />
                <rect x="4" y="3" width="14" height="3" fill="#ffffff" />
                <rect x="2" y="5" width="20" height="4" fill="#ffffff" />
                <rect x="1" y="6" width="22" height="3" fill="#ffffff" />
                <rect x="2" y="9" width="20" height="1" fill="#b8e0ff" />
                <rect x="3" y="10" width="18" height="1" fill="#8cc8f8" />
              </g>
            </g>

            <g transform="translate(108, 22)">
              <g class="cloud-3">
                <rect x="4" y="0" width="8" height="2" fill="#3a7ab8" />
                <rect x="2" y="2" width="12" height="2" fill="#3a7ab8" />
                <rect x="0" y="4" width="16" height="4" fill="#3a7ab8" />
                <rect x="2" y="8" width="12" height="1" fill="#3a7ab8" />
                <rect x="4" y="1" width="8" height="2" fill="#ffffff" />
                <rect x="2" y="3" width="12" height="3" fill="#ffffff" />
                <rect x="1" y="4" width="14" height="2" fill="#ffffff" />
                <rect x="2" y="6" width="12" height="1" fill="#b8e0ff" />
                <rect x="3" y="7" width="10" height="1" fill="#8cc8f8" />
              </g>
            </g>

            <g transform="translate(178, 9)">
              <g class="cloud-2">
                <rect x="8" y="0" width="12" height="2" fill="#3a7ab8" />
                <rect x="4" y="2" width="18" height="2" fill="#3a7ab8" />
                <rect x="2" y="4" width="24" height="2" fill="#3a7ab8" />
                <rect x="0" y="6" width="28" height="5" fill="#3a7ab8" />
                <rect x="2" y="11" width="24" height="1" fill="#3a7ab8" />
                <rect x="8" y="1" width="12" height="2" fill="#ffffff" />
                <rect x="4" y="3" width="18" height="3" fill="#ffffff" />
                <rect x="2" y="5" width="24" height="4" fill="#ffffff" />
                <rect x="1" y="6" width="26" height="3" fill="#ffffff" />
                <rect x="2" y="9" width="24" height="1" fill="#b8e0ff" />
                <rect x="3" y="10" width="22" height="1" fill="#8cc8f8" />
              </g>
            </g>
          </svg>

          <!-- Colinas altas estilo Super Mario World em Pixel Art -->
          <svg
            class="pixel-hills"
            viewBox="0 0 240 54"
            preserveAspectRatio="xMidYMax slice"
            shape-rendering="crispEdges"
          >
            <g>
              <rect x="12" y="12" width="14" height="42" fill="#46aa88" />
              <rect x="10" y="14" width="18" height="40" fill="#46aa88" />
              <rect x="8" y="18" width="22" height="36" fill="#46aa88" />
              <rect x="13" y="13" width="12" height="41" fill="#64c8a4" />
              <rect x="11" y="15" width="16" height="39" fill="#64c8a4" />
              <rect x="9" y="19" width="20" height="35" fill="#64c8a4" />
              <rect x="11" y="19" width="2" height="35" fill="#8ae4c2" />
              <rect x="17" y="24" width="3" height="5" fill="#8ae4c2" />
              <rect x="21" y="34" width="3" height="5" fill="#8ae4c2" />

              <rect x="92" y="6" width="16" height="48" fill="#46aa88" />
              <rect x="90" y="8" width="20" height="46" fill="#46aa88" />
              <rect x="88" y="12" width="24" height="42" fill="#46aa88" />
              <rect x="93" y="7" width="14" height="47" fill="#64c8a4" />
              <rect x="91" y="9" width="18" height="45" fill="#64c8a4" />
              <rect x="89" y="13" width="22" height="41" fill="#64c8a4" />
              <rect x="91" y="13" width="2" height="41" fill="#8ae4c2" />
              <rect x="98" y="18" width="3" height="6" fill="#8ae4c2" />
              <rect x="103" y="31" width="3" height="6" fill="#8ae4c2" />

              <rect x="192" y="10" width="16" height="44" fill="#46aa88" />
              <rect x="190" y="12" width="20" height="42" fill="#46aa88" />
              <rect x="188" y="16" width="24" height="38" fill="#46aa88" />
              <rect x="193" y="11" width="14" height="43" fill="#64c8a4" />
              <rect x="191" y="13" width="18" height="41" fill="#64c8a4" />
              <rect x="189" y="17" width="22" height="37" fill="#64c8a4" />
              <rect x="191" y="17" width="2" height="37" fill="#8ae4c2" />
              <rect x="198" y="23" width="3" height="5" fill="#8ae4c2" />
              <rect x="203" y="35" width="3" height="5" fill="#8ae4c2" />
            </g>

            <g>
              <rect x="44" y="20" width="16" height="34" fill="#1b6b2c" />
              <rect x="42" y="22" width="20" height="32" fill="#1b6b2c" />
              <rect x="40" y="26" width="24" height="28" fill="#1b6b2c" />
              <rect x="45" y="21" width="14" height="33" fill="#32a846" />
              <rect x="43" y="23" width="18" height="31" fill="#32a846" />
              <rect x="41" y="27" width="22" height="27" fill="#32a846" />
              <rect x="43" y="27" width="2" height="27" fill="#64dc62" />
              <rect x="45" y="23" width="2" height="4" fill="#64dc62" />
              <rect x="50" y="31" width="3" height="6" fill="#64dc62" />
              <rect x="55" y="40" width="3" height="5" fill="#64dc62" />

              <rect x="152" y="18" width="18" height="36" fill="#1b6b2c" />
              <rect x="150" y="20" width="22" height="34" fill="#1b6b2c" />
              <rect x="148" y="24" width="26" height="30" fill="#1b6b2c" />
              <rect x="153" y="19" width="16" height="35" fill="#32a846" />
              <rect x="151" y="21" width="20" height="33" fill="#32a846" />
              <rect x="149" y="25" width="24" height="29" fill="#32a846" />
              <rect x="151" y="25" width="2" height="29" fill="#64dc62" />
              <rect x="153" y="21" width="2" height="4" fill="#64dc62" />
              <rect x="159" y="29" width="3" height="6" fill="#64dc62" />
              <rect x="165" y="39" width="3" height="5" fill="#64dc62" />
            </g>

            <g transform="translate(14, 44)">
              <rect x="4" y="0" width="10" height="10" fill="#165a24" />
              <rect x="2" y="2" width="14" height="8" fill="#165a24" />
              <rect x="0" y="4" width="18" height="6" fill="#165a24" />
              <rect x="5" y="1" width="8" height="9" fill="#2b983b" />
              <rect x="3" y="3" width="12" height="7" fill="#2b983b" />
              <rect x="1" y="5" width="16" height="5" fill="#2b983b" />
              <rect x="5" y="2" width="4" height="2" fill="#70e462" />
              <rect x="2" y="5" width="3" height="2" fill="#70e462" />
            </g>

            <g transform="translate(206, 44)">
              <rect x="4" y="0" width="10" height="10" fill="#165a24" />
              <rect x="2" y="2" width="14" height="8" fill="#165a24" />
              <rect x="0" y="4" width="18" height="6" fill="#165a24" />
              <rect x="5" y="1" width="8" height="9" fill="#2b983b" />
              <rect x="3" y="3" width="12" height="7" fill="#2b983b" />
              <rect x="1" y="5" width="16" height="5" fill="#2b983b" />
              <rect x="5" y="2" width="4" height="2" fill="#70e462" />
              <rect x="2" y="5" width="3" height="2" fill="#70e462" />
            </g>
          </svg>
        </div>

        <!-- Palco central (680x390) na grade pixel art (1 unidade = 6px) -->
        <div
          class="scene-stage"
          :class="{
            'is-grabbed': grabbed,
            'is-sliding': phase === 'sliding',
            'is-celebrating': celebrated,
          }"
          :style="stageStyle"
          aria-hidden="true"
        >
          <!-- Mastro Pixel Art (40x60 -> 240x360px) -->
          <div class="pole-wrap">
            <span class="grab-ring" />

            <!-- Faíscas pixel leves no pouso de vitória -->
            <div class="pixel-burst">
              <span
                v-for="dot in burstDots"
                :key="dot.id"
                class="burst-pixel"
                :style="{
                  '--tx': `${dot.tx}px`,
                  '--ty': `${dot.ty}px`,
                  '--delay': `${dot.delay}ms`,
                  width: `${dot.size}px`,
                  height: `${dot.size}px`,
                  backgroundColor: dot.color,
                }"
              />
            </div>

            <svg
              class="goal-pole-svg"
              viewBox="0 0 40 60"
              shape-rendering="crispEdges"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g class="pole-assembly">
                <!-- Base bloco pixel art (10x5) -->
                <rect x="15" y="55" width="10" height="5" fill="#4a2511" />
                <rect x="16" y="56" width="8" height="3" fill="#d48c46" />
                <rect x="16" y="56" width="8" height="1" fill="#f6c97a" />
                <rect x="16" y="56" width="1" height="1" fill="#7a3e16" />
                <rect x="23" y="56" width="1" height="1" fill="#7a3e16" />
                <rect x="16" y="58" width="1" height="1" fill="#7a3e16" />
                <rect x="23" y="58" width="1" height="1" fill="#7a3e16" />

                <!-- Haste pixel art -->
                <rect x="18" y="8" width="4" height="47" fill="#3a4a5e" />
                <rect x="19" y="8" width="1" height="47" fill="#ffffff" />
                <rect x="20" y="8" width="1" height="47" fill="#b8c8dc" />

                <!-- Bandeira Pixel Art limpa: branca antes de tocar, vermelha depois, subindo do chão ao topo -->
                <g ref="flagGroupEl" :transform="`translate(0, ${FLAG_BOTTOM_UNITS})`">
                  <g class="flag-banner" :class="{ 'flag-raised': flagRaised }">
                    <rect x="21" y="9" width="4" height="9" :fill="grabbed ? '#8c000b' : '#64748b'" />
                    <rect x="25" y="10" width="4" height="7" :fill="grabbed ? '#8c000b' : '#64748b'" />
                    <rect x="29" y="11" width="4" height="5" :fill="grabbed ? '#8c000b' : '#64748b'" />
                    <rect x="33" y="12" width="4" height="3" :fill="grabbed ? '#8c000b' : '#64748b'" />
                    <rect x="37" y="13" width="1" height="1" :fill="grabbed ? '#8c000b' : '#64748b'" />

                    <rect x="21" y="10" width="4" height="7" :fill="grabbed ? '#e60012' : '#ffffff'" />
                    <rect x="25" y="11" width="4" height="5" :fill="grabbed ? '#e60012' : '#ffffff'" />
                    <rect x="29" y="12" width="4" height="3" :fill="grabbed ? '#e60012' : '#ffffff'" />
                    <rect x="33" y="13" width="3" height="1" :fill="grabbed ? '#e60012' : '#ffffff'" />

                    <rect x="22" y="10" width="3" height="1" :fill="grabbed ? '#ff5c66' : '#ffffff'" />
                    <rect x="25" y="11" width="4" height="1" :fill="grabbed ? '#ff5c66' : '#ffffff'" />
                    <rect x="21" y="10" width="1" height="7" :fill="grabbed ? '#b3000e' : '#dbe4ef'" />
                  </g>
                </g>

                <!-- Esfera dourada pixel art no topo -->
                <g class="finial-orb">
                  <rect x="18" y="2" width="4" height="6" fill="#7a4800" />
                  <rect x="17" y="3" width="6" height="4" fill="#7a4800" />
                  <rect x="18" y="3" width="4" height="4" fill="#facc15" />
                  <rect x="18" y="3" width="2" height="2" fill="#fef9c3" />
                  <rect x="21" y="6" width="1" height="1" fill="#ca8a04" />
                </g>
              </g>
            </svg>
          </div>

          <!-- Mario Pixel Art (runs agrupados para mínimo de nós SVG) -->
          <div ref="marioEl" class="mario-actor">
            <span v-if="phase === 'sliding'" class="slide-spark spark-1" />
            <span v-if="phase === 'sliding'" class="slide-spark spark-2" />

            <svg
              class="mario-sprite"
              viewBox="0 0 16 16"
              shape-rendering="crispEdges"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                v-for="(run, idx) in activeMarioRuns"
                :key="idx"
                :x="run.x"
                :y="run.y"
                :width="run.w"
                height="1"
                :fill="run.fill"
              />
            </svg>
          </div>
        </div>

        <!-- Chão Tilemap 16-bit autêntico -->
        <div class="snes-ground" aria-hidden="true">
          <svg class="ground-tiles-svg" width="100%" height="100%" shape-rendering="crispEdges">
            <defs>
              <pattern id="snes-dirt-tile" width="48" height="48" patternUnits="userSpaceOnUse">
                <rect width="48" height="48" fill="#d48844" />
                <rect x="0" y="0" width="48" height="6" fill="#e8a45c" />
                <rect x="0" y="6" width="6" height="18" fill="#e8a45c" />
                <rect x="42" y="0" width="6" height="24" fill="#9c5620" />
                <rect x="0" y="18" width="48" height="6" fill="#9c5620" />
                <rect x="0" y="24" width="48" height="6" fill="#e8a45c" />
                <rect x="24" y="24" width="6" height="24" fill="#e8a45c" />
                <rect x="18" y="24" width="6" height="24" fill="#9c5620" />
                <rect x="0" y="42" width="48" height="6" fill="#9c5620" />
                <rect x="12" y="12" width="6" height="6" fill="#b86c2c" />
                <rect x="30" y="30" width="6" height="6" fill="#b86c2c" />
              </pattern>

              <pattern id="snes-grass-strip" width="48" height="30" patternUnits="userSpaceOnUse">
                <rect x="0" y="0" width="48" height="4" fill="#185a24" />
                <rect x="0" y="4" width="48" height="6" fill="#7ce850" />
                <rect x="0" y="10" width="48" height="8" fill="#2ea83c" />
                <rect x="0" y="18" width="18" height="6" fill="#2ea83c" />
                <rect x="24" y="18" width="18" height="6" fill="#2ea83c" />
                <rect x="18" y="18" width="6" height="6" fill="#1b7828" />
                <rect x="42" y="18" width="6" height="6" fill="#1b7828" />
                <rect x="0" y="24" width="18" height="4" fill="#185a24" />
                <rect x="24" y="24" width="18" height="4" fill="#185a24" />
                <rect x="6" y="10" width="6" height="4" fill="#7ce850" />
                <rect x="30" y="10" width="6" height="4" fill="#7ce850" />
              </pattern>
            </defs>

            <rect x="0" y="16" width="100%" height="100%" fill="url(#snes-dirt-tile)" />
            <rect x="0" y="0" width="100%" height="30" fill="url(#snes-grass-strip)" />
          </svg>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.mario-loader {
  position: fixed;
  inset: 0;
  z-index: 9999;
  pointer-events: auto;
  user-select: none;
  transition: opacity 280ms ease;
  --ground-height: clamp(78px, calc(50vh - 185px), 26vh);
}

.mario-loader.is-wiping {
  pointer-events: none;
}

.mario-loader.is-fading {
  opacity: 0;
  pointer-events: none;
}

.loader-clipped {
  position: absolute;
  inset: 0;
  overflow: hidden;
  contain: layout style paint;
}

.is-wiping .loader-clipped {
  will-change: clip-path;
}

/* Céu 16-bit em faixas limpas */
.snes-sky {
  position: absolute;
  inset: 0 0 var(--ground-height) 0;
  background: linear-gradient(
    180deg,
    #5eb4ff 0%,
    #5eb4ff 48%,
    #7cc6ff 48%,
    #7cc6ff 74%,
    #a4dcff 74%,
    #a4dcff 90%,
    #ccebff 90%,
    #ccebff 100%
  );
  overflow: hidden;
}

.pixel-clouds {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 55%;
  pointer-events: none;
}

.cloud-1 {
  animation: cloud-drift 18s linear infinite alternate;
}

.cloud-2 {
  animation: cloud-drift 22s linear infinite alternate-reverse;
}

.cloud-3 {
  animation: cloud-drift 15s linear infinite alternate;
}

@keyframes cloud-drift {
  0% {
    transform: translate3d(0, 0, 0);
  }
  100% {
    transform: translate3d(5px, 0, 0);
  }
}

.pixel-hills {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: clamp(150px, 31vh, 270px);
  pointer-events: none;
}

/* Chão 16-bit */
.snes-ground {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: var(--ground-height);
  overflow: hidden;
}

.ground-tiles-svg {
  display: block;
  width: 100%;
  height: 100%;
}

/* Palco lógico grande (680x390) ancorado exatamente na linha superior da grama */
.scene-stage {
  position: absolute;
  left: 50%;
  bottom: var(--ground-height);
  width: 680px;
  height: 390px;
  transform-origin: center bottom;
  z-index: 2;
}

/* Mastro centralizado no meio exato da tela (x=340px) */
.pole-wrap {
  position: absolute;
  left: 220px;
  bottom: 0;
  width: 240px;
  height: 360px;
}

.goal-pole-svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}

.pole-assembly {
  transform-box: view-box;
  transform-origin: 20px 60px;
}

.is-grabbed .pole-assembly {
  animation: pole-wobble 360ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes pole-wobble {
  0% {
    transform: rotate(0deg);
  }
  25% {
    transform: rotate(2.2deg);
  }
  55% {
    transform: rotate(-1.4deg);
  }
  80% {
    transform: rotate(0.6deg);
  }
  100% {
    transform: rotate(0deg);
  }
}

.finial-orb {
  transform-box: view-box;
  transform-origin: 20px 5px;
}

.is-grabbed .finial-orb {
  animation: orb-pop 380ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes orb-pop {
  0% {
    transform: scale(1);
  }
  40% {
    transform: scale(1.28);
  }
  100% {
    transform: scale(1);
  }
}

.flag-banner {
  transform-box: view-box;
  transform-origin: 21px 13px;
}

.flag-banner.flag-raised {
  animation: flag-flutter 1.05s steps(2, end) infinite;
}

@keyframes flag-flutter {
  0%,
  100% {
    transform: skewY(0deg);
  }
  50% {
    transform: skewY(-2.5deg);
  }
}

/* Pulso no topo ao agarrar */
.grab-ring {
  position: absolute;
  top: 0;
  left: 50%;
  width: 60px;
  height: 60px;
  margin-left: -30px;
  border-radius: 50%;
  border: 3px solid rgba(250, 204, 21, 0.9);
  opacity: 0;
  transform: scale(0.4);
  pointer-events: none;
}

.is-grabbed .grab-ring {
  animation: grab-ripple 480ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes grab-ripple {
  0% {
    transform: scale(0.4);
    opacity: 0.9;
  }
  100% {
    transform: scale(2.4);
    opacity: 0;
  }
}

/* Mario GRANDE (96x96 = 16x16 a 6px/pixel) */
.mario-actor {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 96px;
  height: 96px;
  opacity: 0;
  transform: translate3d(16px, -315px, 0);
  transform-origin: center bottom;
  will-change: transform, opacity;
}

.mario-sprite {
  width: 100%;
  height: 100%;
  display: block;
}

/* Faíscas pixeladas leves durante a descida */
.slide-spark {
  position: absolute;
  right: 12px;
  width: 6px;
  height: 6px;
  background: #fef08a;
  pointer-events: none;
}

.spark-1 {
  top: 28px;
  animation: spark-up 220ms steps(4, end) infinite;
}

.spark-2 {
  top: 48px;
  animation: spark-up 240ms steps(4, end) 110ms infinite;
}

@keyframes spark-up {
  0% {
    transform: translate3d(0, 0, 0);
    opacity: 1;
  }
  100% {
    transform: translate3d(-14px, -22px, 0);
    opacity: 0;
  }
}

/* Faíscas pixel leves no pouso de vitória */
.pixel-burst {
  position: absolute;
  bottom: 92px;
  left: 88%;
  width: 0;
  height: 0;
  pointer-events: none;
}

.burst-pixel {
  position: absolute;
  top: 0;
  left: 0;
  transform: translate(-50%, -50%) scale(0);
  opacity: 0;
}

.is-celebrating .burst-pixel {
  animation: pixel-pop 580ms cubic-bezier(0.16, 1, 0.3, 1) var(--delay) forwards;
}

@keyframes pixel-pop {
  0% {
    opacity: 0;
    transform: translate3d(-50%, -50%, 0) scale(0.3);
  }
  20% {
    opacity: 1;
  }
  75% {
    opacity: 1;
    transform: translate3d(calc(-50% + var(--tx)), calc(-50% + var(--ty)), 0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate3d(calc(-50% + var(--tx) * 1.15), calc(-50% + var(--ty) * 1.15 + 14px), 0) scale(0.4);
  }
}
</style>
