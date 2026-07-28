import { getClient } from '../network'
import type { Transaction, TransactionDetails, TransactionRequest, TransactionResponse } from '~/types/transaction'

const DROPS_PER_XRP = 1_000_000

function dropsToXrp(drops: string | number): string {
  const num = typeof drops === 'string' ? Number(drops) : drops
  return (num / DROPS_PER_XRP).toFixed(6)
}

function parseDate(closeTime: number | undefined): string {
  if (!closeTime) return 'Unknown'
  const unixEpoch = closeTime + 946684800
  return new Date(unixEpoch * 1000).toISOString()
}

function parseAmount(amount: any): { value: string; currency: string; issuer?: string } {
  if (typeof amount === 'string') {
    return { value: dropsToXrp(amount), currency: 'XRP' }
  }
  return {
    value: amount.value ?? '0',
    currency: amount.currency ?? 'Unknown',
    issuer: amount.issuer,
  }
}

export class TransactionService {
  async getHistory(request: TransactionRequest): Promise<TransactionResponse> {
    const client = getClient()

    const params: Record<string, unknown> = {
      command: 'account_tx',
      account: request.account,
      ledger_index_min: request.ledgerIndexMin ?? -1,
      ledger_index_max: request.ledgerIndexMax ?? -1,
      limit: request.limit ?? 20,
      forward: request.forward ?? false,
    }
    if (request.marker) {
      params.marker = request.marker
    }

    const response = await client.request(params)

    const result = (response as any).result
    const transactions: Transaction[] = (result.transactions ?? []).map((txWrapper: any) => {
      const tx = txWrapper.tx ?? txWrapper.tx_json ?? {}
      const meta = txWrapper.meta ?? {}
      const amount = tx.Amount ? parseAmount(tx.Amount) : null

      return {
        hash: tx.hash ?? txWrapper.hash ?? '',
        ledgerIndex: txWrapper.ledger_index ?? tx.ledger_index ?? 0,
        date: parseDate(tx.date ?? txWrapper.date),
        type: tx.TransactionType ?? 'Unknown',
        fee: tx.Fee ? dropsToXrp(tx.Fee) : '0',
        result: (meta.TransactionResult ?? 'tesSUCCESS').replace('tes', '').replace('tec', '').replace('tef', ''),
        account: tx.Account ?? '',
        destination: tx.Destination,
        amount: amount?.value,
        currency: amount?.currency,
        issuer: amount?.issuer,
        destinationTag: tx.DestinationTag,
        sourceTag: tx.SourceTag,
      }
    })

    return {
      transactions,
      marker: result.marker ?? null,
      ledgerIndexMin: result.ledger_index_min ?? 0,
      ledgerIndexMax: result.ledger_index_max ?? 0,
    }
  }

  async getDetails(hash: string): Promise<TransactionDetails> {
    const client = getClient()
    const response = await client.request({
      command: 'tx',
      transaction: hash,
    })

    const result = (response as any).result
    const amount = result.Amount ? parseAmount(result.Amount) : null

    return {
      hash: result.hash ?? hash,
      ledgerIndex: result.ledger_index ?? 0,
      date: parseDate(result.date),
      type: result.TransactionType ?? 'Unknown',
      fee: result.Fee ? dropsToXrp(result.Fee) : '0',
      result: (result.meta?.TransactionResult ?? 'tesSUCCESS').replace('tes', '').replace('tec', '').replace('tef', ''),
      account: result.Account ?? '',
      destination: result.Destination,
      amount: amount?.value,
      currency: amount?.currency,
      issuer: amount?.issuer,
      destinationTag: result.DestinationTag,
      sourceTag: result.SourceTag,
      raw: result as Record<string, unknown>,
      meta: (result.meta ?? {}) as Record<string, unknown>,
    }
  }

  async getPaymentHistory(address: string, limit = 20): Promise<Transaction[]> {
    const response = await this.getHistory({ account: address, limit })
    return response.transactions
  }
}
