import { useSettingsStore } from '~/stores/settings'

export function useTheme() {
  const store = useSettingsStore()
  return {
    theme: computed(() => store.theme),
    isDark: computed(() => {
      if (store.theme === 'dark') return true
      if (store.theme === 'light') return false
      return false
    }),
  }
}
