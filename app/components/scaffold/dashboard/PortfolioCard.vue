<script setup lang="ts">
import { shortAddress } from '~/utils/format'
type NetworkStatus = 'connected' | 'connecting' | 'disconnected'

interface Props {
  xrpBalance?: string | null
  usdValue?: string | null
  loading?: boolean
  address?: string | null
  networkName?: string
  networkStatus?: NetworkStatus
  networkLoading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  xrpBalance: null,
  usdValue: null,
  loading: false,
  address: null,
  networkName: 'Unknown',
  networkStatus: 'disconnected',
  networkLoading: false,
})

const { copy } = useClipboard()
const toast = useToast()
const copied = ref(false)

async function handleCopyAddress() {
  if (!props.address) return
  const ok = await copy(props.address)
  if (ok) {
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } else {
    toast.show('Failed to copy address', 'error')
  }
}

const networkDotColor: Record<NetworkStatus, string> = {
  connected: 'bg-green-400',
  connecting: 'bg-yellow-400',
  disconnected: 'bg-red-400',
}
</script>

<template>
  <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary-hover p-6 text-white">
    <div class="absolute right-0 top-0 h-32 w-32 translate-x-8 -translate-y-8 rounded-full bg-white/10" />
    <div class="absolute bottom-0 left-0 h-24 w-24 -translate-x-6 translate-y-6 rounded-full bg-white/10" />

    <div v-if="!networkLoading && networkStatus" class="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 backdrop-blur-sm">
      <div class="h-1.5 w-1.5 rounded-full" :class="networkDotColor[networkStatus]" />
      <span class="text-xs font-medium">{{ networkName }}</span>
    </div>
    <div v-else-if="networkLoading" class="absolute right-4 top-4 h-6 w-20 animate-pulse rounded-full bg-white/15" />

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
          ≈ {{ usdValue ?? '—' }}
        </p>
      </template>

      <div class="mt-4 flex items-center gap-2 text-xs text-white/60">
        <div class="h-1.5 w-1.5 rounded-full bg-green-400" />
        <span>{{ address ? shortAddress(address) : 'Not connected' }}</span>
        <button
          v-if="address"
          type="button"
          :aria-label="copied ? 'Address copied' : 'Copy wallet address'"
          class="ml-1 text-white/80 transition-colors hover:text-white"
          @click="handleCopyAddress"
        >
          <FontAwesomeIcon :icon="copied ? 'fa-solid fa-check' : 'fa-solid fa-copy'" class="h-3 w-3" />
        </button>
      </div>
    </div>

    <slot name="actions" />
  </div>
</template>
