import type { ConnectorType, ConnectorAccount } from './connector'

export interface WalletState {
  connected: boolean
  connectorType: ConnectorType | null
  account: ConnectorAccount | null
}

export interface WalletSession {
  connectorType: ConnectorType
}
