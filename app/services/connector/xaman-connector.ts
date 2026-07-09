import type { Connector, ConnectorAccount, SignResult } from '~/types/connector'

export class XamanConnector implements Connector {
  readonly type = 'xaman' as const
  private account: ConnectorAccount | null = null

  async connect(): Promise<ConnectorAccount> {
    throw new Error('XamanConnector: connect not implemented yet')
  }

  async disconnect(): Promise<void> {
    this.account = null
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

  async signTransaction(_txJson: Record<string, unknown>): Promise<SignResult> {
    throw new Error('XamanConnector: signTransaction not implemented yet')
  }
}
