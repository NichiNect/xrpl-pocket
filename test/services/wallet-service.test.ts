import { describe, it, expect, beforeEach, vi } from 'vitest'
import { WalletService } from '~/services/wallet/wallet-service'
import { CredentialType } from '~/types/credential'
import type { CredentialInfo } from '~/types/credential'

const { mockSave, mockLoad, mockRemove, mockEncrypt, mockDecrypt } = vi.hoisted(() => ({
  mockSave: vi.fn<[string, unknown], Promise<void>>().mockResolvedValue(undefined),
  mockLoad: vi.fn<[string], Promise<unknown>>().mockResolvedValue(null),
  mockRemove: vi.fn<[string], Promise<void>>().mockResolvedValue(undefined),
  mockEncrypt: vi.fn<[string], Promise<string>>().mockResolvedValue('encrypted-data'),
  mockDecrypt: vi.fn<[string], Promise<string>>().mockResolvedValue('decrypted-data'),
}))

vi.mock('~/services/storage/indexed-db', () => ({
  IndexedDBStorage: class {
    save = mockSave
    load = mockLoad
    remove = mockRemove
    clear = vi.fn()
  },
}))

vi.mock('~/services/encryption/encryption', () => ({
  WebCryptoEncryption: class {
    encrypt = mockEncrypt
    decrypt = mockDecrypt
  },
}))

const mockDeriveWallet = vi.hoisted(() =>
  vi.fn().mockReturnValue({
    address: 'rG1QQv2nh2gr7RCZ1P8YYcBUcCCaVq18E',
    publicKey: 'ED9431C5F12D0B6F7A3F2B1E8C9D0A4B5C6D7E8F9A0B1C2D3E4F5A6B7C8D9E0F',
    privateKey: 'EDB1C2D3E4F5A6B7C8D9E0F1A2B3C4D5E6F7A8B9C0D1E2F3A4B5C6D7E8F9A0',
  })
)

vi.mock('~/services/credential-detector', () => ({
  deriveWalletFromCredential: mockDeriveWallet,
}))

const TEST_ADDRESS = 'rG1QQv2nh2gr7RCZ1P8YYcBUcCCaVq18E'
const TEST_PUBLIC_KEY = 'ED9431C5F12D0B6F7A3F2B1E8C9D0A4B5C6D7E8F9A0B1C2D3E4F5A6B7C8D9E0F'

const testCredential: CredentialInfo = {
  type: CredentialType.Ed25519Seed,
  normalized: 'sEdTestSeed',
  raw: 'sEdTestSeed',
}

describe('WalletService', () => {
  let service: WalletService

  beforeEach(() => {
    mockSave.mockClear()
    mockLoad.mockClear()
    mockRemove.mockClear()
    mockEncrypt.mockClear()
    mockDecrypt.mockClear()
    vi.mocked(mockEncrypt).mockResolvedValue('encrypted-data')
    vi.mocked(mockDecrypt).mockResolvedValue('decrypted-data')
    vi.mocked(mockDeriveWallet).mockReturnValue({
      address: TEST_ADDRESS,
      publicKey: TEST_PUBLIC_KEY,
      privateKey: 'EDB1C2D3E4F5A6B7C8D9E0F1A2B3C4D5E6F7A8B9C0D1E2F3A4B5C6D7E8F9A0',
    })
    service = new WalletService()
  })

  it('getStatus returns disconnected initially', () => {
    expect(service.getStatus()).toBe('disconnected')
  })

  it('connect with valid credential returns address', async () => {
    const address = await service.connect(testCredential)

    expect(address).toBe(TEST_ADDRESS)
    expect(service.getStatus()).toBe('connected')
  })

  it('connect saves session to IndexedDB', async () => {
    await service.connect(testCredential)

    expect(mockEncrypt).toHaveBeenCalledWith('sEdTestSeed')
    expect(mockSave).toHaveBeenCalledWith('wallet-session', expect.objectContaining({
      connectorType: 'secret',
      address: TEST_ADDRESS,
      publicKey: TEST_PUBLIC_KEY,
    }))
  })

  it('getAddress returns the connected address', async () => {
    await service.connect(testCredential)

    expect(service.getAddress()).toBe(TEST_ADDRESS)
  })

  it('getPublicKey returns the connected public key', async () => {
    await service.connect(testCredential)

    expect(service.getPublicKey()).toBe(TEST_PUBLIC_KEY)
  })

  it('signTransaction throws when not connected', async () => {
    await expect(service.signTransaction({})).rejects.toThrow('Wallet is not connected')
  })

  it('disconnect clears wallet and removes session', async () => {
    await service.connect(testCredential)
    expect(service.getAddress()).toBe(TEST_ADDRESS)

    await service.disconnect()

    expect(service.getAddress()).toBeNull()
    expect(service.getStatus()).toBe('disconnected')
    expect(mockRemove).toHaveBeenCalledWith('wallet-session')
    expect(mockRemove).toHaveBeenCalledWith('wallet-credential-type')
  })

  it('lock encrypts credential and nulls wallet', async () => {
    await service.connect(testCredential)
    expect(service.getStatus()).toBe('connected')

    await service.lock()

    expect(mockEncrypt).toHaveBeenCalledWith('sEdTestSeed')
    expect(mockSave).toHaveBeenCalledWith('wallet-credential-type', CredentialType.Ed25519Seed)
    expect(mockSave).toHaveBeenCalledWith('wallet-encrypted', 'encrypted-data')
    expect(service.getAddress()).toBeNull()
    expect(service.getStatus()).toBe('disconnected')
  })

  it('unlock restores wallet from encrypted storage', async () => {
    vi.mocked(mockLoad).mockImplementation(async (key: string) => {
      if (key === 'wallet-encrypted') return 'encrypted-credential'
      if (key === 'wallet-credential-type') return CredentialType.Ed25519Seed
      return null
    })
    vi.mocked(mockDecrypt).mockResolvedValue('sEdTestSeed')

    const address = await service.unlock()

    expect(address).toBe(TEST_ADDRESS)
    expect(mockDecrypt).toHaveBeenCalledWith('encrypted-credential')
    expect(service.getAddress()).toBe(TEST_ADDRESS)
    expect(service.getStatus()).toBe('connected')
  })
})
