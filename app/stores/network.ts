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
})
