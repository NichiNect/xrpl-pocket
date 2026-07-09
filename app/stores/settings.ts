import { defineStore } from 'pinia'

export interface SettingsState {
  theme: 'light' | 'dark' | 'system'
  language: string
  currency: string
}

export const useSettingsStore = defineStore('settings', {
  state: (): SettingsState => ({
    theme: 'system',
    language: 'en',
    currency: 'XRP',
  }),

  actions: {
    setTheme(theme: 'light' | 'dark' | 'system') {
      this.theme = theme
    },

    setLanguage(language: string) {
      this.language = language
    },

    setCurrency(currency: string) {
      this.currency = currency
    },
  },
})
