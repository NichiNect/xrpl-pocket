import type { Wallet, Transaction } from 'xrpl'
import type { CredentialInfo, CredentialType } from '~/types/credential'
import { deriveWalletFromCredential } from '../credential-detector'
import { WebCryptoEncryption } from '../encryption/encryption'
import { IndexedDBStorage } from '../storage/indexed-db'
import type { WalletSession } from '~/types/wallet'

export type WalletServiceStatus = 'disconnected' | 'connected' | 'locked'

export class WalletService {
  private wallet: Wallet | null = null
  private encryption: WebCryptoEncryption
  private storage: IndexedDBStorage
  private credentialInfo: CredentialInfo | null = null

  constructor() {
    this.encryption = new WebCryptoEncryption()
    this.storage = new IndexedDBStorage()
  }

  getStatus(): WalletServiceStatus {
    if (this.wallet) return 'connected'
    return 'disconnected'
  }

  getWallet(): Wallet | null {
    return this.wallet
  }

  getAddress(): string | null {
    return this.wallet?.classicAddress ?? null
  }

  getPublicKey(): string | null {
    return this.wallet?.publicKey ?? null
  }

  getEncryptionProvider(): WebCryptoEncryption {
    return this.encryption
  }

  async connect(credential: CredentialInfo): Promise<string> {
    const derived = deriveWalletFromCredential(credential)
    const { Wallet } = await import('xrpl')
    this.wallet = new Wallet(derived.publicKey, derived.privateKey)
    this.credentialInfo = credential

    const encrypted = await this.encryption.encrypt(credential.normalized)
    const session: WalletSession = {
      connectorType: 'secret',
      encryptedCredential: encrypted,
      address: derived.address,
      publicKey: derived.publicKey,
    }
    await this.storage.save('wallet-session', session)

    return derived.address
  }

  async disconnect(): Promise<void> {
    this.wallet = null
    this.credentialInfo = null
    await this.storage.remove('wallet-session')
    await this.storage.remove('wallet-credential-type')
  }

  async lock(): Promise<void> {
    if (!this.wallet || !this.credentialInfo) {
      return
    }
    const credential = this.credentialInfo
    const encrypted = await this.encryption.encrypt(credential.normalized)
    await this.storage.save('wallet-credential-type', credential.type)
    await this.storage.save('wallet-encrypted', encrypted)
    this.wallet = null
    this.credentialInfo = null
  }

  async unlock(): Promise<string | null> {
    const encrypted = await this.storage.load<string>('wallet-encrypted')
    const typeStr = await this.storage.load<string>('wallet-credential-type')
    if (!encrypted || !typeStr) {
      return null
    }
    const decrypted = await this.encryption.decrypt(encrypted)
    const credential: CredentialInfo = { type: typeStr as CredentialType, normalized: decrypted, raw: decrypted }
    return this.connect(credential)
  }

  async restoreSession(): Promise<WalletServiceStatus> {
    const session = await this.storage.load<WalletSession>('wallet-session')
    const encrypted = await this.storage.load<string>('wallet-encrypted')

    if (encrypted) {
      return 'locked'
    }
    if (session) {
      try {
        const decrypted = await this.encryption.decrypt(session.encryptedCredential)
        const credential: CredentialInfo = {
          type: 'family_seed' as CredentialType,
          normalized: decrypted,
          raw: decrypted,
        }
        await this.connect(credential)
        await this.storage.remove('wallet-encrypted')
        await this.storage.remove('wallet-credential-type')
        return 'connected'
      } catch {
        return 'locked'
      }
    }
    return 'disconnected'
  }

  async signTransaction(txJson: Record<string, unknown>): Promise<{ txBlob: string; hash: string }> {
    if (!this.wallet) {
      throw new Error('Wallet is not connected')
    }
    const result = this.wallet.sign(txJson as Transaction)
    return { txBlob: result.tx_blob, hash: result.hash }
  }
}
