<script setup lang="ts">
import { useNetwork } from '~/composables/useNetwork'
import { useTransaction } from '~/composables/useTransaction'
import { explorerUrl } from '~/utils/format'

useHead({
  title: 'Transaction Details | XRPLPocket',
})

const route = useRoute()
const { currentNetwork, connect: connectNetwork } = useNetwork()
const { details, loading, error, fetchDetails } = useTransaction()
const { copy } = useClipboard()
const toast = useToast()

const hash = computed(() => route.params.id as string)
const showRaw = ref(false)
const copied = ref(false)

const explorerHref = computed(() => {
  if (!hash.value) return null
  return explorerUrl(hash.value, currentNetwork.value?.type)
})

onMounted(async () => {
  if (!hash.value) return
  try {
    await connectNetwork()
    await fetchDetails(hash.value)
  } catch {
    // error is captured in useTransaction
  }
})

async function copyHash() {
  if (!hash.value) return
  const ok = await copy(hash.value)
  if (ok) {
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } else {
    toast.show('Failed to copy hash', 'error')
  }
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleString()
}
</script>

<template>
  <div class="mx-auto flex max-w-2xl flex-col gap-6">
    <div class="flex items-center justify-between">
      <NuxtLink
        to="/transactions"
        class="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-text-primary dark:text-text-secondary-dark dark:hover:text-text-primary-dark"
      >
        <FontAwesomeIcon
          icon="fa-solid fa-arrow-left"
          class="h-3.5 w-3.5"
        />
        Back to Transactions
      </NuxtLink>
      <a
        v-if="explorerHref"
        :href="explorerHref"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        View on Explorer
        <FontAwesomeIcon
          icon="fa-solid fa-arrow-up-right-from-square"
          class="h-3 w-3"
        />
      </a>
    </div>

    <div
      v-if="loading"
      class="flex justify-center py-16"
    >
      <BaseSpinner size="lg" />
    </div>

    <div
      v-else-if="error"
      class="rounded-lg bg-danger/10 p-4 text-sm text-danger"
    >
      {{ error }}
    </div>

    <template v-else-if="details">
      <BaseCard padding="md">
        <div class="flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-bold text-text-primary dark:text-text-primary-dark">
              {{ details.type }}
            </h2>
            <BaseBadge
              :variant="details.result === 'tesSUCCESS' ? 'success' : 'danger'"
              size="sm"
            >
              {{ details.result }}
            </BaseBadge>
          </div>

          <div
            v-if="details.amount"
            class="rounded-lg bg-surface-alt p-4 text-center dark:bg-surface-alt-dark"
          >
            <p class="text-xs text-text-secondary dark:text-text-secondary-dark">
              Amount
            </p>
            <p class="mt-1 text-2xl font-bold text-text-primary dark:text-text-primary-dark">
              {{ details.amount }} {{ details.currency ?? 'XRP' }}
            </p>
          </div>

          <div class="flex flex-col gap-3 text-sm">
            <div class="flex items-start justify-between gap-4">
              <span class="text-text-secondary dark:text-text-secondary-dark">Hash</span>
              <div class="flex items-center gap-2 text-right">
                <span class="break-all font-mono text-xs text-text-primary dark:text-text-primary-dark">{{ details.hash }}</span>
                <button
                  type="button"
                  class="text-xs text-primary hover:underline"
                  @click="copyHash"
                >
                  {{ copied ? 'Copied' : 'Copy' }}
                </button>
              </div>
            </div>
            <div class="flex items-center justify-between gap-4">
              <span class="text-text-secondary dark:text-text-secondary-dark">From</span>
              <span class="break-all font-mono text-xs text-text-primary dark:text-text-primary-dark">{{ details.account }}</span>
            </div>
            <div
              v-if="details.destination"
              class="flex items-center justify-between gap-4"
            >
              <span class="text-text-secondary dark:text-text-secondary-dark">To</span>
              <span class="break-all font-mono text-xs text-text-primary dark:text-text-primary-dark">{{ details.destination }}</span>
            </div>
            <div
              v-if="details.destinationTag !== undefined"
              class="flex items-center justify-between gap-4"
            >
              <span class="text-text-secondary dark:text-text-secondary-dark">Destination Tag</span>
              <span class="font-mono text-xs text-text-primary dark:text-text-primary-dark">{{ details.destinationTag }}</span>
            </div>
            <div class="flex items-center justify-between gap-4">
              <span class="text-text-secondary dark:text-text-secondary-dark">Fee</span>
              <span class="text-text-primary dark:text-text-primary-dark">{{ details.fee }} XRP</span>
            </div>
            <div class="flex items-center justify-between gap-4">
              <span class="text-text-secondary dark:text-text-secondary-dark">Ledger Index</span>
              <span class="font-mono text-text-primary dark:text-text-primary-dark">{{ details.ledgerIndex }}</span>
            </div>
            <div class="flex items-center justify-between gap-4">
              <span class="text-text-secondary dark:text-text-secondary-dark">Date</span>
              <span class="text-text-primary dark:text-text-primary-dark">{{ formatDate(details.date) }}</span>
            </div>
          </div>
        </div>
      </BaseCard>

      <BaseCard padding="md">
        <button
          type="button"
          class="flex w-full items-center justify-between text-sm font-medium text-text-primary dark:text-text-primary-dark"
          @click="showRaw = !showRaw"
        >
          <span>Raw Transaction JSON</span>
          <span class="text-xs text-primary">{{ showRaw ? 'Hide' : 'Show' }}</span>
        </button>
        <pre
          v-if="showRaw"
          class="mt-3 max-h-96 overflow-auto rounded-lg bg-surface-alt p-3 font-mono text-xs text-text-primary dark:bg-surface-alt-dark dark:text-text-primary-dark"
        >{{ JSON.stringify(details.raw, null, 2) }}</pre>
      </BaseCard>
    </template>
  </div>
</template>
