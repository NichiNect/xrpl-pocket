export default defineNuxtPlugin(async () => {
  const { restoreSession } = useWallet()
  try {
    await restoreSession()
  } catch {
    // ignore restore errors on startup
  }
})
