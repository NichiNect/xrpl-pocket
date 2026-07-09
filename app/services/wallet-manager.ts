import type { Connector, ConnectorType, ConnectorAccount } from '~/types/connector'
import type { WalletSession } from '~/types/wallet'
import { SecretConnector } from './connector/secret-connector'
import { XamanConnector } from './connector/xaman-connector'
import { IndexedDBStorage } from './storage/indexed-db'

export class WalletManager {
  private connectors: Map<ConnectorType, Connector> = new Map()
  private activeConnector: Connector | null = null
  private storage: IndexedDBStorage

  constructor() {
    this.storage = new IndexedDBStorage()
    this.registerBuiltinConnectors()
  }

  private registerBuiltinConnectors(): void {
    this.registerConnector(new SecretConnector())
    this.registerConnector(new XamanConnector())
  }

  registerConnector(connector: Connector): void {
    this.connectors.set(connector.type, connector)
  }

  getConnector(type: ConnectorType): Connector | null {
    return this.connectors.get(type) ?? null
  }

  getActiveConnector(): Connector | null {
    return this.activeConnector
  }

  async connect(type: ConnectorType): Promise<ConnectorAccount> {
    const connector = this.connectors.get(type)
    if (!connector) {
      throw new Error(`No connector registered for type: ${type}`)
    }
    const account = await connector.connect()
    this.activeConnector = connector
    await this.saveSession({ connectorType: type })
    return account
  }

  async disconnect(): Promise<void> {
    if (this.activeConnector) {
      await this.activeConnector.disconnect()
      this.activeConnector = null
    }
    await this.storage.remove('wallet-session')
  }

  async restoreSession(): Promise<ConnectorAccount | null> {
    const session = await this.storage.load<WalletSession>('wallet-session')
    if (!session) {
      return null
    }
    const connector = this.connectors.get(session.connectorType)
    if (!connector) {
      return null
    }
    this.activeConnector = connector
    return connector.getAccount()
  }

  private async saveSession(session: WalletSession): Promise<void> {
    await this.storage.save('wallet-session', session)
  }
}
