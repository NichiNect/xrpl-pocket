import { describe, it, expect, beforeEach, vi } from 'vitest'
import { TransactionService } from '~/services/transaction'
import * as networkModule from '~/services/network'
import type { XrplClient } from '~/services/xrpl-client'

const mockRequest = vi.fn()
const mockClient = {
  request: mockRequest,
  isConnected: () => true,
  getStatus: () => 'connected',
} as unknown as XrplClient

const TEST_ADDRESS = 'rG1QQv2nh2gr7RCZ1P8YYcBUcCCaVq18E'

describe('TransactionService', () => {
  let service: TransactionService

  beforeEach(() => {
    service = new TransactionService()
    vi.mocked(networkModule.getClient).mockReturnValue(mockClient)
    vi.mocked(networkModule.isClientInitialized).mockReturnValue(true)
    mockRequest.mockImplementation(async (req: Record<string, unknown>) => {
      if (req.command === 'account_tx') {
        return { result: { transactions: [], marker: null, ledger_index_min: 0, ledger_index_max: 0 } }
      }
      if (req.command === 'tx') {
        return {
          result: {
            hash: req.transaction,
            ledger_index: 100,
            meta: { TransactionResult: 'tesSUCCESS' },
            tx_json: {
              TransactionType: 'Payment',
              Fee: '10',
              Account: 'rSender',
              Destination: 'rReceiver',
              Amount: '1000000',
            },
          },
        }
      }
      return { result: {} }
    })
  })

  it('getHistory returns TransactionResponse with empty transactions', async () => {
    const result = await service.getHistory({ account: TEST_ADDRESS })

    expect(result.transactions).toEqual([])
    expect(result.marker).toBeNull()
    expect(result.ledgerIndexMin).toBe(0)
    expect(result.ledgerIndexMax).toBe(0)
  })

  it('getHistory parses Payment transactions correctly', async () => {
    const txHash = 'txHash1'
    const txDate = 700000000
    const expectedDate = new Date((txDate + 946684800) * 1000).toISOString()

    mockRequest.mockImplementation(async (req: Record<string, unknown>) => {
      if (req.command === 'account_tx') {
        return {
          result: {
            transactions: [
              {
                tx: {
                  TransactionType: 'Payment',
                  Account: 'rSender',
                  Destination: 'rReceiver',
                  Amount: '1000000',
                  Fee: '10',
                  hash: txHash,
                },
                meta: { TransactionResult: 'tesSUCCESS' },
                ledger_index: 100,
                date: txDate,
              },
            ],
            marker: null,
            ledger_index_min: 100,
            ledger_index_max: 200,
          },
        }
      }
      return { result: {} }
    })

    const result = await service.getHistory({ account: TEST_ADDRESS })

    expect(result.transactions).toHaveLength(1)
    const tx = result.transactions[0]!
    expect(tx.hash).toBe(txHash)
    expect(tx.type).toBe('Payment')
    expect(tx.account).toBe('rSender')
    expect(tx.destination).toBe('rReceiver')
    expect(tx.date).toBe(expectedDate)
    expect(tx.ledgerIndex).toBe(100)
    expect(tx.fee).toBe('0.000010')
    expect(tx.result).toBe('tesSUCCESS')
  })

  it('getHistory prefers meta.delivered_amount over tx.Amount for partial payments', async () => {
    mockRequest.mockImplementation(async (req: Record<string, unknown>) => {
      if (req.command === 'account_tx') {
        return {
          result: {
            transactions: [
              {
                tx: {
                  TransactionType: 'Payment',
                  Account: 'rSender',
                  Destination: 'rReceiver',
                  Amount: '1000000000',
                  Fee: '10',
                  hash: 'txPartial',
                },
                meta: {
                  TransactionResult: 'tesSUCCESS',
                  delivered_amount: '500000',
                },
                ledger_index: 101,
                date: 700000000,
              },
            ],
            marker: null,
            ledger_index_min: 100,
            ledger_index_max: 200,
          },
        }
      }
      return { result: {} }
    })

    const result = await service.getHistory({ account: TEST_ADDRESS })

    const tx = result.transactions[0]!
    expect(tx.amount).toBe('0.500000')
    expect(tx.currency).toBe('XRP')
  })

  it('getDetails returns TransactionDetails', async () => {
    const result = await service.getDetails('txHash1')

    expect(result.hash).toBe('txHash1')
    expect(result.type).toBe('Payment')
    expect(result.account).toBe('rSender')
    expect(result.destination).toBe('rReceiver')
    expect(result.ledgerIndex).toBe(100)
  })

  it('getDetails parses hash, type, fee, result, dates correctly', async () => {
    const result = await service.getDetails('txHash1')

    expect(result.fee).toBe('0.000010')
    expect(result.result).toBe('tesSUCCESS')
    expect(result.amount).toBe('1.000000')
    expect(result.currency).toBe('XRP')
    expect(result.date).toBe('Unknown')
    expect(result.raw).toBeDefined()
    expect(result.meta).toBeDefined()
  })

  it('getPaymentHistory delegates to getHistory', async () => {
    mockRequest.mockImplementation(async (req: Record<string, unknown>) => {
      if (req.command === 'account_tx') {
        return {
          result: {
            transactions: [
              {
                tx: {
                  TransactionType: 'Payment',
                  Account: 'rSender',
                  Destination: 'rReceiver',
                  Amount: '1000000',
                  Fee: '10',
                  hash: 'txHash1',
                },
                meta: { TransactionResult: 'tesSUCCESS' },
                ledger_index: 100,
                date: 700000000,
              },
            ],
            marker: null,
            ledger_index_min: 100,
            ledger_index_max: 200,
          },
        }
      }
      return { result: {} }
    })

    const transactions = await service.getPaymentHistory(TEST_ADDRESS, 10)

    expect(transactions).toHaveLength(1)
    expect(transactions[0]!.hash).toBe('txHash1')
  })

  it('getHistory preserves tec result prefix', async () => {
    mockRequest.mockImplementation(async (req: Record<string, unknown>) => {
      if (req.command === 'account_tx') {
        return {
          result: {
            transactions: [
              {
                tx: {
                  TransactionType: 'Payment',
                  Account: 'rSender',
                  Destination: 'rReceiver',
                  Amount: '1000000',
                  Fee: '10',
                  hash: 'txHashTec',
                },
                meta: { TransactionResult: 'tecUNFUNDED_PAYMENT' },
                ledger_index: 100,
                date: 700000000,
              },
            ],
            marker: null,
            ledger_index_min: 100,
            ledger_index_max: 200,
          },
        }
      }
      return { result: {} }
    })

    const result = await service.getHistory({ account: TEST_ADDRESS })
    expect(result.transactions[0]!.result).toBe('tecUNFUNDED_PAYMENT')
  })

  it('getHistory preserves tef result prefix', async () => {
    mockRequest.mockImplementation(async (req: Record<string, unknown>) => {
      if (req.command === 'account_tx') {
        return {
          result: {
            transactions: [
              {
                tx: {
                  TransactionType: 'Payment',
                  Account: 'rSender',
                  Destination: 'rReceiver',
                  Amount: '1000000',
                  Fee: '10',
                  hash: 'txHashTef',
                },
                meta: { TransactionResult: 'tefPAST_SEQ' },
                ledger_index: 100,
                date: 700000000,
              },
            ],
            marker: null,
            ledger_index_min: 100,
            ledger_index_max: 200,
          },
        }
      }
      return { result: {} }
    })

    const result = await service.getHistory({ account: TEST_ADDRESS })
    expect(result.transactions[0]!.result).toBe('tefPAST_SEQ')
  })
})
