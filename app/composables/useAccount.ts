import { AccountService } from '~/services/account'
import type { AccountInfo, AccountLine } from '~/types/account'
import { getClient, isClientInitialized } from '~/services/network'

let service: AccountService | null = null

function getService(): AccountService {
  if (!service) {
    service = new AccountService()
  }
  return service
}

export function useAccount() {
  const info = ref<AccountInfo | null>(null)
  const lines = ref<AccountLine[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchInfo(address: string): Promise<AccountInfo> {
    if (!isClientInitialized()) throw new Error('Network not connected')
    loading.value = true
    error.value = null
    try {
      const result = await getService().getInfo(address)
      info.value = result
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch account info'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchLines(address: string): Promise<AccountLine[]> {
    if (!isClientInitialized()) throw new Error('Network not connected')
    loading.value = true
    error.value = null
    try {
      const result = await getService().getLines(address)
      lines.value = result
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch trust lines'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function getNftCount(address: string): Promise<number> {
    if (!isClientInitialized()) return 0
    try {
      return await getService().getNftCount(address)
    } catch {
      return 0
    }
  }

  return {
    info: readonly(info),
    lines: readonly(lines),
    loading: readonly(loading),
    error: readonly(error),
    fetchInfo,
    fetchLines,
    getNftCount,
  }
}
