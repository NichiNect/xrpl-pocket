import { getClient } from '../network'
import type { Transaction, TransactionDetails, TransactionRequest, TransactionResponse } from '~/types/transaction'
import { dropsToXrp } from 'xrpl'
import type { AccountTxResponse, TxResponse } from 'xrpl'

interface IssuedCurrencyAmount {
  value?: string
  currency?: string
  issuer?: string
}

interface RawTxObject {
  hash?: string
  ledger_index?: number
  date?: number
  TransactionType?: string
  Fee?: string
  Account?: string
  Destination?: string
  Amount?: string | IssuedCurrencyAmount
  DestinationTag?: number
  SourceTag?: number
}

interface RawTxMeta {
  TransactionResult?: string
  delivered_amount?: string | IssuedCurrencyAmount
}

interface RawAccountTxWrapper {
  tx?: RawTxObject
  tx_json?: RawTxObject
  meta?: RawTxMeta | string
  hash?: string
  ledger_index?: number
  date?: number
}

function formatDrops(drops: string | number): string {
  return Number(dropsToXrp(drops)).toFixed(6)
}

function parseDate(closeTime: number | undefined): string {
  if (!closeTime) return 'Unknown'
  const unixEpoch = closeTime + 946684800
  return new Date(unixEpoch * 1000).toISOString()
}

function parseAmount(amount: string | IssuedCurrencyAmount | undefined): { value: string; currency: string; issuer?: string } | null {
  if (!amount) return null
  if (typeof amount === 'string') {
    if (amount === 'unavailable') return null
    return { value: formatDrops(amount), currency: 'XRP' }
  }
  return {
    value: amount.value ?? '0',
    currency: amount.currency ?? 'Unknown',
    issuer: amount.issuer,
  }
}

function resolvePaymentAmount(tx: RawTxObject, meta: RawTxMeta): { value: string; currency: string; issuer?: string } | null {
  if (tx.TransactionType === 'Payment' && meta.delivered_amount && meta.delivered_amount !== 'unavailable') {
    return parseAmount(meta.delivered_amount)
  }
  return parseAmount(tx.Amount)
}

function isAccountNotFoundError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false
  const e = err as { data?: { error?: string }; message?: string }
  return e.data?.error === 'actNotFound' || (typeof e.message === 'string' && e.message.includes('actNotFound'))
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

    let response: AccountTxResponse
    try {
      response = await client.request<AccountTxResponse>(params)
    } catch (err) {
      if (isAccountNotFoundError(err)) {
        return {
          transactions: [],
          marker: null,
          ledgerIndexMin: 0,
          ledgerIndexMax: 0,
        }
      }
      throw err
    }

    const result = response.result
    const rawList = (result.transactions ?? []) as unknown as RawAccountTxWrapper[]
    const transactions: Transaction[] = rawList.map((txWrapper) => {
      const tx = txWrapper.tx ?? txWrapper.tx_json ?? {}
      const meta: RawTxMeta = typeof txWrapper.meta === 'object' && txWrapper.meta !== null ? txWrapper.meta : {}
      const amount = resolvePaymentAmount(tx, meta)

      return {
        hash: tx.hash ?? txWrapper.hash ?? '',
        ledgerIndex: txWrapper.ledger_index ?? tx.ledger_index ?? 0,
        date: parseDate(tx.date ?? txWrapper.date),
        type: tx.TransactionType ?? 'Unknown',
        fee: tx.Fee ? formatDrops(tx.Fee) : '0',
        result: meta.TransactionResult ?? 'tesSUCCESS',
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
    const response = await client.request<TxResponse>({
      command: 'tx',
      transaction: hash,
    })

    const result = response.result as unknown as Record<string, unknown>
    const tx = (result.tx_json ?? result) as RawTxObject
    const metaObj = typeof result.meta === 'object' && result.meta !== null
      ? (result.meta as Record<string, unknown>)
      : {}
    const amount = resolvePaymentAmount(tx, metaObj as RawTxMeta)

    return {
      hash: (result.hash as string | undefined) ?? tx.hash ?? hash,
      ledgerIndex: (result.ledger_index as number | undefined) ?? tx.ledger_index ?? 0,
      date: parseDate((result.date as number | undefined) ?? tx.date),
      type: tx.TransactionType ?? 'Unknown',
      fee: tx.Fee ? formatDrops(tx.Fee) : '0',
      result: (metaObj.TransactionResult as string | undefined) ?? 'tesSUCCESS',
      account: tx.Account ?? '',
      destination: tx.Destination,
      amount: amount?.value,
      currency: amount?.currency,
      issuer: amount?.issuer,
      destinationTag: tx.DestinationTag,
      sourceTag: tx.SourceTag,
      raw: result,
      meta: metaObj,
    }
  }

  async getPaymentHistory(address: string, limit = 20): Promise<Transaction[]> {
    const response = await this.getHistory({ account: address, limit })
    return response.transactions
  }
}
