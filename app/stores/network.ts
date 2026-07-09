import { defineStore } from 'pinia'
import type { NetworkState, NetworkConfig } from '~/types/network'

const DEFAULT_NETWORKS: NetworkConfig[] = [
  {
    id: 'mainnet',
    name: 'Mainnet',
    type: 'mainnet',
    rpcUrl: 'https://xrplcluster.com',
    wsUrl: 'wss://xrplcluster.com',
  },
  {
    id: 'testnet',
    name: 'Testnet',
    type: 'testnet',
    rpcUrl: 'https://s.altnet.rippletest.net:51234',
    wsUrl: 'wss://s.altnet.rippletest.net:51233',
  },
  {
    id: 'devnet',
    name: 'Devnet',
    type: 'devnet',
    rpcUrl: 'https://s.devnet.rippletest.net:51234',
    wsUrl: 'wss://s.devnet.rippletest.net:51233',
  },
]

export const useNetworkStore = defineStore('network', {
  state: (): NetworkState => ({
    currentNetworkId: 'testnet',
    available: DEFAULT_NETWORKS,
    connected: false,
  }),

  actions: {
    setConnected(connected: boolean) {
      this.connected = connected
    },

    async switchNetwork(networkId: string) {
      const network = this.available.find(n => n.id === networkId)
      if (!network) {
        throw new Error(`Network "${networkId}" not found`)
      }
      this.currentNetworkId = networkId
      this.connected = false
    },

    addCustomNetwork(network: NetworkConfig) {
      const existing = this.available.find(n => n.id === network.id)
      if (existing) {
        Object.assign(existing, network)
        return
      }
      this.available.push(network)
    },

    removeNetwork(networkId: string) {
      const network = this.available.find(n => n.id === networkId)
      if (network?.type === 'custom') {
        this.available = this.available.filter(n => n.id !== networkId)
      }
    },
  },
})
