import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import MarioCheckpointLoader from '../MarioCheckpointLoader.vue'

describe('MarioCheckpointLoader', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    sessionStorage.clear()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('faz Mario cair de cima, deslizar no mastro e fecha em círculo das bordas ao centro', async () => {
    let now = 0
    vi.spyOn(performance, 'now').mockImplementation(() => now)
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      return window.setTimeout(() => {
        now += 140
        cb(now)
      }, 16)
    })
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
      window.clearTimeout(id)
    })

    const wrapper = mount(MarioCheckpointLoader, {
      attachTo: document.body,
      global: {
        stubs: {
          Teleport: true,
        },
      },
    })

    await wrapper.vm.$nextTick()
    expect(wrapper.find('.mario-sprite').exists()).toBe(true)
    expect(wrapper.find('.goal-pole-svg').exists()).toBe(true)
    expect(wrapper.find('.wipe-svg').exists()).toBe(false)

    // Avança queda lá de cima + agarre + descida segurando a barra
    vi.advanceTimersByTime(160)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.scene-stage.is-grabbed').exists()).toBe(true)

    // Avança até o fim da descida, pulinho de vitória e círculo fechando até o centro
    vi.advanceTimersByTime(900)
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('reveal')).toHaveLength(1)
    expect(wrapper.emitted('complete')).toHaveLength(1)
    expect(wrapper.find('.mario-loader').exists()).toBe(false)

    wrapper.unmount()
  })
})
