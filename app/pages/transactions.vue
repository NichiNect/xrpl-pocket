<script setup lang="ts">
import { useWallet } from '~/composables/useWallet'
import { useTransaction } from '~/composables/useTransaction'
import { useNetwork } from '~/composables/useNetwork'

useHead({
  title: 'Transactions | XRPLPocket',
})

const router = useRouter()
const { address, isConnected } = useWallet()
const { transactions, loading, error, fetchHistory, fetchMore, hasMore } = useTransaction()
const { currentNetwork, connect: connectNetwork } = useNetwork()

const initialized = ref(false)
const initError = ref('')

const txExplorerUrl = (hash: string) => {
  const base = currentNetwork.value?.type === 'mainnet'
    ? 'https://xrpscan.com'
    : currentNetwork.value?.type === 'testnet'
      ? 'https://testnet.xrpscan.com'
      : 'https://xrpscan.com'
  return `${base}/tx/${hash}`
}

onMounted(async () => {
  if (!isConnected.value || !address.value) {
    router.push('/wallet')
    return
  }
  try {
    await connectNetwork()
    await fetchHistory(address.value!)
    initialized.value = true
  } catch (e) {
    initError.value = e instanceof Error ? e.message : 'Failed to load transactions'
  }
})

const transactionIcon = (type: string) => {
  const icons: Record<string, string> = {
    Payment: 'fa-solid fa-arrow-right',
    TrustSet: 'fa-solid fa-handshake',
    AccountSet: 'fa-solid fa-cog',
    OfferCreate: 'fa-solid fa-arrows-rotate',
    NFTokenMint: 'fa-solid fa-gem',
    NFTokenBurn: 'fa-solid fa-fire',
    NFTokenCreateOffer: 'fa-solid fa-tag',
    NFTokenAcceptOffer: 'fa-solid fa-check',
    NFTokenCancelOffer: 'fa-solid fa-xmark',
  }
  return icons[type] ?? 'fa-solid fa-circle'
}

const typeColor: Record<string, { bg: string; text: string }> = {
  Payment: { bg: 'bg-info/15', text: 'text-info' },
  TrustSet: { bg: 'bg-secondary/15', text: 'text-secondary' },
  AccountSet: { bg: 'bg-text-muted/15 dark:bg-text-muted-dark/15', text: 'text-text-secondary dark:text-text-secondary-dark' },
  OfferCreate: { bg: 'bg-primary/15', text: 'text-primary' },
  OfferCancel: { bg: 'bg-primary/15', text: 'text-primary' },
  NFTokenMint: { bg: 'bg-success/15', text: 'text-success' },
  NFTokenBurn: { bg: 'bg-danger/15', text: 'text-danger' },
  NFTokenCreateOffer: { bg: 'bg-secondary/15', text: 'text-secondary' },
  NFTokenAcceptOffer: { bg: 'bg-success/15', text: 'text-success' },
  NFTokenCancelOffer: { bg: 'bg-warning/15', text: 'text-warning' },
}

const typeFallback = { bg: 'bg-text-muted/15 dark:bg-text-muted-dark/15', text: 'text-text-secondary dark:text-text-secondary-dark' }

const statusBadge = (result: string) => {
  if (result === 'tesSUCCESS') return { variant: 'success' as const, label: 'Success' }
  if (result.startsWith('tec')) return { variant: 'warning' as const, label: result }
  return { variant: 'danger' as const, label: result }
}

const typeLabel = (type: string) => {
  return type.replace(/([A-Z])/g, ' $1').trim()
}

function formatDate(dateStr: string) {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  } catch {
    return dateStr
  }
}

function shortHash(hash: string) {
  return `${hash.slice(0, 8)}...${hash.slice(-4)}`
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div>
      <h2 class="text-xl font-bold text-text-primary dark:text-text-primary-dark">
        Transactions
      </h2>
      <p class="mt-1 text-sm text-text-secondary dark:text-text-secondary-dark">
        Recent activity for your wallet
      </p>
    </div>

    <div v-if="initError" class="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
      {{ initError }}
    </div>

    <template v-if="loading && transactions.length === 0">
      <div class="flex flex-col gap-3">
        <div v-for="i in 5" :key="i" class="flex items-center gap-3 rounded-lg border border-border p-4 dark:border-border-dark">
          <div class="h-10 w-10 animate-pulse rounded-full bg-surface-alt dark:bg-surface-alt-dark" />
          <div class="flex flex-1 flex-col gap-2">
            <div class="h-4 w-32 animate-pulse rounded bg-surface-alt dark:bg-surface-alt-dark" />
            <div class="h-3 w-24 animate-pulse rounded bg-surface-alt dark:bg-surface-alt-dark" />
          </div>
          <div class="h-4 w-16 animate-pulse rounded bg-surface-alt dark:bg-surface-alt-dark" />
        </div>
      </div>
    </template>

    <template v-else-if="transactions.length === 0 && initialized">
      <BaseEmptyState
        title="No transactions yet"
        description="Your transaction history will appear here"
        icon="fa-solid fa-clock-rotate-left"
      />
    </template>

    <template v-else>
      <a
        v-for="tx in transactions"
        :key="tx.hash"
        :href="txExplorerUrl(tx.hash)"
        target="_blank"
        rel="noopener noreferrer"
        class="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-alt dark:border-border-dark dark:bg-surface-dark dark:hover:bg-surface-alt-dark"
      >
        <div
          class="flex h-10 w-10 items-center justify-center rounded-full"
          :class="(typeColor[tx.type] ?? typeFallback).bg"
        >
          <FontAwesomeIcon
            :icon="transactionIcon(tx.type)"
            class="h-4 w-4"
            :class="(typeColor[tx.type] ?? typeFallback).text"
          />
        </div>
        <div class="flex flex-1 flex-col gap-1 overflow-hidden">
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium text-text-primary dark:text-text-primary-dark">
              {{ tx.type === 'Payment' ? (tx.destination ? `To ${tx.destination.slice(0, 8)}...` : 'Payment') : typeLabel(tx.type) }}
            </span>
            <BaseBadge :variant="statusBadge(tx.result).variant" size="sm">
              {{ statusBadge(tx.result).label }}
            </BaseBadge>
          </div>
          <span class="truncate text-xs text-text-muted dark:text-text-muted-dark">
            {{ formatDate(tx.date) }} · {{ shortHash(tx.hash) }}
          </span>
        </div>
        <div class="flex items-center gap-2 text-right">
          <div>
            <p class="text-sm font-medium text-text-primary dark:text-text-primary-dark">
              {{ tx.amount ? `${tx.amount} ${tx.currency ?? 'XRP'}` : '' }}
            </p>
            <p class="text-xs text-text-muted">
              {{ tx.fee }} XRP
            </p>
          </div>
          <FontAwesomeIcon icon="fa-solid fa-arrow-up-right-from-square" class="h-3 w-3 text-text-muted flex-shrink-0" />
        </div>
      </a>

      <div v-if="hasMore" class="flex justify-center">
        <BaseButton
          variant="ghost"
          :loading="loading"
          @click="fetchMore(address!)"
        >
          Load More
        </BaseButton>
      </div>
    </template>
  </div>
</template>
