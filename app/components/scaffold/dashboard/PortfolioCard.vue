<script setup lang="ts">
interface Props {
  xrpBalance?: string | null
  usdValue?: string | null
  loading?: boolean
  address?: string | null
}

withDefaults(defineProps<Props>(), {
  xrpBalance: null,
  usdValue: null,
  loading: false,
  address: null,
})
</script>

<template>
  <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary-hover p-6 text-white">
    <div class="absolute right-0 top-0 h-32 w-32 translate-x-8 -translate-y-8 rounded-full bg-white/10" />
    <div class="absolute bottom-0 left-0 h-24 w-24 -translate-x-6 translate-y-6 rounded-full bg-white/10" />

    <div class="relative">
      <p class="text-sm font-medium text-white/70">Total Balance</p>

      <div v-if="loading" class="mt-2 flex flex-col gap-2">
        <div class="h-8 w-40 animate-pulse rounded bg-white/20" />
        <div class="h-4 w-24 animate-pulse rounded bg-white/20" />
      </div>

      <template v-else>
        <p class="mt-1 text-3xl font-bold tracking-tight">
          {{ xrpBalance ?? '0.00' }}
          <span class="text-lg font-medium text-white/70">XRP</span>
        </p>
        <p class="mt-0.5 text-sm text-white/60">
          ≈ ${{ usdValue ?? '0.00' }} USD
        </p>
      </template>

      <div class="mt-4 flex items-center gap-2 text-xs text-white/60">
        <div class="h-1.5 w-1.5 rounded-full bg-green-400" />
        {{ address ? `${address.slice(0, 8)}...${address.slice(-4)}` : 'Not connected' }}
      </div>
    </div>

    <slot name="actions" />
  </div>
</template>
