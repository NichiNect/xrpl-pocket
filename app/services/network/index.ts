import { XrplClient } from '../xrpl-client'
import type { NetworkConfig } from '~/types/network'
import type { ServerInfoResponse, FeeResponse } from 'xrpl'

let currentClient: XrplClient | null = null
let currentWsUrl: string | null = null
let connectingPromise: Promise<void> | null = null

export function getClient(): XrplClient {
  if (!currentClient) {
    throw new Error('XRPL client not initialized. Connect to a network first.')
  }
  return currentClient
}

export function isClientInitialized(): boolean {
  return currentClient !== null && currentClient.isConnected()
}

export class NetworkService {
  async connect(wsUrl: string): Promise<void> {
    // Reuse existing singleton connection if already connected to the same endpoint
    if (currentClient && currentWsUrl === wsUrl && currentClient.isConnected()) {
      return
    }

    // Deduplicate concurrent connect() calls to the same endpoint
    if (connectingPromise && currentWsUrl === wsUrl) {
      return connectingPromise
    }

    // Switching to a different endpoint or recovering from a dead connection
    if (currentClient) {
      await this.disconnect()
    }

    const client = new XrplClient(wsUrl)
    currentClient = client
    currentWsUrl = wsUrl

    connectingPromise = client.connect()
      .catch((err) => {
        if (currentClient === client) {
          currentClient = null
          currentWsUrl = null
        }
        throw err
      })
      .finally(() => {
        connectingPromise = null
      })

    return connectingPromise
  }

  async disconnect(): Promise<void> {
    const client = currentClient
    currentClient = null
    currentWsUrl = null
    connectingPromise = null
    if (client) {
      await client.disconnect()
    }
  }

  async switchNetwork(config: NetworkConfig): Promise<void> {
    if (currentClient && currentWsUrl === config.wsUrl && currentClient.isConnected()) {
      return
    }
    await this.disconnect()
    await this.connect(config.wsUrl)
  }

  async getServerInfo(): Promise<Record<string, unknown>> {
    const client = getClient()
    const response = await client.request<ServerInfoResponse>({ command: 'server_info' })
    return response.result as Record<string, unknown>
  }

  async getFee(): Promise<string> {
    const client = getClient()
    const response = await client.request<FeeResponse>({ command: 'fee' })
    return response.result.drops.open_ledger_fee
  }

  isConnected(): boolean {
    return currentClient?.isConnected() ?? false
  }

  async healthCheck(): Promise<boolean> {
    return currentClient?.healthCheck() ?? false
  }

  getStatus(): string {
    return currentClient?.getStatus() ?? 'disconnected'
  }
}
