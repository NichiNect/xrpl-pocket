const STORAGE_KEY = 'xrpl-pocket-settings'

export default defineNuxtPlugin(() => {
  const settings = useSettingsStore()

  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw) {
    try {
      const saved = JSON.parse(raw) as { theme?: string; currency?: string }
      if (saved.theme === 'light' || saved.theme === 'dark' || saved.theme === 'system') {
        settings.theme = saved.theme
      }
      if (saved.currency === 'USD' || saved.currency === 'IDR') {
        settings.currency = saved.currency
      }
    } catch {
      // ignore malformed saved settings
    }
  }

  settings.$subscribe((_mutation, state) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      theme: state.theme,
      currency: state.currency,
    }))
  })
})
