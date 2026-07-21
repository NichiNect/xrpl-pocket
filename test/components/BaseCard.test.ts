import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseCard from '~/components/base/BaseCard.vue'

const global = { stubs: { FontAwesomeIcon: true } }

describe('BaseCard', () => {
  it('renders default card', () => {
    const wrapper = mount(BaseCard, {
      slots: { default: 'Card content' },
      global,
    })
    expect(wrapper.text()).toContain('Card content')
    expect(wrapper.find('div').exists()).toBe(true)
  })

  it('renders with padding="none"', () => {
    const wrapper = mount(BaseCard, {
      props: { padding: 'none' },
      slots: { default: 'Content' },
      global,
    })
    const classList = wrapper.find('div').classes()
    expect(classList).not.toContain('p-3')
    expect(classList).not.toContain('p-4')
    expect(classList).not.toContain('p-6')
  })

  it.each([
    ['sm', 'p-3'],
    ['md', 'p-4'],
    ['lg', 'p-6'],
  ] as const)('renders with padding="%s"', (padding, expectedClass) => {
    const wrapper = mount(BaseCard, {
      props: { padding },
      slots: { default: 'Content' },
      global,
    })
    expect(wrapper.find('div').classes()).toContain(expectedClass)
  })

  it('renders header slot content', () => {
    const wrapper = mount(BaseCard, {
      slots: { header: '<h3 class="card-header">Header</h3>', default: 'Body' },
      global,
    })
    expect(wrapper.find('.card-header').exists()).toBe(true)
    expect(wrapper.find('.card-header').text()).toBe('Header')
  })

  it('renders default slot content', () => {
    const wrapper = mount(BaseCard, {
      slots: { default: '<p class="card-body">Body text</p>' },
      global,
    })
    expect(wrapper.find('.card-body').exists()).toBe(true)
    expect(wrapper.find('.card-body').text()).toBe('Body text')
  })

  it('renders footer slot content', () => {
    const wrapper = mount(BaseCard, {
      slots: { footer: '<span class="card-footer">Footer</span>', default: 'Body' },
      global,
    })
    expect(wrapper.find('.card-footer').exists()).toBe(true)
    expect(wrapper.find('.card-footer').text()).toBe('Footer')
  })

  it('applies hover styles when hover prop is true', () => {
    const wrapper = mount(BaseCard, {
      props: { hover: true },
      slots: { default: 'Content' },
      global,
    })
    expect(wrapper.find('div').classes()).toContain('transition-shadow')
    expect(wrapper.find('div').classes()).toContain('hover:shadow-md')
  })

  it('does not apply hover classes when hover is false', () => {
    const wrapper = mount(BaseCard, {
      props: { hover: false },
      slots: { default: 'Content' },
      global,
    })
    expect(wrapper.find('div').classes()).not.toContain('transition-shadow')
    expect(wrapper.find('div').classes()).not.toContain('hover:shadow-md')
  })
})
