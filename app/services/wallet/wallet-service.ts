import type { Wallet, Transaction } from 'xrpl'
import type { CredentialInfo } from '~/types/credential'
import { deriveWalletFromCredential } from '../credential-detector'
import { WebCryptoEncryption, clearLegacyEncryptionKey } from '../encryption/encryption'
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

  async connect(credential: CredentialInfo, password: string): Promise<string> {
    const derived = deriveWalletFromCredential(credential)
    const { Wallet } = await import('xrpl')
    this.wallet = new Wallet(derived.publicKey, derived.privateKey)
    this.credentialInfo = credential

    const encrypted = await this.encryption.encrypt(credential.normalized, password)
    const session: WalletSession = {
      connectorType: 'secret',
      credentialType: credential.type,
      encryptedCredential: encrypted,
      address: derived.address,
      publicKey: derived.publicKey,
    }
    await this.storage.save('wallet-session', session)
    await this.storage.remove('wallet-encrypted')
    await this.storage.remove('wallet-credential-type')

    return derived.address
  }

  async disconnect(): Promise<void> {
    this.wallet = null
    this.credentialInfo = null
    await this.storage.remove('wallet-session')
    await this.storage.remove('wallet-encrypted')
    await this.storage.remove('wallet-credential-type')
    clearLegacyEncryptionKey()
  }

  async lock(): Promise<void> {
    this.wallet = null
    this.credentialInfo = null
  }

  async unlock(password: string): Promise<string | null> {
    const session = await this.storage.load<WalletSession>('wallet-session')
    if (!session || !session.encryptedCredential) {
      return null
    }
    const decrypted = await this.encryption.decrypt(session.encryptedCredential, password)
    const credential: CredentialInfo = {
      type: session.credentialType,
      normalized: decrypted,
      raw: decrypted,
    }
    const derived = deriveWalletFromCredential(credential)
    const { Wallet } = await import('xrpl')
    this.wallet = new Wallet(derived.publicKey, derived.privateKey)
    this.credentialInfo = credential
    return derived.address
  }

  async restoreSession(): Promise<WalletServiceStatus> {
    if (this.wallet) {
      return 'connected'
    }
    const session = await this.storage.load<WalletSession>('wallet-session')
    const legacyEncrypted = await this.storage.load<string>('wallet-encrypted')

    if (session?.encryptedCredential || legacyEncrypted) {
      return 'locked'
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

  async revealSecret(password: string): Promise<string> {
    const session = await this.storage.load<WalletSession>('wallet-session')
    if (!session?.encryptedCredential) {
      throw new Error('No encrypted wallet vault found')
    }
    return this.encryption.decrypt(session.encryptedCredential, password)
  }
}
