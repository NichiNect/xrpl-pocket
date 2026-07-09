import type { Request as XrplRequest } from 'xrpl'
import { Client } from 'xrpl'

export type XrplClientStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

export class XrplClient {
  private client: Client | null = null
  private wsUrl: string
  private status: XrplClientStatus = 'disconnected'
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private maxReconnectAttempts = 5
  private reconnectAttempts = 0
  private reconnectDelay = 2000

  constructor(wsUrl: string) {
    this.wsUrl = wsUrl
  }

  getStatus(): XrplClientStatus {
    return this.status
  }

  isConnected(): boolean {
    return this.client?.isConnected() ?? false
  }

  async connect(): Promise<void> {
    if (this.client?.isConnected()) {
      return
    }
    this.status = 'connecting'
    this.client = new Client(this.wsUrl)

    await this.client.connect()
    this.status = 'connected'
    this.reconnectAttempts = 0

    this.client.on('disconnected', () => {
      this.status = 'disconnected'
      this.scheduleReconnect()
    })
  }

  async disconnect(): Promise<void> {
    this.cancelReconnect()
    this.reconnectAttempts = 0
    if (this.client) {
      await this.client.disconnect()
      this.client = null
    }
    this.status = 'disconnected'
  }

  async request<T = unknown>(request: Record<string, unknown>): Promise<T> {
    if (!this.client) {
      throw new Error('XRPL client is not connected')
    }
    return this.client.request(request as XrplRequest) as Promise<T>
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.status = 'error'
      return
    }
    this.cancelReconnect()
    this.reconnectTimer = setTimeout(async () => {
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
