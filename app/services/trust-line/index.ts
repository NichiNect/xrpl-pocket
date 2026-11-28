import { getClient } from '../network'
import type { AccountLine } from '~/types/account'
import { AccountService } from '../account'
import { TrustSetFlags } from 'xrpl'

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
      autoSubmit?: boolean
    },
  ): Promise<{ hash: string }> {
    const client = getClient()

    const baseTx: Record<string, unknown> = {
      TransactionType: 'TrustSet',
      Account: address,
      SigningPubKey: publicKey.toUpperCase(),
      LimitAmount: {
        currency: params.currency,
        issuer: params.issuer,
        value: params.limit,
      },
    }

    let flags = 0
    if (params.ripplingDisabled === true) {
      flags |= TrustSetFlags.tfSetNoRipple
    } else if (params.ripplingDisabled === false) {
      flags |= TrustSetFlags.tfClearNoRipple
    }

    if (params.frozen) {
      flags |= TrustSetFlags.tfSetFreeze
    }

    if (flags !== 0) {
      baseTx.Flags = flags
    }

    const prepared = await client.autofill(baseTx)
    const result = await signer(prepared)

    if (params.autoSubmit !== false) {
      const validated = await client.submitAndWait(result.txBlob)
      const meta = validated.result.meta
      const txResult = typeof meta === 'object' && meta !== null && 'TransactionResult' in meta
        ? String(meta.TransactionResult)
        : undefined
      if (txResult && txResult !== 'tesSUCCESS') {
        throw new Error(`Failed to update trust line: ${txResult}`)
      }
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
      autoSubmit?: boolean
    },
  ): Promise<{ hash: string }> {
    return this.create(address, publicKey, signer, {
      ...params,
      limit: '0',
      ripplingDisabled: false,
    })
  }
}
