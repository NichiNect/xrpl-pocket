import type { ConnectorType, ConnectorAccount } from './connector'
import type { CredentialType, WalletStatus } from './credential'

export interface WalletState {
  status: WalletStatus
  connectorType: ConnectorType | null
  account: ConnectorAccount | null
}

export interface WalletSession {
  connectorType: ConnectorType
  credentialType: CredentialType
  encryptedCredential: string
  address: string
  publicKey: string
}
