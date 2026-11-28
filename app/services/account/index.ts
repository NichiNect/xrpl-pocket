import { getClient } from '../network'
import type { AccountInfo, AccountLine, AccountObject } from '~/types/account'
import { dropsToXrp } from 'xrpl'
import type { AccountInfoResponse, ServerStateResponse, AccountLinesResponse, AccountObjectsResponse, AccountNFTsResponse } from 'xrpl'

const DEFAULT_BASE_RESERVE_XRP = 1
const DEFAULT_OWNER_RESERVE_XRP = 0.2

function isAccountNotFoundError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false
  const e = err as { data?: { error?: string }; message?: string }
  return e.data?.error === 'actNotFound' || (typeof e.message === 'string' && e.message.includes('actNotFound'))
}

function parseReserveXrp(raw: number | string | undefined, fallbackXrp: number): number {
  if (raw === undefined || raw === null) return fallbackXrp
  const num = Number(raw)
  if (Number.isNaN(num) || num <= 0) return fallbackXrp
  // server_state returns reserve_base / reserve_inc in drops (e.g. 1000000 = 1 XRP)
  // If a value is >= 1000, treat as drops and convert to XRP; otherwise treat as XRP
  return num >= 1000 ? Number(dropsToXrp(Math.round(num))) : num
}

export class AccountService {
  async getInfo(address: string): Promise<AccountInfo> {
    const client = getClient()

    const serverStatePromise = client.request<ServerStateResponse>({
      command: 'server_state',
    })

    const [infoOutcome, serverStateResponse] = await Promise.all([
      client.request<AccountInfoResponse>({
        command: 'account_info',
        account: address,
        ledger_index: 'validated',
      }).then(
        res => ({ ok: true as const, res }),
        err => ({ ok: false as const, err }),
      ),
      serverStatePromise,
    ])

    const serverState = serverStateResponse.result.state
    const baseReserve = parseReserveXrp(serverState.validated_ledger?.reserve_base, DEFAULT_BASE_RESERVE_XRP)
    const ownerReserve = parseReserveXrp(serverState.validated_ledger?.reserve_inc, DEFAULT_OWNER_RESERVE_XRP)

    if (!infoOutcome.ok) {
      if (isAccountNotFoundError(infoOutcome.err)) {
        return {
          address,
          balance: '0',
          sequence: 0,
          ownerCount: 0,
          activated: false,
          previousTxnID: null,
          previousTxnLgrSeq: null,
          flags: 0,
          domain: null,
          emailHash: null,
          reserve: {
            base: baseReserve,
            ownerReserve,
            total: baseReserve,
          },
        }
      }
      throw infoOutcome.err
    }

    const accountData = infoOutcome.res.result.account_data
    const ownerCount = accountData.OwnerCount ?? 0

    return {
      address: accountData.Account,
      balance: accountData.Balance,
      sequence: accountData.Sequence,
      ownerCount,
      activated: true,
      previousTxnID: accountData.PreviousTxnLgrSeq ? accountData.PreviousTxnID : null,
      previousTxnLgrSeq: accountData.PreviousTxnLgrSeq ?? null,
      flags: accountData.Flags,
      domain: accountData.Domain ?? null,
      emailHash: accountData.EmailHash ?? null,
      reserve: {
        base: baseReserve,
        ownerReserve,
        total: Number((baseReserve + (ownerCount * ownerReserve)).toFixed(6)),
      },
    }
  }

  async getBalance(address: string): Promise<string> {
    const info = await this.getInfo(address)
    return info.balance
  }

  async getLines(address: string): Promise<AccountLine[]> {
    const client = getClient()
    try {
      const response = await client.request<AccountLinesResponse>({
        command: 'account_lines',
        account: address,
        ledger_index: 'validated',
      })

      return (response.result.lines ?? []).map((line) => ({
        account: line.account,
        balance: line.balance,
        currency: line.currency,
        limit: line.limit,
        limitPeer: line.limit_peer,
        qualityIn: line.quality_in ?? 0,
        qualityOut: line.quality_out ?? 0,
        noRipple: line.no_ripple ?? false,
        noRipplePeer: line.no_ripple_peer ?? false,
        freeze: line.freeze ?? false,
        freezePeer: line.freeze_peer ?? false,
      }))
    } catch (err) {
      if (isAccountNotFoundError(err)) return []
      throw err
    }
  }

  async getObjects(address: string): Promise<AccountObject[]> {
    const client = getClient()
    try {
      const response = await client.request<AccountObjectsResponse>({
        command: 'account_objects',
        account: address,
        ledger_index: 'validated',
        type: 'state',
      })

      return (response.result.account_objects ?? []) as unknown as AccountObject[]
    } catch (err) {
      if (isAccountNotFoundError(err)) return []
      throw err
    }
  }

  async getNftCount(address: string): Promise<number> {
    const client = getClient()
    try {
      const response = await client.request<AccountNFTsResponse>({
        command: 'account_nfts',
        account: address,
        ledger_index: 'validated',
      })

      return (response.result.account_nfts ?? []).length
    } catch (err) {
      if (isAccountNotFoundError(err)) return 0
      throw err
    }
  }
}
