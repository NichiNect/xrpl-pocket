import { defineStore } from 'pinia'
import type { WalletState } from '~/types/wallet'
import type { WalletStatus } from '~/types/credential'
import type { ConnectorType } from '~/types/connector'

export const useWalletStore = defineStore('wallet', {
  state: (): WalletState => ({
    status: 'disconnected' as WalletStatus,
    connectorType: null,
    account: null,
  }),

  actions: {
    setConnected(address: string, publicKey: string, connectorType: ConnectorType = 'secret') {
      this.status = 'connected'
      this.connectorType = connectorType
      this.account = { address, publicKey, type: connectorType }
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
