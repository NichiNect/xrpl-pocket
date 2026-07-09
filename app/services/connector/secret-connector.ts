import type { Connector, ConnectorAccount, SignResult } from '~/types/connector'
import type { CredentialInfo } from '~/types/credential'

export class SecretConnector implements Connector {
  readonly type = 'secret' as const
  private account: ConnectorAccount | null = null
  private signer: ((tx: Record<string, unknown>) => Promise<SignResult>) | null = null

  setSigner(fn: (tx: Record<string, unknown>) => Promise<SignResult>): void {
    this.signer = fn
  }

  setAccountInfo(address: string, publicKey: string): void {
    this.account = { address, publicKey, type: 'secret' }
  }

  async connect(_credential?: CredentialInfo): Promise<ConnectorAccount> {
    if (!this.account) {
      throw new Error('SecretConnector: account not set. Call setAccountInfo first.')
    }
    return this.account
  }

  async disconnect(): Promise<void> {
    this.account = null
    this.signer = null
  }

  isConnected(): boolean {
    return this.account !== null
  }

  getAccount(): ConnectorAccount | null {
    return this.account
  }

  getAddress(): string | null {
    return this.account?.address ?? null
  }

  getPublicKey(): string | null {
    return this.account?.publicKey ?? null
  }

  async signTransaction(txJson: Record<string, unknown>): Promise<SignResult> {
    if (!this.signer) {
      throw new Error('SecretConnector: signer not set')
    }
    return this.signer(txJson)
  }
}
