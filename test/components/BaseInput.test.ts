import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseInput from '~/components/base/BaseInput.vue'

const global = { stubs: { FontAwesomeIcon: true } }

describe('BaseInput', () => {
  it('renders input with default type="text"', () => {
    const wrapper = mount(BaseInput, {
      props: { modelValue: '' },
      global,
    })
    const input = wrapper.find('input')
    expect(input.exists()).toBe(true)
    expect(input.attributes('type')).toBe('text')
  })

  it('renders label when label prop is provided', () => {
    const wrapper = mount(BaseInput, {
      props: { modelValue: '', label: 'Username' },
      global,
    })
    expect(wrapper.find('label').exists()).toBe(true)
    expect(wrapper.find('label').text()).toContain('Username')
  })

  it('displays placeholder text', () => {
    const wrapper = mount(BaseInput, {
      props: { modelValue: '', placeholder: 'Enter text' },
      global,
    })
    expect(wrapper.find('input').attributes('placeholder')).toBe('Enter text')
  })

  it('updates model value on input', async () => {
    const wrapper = mount(BaseInput, {
      props: { modelValue: '', 'onUpdate:modelValue': (e: string) => wrapper.setProps({ modelValue: e }) },
      global,
    })
    const input = wrapper.find('input')
    await input.setValue('test')
    expect(wrapper.props('modelValue')).toBe('test')
  })

  it('shows error message when error prop is set', () => {
    const wrapper = mount(BaseInput, {
      props: { modelValue: '', error: 'Invalid input' },
      global,
    })
    expect(wrapper.text()).toContain('Invalid input')
  })

  it('shows helper text when no error and helperText is set', () => {
    const wrapper = mount(BaseInput, {
      props: { modelValue: '', helperText: 'Helper text' },
      global,
    })
    expect(wrapper.text()).toContain('Helper text')
  })

  it('does not show helper text when error is set', () => {
    const wrapper = mount(BaseInput, {
      props: { modelValue: '', error: 'Error', helperText: 'Helper text' },
      global,
    })
    expect(wrapper.text()).toContain('Error')
    expect(wrapper.text()).not.toContain('Helper text')
  })

  it('applies disabled class when disabled', () => {
    const wrapper = mount(BaseInput, {
      props: { modelValue: '', disabled: true },
      global,
    })
    expect(wrapper.find('input').attributes('disabled')).toBeDefined()
  })

  it('applies danger border when error exists', () => {
    const wrapper = mount(BaseInput, {
      props: { modelValue: '', error: 'Error' },
      global,
    })
    expect(wrapper.find('input').classes()).toContain('border-danger')
  })

  it('emits blur and focus events', async () => {
    const wrapper = mount(BaseInput, {
      props: { modelValue: '' },
      global,
    })
    const input = wrapper.find('input')
    await input.trigger('focus')
    expect(wrapper.emitted('focus')).toHaveLength(1)
    await input.trigger('blur')
    expect(wrapper.emitted('blur')).toHaveLength(1)
  })
})
