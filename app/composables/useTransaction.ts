import { TransactionService } from '~/services/transaction'
import type { Transaction, TransactionDetails, TransactionResponse } from '~/types/transaction'
import { isClientInitialized } from '~/services/network'

let service: TransactionService | null = null

function getService(): TransactionService {
  if (!service) {
    service = new TransactionService()
  }
  return service
}

export function useTransaction() {
  const transactions = ref<Transaction[]>([])
  const details = ref<TransactionDetails | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const marker = ref<unknown>(null)
  const hasMore = ref(true)

  async function fetchHistory(address: string, limit = 20): Promise<Transaction[]> {
    if (!isClientInitialized()) throw new Error('Network not connected')
    loading.value = true
    error.value = null
    try {
      const result: TransactionResponse = await getService().getHistory({
        account: address,
        limit,
        marker: marker.value as any,
      })
      transactions.value = result.transactions
      marker.value = result.marker
      hasMore.value = result.marker !== null
      return result.transactions
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch transactions'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchDetails(hash: string): Promise<TransactionDetails> {
    if (!isClientInitialized()) throw new Error('Network not connected')
    loading.value = true
    error.value = null
    try {
      const result = await getService().getDetails(hash)
      details.value = result
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch transaction details'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchMore(address: string, limit = 20): Promise<Transaction[]> {
    if (!hasMore.value || !isClientInitialized()) return []
    loading.value = true
    try {
      const result: TransactionResponse = await getService().getHistory({
        account: address,
        limit,
        marker: marker.value as any,
      })
      transactions.value = [...transactions.value, ...result.transactions]
      marker.value = result.marker
      hasMore.value = result.marker !== null
      return result.transactions
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load more'
      throw err
    } finally {
      loading.value = false
    }
  }

  function reset() {
    transactions.value = []
    details.value = null
    marker.value = null
    hasMore.value = true
    loading.value = false
    error.value = null
  }

  return {
    transactions: readonly(transactions),
    details: readonly(details),
    loading: readonly(loading),
    error: readonly(error),
    hasMore: readonly(hasMore),
    fetchHistory,
    fetchDetails,
    fetchMore,
    reset,
  }
}
