export interface EncryptionProvider {
  encrypt(plaintext: string, password: string): Promise<string>
  decrypt(ciphertext: string, password: string): Promise<string>
}

interface EncryptedPayload {
  v: 1
  salt: string
  iv: string
  data: string
}

const PBKDF2_ITERATIONS = 310_000
const SALT_BYTES = 16
const IV_BYTES = 12
const LEGACY_STORAGE_KEY = 'xrpl-pocket-encryption-key'

export function clearLegacyEncryptionKey(): void {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(LEGACY_STORAGE_KEY)
    } catch {
      // ignore storage access errors
    }
  }
}

export class WebCryptoEncryption implements EncryptionProvider {
  private readonly algorithm = 'AES-GCM'

  async encrypt(plaintext: string, password: string): Promise<string> {
    if (!password) {
      throw new Error('Password is required to encrypt vault')
    }

    const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES))
    const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES))
    const key = await this.deriveKey(password, salt)
    const encoded = new TextEncoder().encode(plaintext)

    const encrypted = await crypto.subtle.encrypt(
      { name: this.algorithm, iv },
      key,
      encoded,
    )

    const payload: EncryptedPayload = {
      v: 1,
      salt: this.arrayBufferToBase64(salt.buffer),
      iv: this.arrayBufferToBase64(iv.buffer),
      data: this.arrayBufferToBase64(encrypted),
    }

    clearLegacyEncryptionKey()
    return JSON.stringify(payload)
  }

  async decrypt(ciphertext: string, password: string): Promise<string> {
    if (!password) {
      throw new Error('Password is required to unlock vault')
    }

    let payload: EncryptedPayload
    try {
      payload = JSON.parse(ciphertext) as EncryptedPayload
    } catch {
      throw new Error('Invalid vault format')
    }

    if (payload.v !== 1 || !payload.salt || !payload.iv || !payload.data) {
      throw new Error('Unsupported vault version')
    }

    const salt = new Uint8Array(this.base64ToArrayBuffer(payload.salt))
    const iv = new Uint8Array(this.base64ToArrayBuffer(payload.iv))
    const data = new Uint8Array(this.base64ToArrayBuffer(payload.data))
    const key = await this.deriveKey(password, salt)

    try {
      const decrypted = await crypto.subtle.decrypt(
        { name: this.algorithm, iv },
        key,
        data,
      )
      return new TextDecoder().decode(decrypted)
    } catch {
      throw new Error('Incorrect password')
    }
  }

  private async deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
    const baseKey = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(password),
      'PBKDF2',
      false,
      ['deriveKey'],
    )

    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt as BufferSource,
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      baseKey,
      { name: this.algorithm, length: 256 },
      false,
      ['encrypt', 'decrypt'],
    )
  }

  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    return bytes.buffer
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer)
    let binary = ''
    for (let i = 0; i < bytes.length; i++) {
      const byte = bytes[i]
      if (byte !== undefined) {
        binary += String.fromCharCode(byte)
      }
    }
    return btoa(binary)
  }
}
