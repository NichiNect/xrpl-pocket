import { useWalletStore } from '~/stores/wallet'
import { WalletManager } from '~/services/wallet-manager'
import type { CredentialInfo } from '~/types/credential'

let manager: WalletManager | null = null

function getManager(): WalletManager {
  if (!manager) {
    manager = new WalletManager()
  }
  return manager
}

export function useWallet() {
  const store = useWalletStore()

  async function connect(credential: CredentialInfo) {
    const m = getManager()
    const account = await m.connectWithCredential(credential)
    store.setConnected(account.address, account.publicKey)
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

  async function unlock() {
    const m = getManager()
    const account = await m.unlock()
    if (account) {
      store.setConnected(account.address, account.publicKey)
    }
    return account
  }

  async function restoreSession() {
    const m = getManager()
    const status = await m.restoreSession()
    store.setStatus(status)
    if (status === 'connected') {
      const addr = m.getWalletService().getAddress()
      const pubKey = m.getWalletService().getPublicKey()
      if (addr && pubKey) {
        store.setConnected(addr, pubKey)
      }
    }
    return status
  }

  function getAddress() {
    return getManager().getWalletService().getAddress()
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
    restoreSession,
    getAddress,
  }
}
