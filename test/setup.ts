import { vi, beforeEach } from 'vitest'

vi.stubGlobal('crypto', {
  subtle: {
    generateKey: vi.fn(),
    importKey: vi.fn(),
    deriveKey: vi.fn(),
    exportKey: vi.fn(),
    encrypt: vi.fn(),
    decrypt: vi.fn(),
  },
  getRandomValues: (arr: Uint8Array) => {
    for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256)
    return arr
  },
})

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

vi.mock('~/services/network', () => ({
  getClient: vi.fn(),
  isClientInitialized: vi.fn(() => true),
}))

vi.mock('xrpl', () => ({
  dropsToXrp: (drops: string | number) => (Number(drops) / 1_000_000).toString(),
  xrpToDrops: (xrp: string | number) => Math.round(Number(xrp) * 1_000_000).toString(),
  TrustSetFlags: {
    tfSetfAuth: 65536,
    tfSetNoRipple: 131072,
    tfClearNoRipple: 262144,
    tfSetFreeze: 1048576,
    tfClearFreeze: 2097152,
  },
  Wallet: class MockWallet {
    classicAddress = 'rG1QQv2nh2gr7RCZ1P8YYcBUcCCaVq18E'
    publicKey = 'ED9431C5F12D0B6F7A3F2B1E8C9D0A4B5C6D7E8F9A0B1C2D3E4F5A6B7C8D9E0F'
    privateKey = 'EDB1C2D3E4F5A6B7C8D9E0F1A2B3C4D5E6F7A8B9C0D1E2F3A4B5C6D7E8F9A0'
    constructor(pub: string, priv: string) {
      this.publicKey = pub
      this.privateKey = priv
    }
    sign(_tx: Record<string, unknown>) {
      return { tx_blob: 'mockTxBlob', hash: 'mockHash' }
    }
    static fromSeed(_seed: string) {
      return new MockWallet('ED' + 'A'.repeat(64), 'ED' + 'B'.repeat(64))
    }
  },
  Client: class MockClient {
    constructor(_url: string) {}
    async connect() {}
    async disconnect() {}
    isConnected() { return true }
    on() {}
    async request(req: Record<string, unknown>) {
      if (req.command === 'ping') return {}
      if (req.command === 'server_info') return { result: {} }
      if (req.command === 'fee') return { result: { drops: { open_ledger_fee: '10' } } }
      if (req.command === 'server_state') return { result: { state: { validated_ledger: { reserve_base: 1000000, reserve_inc: 200000 } } } }
      if (req.command === 'account_info') return {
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
      if (req.command === 'account_lines') return { result: { lines: [] } }
      if (req.command === 'account_objects') return { result: { account_objects: [] } }
      if (req.command === 'account_nfts') return { result: { account_nfts: [] } }
      if (req.command === 'account_tx') return { result: { transactions: [], marker: null, ledger_index_min: 0, ledger_index_max: 0 } }
      if (req.command === 'tx') return { result: { hash: req.transaction, ledger_index: 100, TransactionType: 'Payment', Fee: '10', Account: 'rSender', Destination: 'rReceiver', Amount: '1000000', meta: { TransactionResult: 'tesSUCCESS' } } }
      if (req.command === 'submit') return { result: { engine_result: 'tesSUCCESS', engine_result_message: 'The transaction was applied.' } }
      if (req.command === 'account_currencies') return { result: { receive_currencies: [], send_currencies: [] } }
      return { result: {} }
    }
  },
}))

vi.stubGlobal('fetch', vi.fn())
