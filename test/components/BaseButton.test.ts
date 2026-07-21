import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseButton from '~/components/base/BaseButton.vue'

const global = {
  stubs: {
    FontAwesomeIcon: true,
  },
}

describe('BaseButton', () => {
  it('renders default button', () => {
    const wrapper = mount(BaseButton, {
      slots: { default: 'Click me' },
      global,
    })
    expect(wrapper.text()).toContain('Click me')
    expect(wrapper.find('button').exists()).toBe(true)
  })

  it('emits click event on click', async () => {
    const wrapper = mount(BaseButton, { global })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('does not emit click when disabled', async () => {
    const wrapper = mount(BaseButton, {
      props: { disabled: true },
      global,
    })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('shows loading spinner when loading', () => {
    const wrapper = mount(BaseButton, {
      props: { loading: true },
      global,
    })
    const spinner = wrapper.find('.animate-spin')
    expect(spinner.exists()).toBe(true)
  })

  it('applies disabled attribute when disabled', () => {
    const wrapper = mount(BaseButton, {
      props: { disabled: true },
      global,
    })
    expect(wrapper.find('button').attributes('disabled')).toBeDefined()
  })

  it('renders with variant classes', () => {
    const wrapper = mount(BaseButton, {
      props: { variant: 'danger' },
      global,
    })
    expect(wrapper.find('button').classes()).toContain('bg-danger')
  })

  it('renders with size classes', () => {
    const wrapper = mount(BaseButton, {
      props: { size: 'lg' },
      global,
    })
    expect(wrapper.find('button').classes()).toContain('px-6')
    expect(wrapper.find('button').classes()).toContain('py-3')
  })

  it('renders block (full width) when block prop is true', () => {
    const wrapper = mount(BaseButton, {
      props: { block: true },
      global,
    })
    expect(wrapper.find('button').classes()).toContain('w-full')
  })

  it('does not render text slot when iconOnly is true', () => {
    const wrapper = mount(BaseButton, {
      props: { iconOnly: true },
      slots: { default: 'Hidden' },
      global,
    })
    expect(wrapper.text()).not.toContain('Hidden')
  })

  it('renders icon slot', () => {
    const wrapper = mount(BaseButton, {
      slots: { icon: '<span class="mock-icon">*</span>' },
      global,
    })
    expect(wrapper.find('.mock-icon').exists()).toBe(true)
  })
})
