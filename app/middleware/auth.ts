import { useWalletStore } from '~/stores/wallet'

export default defineNuxtRouteMiddleware((_to, _from) => {
  if (import.meta.server) return

  const store = useWalletStore()
  if (store.status !== 'connected') {
    return navigateTo('/wallet')
  }
})
