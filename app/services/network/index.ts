import { XrplClient } from '../xrpl-client'
import type { NetworkConfig } from '~/types/network'
import type { ServerInfoResponse, FeeResponse } from 'xrpl'

let currentClient: XrplClient | null = null

export function getClient(): XrplClient {
  if (!currentClient) {
    throw new Error('XRPL client not initialized. Connect to a network first.')
  }
  return currentClient
}

export function isClientInitialized(): boolean {
  return currentClient !== null
}

export class NetworkService {
  async connect(wsUrl: string): Promise<void> {
    if (currentClient) {
      await currentClient.disconnect()
    }
    currentClient = new XrplClient(wsUrl)
    await currentClient.connect()
  }

  async disconnect(): Promise<void> {
    if (currentClient) {
      await currentClient.disconnect()
      currentClient = null
    }
  }

  async switchNetwork(config: NetworkConfig): Promise<void> {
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
