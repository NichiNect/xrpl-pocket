import type { CredentialInfo } from './credential'

export type ConnectorType = 'secret' | 'xaman'

export interface ConnectorAccount {
  address: string
  publicKey: string
  type: ConnectorType
}

export interface SignResult {
  txBlob: string
  hash: string
}

export interface Connector {
  readonly type: ConnectorType
  connect(credential?: CredentialInfo): Promise<ConnectorAccount>
  disconnect(): Promise<void>
  isConnected(): boolean
  getAccount(): ConnectorAccount | null
  getAddress(): string | null
  getPublicKey(): string | null
  signTransaction(txJson: Record<string, unknown>): Promise<SignResult>
}
