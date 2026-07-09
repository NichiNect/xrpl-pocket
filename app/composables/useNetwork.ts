import { useNetworkStore } from '~/stores/network'

export function useNetwork() {
  const store = useNetworkStore()
  return {
    currentNetwork: computed(() => store.available.find(n => n.id === store.currentNetworkId)),
    available: computed(() => store.available),
    connected: computed(() => store.connected),
  }
}
