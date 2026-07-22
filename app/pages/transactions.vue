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
const { connect: connectNetwork } = useNetwork()

const initialized = ref(false)
const initError = ref('')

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

const transactionColor = (result: string) => {
  if (result === 'SUCCESS') return 'text-success'
  if (result.startsWith('tec')) return 'text-warning'
  return 'text-danger'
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
      <NuxtLink
        v-for="tx in transactions"
        :key="tx.hash"
        :to="`/transactions/${tx.hash}`"
        class="flex items-center gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-alt dark:border-border-dark dark:bg-surface-dark dark:hover:bg-surface-alt-dark"
      >
        <div class="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
          <FontAwesomeIcon
            :icon="transactionIcon(tx.type)"
            class="h-4 w-4 text-primary"
          />
        </div>
        <div class="flex flex-1 flex-col gap-0.5 overflow-hidden">
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium text-text-primary dark:text-text-primary-dark">
              {{ tx.type === 'Payment' ? (tx.destination ? `To ${tx.destination.slice(0, 8)}...` : 'Payment') : tx.type }}
            </span>
            <span
              class="text-xs font-medium"
              :class="transactionColor(tx.result)"
            >
              {{ tx.result }}
            </span>
          </div>
          <span class="truncate text-xs text-text-muted dark:text-text-muted-dark">
            {{ formatDate(tx.date) }} · {{ shortHash(tx.hash) }}
          </span>
        </div>
        <div class="text-right">
          <p class="text-sm font-medium text-text-primary dark:text-text-primary-dark">
            {{ tx.amount ? `${tx.amount} ${tx.currency ?? 'XRP'}` : '' }}
          </p>
          <p class="text-xs text-text-muted">
            {{ tx.fee }} fee
          </p>
        </div>
      </NuxtLink>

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
