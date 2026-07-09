<script setup lang="ts">
export type TransactionType = 'payment' | 'exchange' | 'mint' | 'burn' | 'offer' | 'other'
export type TransactionStatus = 'pending' | 'confirmed' | 'failed'

export interface TransactionItem {
  id: string
  type: TransactionType
  status: TransactionStatus
  amount?: string
  currency?: string
  counterparty?: string
  timestamp: string
  hash?: string
}

interface Props {
  transactions: TransactionItem[]
  loading?: boolean
  maxItems?: number
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  maxItems: 5,
})

const typeConfig: Record<TransactionType, { icon: string; label: string }> = {
  payment: { icon: 'fa-solid fa-paper-plane', label: 'Payment' },
  exchange: { icon: 'fa-solid fa-arrows-rotate', label: 'Exchange' },
  mint: { icon: 'fa-solid fa-gem', label: 'Mint' },
  burn: { icon: 'fa-solid fa-fire', label: 'Burn' },
  offer: { icon: 'fa-solid fa-handshake', label: 'Offer' },
  other: { icon: 'fa-solid fa-circle', label: 'Transaction' },
}

const statusColor: Record<TransactionStatus, string> = {
  pending: 'text-warning',
  confirmed: 'text-success',
  failed: 'text-danger',
}

const visible = computed(() => props.transactions.slice(0, props.maxItems))
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center justify-between">
      <h3 class="text-sm font-semibold text-text-primary dark:text-text-primary-dark">Recent Transactions</h3>
      <NuxtLink
        v-if="transactions.length > maxItems"
        to="/transactions"
        class="text-xs font-medium text-primary hover:underline"
      >
        View all
      </NuxtLink>
    </div>

    <div v-if="loading" class="flex flex-col gap-2">
      <div v-for="i in 3" :key="i" class="flex items-center gap-3 rounded-lg p-2">
        <div class="h-8 w-8 animate-pulse rounded-full bg-text-muted/20 dark:bg-text-muted-dark/20" />
        <div class="flex flex-1 flex-col gap-1.5">
          <div class="h-3 w-24 animate-pulse rounded bg-text-muted/20 dark:bg-text-muted-dark/20" />
          <div class="h-3 w-16 animate-pulse rounded bg-text-muted/20 dark:bg-text-muted-dark/20" />
        </div>
        <div class="h-3 w-14 animate-pulse rounded bg-text-muted/20 dark:bg-text-muted-dark/20" />
      </div>
    </div>

    <BaseEmptyState
      v-else-if="transactions.length === 0"
      title="No Transactions"
      description="Your transactions will appear here"
      icon="fa-solid fa-clock-rotate-left"
    />

    <div v-else class="flex flex-col divide-y divide-border dark:divide-border-dark">
      <div
        v-for="tx in visible"
        :key="tx.id"
        class="flex items-center gap-3 py-2.5"
      >
        <div
          class="flex h-8 w-8 items-center justify-center rounded-full"
          :class="tx.type === 'payment' ? 'bg-danger/10' : 'bg-surface-alt dark:bg-surface-alt-dark'"
        >
          <FontAwesomeIcon
            :icon="typeConfig[tx.type].icon"
            class="h-3.5 w-3.5"
            :class="tx.type === 'payment' ? 'text-danger' : 'text-text-secondary dark:text-text-secondary-dark'"
          />
        </div>
        <div class="flex min-w-0 flex-1 flex-col">
          <span class="truncate text-sm font-medium text-text-primary dark:text-text-primary-dark">
            {{ typeConfig[tx.type].label }}
          </span>
          <div class="flex items-center gap-2 text-xs text-text-muted dark:text-text-muted-dark">
            <span>{{ tx.timestamp }}</span>
            <span
              v-if="tx.status !== 'confirmed'"
              class="font-medium"
              :class="statusColor[tx.status]"
            >
              {{ tx.status }}
            </span>
          </div>
        </div>
        <div
          v-if="tx.amount"
          class="text-right text-sm font-medium text-text-primary dark:text-text-primary-dark"
        >
          {{ tx.amount }} {{ tx.currency ?? '' }}
        </div>
      </div>
    </div>
  </div>
</template>
