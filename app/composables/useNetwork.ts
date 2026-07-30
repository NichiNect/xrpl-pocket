import { useNetworkStore } from '~/stores/network'
import { NetworkService } from '~/services/network'

let networkService: NetworkService | null = null
let healthCheckTimer: ReturnType<typeof setInterval> | null = null

function getService(): NetworkService {
  if (!networkService) {
    networkService = new NetworkService()
  }
  return networkService
}

function startHealthCheck(store: ReturnType<typeof useNetworkStore>) {
  stopHealthCheck()
  healthCheckTimer = setInterval(async () => {
    try {
      const healthy = await getService().healthCheck()
      if (!healthy) {
        store.setConnected(false)
      }
    } catch {
      store.setConnected(false)
    }
  }, 30000)
}

function stopHealthCheck() {
  if (healthCheckTimer !== null) {
    clearInterval(healthCheckTimer)
    healthCheckTimer = null
  }
}

export function useNetwork() {
  const store = useNetworkStore()

  const currentNetwork = computed(() => store.available.find(n => n.id === store.currentNetworkId))

  async function connect() {
    const network = currentNetwork.value
    if (!network) throw new Error('No network selected')
    const svc = getService()
    await svc.connect(network.wsUrl)
    store.setConnected(true)
    startHealthCheck(store)
  }

  async function disconnect() {
    stopHealthCheck()
    const svc = getService()
    await svc.disconnect()
    store.setConnected(false)
  }

  async function switchNetwork(networkId: string) {
    stopHealthCheck()
    const svc = getService()
    const network = store.available.find(n => n.id === networkId)
    if (!network) throw new Error(`Network "${networkId}" not found`)
    await store.switchNetwork(networkId)
    await svc.switchNetwork(network)
    store.setConnected(true)
    startHealthCheck(store)
  }

  async function addCustomNetwork(config: { id: string; name: string; rpcUrl: string; wsUrl: string }) {
    const network = {
      id: config.id,
      name: config.name,
      type: 'custom' as const,
      rpcUrl: config.rpcUrl,
      wsUrl: config.wsUrl,
    }
    store.addCustomNetwork(network)
  }

  function isConnected() {
    return getService().isConnected()
  }

  function getStatus() {
    return getService().getStatus()
  }

  return {
    currentNetwork,
    available: computed(() => store.available),
    connected: computed(() => store.connected),
    connect,
    disconnect,
    switchNetwork,
    addCustomNetwork,
    isConnected,
    getStatus,
  }
}
