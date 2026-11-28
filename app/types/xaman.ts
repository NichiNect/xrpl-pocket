export interface XamanConfig {
  apiKey: string
  apiSecret: string
}

export interface XamanPayloadRequest {
  txjson: Record<string, unknown>
  options?: {
    submit?: boolean
    expire?: number
    force_network?: 'MAINNET' | 'TESTNET' | 'DEVNET'
    return_url?: {
      app?: string
      web?: string
    }
  }
  userToken?: string
}

export interface XamanPayloadResponse {
  uuid: string
  next: {
    always: string
    no_push_msg_received?: string
  }
  refs: {
    qr_png: string
  }
  pushed?: boolean
}

export interface XamanPayloadStatus {
  meta: {
    uuid: string
    status: 'pending' | 'signed' | 'expired' | 'cancelled' | 'unsigned'
    resolved?: boolean
    signed?: boolean
    cancelled?: boolean
    expired?: boolean
    immutable?: boolean
    forceAccount?: boolean
    destination?: string
    multisign?: boolean
    submit?: boolean
    created_at?: string
  }
  response?: {
    signed: boolean
    account?: string
    txid?: string
    tx_blob?: string
    hex?: string
    multisign_account?: string
  }
  application?: {
    name: string
    description?: string
    disabled?: boolean
    uuidv4?: string
    icon_url?: string
    issued_user_token?: string
  }
  payload?: Record<string, unknown>
}

export interface XamanSession {
  address: string
  publicKey: string
  userToken: string | null
  payloadUuid: string | null
}

export const XAMAN_API_BASE = 'https://xumm.app/api/v1/platform'
