import { useWalletStore } from '~/stores/wallet'

export function useWallet() {
  const store = useWalletStore()
  return {
    connected: computed(() => store.connected),
    account: computed(() => store.account),
    connectorType: computed(() => store.connectorType),
  }
}
