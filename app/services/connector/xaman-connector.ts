import type { Connector, ConnectorAccount, SignResult } from '~/types/connector'
import type { CredentialInfo } from '~/types/credential'
import type { XamanConfig, XamanPayloadResponse, XamanSession } from '~/types/xaman'
import { XamanApi, XamanApiError } from '../xaman/xaman-api'
import type { NetworkConfig } from '~/types/network'

export interface PendingPayload {
  uuid: string
  qrUrl: string
  qrPng: string
}

export class XamanConnector implements Connector {
  readonly type = 'xaman' as const
  private account: ConnectorAccount | null = null
  private api: XamanApi | null = null
  private pending: PendingPayload | null = null
  private pollingTimer: ReturnType<typeof setInterval> | null = null
  private _userToken: string | null = null
  private _session: XamanSession | null = null
  private onSessionChange: ((session: XamanSession | null) => void) | null = null
  private pendingReject: ((reason: Error) => void) | null = null

  setConfig(config: XamanConfig): void {
    this.api = new XamanApi(config)
  }

  setOnSessionChange(cb: (session: XamanSession | null) => void): void {
    this.onSessionChange = cb
  }

  getPendingPayload(): PendingPayload | null {
    return this.pending
  }

  getUserToken(): string | null {
    return this._userToken
  }

  getSession(): XamanSession | null {
    return this._session
  }

  setSession(session: XamanSession | null): void {
    this._session = session
    if (session) {
      this.account = {
        address: session.address,
        publicKey: session.publicKey,
        type: 'xaman',
      }
      this._userToken = session.userToken
    } else {
      this.account = null
      this._userToken = null
    }
    this.onSessionChange?.(session)
  }

  async initSignIn(network?: NetworkConfig): Promise<PendingPayload> {
    if (!this.api) {
      throw new Error('XamanConnector: API not configured. Call setConfig first.')
    }

    this.cancelPending()
    this.pending = null
    this.pendingReject = null

    const txjson: Record<string, unknown> = {
      TransactionType: 'SignIn',
    }

    const options: Record<string, unknown> = {
      submit: false,
      expire: 5,
    }

    if (network) {
      options.force_network = network.id === 'mainnet'
        ? 'MAINNET'
        : network.id === 'devnet'
          ? 'DEVNET'
          : 'TESTNET'
    }

    if (this._userToken) {
      options.return_url = {
        app: 'xrplpocket://',
      }
    }

    const payload = await this.api.createPayload({
      txjson,
      options,
      userToken: this._userToken ?? undefined,
    })

    this.pending = {
      uuid: payload.uuid,
      qrUrl: payload.next.always,
      qrPng: payload.refs.qr_png,
    }

    return this.pending
  }

  async connect(_credential?: CredentialInfo): Promise<ConnectorAccount> {
    if (this.account) {
      return this.account
    }

    if (!this.pending) {
      throw new Error('XamanConnector: no pending payload. Call initSignIn first.')
    }

    const uuid = this.pending.uuid

    return new Promise<ConnectorAccount>((resolve, reject) => {
      this.pendingReject = reject
      const maxAttempts = 30
      let attempts = 0

      this.pollingTimer = setInterval(async () => {
        attempts++
        try {
          if (!this.api) {
            clearInterval(this.pollingTimer!)
            reject(new Error('XamanConnector: API not configured'))
            return
          }

          const status = await this.api.getPayloadStatus(uuid)

          if (status.meta.signed && status.response?.account) {
            clearInterval(this.pollingTimer!)
            this.pollingTimer = null
            this.pending = null
            this.pendingReject = null

            const account: ConnectorAccount = {
              address: status.response.account,
              publicKey: status.response.hex ?? status.response.account,
              type: 'xaman',
            }
            this.account = account
            this._userToken = status.application?.issued_user_token ?? null

            const session: XamanSession = {
              address: account.address,
              publicKey: account.publicKey,
              userToken: this._userToken,
              payloadUuid: uuid,
            }
            this._session = session
            this.onSessionChange?.(session)

            resolve(account)
          } else if (status.meta.cancelled || status.meta.expired) {
            clearInterval(this.pollingTimer!)
            this.pollingTimer = null
            this.pending = null
            this.pendingReject = null
            reject(new Error(status.meta.cancelled ? 'Sign-in cancelled' : 'Sign-in expired'))
          } else if (attempts >= maxAttempts) {
            clearInterval(this.pollingTimer!)
            this.pollingTimer = null
            this.pending = null
            this.pendingReject = null
            reject(new Error('Sign-in timed out'))
          }
        } catch (err) {
          if (err instanceof XamanApiError && err.statusCode === 404) {
            return
          }
          clearInterval(this.pollingTimer!)
          this.pollingTimer = null
          this.pendingReject = null
          reject(err)
        }
      }, 2000)
    })
  }

  async reconnect(session: XamanSession): Promise<ConnectorAccount> {
    this.setSession(session)
    return this.account!
  }

  async disconnect(): Promise<void> {
    this.cancelPending()
    this.pending = null
    this.account = null
    this._userToken = null
    this._session = null
    this.onSessionChange?.(null)
  }

  isConnected(): boolean {
    return this.account !== null
  }

  getAccount(): ConnectorAccount | null {
    return this.account
  }

  getAddress(): string | null {
    return this.account?.address ?? null
  }

  getPublicKey(): string | null {
    return this.account?.publicKey ?? null
  }

  async signTransaction(txJson: Record<string, unknown>): Promise<SignResult> {
    if (!this.api) {
      throw new Error('XamanConnector: API not configured')
    }
    if (!this.account) {
      throw new Error('XamanConnector: not connected')
    }

    const payload = await this.api.createPayload({
      txjson: txJson,
      options: {
        submit: true,
        expire: 5,
      },
      userToken: this._userToken ?? undefined,
    })

    const uuid = payload.uuid
    this.pending = {
      uuid,
      qrUrl: payload.next.always,
      qrPng: payload.refs.qr_png,
    }

    return new Promise<SignResult>((resolve, reject) => {
      this.pendingReject = reject
      const maxAttempts = 60
      let attempts = 0

      this.pollingTimer = setInterval(async () => {
        attempts++
        try {
          if (!this.api) {
            clearInterval(this.pollingTimer!)
            reject(new Error('XamanConnector: API not configured'))
            return
          }

          const status = await this.api.getPayloadStatus(uuid)

          if (status.meta.signed && status.response?.tx_blob && status.response?.txid) {
            clearInterval(this.pollingTimer!)
            this.pollingTimer = null
            this.pending = null
            this.pendingReject = null
            resolve({ txBlob: status.response.tx_blob, hash: status.response.txid })
          } else if (status.meta.cancelled || status.meta.expired) {
            clearInterval(this.pollingTimer!)
            this.pollingTimer = null
            this.pending = null
            this.pendingReject = null
            reject(new Error(status.meta.cancelled ? 'Transaction signing cancelled' : 'Transaction signing expired'))
          } else if (attempts >= maxAttempts) {
            clearInterval(this.pollingTimer!)
            this.pollingTimer = null
            this.pending = null
            this.pendingReject = null
            reject(new Error('Transaction signing timed out'))
          }
        } catch (err) {
          if (err instanceof XamanApiError && err.statusCode === 404) {
            return
          }
          clearInterval(this.pollingTimer!)
          this.pollingTimer = null
          this.pendingReject = null
          reject(err)
        }
      }, 2000)
    })
  }

  cancelPending(): void {
    if (this.pending && this.api) {
      this.api.cancelPayload(this.pending.uuid).catch((err) => {
        console.warn('XamanConnector: cancelPayload failed', err)
      })
    }
    this.cancelPolling()
    if (this.pendingReject) {
      this.pendingReject(new Error('Connection cancelled'))
      this.pendingReject = null
    }
    this.pending = null
  }

  private cancelPolling(): void {
    if (this.pollingTimer) {
      clearInterval(this.pollingTimer)
      this.pollingTimer = null
    }
  }

  dispose(): void {
    this.cancelPending()
    this.pending = null
    this.account = null
    this._userToken = null
    this._session = null
    this.onSessionChange = null
    this.api = null
  }
}
