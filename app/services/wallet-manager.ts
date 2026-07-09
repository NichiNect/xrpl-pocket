import type { ConnectorType, ConnectorAccount } from '~/types/connector'
import { SecretConnector } from './connector/secret-connector'
import { WalletService } from './wallet/wallet-service'
import type { CredentialInfo } from '~/types/credential'
import type { WalletServiceStatus } from './wallet/wallet-service'

export class WalletManager {
  private secretConnector: SecretConnector
  private walletService: WalletService

  constructor() {
    this.secretConnector = new SecretConnector()
    this.walletService = new WalletService()
  }

  getWalletService(): WalletService {
    return this.walletService
  }

  getSecretConnector(): SecretConnector {
    return this.secretConnector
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

  async disconnect(): Promise<void> {
    await this.walletService.disconnect()
    await this.secretConnector.disconnect()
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

  async restoreSession(): Promise<WalletServiceStatus> {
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
