import { defineStore } from 'pinia'

export interface SettingsState {
  theme: 'light' | 'dark' | 'system'
  currency: 'USD' | 'IDR'
}

export const useSettingsStore = defineStore('settings', {
  state: (): SettingsState => ({
    theme: 'system',
    currency: 'USD',
  }),

  actions: {
    setTheme(theme: 'light' | 'dark' | 'system') {
      this.theme = theme
    },

    setCurrency(currency: 'USD' | 'IDR') {
      this.currency = currency
    },
  },
})
