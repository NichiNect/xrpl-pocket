import type { XamanConfig, XamanPayloadRequest, XamanPayloadResponse, XamanPayloadStatus } from '~/types/xaman'

export class XamanApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
  ) {
    super(message)
    this.name = 'XamanApiError'
  }
}

export class XamanApi {
  private config: XamanConfig

  constructor(config: XamanConfig) {
    this.config = config
  }

  private get headers(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'X-API-Key': this.config.apiKey,
      'X-API-Secret': this.config.apiSecret,
    }
  }

  async createPayload(request: XamanPayloadRequest): Promise<XamanPayloadResponse> {
    const res = await fetch('https://xumm.app/api/v1/platform/payload', {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(request),
    })
    if (!res.ok) {
      throw new XamanApiError(`Failed to create payload: ${res.statusText}`, res.status)
    }
    return res.json()
  }

  async getPayloadStatus(uuid: string): Promise<XamanPayloadStatus> {
    const res = await fetch(`https://xumm.app/api/v1/platform/payload/${uuid}`, {
      headers: this.headers,
    })
    if (!res.ok) {
      throw new XamanApiError(`Failed to get payload status: ${res.statusText}`, res.status)
    }
    return res.json()
  }

  async cancelPayload(uuid: string): Promise<void> {
    await fetch(`https://xumm.app/api/v1/platform/payload/${uuid}`, {
      method: 'DELETE',
      headers: this.headers,
    })
  }

  async testConnection(): Promise<boolean> {
    const payload = await this.createPayload({
      txjson: { TransactionType: 'SignIn' },
      options: { submit: false, expire: 1 },
    })
    if (payload.uuid) {
      await this.cancelPayload(payload.uuid).catch(() => {})
    }
    return true
  }
}
