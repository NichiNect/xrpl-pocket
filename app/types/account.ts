export interface AccountInfo {
  address: string
  balance: string
  sequence: number
  ownerCount: number
  activated: boolean
  previousTxnID: string | null
  previousTxnLgrSeq: number | null
  flags: number
  domain: string | null
  emailHash: string | null
  reserve: ReserveInfo
}

export interface ReserveInfo {
  base: number
  ownerReserve: number
  total: number
}

export interface AccountLine {
  account: string
  balance: string
  currency: string
  limit: string
  limitPeer: string
  qualityIn: number
  qualityOut: number
  noRipple: boolean
  noRipplePeer: boolean
  freeze: boolean
  freezePeer: boolean
}

export interface AccountObject {
  index: string
  ledgerEntryType: string
  flags: number
  [key: string]: unknown
}
