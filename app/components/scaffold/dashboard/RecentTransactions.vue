<script setup lang="ts">
import type { NetworkType } from '~/types/network'
export type TransactionType = 'payment' | 'exchange' | 'mint' | 'burn' | 'offer' | 'other'
export type TransactionStatus = 'pending' | 'confirmed' | 'failed'

export interface TransactionItem {
  id: string
  type: TransactionType
  status: TransactionStatus
  direction?: 'sent' | 'received'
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
  networkType?: NetworkType
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  maxItems: 5,
  networkType: 'mainnet',
})

const typeConfig: Record<TransactionType, { icon: string; label: string; bgClass: string; textClass: string }> = {
  payment: { icon: 'fa-solid fa-arrow-right', label: 'Payment', bgClass: 'bg-info/15', textClass: 'text-info' },
  exchange: { icon: 'fa-solid fa-arrows-rotate', label: 'Exchange', bgClass: 'bg-primary/15', textClass: 'text-primary' },
  mint: { icon: 'fa-solid fa-gem', label: 'Mint', bgClass: 'bg-success/15', textClass: 'text-success' },
  burn: { icon: 'fa-solid fa-fire', label: 'Burn', bgClass: 'bg-danger/15', textClass: 'text-danger' },
  offer: { icon: 'fa-solid fa-handshake', label: 'Offer', bgClass: 'bg-secondary/15', textClass: 'text-secondary' },
  other: { icon: 'fa-solid fa-circle', label: 'Transaction', bgClass: 'bg-text-muted/15 dark:bg-text-muted-dark/15', textClass: 'text-text-secondary dark:text-text-secondary-dark' },
}

const statusConfig: Record<TransactionStatus, { label: string; variant: 'success' | 'warning' | 'danger' }> = {
  pending: { label: 'Pending', variant: 'warning' },
  confirmed: { label: 'Confirmed', variant: 'success' },
  failed: { label: 'Failed', variant: 'danger' },
}

const visible = computed(() => props.transactions.slice(0, props.maxItems))

function formatTimestamp(ts: string): string {
  if (!ts || ts === 'Unknown') return 'Unknown'
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return ts
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function txLabel(tx: TransactionItem): string {
  if (tx.type === 'payment') {
    if (tx.direction === 'received') return 'Received'
    if (tx.direction === 'sent') return 'Sent'
  }
  return typeConfig[tx.type].label
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center justify-between">
      <h3 class="text-sm font-semibold text-text-primary dark:text-text-primary-dark">
        Recent Transactions
      </h3>
      <NuxtLink
        v-if="transactions.length > 0"
        to="/transactions"
        class="text-xs font-medium text-primary hover:underline"
      >
        View all
      </NuxtLink>
    </div>

    <div
      v-if="loading"
      class="flex flex-col gap-2"
    >
      <div
        v-for="i in 3"
        :key="i"
        class="flex items-center gap-3 rounded-lg p-2"
      >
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
      compact
    />

    <div
      v-else
      class="flex flex-col divide-y divide-border dark:divide-border-dark"
    >
      <NuxtLink
        v-for="tx in visible"
        :key="tx.id"
        :to="tx.hash ? `/transactions/${tx.hash}` : '/transactions'"
        class="flex cursor-pointer items-center gap-3 rounded-lg px-1 py-2.5 transition-colors hover:bg-surface-alt dark:hover:bg-surface-alt-dark"
      >
        <div
          class="flex h-8 w-8 items-center justify-center rounded-full"
          :class="tx.type === 'payment' && tx.direction === 'received' ? 'bg-success/15' : typeConfig[tx.type].bgClass"
        >
          <FontAwesomeIcon
            :icon="tx.type === 'payment' && tx.direction === 'received' ? 'fa-solid fa-arrow-left' : typeConfig[tx.type].icon"
            class="h-3.5 w-3.5"
            :class="tx.type === 'payment' && tx.direction === 'received' ? 'text-success' : typeConfig[tx.type].textClass"
          />
        </div>
        <div class="flex min-w-0 flex-1 flex-col">
          <span class="truncate text-sm font-medium text-text-primary dark:text-text-primary-dark">
            {{ txLabel(tx) }}
          </span>
          <div class="flex items-center gap-2 text-xs text-text-muted dark:text-text-muted-dark">
            <span>{{ formatTimestamp(tx.timestamp) }}</span>
          </div>
        </div>
        <div class="flex flex-col items-end gap-1">
          <div
            v-if="tx.amount"
            class="text-sm font-medium"
            :class="tx.direction === 'received' ? 'text-success' : 'text-text-primary dark:text-text-primary-dark'"
          >
            {{ tx.direction === 'received' ? '+' : tx.direction === 'sent' ? '-' : '' }}{{ tx.amount }} {{ tx.currency ?? '' }}
          </div>
          <BaseBadge
            :variant="statusConfig[tx.status].variant"
            size="sm"
          >
            {{ statusConfig[tx.status].label }}
          </BaseBadge>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
