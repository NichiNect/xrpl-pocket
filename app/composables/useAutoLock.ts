const DEFAULT_TIMEOUT_MS = 10 * 60 * 1000 // 10 minutes

export function useAutoLock(timeoutMs = DEFAULT_TIMEOUT_MS) {
  const { isConnected, connectorType, lock } = useWallet()
  const toast = useToast()
  const router = useRouter()

  let timer: ReturnType<typeof setTimeout> | null = null

  function clearTimer() {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
  }

  function resetTimer() {
    clearTimer()
    if (!isConnected.value || connectorType.value !== 'secret') return

    timer = setTimeout(async () => {
      if (isConnected.value && connectorType.value === 'secret') {
        await lock()
        toast.show('Wallet auto-locked due to inactivity', 'info')
        router.push('/wallet')
      }
    }, timeoutMs)
  }

  const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart']

  onMounted(() => {
    for (const ev of events) {
      window.addEventListener(ev, resetTimer, { passive: true })
    }
    resetTimer()
  })

  watch([isConnected, connectorType], () => {
    if (import.meta.client) {
      resetTimer()
    }
  })

  onUnmounted(() => {
    clearTimer()
    if (import.meta.client) {
      for (const ev of events) {
        window.removeEventListener(ev, resetTimer)
      }
    }
  })
}
