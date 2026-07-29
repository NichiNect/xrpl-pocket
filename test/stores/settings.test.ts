import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useSettingsStore } from '~/stores/settings'

describe('settings store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts with default values', () => {
    const store = useSettingsStore()
    expect(store.theme).toBe('system')
    expect(store.currency).toBe('USD')
  })

  it('setTheme changes theme', () => {
    const store = useSettingsStore()
    store.setTheme('dark')
    expect(store.theme).toBe('dark')
    store.setTheme('light')
    expect(store.theme).toBe('light')
    store.setTheme('system')
    expect(store.theme).toBe('system')
  })

  it('setCurrency changes currency', () => {
    const store = useSettingsStore()
    store.setCurrency('USD')
    expect(store.currency).toBe('USD')
    store.setCurrency('IDR')
    expect(store.currency).toBe('IDR')
  })
})
