<script setup lang="ts">
export interface TokenItem {
  currency: string
  issuer?: string
  balance: string
  usdValue?: string
}

interface Props {
  tokens: TokenItem[]
  loading?: boolean
}

withDefaults(defineProps<Props>(), {
  loading: false,
})

function issuerShort(issuer?: string): string {
  if (!issuer) return ''
  return `${issuer.slice(0, 6)}...${issuer.slice(-3)}`
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center justify-between">
      <h3 class="text-sm font-semibold text-text-primary dark:text-text-primary-dark">Tokens</h3>
      <span v-if="!loading" class="text-xs text-text-muted dark:text-text-muted-dark">{{ tokens.length }} token{{ tokens.length !== 1 ? 's' : '' }}</span>
    </div>

    <div v-if="loading" class="flex flex-col gap-2">
      <div v-for="i in 3" :key="i" class="flex items-center gap-3 rounded-lg p-3">
        <div class="h-8 w-8 animate-pulse rounded-full bg-text-muted/20 dark:bg-text-muted-dark/20" />
        <div class="flex flex-1 flex-col gap-1.5">
          <div class="h-3 w-20 animate-pulse rounded bg-text-muted/20 dark:bg-text-muted-dark/20" />
          <div class="h-3 w-14 animate-pulse rounded bg-text-muted/20 dark:bg-text-muted-dark/20" />
        </div>
        <div class="h-3 w-16 animate-pulse rounded bg-text-muted/20 dark:bg-text-muted-dark/20" />
      </div>
    </div>

    <BaseEmptyState
      v-else-if="tokens.length === 0"
      title="No Tokens"
      description="You don't have any tokens yet"
      icon="fa-solid fa-coins"
    />

    <div v-else class="flex flex-col divide-y divide-border dark:divide-border-dark">
      <div
        v-for="token in tokens"
        :key="token.currency + (token.issuer ?? '')"
        class="flex items-center gap-3 py-3"
      >
        <div class="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
          {{ token.currency.slice(0, 2) }}
        </div>
        <div class="flex min-w-0 flex-1 flex-col">
          <span class="truncate text-sm font-medium text-text-primary dark:text-text-primary-dark">{{ token.currency }}</span>
          <span v-if="token.issuer" class="truncate text-xs text-text-muted dark:text-text-muted-dark">{{ issuerShort(token.issuer) }}</span>
        </div>
        <div class="text-right">
          <p class="text-sm font-medium text-text-primary dark:text-text-primary-dark">{{ token.balance }}</p>
          <p v-if="token.usdValue" class="text-xs text-text-muted dark:text-text-muted-dark">${{ token.usdValue }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
