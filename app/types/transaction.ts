export interface Transaction {
  hash: string
  ledgerIndex: number
  date: string
  type: TransactionType
  fee: string
  result: string
  account: string
  destination?: string
  amount?: string
  currency?: string
  issuer?: string
  destinationTag?: number
  sourceTag?: number
  memos?: TransactionMemo[]
}

export interface TransactionMemo {
  type: string
  data: string
  format: string
}

export type TransactionType =
  | 'Payment'
  | 'TrustSet'
  | 'OfferCreate'
  | 'OfferCancel'
  | 'AccountSet'
  | 'SetRegularKey'
  | 'SignerListSet'
  | 'EscrowCreate'
  | 'EscrowFinish'
  | 'EscrowCancel'
  | 'PaymentChannelCreate'
  | 'PaymentChannelFund'
  | 'PaymentChannelClaim'
  | 'CheckCreate'
  | 'CheckCash'
  | 'CheckCancel'
  | 'DepositPreauth'
  | 'TicketCreate'
  | 'NFTokenMint'
  | 'NFTokenBurn'
  | 'NFTokenCreateOffer'
  | 'NFTokenCancelOffer'
  | 'NFTokenAcceptOffer'
  | 'UNLModify'
  | string

export interface TransactionDetails extends Transaction {
  raw: Record<string, unknown>
  meta: Record<string, unknown>
}

export interface TransactionRequest {
  account: string
  limit?: number
  ledgerIndexMin?: number
  ledgerIndexMax?: number
  marker?: unknown
  forward?: boolean
}

export interface TransactionResponse {
  transactions: Transaction[]
  marker: unknown
  ledgerIndexMin: number
  ledgerIndexMax: number
}
