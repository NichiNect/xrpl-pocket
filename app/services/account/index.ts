import { getClient } from '../network'
import type { AccountInfo, AccountLine, AccountObject } from '~/types/account'
import type { AccountInfoResponse, ServerStateResponse, AccountLinesResponse, AccountObjectsResponse, AccountNFTsResponse } from 'xrpl'

export class AccountService {
  async getInfo(address: string): Promise<AccountInfo> {
    const client = getClient()

    const [infoResponse, serverStateResponse] = await Promise.all([
      client.request<AccountInfoResponse>({
        command: 'account_info',
        account: address,
        ledger_index: 'validated',
      }),
      client.request<ServerStateResponse>({
        command: 'server_state',
      }),
    ])

    const accountData = infoResponse.result.account_data
    const serverState = serverStateResponse.result.state

    const baseReserve = serverState.validated_ledger?.reserve_base ?? 10
    const ownerReserve = serverState.validated_ledger?.reserve_inc ?? 2
    const ownerCount = accountData.OwnerCount ?? 0

    return {
      address: accountData.Account,
      balance: accountData.Balance,
      sequence: accountData.Sequence,
      ownerCount,
      previousTxnID: accountData.PreviousTxnLgrSeq ? accountData.PreviousTxnID : null,
      previousTxnLgrSeq: accountData.PreviousTxnLgrSeq ?? null,
      flags: accountData.Flags,
      domain: accountData.Domain ?? null,
      emailHash: accountData.EmailHash ?? null,
      reserve: {
        base: baseReserve,
        ownerReserve,
        total: baseReserve + (ownerCount * ownerReserve),
      },
    }
  }

  async getBalance(address: string): Promise<string> {
    const info = await this.getInfo(address)
    return info.balance
  }

  async getLines(address: string): Promise<AccountLine[]> {
    const client = getClient()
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
  }

  async getObjects(address: string): Promise<AccountObject[]> {
    const client = getClient()
    const response = await client.request<AccountObjectsResponse>({
      command: 'account_objects',
      account: address,
      ledger_index: 'validated',
      type: 'state',
    })

    return (response.result.account_objects ?? []) as unknown as AccountObject[]
  }

  async getNftCount(address: string): Promise<number> {
    const client = getClient()
    const response = await client.request<AccountNFTsResponse>({
      command: 'account_nfts',
      account: address,
      ledger_index: 'validated',
    })

    return (response.result.account_nfts ?? []).length
  }
}
