import type { NetworkConfig } from '~/types/network'

const STORAGE_KEY = 'xrpl-pocket-network'

interface PersistedNetworkState {
  currentNetworkId?: string
  customNetworks?: NetworkConfig[]
}

export default defineNuxtPlugin(() => {
  const networkStore = useNetworkStore()

  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw) {
    try {
      const saved = JSON.parse(raw) as PersistedNetworkState
      if (Array.isArray(saved.customNetworks)) {
        for (const net of saved.customNetworks) {
          if (net && net.id && net.name && net.wsUrl && net.rpcUrl) {
            networkStore.addCustomNetwork({ ...net, type: 'custom' })
          }
        }
      }
      if (saved.currentNetworkId && networkStore.available.some(n => n.id === saved.currentNetworkId)) {
        networkStore.currentNetworkId = saved.currentNetworkId
      }
    } catch {
      // ignore malformed saved network state
    }
  }

  networkStore.$subscribe((_mutation, state) => {
    const customNetworks = state.available.filter(n => n.type === 'custom')
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      currentNetworkId: state.currentNetworkId,
      customNetworks,
    }))
  })
})
