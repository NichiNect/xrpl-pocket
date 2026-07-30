export interface EncryptionProvider {
  encrypt(plaintext: string): Promise<string>
  decrypt(ciphertext: string): Promise<string>
}

let cachedKey: CryptoKey | null = null

export class WebCryptoEncryption implements EncryptionProvider {
  private algorithm = 'AES-GCM'

  async encrypt(plaintext: string): Promise<string> {
    const key = await this.getKey()
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const encoded = new TextEncoder().encode(plaintext)
    const encrypted = await crypto.subtle.encrypt(
      { name: this.algorithm, iv },
      key,
      encoded,
    )
    const combined = new Uint8Array(iv.length + encrypted.byteLength)
    combined.set(iv)
    combined.set(new Uint8Array(encrypted), iv.length)
    return this.arrayBufferToBase64(combined.buffer)
  }

  async decrypt(ciphertext: string): Promise<string> {
    const key = await this.getKey()
    const combined = new Uint8Array(this.base64ToArrayBuffer(ciphertext))
    const iv = combined.slice(0, 12)
    const data = combined.slice(12)
    const decrypted = await crypto.subtle.decrypt(
      { name: this.algorithm, iv },
      key,
      data,
    )
    return new TextDecoder().decode(decrypted)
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

  private async getKey(): Promise<CryptoKey> {
    if (cachedKey) return cachedKey

    const stored = localStorage.getItem('xrpl-pocket-encryption-key')
    if (stored) {
      const keyData = this.base64ToArrayBuffer(stored)
      cachedKey = await crypto.subtle.importKey(
        'raw',
        keyData,
        { name: this.algorithm },
        false,
        ['encrypt', 'decrypt'],
      )
      return cachedKey
    }
    const key = await crypto.subtle.generateKey(
      { name: this.algorithm, length: 256 },
      true,
      ['encrypt', 'decrypt'],
    )
    const exported = await crypto.subtle.exportKey('raw', key)
    localStorage.setItem('xrpl-pocket-encryption-key', this.arrayBufferToBase64(exported))
    cachedKey = key
    return key
  }
}
