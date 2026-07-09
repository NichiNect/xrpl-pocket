export type NetworkType = 'mainnet' | 'testnet' | 'devnet' | 'custom'

export interface NetworkConfig {
  id: string
  name: string
  type: NetworkType
  rpcUrl: string
  wsUrl: string
}

export interface NetworkState {
  currentNetworkId: string
  available: NetworkConfig[]
  connected: boolean
}
