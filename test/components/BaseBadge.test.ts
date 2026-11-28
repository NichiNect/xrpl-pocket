import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseBadge from '~/components/base/BaseBadge.vue'

const global = { stubs: { FontAwesomeIcon: true } }

describe('BaseBadge', () => {
  it('renders default badge with text', () => {
    const wrapper = mount(BaseBadge, {
      slots: { default: 'Badge text' },
      global,
    })
    expect(wrapper.text()).toContain('Badge text')
  })

  it.each([
    ['default', 'bg-surface-alt'],
    ['primary', 'bg-primary-light'],
    ['success', 'bg-emerald-100'],
    ['warning', 'bg-amber-100'],
    ['danger', 'bg-red-100'],
    ['info', 'bg-blue-100'],
  ] as const)('renders with variant="%s"', (variant, expectedClass) => {
    const wrapper = mount(BaseBadge, {
      props: { variant },
      slots: { default: 'Badge' },
      global,
    })
    expect(wrapper.find('span').classes()).toContain(expectedClass)
  })

  it.each([
    ['sm', 'px-2'],
    ['md', 'px-2.5'],
  ] as const)('renders with size="%s"', (size, expectedClass) => {
    const wrapper = mount(BaseBadge, {
      props: { size },
      slots: { default: 'Badge' },
      global,
    })
    expect(wrapper.find('span').classes()).toContain(expectedClass)
  })

  it('shows dot when dot prop is true', () => {
    const wrapper = mount(BaseBadge, {
      props: { dot: true },
      slots: { default: 'Badge' },
      global,
    })
    const dot = wrapper.find('span > span')
    expect(dot.exists()).toBe(true)
    expect(dot.classes()).toContain('rounded-full')
  })

  it.each([
    ['default', 'bg-text-secondary'],
    ['primary', 'bg-primary'],
    ['success', 'bg-emerald-600'],
    ['warning', 'bg-amber-600'],
    ['danger', 'bg-red-600'],
    ['info', 'bg-blue-600'],
  ] as const)('dot has correct color class for variant="%s"', (variant, expectedClass) => {
    const wrapper = mount(BaseBadge, {
      props: { dot: true, variant },
      slots: { default: 'Badge' },
      global,
    })
    const dot = wrapper.find('span > span')
    expect(dot.classes()).toContain(expectedClass)
  })
})
