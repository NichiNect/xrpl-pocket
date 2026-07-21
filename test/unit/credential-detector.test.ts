import { describe, it, expect, vi } from 'vitest'

vi.mock('ripple-address-codec', () => ({
  decodeSeed: (seed: string) => {
    if (seed === 'sEdVXvwFz7ZJb9oJ9KHsMNuULTozRk') return { type: 'ed25519', bytes: new Uint8Array(16) }
    if (seed === 'sn3nxiW7v8K8z4oJyKJsPKaEKMj7C') return { type: 'secp256k1', bytes: new Uint8Array(16) }
    if (seed.startsWith('sEd')) throw new Error('Invalid checksum')
    throw new Error('Unknown letter - invalid base58 character')
  },
}))

vi.mock('ripple-keypairs', () => ({
  deriveAddress: (pub: string) => 'rG1QQv2nh2gr7RCZ1P8YYcBUcCCaVq18E',
}))

vi.mock('@noble/curves/ed25519', () => ({
  ed25519: {
    getPublicKey: (priv: Uint8Array) => new Uint8Array(32).fill(1),
  },
}))

vi.mock('@noble/curves/secp256k1', () => ({
  secp256k1: {
    getPublicKey: (priv: Uint8Array, compressed: boolean) => new Uint8Array(33).fill(2),
  },
}))

vi.mock('@noble/curves/abstract/utils', () => {
  const badHex = 'gg' + '00'.repeat(31)
  return {
    hexToBytes: (hex: string) => {
      if (hex === badHex) throw new Error('Invalid hex string')
      return new Uint8Array(hex.length / 2).fill(1)
    },
    bytesToHex: (bytes: Uint8Array) => 'ed' + '01'.repeat(32),
  }
})

import { detectCredential, deriveWalletFromCredential } from '~/services/credential-detector'
import { CredentialType } from '~/types/credential'

describe('detectCredential', () => {
  it('returns detected false for empty string', () => {
    const result = detectCredential('')
    expect(result.detected).toBe(false)
    expect(result.info).toBeNull()
    expect(result.error).toBe('Please enter a credential.')
  })

  it('detects valid Ed25519 seed', () => {
    const result = detectCredential('sEdVXvwFz7ZJb9oJ9KHsMNuULTozRk')
    expect(result.detected).toBe(true)
    expect(result.info?.type).toBe(CredentialType.Ed25519Seed)
    expect(result.error).toBeNull()
  })

  it('detects valid Family seed', () => {
    const result = detectCredential('sn3nxiW7v8K8z4oJyKJsPKaEKMj7C')
    expect(result.detected).toBe(true)
    expect(result.info?.type).toBe(CredentialType.FamilySeed)
    expect(result.error).toBeNull()
  })

  it('detects ed25519 private key from hex starting with ed', () => {
    const result = detectCredential('ed' + '0'.repeat(62))
    expect(result.detected).toBe(true)
    expect(result.info?.type).toBe(CredentialType.Ed25519PrivateKey)
    expect(result.error).toBeNull()
  })

  it('detects secp256k1 private key from hex not starting with ed', () => {
    const result = detectCredential('a0' + '0'.repeat(62))
    expect(result.detected).toBe(true)
    expect(result.info?.type).toBe(CredentialType.Secp256k1PrivateKey)
    expect(result.error).toBeNull()
  })

  it('returns error for unrecognized input', () => {
    const result = detectCredential('INVALID!!')
    expect(result.detected).toBe(false)
    expect(result.info).toBeNull()
    expect(result.error).toBe('Unrecognized credential format. Enter an XRPL seed (s... or sEd...) or a 64-character hex private key.')
  })

  it('returns error about checksum for invalid seed', () => {
    const result = detectCredential('sEd1234')
    expect(result.detected).toBe(false)
    expect(result.info).toBeNull()
    expect(result.error).toContain('checksum')
  })

  it('returns error about invalid hex characters', () => {
    const result = detectCredential('gg' + '00'.repeat(31))
    expect(result.detected).toBe(false)
    expect(result.info).toBeNull()
    expect(result.error).toContain('hex')
  })
})

describe('deriveWalletFromCredential', () => {
  it('derives wallet from Ed25519 seed', () => {
    const result = deriveWalletFromCredential({
      type: CredentialType.Ed25519Seed,
      normalized: 'sEdVXvwFz7ZJb9oJ9KHsMNuULTozRk',
      raw: 'sEdVXvwFz7ZJb9oJ9KHsMNuULTozRk',
    })
    expect(result.address).toBe('rG1QQv2nh2gr7RCZ1P8YYcBUcCCaVq18E')
    expect(result.publicKey).toBeTruthy()
    expect(result.privateKey).toBeTruthy()
  })

  it('derives wallet from Family seed', () => {
    const result = deriveWalletFromCredential({
      type: CredentialType.FamilySeed,
      normalized: 'sn3nxiW7v8K8z4oJyKJsPKaEKMj7C',
      raw: 'sn3nxiW7v8K8z4oJyKJsPKaEKMj7C',
    })
    expect(result.address).toBe('rG1QQv2nh2gr7RCZ1P8YYcBUcCCaVq18E')
    expect(result.publicKey).toBeTruthy()
    expect(result.privateKey).toBeTruthy()
  })
})
