import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useWalletStore } from '~/stores/wallet'

describe('wallet store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts disconnected', () => {
    const store = useWalletStore()
    expect(store.status).toBe('disconnected')
    expect(store.connectorType).toBeNull()
    expect(store.account).toBeNull()
  })

  it('setConnected sets status and account', () => {
    const store = useWalletStore()
    store.setConnected('rTest', 'pubKey')
    expect(store.status).toBe('connected')
    expect(store.connectorType).toBe('secret')
    expect(store.account?.address).toBe('rTest')
    expect(store.account?.publicKey).toBe('pubKey')
    expect(store.account?.type).toBe('secret')
  })

  it('setConnected with xaman connectorType', () => {
    const store = useWalletStore()
    store.setConnected('rTest', 'pubKey', 'xaman')
    expect(store.connectorType).toBe('xaman')
    expect(store.account?.type).toBe('xaman')
  })

  it('setLocked clears account but sets locked status', () => {
    const store = useWalletStore()
    store.setConnected('rTest', 'pubKey')
    store.setLocked()
    expect(store.status).toBe('locked')
    expect(store.account).toBeNull()
  })

  it('setDisconnected resets everything', () => {
    const store = useWalletStore()
    store.setConnected('rTest', 'pubKey')
    store.setDisconnected()
    expect(store.status).toBe('disconnected')
    expect(store.connectorType).toBeNull()
    expect(store.account).toBeNull()
  })

  it('setStatus sets status only', () => {
    const store = useWalletStore()
    store.setStatus('locked')
    expect(store.status).toBe('locked')
    expect(store.connectorType).toBeNull()
    expect(store.account).toBeNull()
  })
})
