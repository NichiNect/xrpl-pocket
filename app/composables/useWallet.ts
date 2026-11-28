import { useWalletStore } from '~/stores/wallet'
import { WalletManager } from '~/services/wallet-manager'
import type { CredentialInfo } from '~/types/credential'
import type { PendingPayload } from '~/services/connector/xaman-connector'
import type { XamanConfig } from '~/types/xaman'
import type { NetworkConfig } from '~/types/network'
import type { SignResult } from '~/types/connector'

let manager: WalletManager | null = null

function getManager(): WalletManager {
  if (!manager) {
    manager = new WalletManager()
  }
  return manager
}

export function useWallet() {
  const store = useWalletStore()

  async function connect(credential: CredentialInfo, password: string) {
    const m = getManager()
    const account = await m.connectWithCredential(credential, password)
    store.setConnected(account.address, account.publicKey, 'secret')
    return account
  }

  async function disconnect() {
    const m = getManager()
    await m.disconnect()
    store.setDisconnected()
  }

  async function lock() {
    const m = getManager()
    await m.lock()
    store.setLocked()
  }

  async function unlock(password: string) {
    const m = getManager()
    const account = await m.unlock(password)
    if (account) {
      store.setConnected(account.address, account.publicKey, 'secret')
    }
    return account
  }

  async function revealSecret(password: string): Promise<string> {
    return getManager().revealSecret(password)
  }

  async function restoreSession() {
    const m = getManager()
    const result = await m.restoreSession()
    if (result === 'xaman') {
      const xc = m.getXamanConnector()
      const session = xc.getSession()
      if (session) {
        store.setConnected(session.address, session.publicKey, 'xaman')
      }
      return result
    }
    store.setStatus(result)
    if (result === 'connected') {
      const addr = m.getWalletService().getAddress()
      const pubKey = m.getWalletService().getPublicKey()
      if (addr && pubKey) {
        store.setConnected(addr, pubKey, 'secret')
      }
    }
    return result
  }

  async function initXamanSignIn(network?: NetworkConfig): Promise<PendingPayload> {
    const m = getManager()
    const config = await m.loadXamanConfig()
    if (!config) {
      throw new Error('Xaman API not configured. Add your API credentials in Settings.')
    }
    m.getXamanConnector().setConfig(config)
    return m.initXamanSignIn(network)
  }

  async function connectXaman(): Promise<void> {
    const m = getManager()
    const account = await m.connectWithXaman()
    store.setConnected(account.address, account.publicKey, 'xaman')
  }

  function cancelXamanPending(): void {
    const m = getManager()
    m.cancelXamanPending()
  }

  async function saveXamanConfig(config: XamanConfig): Promise<void> {
    const m = getManager()
    await m.saveXamanConfig(config)
  }

  async function loadXamanConfig(): Promise<XamanConfig | null> {
    const m = getManager()
    return m.loadXamanConfig()
  }

  async function hasXamanConfig(): Promise<boolean> {
    const m = getManager()
    return m.hasXamanConfig()
  }

  async function testXamanConnection(): Promise<boolean> {
    const m = getManager()
    const config = await m.loadXamanConfig()
    if (!config) throw new Error('No Xaman config saved')
    return m.testXamanConfig(config)
  }

  function getPendingPayload(): PendingPayload | null {
    return getManager().getXamanConnector().getPendingPayload()
  }

  function getAddress() {
    return getManager().getWalletService().getAddress()
  }

  function getPublicKey(): string | null {
    return store.account?.publicKey ?? null
  }

  async function signTransaction(txJson: Record<string, unknown>): Promise<SignResult> {
    const m = getManager()
    const ct = store.connectorType
    if (!ct) throw new Error('No active wallet connector')

    if (ct === 'secret') {
      return m.getSecretConnector().signTransaction(txJson)
    }
    return m.getXamanConnector().signTransaction(txJson)
  }

  return {
    status: computed(() => store.status),
    account: computed(() => store.account),
    connectorType: computed(() => store.connectorType),
    isConnected: computed(() => store.status === 'connected'),
    isLocked: computed(() => store.status === 'locked'),
    isDisconnected: computed(() => store.status === 'disconnected'),
    address: computed(() => store.account?.address ?? null),
    connect,
    disconnect,
    lock,
    unlock,
    revealSecret,
    restoreSession,
    getAddress,
    getPublicKey,
    signTransaction,
    initXamanSignIn,
    connectXaman,
    cancelXamanPending,
    saveXamanConfig,
    loadXamanConfig,
    hasXamanConfig,
    getPendingPayload,
    testXamanConnection,
  }
}
