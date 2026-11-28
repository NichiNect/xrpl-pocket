import { TrustLineService } from '~/services/trust-line'
import type { AccountLine } from '~/types/account'
import { isClientInitialized } from '~/services/network'

let service: TrustLineService | null = null

function getService(): TrustLineService {
  if (!service) {
    service = new TrustLineService()
  }
  return service
}

export function useTrustLine() {
  const lines = ref<AccountLine[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchLines(address: string): Promise<AccountLine[]> {
    if (!isClientInitialized()) throw new Error('Network not connected')
    loading.value = true
    error.value = null
    try {
      const result = await getService().list(address)
      lines.value = result
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch trust lines'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function createLine(
    address: string,
    publicKey: string,
    signer: (tx: Record<string, unknown>) => Promise<{ txBlob: string; hash: string }>,
    params: {
      currency: string
      issuer: string
      limit: string
      ripplingDisabled?: boolean
      autoSubmit?: boolean
    },
  ): Promise<{ hash: string }> {
    if (!isClientInitialized()) throw new Error('Network not connected')
    loading.value = true
    error.value = null
    try {
      const result = await getService().create(address, publicKey, signer, params)
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to create trust line'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function removeLine(
    address: string,
    publicKey: string,
    signer: (tx: Record<string, unknown>) => Promise<{ txBlob: string; hash: string }>,
    params: {
      currency: string
      issuer: string
      autoSubmit?: boolean
    },
  ): Promise<{ hash: string }> {
    if (!isClientInitialized()) throw new Error('Network not connected')
    loading.value = true
    error.value = null
    try {
      const result = await getService().remove(address, publicKey, signer, params)
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to remove trust line'
      throw err
    } finally {
      loading.value = false
    }
  }

  function reset() {
    lines.value = []
    error.value = null
  }

  return {
    lines: readonly(lines),
    loading: readonly(loading),
    error: readonly(error),
    fetchLines,
    createLine,
    removeLine,
    reset,
  }
}
