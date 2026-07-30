import type { ConnectorType, ConnectorAccount } from '~/types/connector'
import { SecretConnector } from './connector/secret-connector'
import { XamanConnector } from './connector/xaman-connector'
import type { PendingPayload } from './connector/xaman-connector'
import { WalletService } from './wallet/wallet-service'
import type { CredentialInfo } from '~/types/credential'
import type { WalletServiceStatus } from './wallet/wallet-service'
import type { XamanConfig, XamanSession } from '~/types/xaman'
import { XamanApi } from './xaman/xaman-api'
import { IndexedDBStorage } from './storage/indexed-db'
import type { NetworkConfig } from '~/types/network'

const STORAGE_KEY_XAMAN_SESSION = 'xaman-session'
const STORAGE_KEY_XAMAN_CONFIG = 'xaman-config'

export class WalletManager {
  private secretConnector: SecretConnector
  private xamanConnector: XamanConnector
  private walletService: WalletService
  private storage: IndexedDBStorage

  constructor() {
    this.secretConnector = new SecretConnector()
    this.xamanConnector = new XamanConnector()
    this.walletService = new WalletService()
    this.storage = new IndexedDBStorage()
  }

  getWalletService(): WalletService {
    return this.walletService
  }

  getSecretConnector(): SecretConnector {
    return this.secretConnector
  }

  getXamanConnector(): XamanConnector {
    return this.xamanConnector
  }

  async connectWithCredential(credential: CredentialInfo): Promise<ConnectorAccount> {
    const address = await this.walletService.connect(credential)
    const pubKey = this.walletService.getPublicKey()!

    const signer = async (tx: Record<string, unknown>) => {
      return this.walletService.signTransaction(tx)
    }
    this.secretConnector.setSigner(signer)
    this.secretConnector.setAccountInfo(address, pubKey)

    return this.secretConnector.connect()
  }

  async initXamanSignIn(network?: NetworkConfig): Promise<PendingPayload> {
    return this.xamanConnector.initSignIn(network)
  }

  async connectWithXaman(): Promise<ConnectorAccount> {
    const account = await this.xamanConnector.connect()
    const session = this.xamanConnector.getSession()
    if (session) {
      await this.storage.save(STORAGE_KEY_XAMAN_SESSION, session)
    }
    return account
  }

  async restoreXamanSession(): Promise<ConnectorAccount | null> {
    const config = await this.loadXamanConfig()
    const session = await this.storage.load<XamanSession>(STORAGE_KEY_XAMAN_SESSION)
    if (!config || !session) {
      return null
    }
    this.xamanConnector.setConfig(config)
    return this.xamanConnector.reconnect(session)
  }

  async saveXamanConfig(config: XamanConfig): Promise<void> {
    const encrypted = await this.walletService.getEncryptionProvider().encrypt(JSON.stringify(config))
    await this.storage.save(STORAGE_KEY_XAMAN_CONFIG, encrypted)
    this.xamanConnector.setConfig(config)
  }

  async loadXamanConfig(): Promise<XamanConfig | null> {
    const encrypted = await this.storage.load<string>(STORAGE_KEY_XAMAN_CONFIG)
    if (!encrypted) return null
    try {
      const decrypted = await this.walletService.getEncryptionProvider().decrypt(encrypted)
      return JSON.parse(decrypted) as XamanConfig
    } catch {
      return null
    }
  }

  async hasXamanConfig(): Promise<boolean> {
    const config = await this.loadXamanConfig()
    return config !== null
  }

  async testXamanConfig(config: XamanConfig): Promise<boolean> {
    const api = new XamanApi(config)
    await api.testConnection()
    return true
  }

  cancelXamanPending(): void {
    this.xamanConnector.cancelPending()
  }

  async disconnect(): Promise<void> {
    await this.walletService.disconnect()
    await this.secretConnector.disconnect()
    this.xamanConnector.dispose()
    await this.storage.remove(STORAGE_KEY_XAMAN_SESSION)
  }

  async lock(): Promise<void> {
    await this.walletService.lock()
    await this.secretConnector.disconnect()
  }

  async unlock(): Promise<ConnectorAccount | null> {
    const address = await this.walletService.unlock()
    if (!address) return null

    const pubKey = this.walletService.getPublicKey()!
    const signer = async (tx: Record<string, unknown>) => {
      return this.walletService.signTransaction(tx)
    }
    this.secretConnector.setSigner(signer)
    this.secretConnector.setAccountInfo(address, pubKey)
    return this.secretConnector.connect()
  }

  async restoreSession(): Promise<WalletServiceStatus | 'xaman'> {
    const xamanAccount = await this.restoreXamanSession()
    if (xamanAccount) {
      return 'xaman'
    }

    const status = await this.walletService.restoreSession()
    if (status === 'connected') {
      const signer = async (tx: Record<string, unknown>) => {
        return this.walletService.signTransaction(tx)
      }
      this.secretConnector.setSigner(signer)
      const address = this.walletService.getAddress()!
      const pubKey = this.walletService.getPublicKey()!
      this.secretConnector.setAccountInfo(address, pubKey)
      await this.secretConnector.connect()
    }
    return status
  }
}
