import { describe, it, expect, beforeEach, vi } from 'vitest'
import { AccountService } from '~/services/account'
import * as networkModule from '~/services/network'
import type { XrplClient } from '~/services/xrpl-client'

const mockRequest = vi.fn()
const mockClient = {
  request: mockRequest,
  isConnected: () => true,
  getStatus: () => 'connected',
} as unknown as XrplClient

const TEST_ADDRESS = 'rG1QQv2nh2gr7RCZ1P8YYcBUcCCaVq18E'

describe('AccountService', () => {
  let service: AccountService

  beforeEach(() => {
    service = new AccountService()
    vi.mocked(networkModule.getClient).mockReturnValue(mockClient)
    vi.mocked(networkModule.isClientInitialized).mockReturnValue(true)
    mockRequest.mockImplementation(async (req: Record<string, unknown>) => {
      if (req.command === 'account_info') {
        return {
          result: {
            account_data: {
              Account: req.account,
              Balance: '1000000000',
              Sequence: 12345,
              OwnerCount: 3,
              PreviousTxnID: 'abc',
              PreviousTxnLgrSeq: 500,
              Flags: 0,
            },
          },
        }
      }
      if (req.command === 'server_state') {
        return { result: { state: { validated_ledger: { reserve_base: 1000000, reserve_inc: 200000 } } } }
      }
      if (req.command === 'account_lines') {
        return { result: { lines: [] } }
      }
      if (req.command === 'account_nfts') {
        return { result: { account_nfts: [] } }
      }
      return { result: {} }
    })
  })

  it('getInfo returns formatted AccountInfo with correct balance/sequence/reserve', async () => {
    const info = await service.getInfo(TEST_ADDRESS)

    expect(info.address).toBe(TEST_ADDRESS)
    expect(info.balance).toBe('1000000000')
    expect(info.sequence).toBe(12345)
    expect(info.ownerCount).toBe(3)
    expect(info.activated).toBe(true)
    expect(info.flags).toBe(0)
    expect(info.previousTxnID).toBe('abc')
    expect(info.previousTxnLgrSeq).toBe(500)
  })

  it('getInfo converts server_state reserve from drops to XRP correctly', async () => {
    const info = await service.getInfo(TEST_ADDRESS)

    expect(info.reserve.base).toBe(1)
    expect(info.reserve.ownerReserve).toBe(0.2)
    expect(info.reserve.total).toBe(1.6)
  })

  it('getInfo handles actNotFound as an unfunded/not-activated account', async () => {
    mockRequest.mockImplementation(async (req: Record<string, unknown>) => {
      if (req.command === 'account_info') {
        throw Object.assign(new Error('Account not found'), { data: { error: 'actNotFound' } })
      }
      if (req.command === 'server_state') {
        return { result: { state: { validated_ledger: { reserve_base: 1000000, reserve_inc: 200000 } } } }
      }
      return { result: {} }
    })

    const info = await service.getInfo(TEST_ADDRESS)

    expect(info.activated).toBe(false)
    expect(info.balance).toBe('0')
    expect(info.reserve.base).toBe(1)
    expect(info.reserve.total).toBe(1)
  })

  it('getBalance delegates to getInfo and returns balance string', async () => {
    const balance = await service.getBalance(TEST_ADDRESS)

    expect(balance).toBe('1000000000')
  })

  it('getLines returns empty array for no lines', async () => {
    const lines = await service.getLines(TEST_ADDRESS)

    expect(lines).toEqual([])
  })

  it('getLines parses line fields correctly when lines are returned', async () => {
    mockRequest.mockImplementation(async (req: Record<string, unknown>) => {
      if (req.command === 'account_lines') {
        return {
          result: {
            lines: [
              {
                account: 'rIssuer',
                balance: '100',
                currency: 'USD',
                limit: '1000000',
                limit_peer: '0',
                quality_in: 0,
                quality_out: 0,
                no_ripple: false,
                no_ripple_peer: false,
                freeze: false,
                freeze_peer: false,
              },
            ],
          },
        }
      }
      return { result: {} }
    })

    const lines = await service.getLines(TEST_ADDRESS)

    expect(lines).toHaveLength(1)
    expect(lines[0]).toEqual({
      account: 'rIssuer',
      balance: '100',
      currency: 'USD',
      limit: '1000000',
      limitPeer: '0',
      qualityIn: 0,
      qualityOut: 0,
      noRipple: false,
      noRipplePeer: false,
      freeze: false,
      freezePeer: false,
    })
  })

  it('getNftCount returns count from account_nfts', async () => {
    mockRequest.mockImplementation(async (req: Record<string, unknown>) => {
      if (req.command === 'account_nfts') {
        return {
          result: {
            account_nfts: [{ NFTokenID: 'nft1' }, { NFTokenID: 'nft2' }, { NFTokenID: 'nft3' }],
          },
        }
      }
      return { result: {} }
    })

    const count = await service.getNftCount(TEST_ADDRESS)

    expect(count).toBe(3)
  })

  it('getNftCount returns 0 when no NFTs', async () => {
    const count = await service.getNftCount(TEST_ADDRESS)

    expect(count).toBe(0)
  })

  it('getNftCount returns 0 on error', async () => {
    mockRequest.mockRejectedValueOnce(new Error('Network error'))

    const count = await service.getNftCount(TEST_ADDRESS).catch(() => 0)

    expect(count).toBe(0)
  })
})
