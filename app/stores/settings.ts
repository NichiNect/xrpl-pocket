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
})
