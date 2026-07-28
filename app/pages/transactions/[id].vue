<script setup lang="ts">
import { useTransaction } from '~/composables/useTransaction'
import { useNetwork } from '~/composables/useNetwork'

const route = useRoute()
const router = useRouter()

const pageTitle = computed(() => {
  const hash = route.params.id as string
  return `Transaction ${hash.slice(0, 8)}... | XRPLPocket`
})

useHead({
  title: pageTitle,
})

const txHash = computed(() => route.params.id as string)
const { details, loading, error, fetchDetails } = useTransaction()
const { currentNetwork } = useNetwork()

const initError = ref('')
const { copy } = useClipboard()
const toast = useToast()
const copiedField = ref('')

onMounted(async () => {
  if (!txHash.value) {
    router.push('/transactions')
    return
  }
  try {
    await fetchDetails(txHash.value)
  } catch (e) {
    initError.value = e instanceof Error ? e.message : 'Failed to load transaction'
  }
})

const explorerUrl = computed(() => {
  if (!currentNetwork.value || !txHash.value) return null
  const base = currentNetwork.value.type === 'mainnet'
    ? 'https://livenet.xrpl.org'
    : currentNetwork.value.type === 'testnet'
      ? 'https://testnet.xrpl.org'
      : 'https://livenet.xrpl.org'
  return `${base}/transactions/${txHash.value}`
})

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleString()
  } catch {
    return dateStr
  }
}

async function copyValue(value: string, field: string) {
  const ok = await copy(value)
  if (ok) {
    copiedField.value = field
    setTimeout(() => { copiedField.value = '' }, 2000)
  } else {
    toast.show('Failed to copy', 'error')
  }
}

const statusClass = computed(() => {
  if (!details.value) return ''
  const r = details.value.result
  if (r === 'SUCCESS') return 'text-success'
  if (r.startsWith('tec')) return 'text-warning'
  return 'text-danger'
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <div>
      <h2 class="text-xl font-bold text-text-primary dark:text-text-primary-dark">
        Transaction Details
      </h2>
    </div>

    <div v-if="initError" class="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
      {{ initError }}
    </div>

    <template v-if="loading && !details">
      <div class="flex flex-col gap-4">
        <div v-for="i in 6" :key="i" class="flex items-center justify-between rounded-lg border border-border p-4 dark:border-border-dark">
          <div class="h-4 w-24 animate-pulse rounded bg-surface-alt dark:bg-surface-alt-dark" />
          <div class="h-4 w-40 animate-pulse rounded bg-surface-alt dark:bg-surface-alt-dark" />
        </div>
      </div>
    </template>

    <template v-else-if="details">
      <div class="flex flex-col gap-3">
        <div class="flex items-center justify-between rounded-lg border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
          <span class="text-sm text-text-secondary dark:text-text-secondary-dark">Hash</span>
          <div class="flex items-center gap-2">
            <span class="font-mono text-sm text-text-primary dark:text-text-primary-dark">{{ details.hash.slice(0, 16) }}...</span>
            <button class="text-text-muted hover:text-text-primary" @click="copyValue(details.hash, 'hash')">
              <FontAwesomeIcon :icon="copiedField === 'hash' ? 'fa-solid fa-check' : 'fa-solid fa-copy'" class="h-3.5 w-3.5" :class="copiedField === 'hash' ? 'text-success' : ''" />
            </button>
          </div>
        </div>

        <div class="flex items-center justify-between rounded-lg border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
          <span class="text-sm text-text-secondary dark:text-text-secondary-dark">Type</span>
          <span class="text-sm font-medium text-text-primary dark:text-text-primary-dark">{{ details.type }}</span>
        </div>

        <div class="flex items-center justify-between rounded-lg border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
          <span class="text-sm text-text-secondary dark:text-text-secondary-dark">Status</span>
          <span class="text-sm font-medium" :class="statusClass">{{ details.result }}</span>
        </div>

        <div class="flex items-center justify-between rounded-lg border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
          <span class="text-sm text-text-secondary dark:text-text-secondary-dark">Date</span>
          <span class="text-sm text-text-primary dark:text-text-primary-dark">{{ formatDate(details.date) }}</span>
        </div>

        <div v-if="details.account" class="flex items-center justify-between rounded-lg border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
          <span class="text-sm text-text-secondary dark:text-text-secondary-dark">From</span>
          <div class="flex items-center gap-2">
            <span class="font-mono text-sm text-text-primary dark:text-text-primary-dark">{{ details.account.slice(0, 12) }}...</span>
            <button class="text-text-muted hover:text-text-primary" @click="copyValue(details.account, 'from')">
              <FontAwesomeIcon :icon="copiedField === 'from' ? 'fa-solid fa-check' : 'fa-solid fa-copy'" class="h-3.5 w-3.5" :class="copiedField === 'from' ? 'text-success' : ''" />
            </button>
          </div>
        </div>

        <div v-if="details.destination" class="flex items-center justify-between rounded-lg border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
          <span class="text-sm text-text-secondary dark:text-text-secondary-dark">To</span>
          <div class="flex items-center gap-2">
            <span class="font-mono text-sm text-text-primary dark:text-text-primary-dark">{{ details.destination.slice(0, 12) }}...</span>
            <button class="text-text-muted hover:text-text-primary" @click="copyValue(details.destination, 'to')">
              <FontAwesomeIcon :icon="copiedField === 'to' ? 'fa-solid fa-check' : 'fa-solid fa-copy'" class="h-3.5 w-3.5" :class="copiedField === 'to' ? 'text-success' : ''" />
            </button>
          </div>
        </div>

        <div v-if="details.amount" class="flex items-center justify-between rounded-lg border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
          <span class="text-sm text-text-secondary dark:text-text-secondary-dark">Amount</span>
          <span class="text-sm font-medium text-text-primary dark:text-text-primary-dark">
            {{ details.amount }} {{ details.currency ?? 'XRP' }}
          </span>
        </div>

        <div class="flex items-center justify-between rounded-lg border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
          <span class="text-sm text-text-secondary dark:text-text-secondary-dark">Fee</span>
          <span class="text-sm text-text-primary dark:text-text-primary-dark">{{ details.fee }} XRP</span>
        </div>

        <div class="flex items-center justify-between rounded-lg border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
          <span class="text-sm text-text-secondary dark:text-text-secondary-dark">Ledger Index</span>
          <span class="text-sm text-text-primary dark:text-text-primary-dark">{{ details.ledgerIndex }}</span>
        </div>

        <div v-if="details.destinationTag" class="flex items-center justify-between rounded-lg border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
          <span class="text-sm text-text-secondary dark:text-text-secondary-dark">Destination Tag</span>
          <span class="text-sm text-text-primary dark:text-text-primary-dark">{{ details.destinationTag }}</span>
        </div>
      </div>

      <div class="flex flex-col gap-3">
        <a
          v-if="explorerUrl"
          :href="explorerUrl"
          target="_blank"
          class="flex items-center justify-center gap-2 rounded-lg border border-border p-3 text-sm font-medium text-primary transition-colors hover:bg-surface-alt dark:border-border-dark dark:hover:bg-surface-alt-dark"
        >
          <FontAwesomeIcon icon="fa-solid fa-arrow-up-right-from-square" class="h-4 w-4" />
          View on Explorer
        </a>
      </div>
    </template>

    <BaseEmptyState
      v-else-if="!loading && !details"
      title="Transaction not found"
      description="This transaction may not exist or failed to load."
      icon="fa-solid fa-magnifying-glass"
    />
  </div>
</template>
