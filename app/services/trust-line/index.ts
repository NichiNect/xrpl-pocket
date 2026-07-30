import { getClient } from '../network'
import type { AccountLine } from '~/types/account'
import { AccountService } from '../account'
import type { AccountInfoResponse, FeeResponse, SubmitResponse } from 'xrpl'

export class TrustLineService {
  private accountService: AccountService

  constructor() {
    this.accountService = new AccountService()
  }

  async list(address: string): Promise<AccountLine[]> {
    return this.accountService.getLines(address)
  }

  async create(
    address: string,
    publicKey: string,
    signer: (tx: Record<string, unknown>) => Promise<{ txBlob: string; hash: string }>,
    params: {
      currency: string
      issuer: string
      limit: string
      ripplingDisabled?: boolean
      frozen?: boolean
    },
  ): Promise<{ hash: string }> {
    const client = getClient()

    const infoResponse = await client.request<AccountInfoResponse>({
      command: 'account_info',
      account: address,
      ledger_index: 'validated',
    })

    const accountData = infoResponse.result.account_data
    const sequence = accountData.Sequence

    const feeResponse = await client.request<FeeResponse>({ command: 'fee' })
    const fee = feeResponse.result.drops.open_ledger_fee

    const tx: Record<string, unknown> = {
      TransactionType: 'TrustSet',
      Account: address,
      Fee: fee,
      Sequence: sequence,
      SigningPubKey: publicKey.toUpperCase(),
      LimitAmount: {
        currency: params.currency,
        issuer: params.issuer,
        value: params.limit,
      },
    }

    if (params.ripplingDisabled !== undefined) {
      tx.Flags = params.ripplingDisabled ? 131072 : 0
    }

    if (params.frozen) {
      tx.Flags = (tx.Flags as number | undefined ?? 0) | 262144
    }

    const result = await signer(tx)
    const submitResponse = await client.request<SubmitResponse>({
      command: 'submit',
      tx_blob: result.txBlob,
      fail_hard: false,
    })

    const submitResult = submitResponse.result
    if (submitResult.engine_result !== 'tesSUCCESS') {
      throw new Error(`Failed to create trust line: ${submitResult.engine_result_message ?? submitResult.engine_result}`)
    }

    return { hash: result.hash }
  }

  async remove(
    address: string,
    publicKey: string,
    signer: (tx: Record<string, unknown>) => Promise<{ txBlob: string; hash: string }>,
    params: {
      currency: string
      issuer: string
    },
  ): Promise<{ hash: string }> {
    return this.create(address, publicKey, signer, {
      ...params,
      limit: '0',
      ripplingDisabled: false,
    })
  }
}
