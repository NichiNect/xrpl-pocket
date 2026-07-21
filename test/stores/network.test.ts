import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useNetworkStore } from '~/stores/network'

describe('network store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts with testnet as default', () => {
    const store = useNetworkStore()
    expect(store.currentNetworkId).toBe('testnet')
  })

  it('has 3 default networks', () => {
    const store = useNetworkStore()
    expect(store.available).toHaveLength(3)
    expect(store.available.map(n => n.id)).toEqual(['mainnet', 'testnet', 'devnet'])
  })

  it('starts disconnected', () => {
    const store = useNetworkStore()
    expect(store.connected).toBe(false)
  })

  it('setConnected changes connected flag', () => {
    const store = useNetworkStore()
    store.setConnected(true)
    expect(store.connected).toBe(true)
    store.setConnected(false)
    expect(store.connected).toBe(false)
  })

  it('switchNetwork changes currentNetworkId and sets connected false', async () => {
    const store = useNetworkStore()
    store.setConnected(true)
    await store.switchNetwork('mainnet')
    expect(store.currentNetworkId).toBe('mainnet')
    expect(store.connected).toBe(false)
  })

  it('switchNetwork throws for unknown network', async () => {
    const store = useNetworkStore()
    await expect(store.switchNetwork('unknown')).rejects.toThrow('Network "unknown" not found')
  })

  it('addCustomNetwork adds new network', () => {
    const store = useNetworkStore()
    const custom = {
      id: 'customnet',
      name: 'Custom Net',
      type: 'custom' as const,
      rpcUrl: 'https://custom.example.com',
      wsUrl: 'wss://custom.example.com',
    }
    store.addCustomNetwork(custom)
    expect(store.available).toHaveLength(4)
    expect(store.available.find(n => n.id === 'customnet')).toEqual(custom)
  })

  it('addCustomNetwork updates existing network with same id', () => {
    const store = useNetworkStore()
    const update = {
      id: 'testnet',
      name: 'Updated Testnet',
      type: 'testnet' as const,
      rpcUrl: 'https://updated.example.com',
      wsUrl: 'wss://updated.example.com',
    }
    store.addCustomNetwork(update)
    const net = store.available.find(n => n.id === 'testnet')
    expect(net?.name).toBe('Updated Testnet')
    expect(net?.rpcUrl).toBe('https://updated.example.com')
  })

  it('removeNetwork removes custom network only', () => {
    const store = useNetworkStore()
    const custom = {
      id: 'customnet',
      name: 'Custom Net',
      type: 'custom' as const,
      rpcUrl: 'https://custom.example.com',
      wsUrl: 'wss://custom.example.com',
    }
    store.addCustomNetwork(custom)
    store.removeNetwork('customnet')
    expect(store.available).toHaveLength(3)
    expect(store.available.find(n => n.id === 'customnet')).toBeUndefined()
  })

  it('removeNetwork does not remove non-custom networks', () => {
    const store = useNetworkStore()
    store.removeNetwork('mainnet')
    expect(store.available.some(n => n.id === 'mainnet')).toBe(true)
  })
})
