import { useSettingsStore } from '~/stores/settings'

export function useTheme() {
  const store = useSettingsStore()
  const prefersDark = ref(false)

  onMounted(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    prefersDark.value = mq.matches
    mq.addEventListener('change', (e) => {
      prefersDark.value = e.matches
    })
    return () => {
      mq.removeEventListener('change', () => {})
    }
  })

  const isDark = computed(() => {
    if (store.theme === 'dark') return true
    if (store.theme === 'light') return false
    return prefersDark.value
  })

  watchEffect(() => {
    document.documentElement.classList.toggle('dark', isDark.value)
  })

  return {
    theme: computed(() => store.theme),
    isDark,
  }
}
