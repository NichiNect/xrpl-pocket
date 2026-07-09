export enum CredentialType {
  Ed25519Seed = 'ed25519_seed',
  FamilySeed = 'family_seed',
  Ed25519PrivateKey = 'ed25519_private_key',
  Secp256k1PrivateKey = 'secp256k1_private_key',
}

export interface CredentialInfo {
  type: CredentialType
  normalized: string
  raw: string
}

export interface CredentialDetectionResult {
  detected: boolean
  info: CredentialInfo | null
  error: string | null
}

export type WalletStatus = 'disconnected' | 'connected' | 'locked'
