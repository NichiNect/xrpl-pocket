import { defineStore } from 'pinia'
import type { WalletState } from '~/types/wallet'

export const useWalletStore = defineStore('wallet', {
  state: (): WalletState => ({
    connected: false,
    connectorType: null,
    account: null,
  }),
})
