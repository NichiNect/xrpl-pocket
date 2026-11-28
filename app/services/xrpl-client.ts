import type { Request as XrplRequest, SubmittableTransaction, TxResponse } from 'xrpl'
import { Client } from 'xrpl'

export type XrplClientStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

const CONNECT_TIMEOUT_MS = 10_000
const DISCONNECT_TIMEOUT_MS = 3_000

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms)
    promise.then(
      (val) => { clearTimeout(timer); resolve(val) },
      (err) => { clearTimeout(timer); reject(err) },
    )
  })
}

export class XrplClient {
  private client: Client | null = null
  private wsUrl: string
  private status: XrplClientStatus = 'disconnected'
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private connectPromise: Promise<void> | null = null
  private manualDisconnect = false
  private maxReconnectAttempts = 5
  private reconnectAttempts = 0
  private reconnectDelay = 2000

  constructor(wsUrl: string) {
    this.wsUrl = wsUrl
  }

  getWsUrl(): string {
    return this.wsUrl
  }

  getStatus(): XrplClientStatus {
    return this.status
  }

  isConnected(): boolean {
    return this.client?.isConnected() ?? false
  }

  async connect(): Promise<void> {
    if (this.client?.isConnected()) {
      this.status = 'connected'
      return
    }
    if (this.connectPromise) {
      return this.connectPromise
    }

    this.manualDisconnect = false
    this.status = 'connecting'

    const client = new Client(this.wsUrl, { connectionTimeout: CONNECT_TIMEOUT_MS })
    this.client = client

    this.connectPromise = (async () => {
      try {
        await withTimeout(
          client.connect(),
          CONNECT_TIMEOUT_MS + 2000,
          `Connection to ${this.wsUrl} timed out`,
        )

        if (this.manualDisconnect || this.client !== client) {
          await client.disconnect().catch(() => {})
          return
        }

        this.status = 'connected'
        this.reconnectAttempts = 0

        client.on('disconnected', () => {
          if (this.manualDisconnect || this.client !== client) return
          this.status = 'disconnected'
          this.scheduleReconnect()
        })
      } catch (err) {
        if (this.client === client) {
          this.status = 'error'
          this.client = null
        }
        client.disconnect().catch(() => {})
        throw err
      } finally {
        this.connectPromise = null
      }
    })()

    return this.connectPromise
  }

  async disconnect(): Promise<void> {
    this.manualDisconnect = true
    this.cancelReconnect()
    this.reconnectAttempts = 0
    const client = this.client
    this.client = null
    this.connectPromise = null
    this.status = 'disconnected'

    if (client) {
      await withTimeout(
        client.disconnect(),
        DISCONNECT_TIMEOUT_MS,
        'Disconnect timed out',
      ).catch(() => {})
    }
  }

  async request<T = unknown>(request: Record<string, unknown>): Promise<T> {
    if (!this.client) {
      throw new Error('XRPL client is not connected')
    }
    return this.client.request(request as XrplRequest) as Promise<T>
  }

  async autofill<T extends Record<string, unknown>>(tx: T): Promise<T> {
    if (!this.client) {
      throw new Error('XRPL client is not connected')
    }
    return this.client.autofill(tx as unknown as SubmittableTransaction) as unknown as Promise<T>
  }

  async submitAndWait(txBlob: string): Promise<TxResponse> {
    if (!this.client) {
      throw new Error('XRPL client is not connected')
    }
    return this.client.submitAndWait(txBlob)
  }

  private scheduleReconnect(): void {
    if (this.manualDisconnect) return
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.status = 'error'
      return
    }
    this.cancelReconnect()
    this.reconnectTimer = setTimeout(async () => {
      if (this.manualDisconnect) return
      this.reconnectAttempts++
      try {
        await this.connect()
      } catch {
        this.scheduleReconnect()
      }
    }, this.reconnectDelay * Math.pow(2, this.reconnectAttempts))
  }

  private cancelReconnect(): void {
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      if (!this.isConnected()) {
        return false
      }
      await this.client!.request({ command: 'ping' } as XrplRequest)
      return true
    } catch {
      return false
    }
  }
}
