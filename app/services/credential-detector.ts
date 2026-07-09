import { decodeSeed } from 'ripple-address-codec'
import { deriveAddress } from 'ripple-keypairs'
import { Wallet } from 'xrpl'
import { ed25519 } from '@noble/curves/ed25519'
import { secp256k1 } from '@noble/curves/secp256k1'
import { hexToBytes, bytesToHex } from '@noble/curves/abstract/utils'
import type { CredentialInfo, CredentialDetectionResult } from '~/types/credential'
import { CredentialType } from '~/types/credential'

const ED25519_SEED_PREFIX = 'sEd'
const FAMILY_SEED_PREFIX = 's'
const HEX_REGEX = /^[0-9a-fA-F]+$/
const PRIVATE_KEY_HEX_LENGTH = 64

function isHex(value: string, length: number): boolean {
  return value.length === length && HEX_REGEX.test(value)
}

function detectByPrefix(input: string): CredentialType | null {
  if (input.startsWith(ED25519_SEED_PREFIX)) {
    return CredentialType.Ed25519Seed
  }
  if (input.startsWith(FAMILY_SEED_PREFIX)) {
    return CredentialType.FamilySeed
  }
  return null
}

function validateSeed(input: string): { valid: boolean; error?: string } {
  try {
    decodeSeed(input)
    return { valid: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    if (message.includes('checksum')) {
      return { valid: false, error: 'Seed has an invalid checksum. Check for typos.' }
    }
    if (message.includes('Unknown letter') || message.includes('Allowed')) {
      return { valid: false, error: 'Seed contains invalid characters. XRPL seeds use a specific base58 alphabet.' }
    }
    return { valid: false, error: `Invalid seed: ${message}` }
  }
}

function validatePrivateKeyHex(hex: string): { valid: boolean; error?: string } {
  try {
    const bytes = hexToBytes(hex)
    if (bytes.length !== 32) {
      return { valid: false, error: 'Private key must be exactly 32 bytes (64 hex characters).' }
    }
    return { valid: true }
  } catch {
    return { valid: false, error: 'Private key contains invalid hexadecimal characters.' }
  }
}

export function detectCredential(input: string): CredentialDetectionResult {
  if (!input || input.trim().length === 0) {
    return { detected: false, info: null, error: 'Please enter a credential.' }
  }

  const trimmed = input.trim()

  const prefixType = detectByPrefix(trimmed)
  if (prefixType) {
    const validation = validateSeed(trimmed)
    if (!validation.valid) {
      return { detected: false, info: null, error: validation.error ?? 'Invalid seed.' }
    }
    return {
      detected: true,
      info: { type: prefixType, normalized: trimmed, raw: trimmed },
      error: null,
    }
  }

  if (isHex(trimmed, PRIVATE_KEY_HEX_LENGTH)) {
    const hex = trimmed.toLowerCase()
    const validation = validatePrivateKeyHex(hex)
    if (!validation.valid) {
      return { detected: false, info: null, error: validation.error ?? 'Invalid private key.' }
    }
    const ed25519Prefix = hex.startsWith('ed')
    if (ed25519Prefix) {
      return {
        detected: true,
        info: { type: CredentialType.Ed25519PrivateKey, normalized: hex, raw: trimmed },
        error: null,
      }
    }
    return {
      detected: true,
      info: { type: CredentialType.Secp256k1PrivateKey, normalized: hex, raw: trimmed },
      error: null,
    }
  }

  return {
    detected: false,
    info: null,
    error: 'Unrecognized credential format. Enter an XRPL seed (s... or sEd...) or a 64-character hex private key.',
  }
}

export function deriveWalletFromCredential(credential: CredentialInfo): { address: string; publicKey: string; privateKey: string } {
  if (credential.type === CredentialType.Ed25519Seed || credential.type === CredentialType.FamilySeed) {
    const wallet = Wallet.fromSeed(credential.normalized)
    return {
      address: wallet.classicAddress,
      publicKey: wallet.publicKey,
      privateKey: wallet.privateKey!,
    }
  }

  const privateKeyHex = credential.normalized
  const privateKeyBytes = hexToBytes(privateKeyHex)

  if (credential.type === CredentialType.Ed25519PrivateKey) {
    const publicKeyBytes = ed25519.getPublicKey(privateKeyBytes)
    const publicKeyHex = 'ED' + bytesToHex(publicKeyBytes)
    const address = deriveAddress(publicKeyHex)
    return { address, publicKey: publicKeyHex, privateKey: privateKeyHex }
  }

  const publicKeyBytes = secp256k1.getPublicKey(privateKeyBytes, true)
  const publicKeyHex = bytesToHex(publicKeyBytes)
  const address = deriveAddress(publicKeyHex)
  return { address, publicKey: publicKeyHex, privateKey: privateKeyHex }
}
