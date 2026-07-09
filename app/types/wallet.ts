import type { ConnectorType, ConnectorAccount } from './connector'
import type { WalletStatus } from './credential'

export interface WalletState {
  status: WalletStatus
  connectorType: ConnectorType | null
  account: ConnectorAccount | null
}

export interface WalletSession {
  connectorType: ConnectorType
  encryptedCredential: string
  address: string
  publicKey: string
}
