import { defineStore } from 'pinia'
import type { WalletState } from '~/types/wallet'
import type { WalletStatus } from '~/types/credential'

export const useWalletStore = defineStore('wallet', {
  state: (): WalletState => ({
    status: 'disconnected' as WalletStatus,
    connectorType: null,
    account: null,
  }),

  actions: {
    setConnected(address: string, publicKey: string) {
      this.status = 'connected'
      this.connectorType = 'secret'
      this.account = { address, publicKey, type: 'secret' }
    },
    setLocked() {
      this.status = 'locked'
      this.account = null
    },
    setDisconnected() {
      this.status = 'disconnected'
      this.connectorType = null
      this.account = null
    },
    setStatus(status: WalletStatus) {
      this.status = status
    },
  },
})
