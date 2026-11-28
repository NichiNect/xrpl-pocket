import { useSettingsStore } from '~/stores/settings'

export function useTheme() {
  const store = useSettingsStore()
  const prefersDark = ref(false)

  onMounted(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    prefersDark.value = mq.matches
    const handler = (e: MediaQueryListEvent) => {
      prefersDark.value = e.matches
    }
    mq.addEventListener('change', handler)
    onUnmounted(() => {
      mq.removeEventListener('change', handler)
    })
  })

  const isDark = computed(() => {
    if (store.theme === 'dark') return true
    if (store.theme === 'light') return false
    return prefersDark.value
  })

  watchEffect(() => {
    if (import.meta.client) {
      document.documentElement.classList.toggle('dark', isDark.value)
    }
  })

  return {
    theme: computed(() => store.theme),
    isDark,
  }
}
