import { decodeSeed } from 'ripple-address-codec'
import type { CredentialDetectionResult } from '~/types/credential'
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

function validateSeed(input: string): boolean {
  try {
    decodeSeed(input)
    return true
  } catch {
    return false
  }
}

export function detectCredential(input: string): CredentialDetectionResult {
  if (!input || input.trim().length === 0) {
    return { detected: false, info: null, error: 'Input is empty' }
  }

  const trimmed = input.trim()

  const prefixType = detectByPrefix(trimmed)
  if (prefixType) {
    if (!validateSeed(trimmed)) {
      return { detected: false, info: null, error: 'Invalid seed checksum' }
    }
    return {
      detected: true,
      info: { type: prefixType, normalized: trimmed, raw: trimmed },
      error: null,
    }
  }

  if (isHex(trimmed, PRIVATE_KEY_HEX_LENGTH)) {
    const hex = trimmed.toLowerCase()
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

  return { detected: false, info: null, error: 'Unrecognized credential format' }
}
