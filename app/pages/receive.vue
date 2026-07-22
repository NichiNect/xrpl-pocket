<script setup lang="ts">
import { useWallet } from '~/composables/useWallet'

useHead({
  title: 'Receive XRP | XRPLPocket',
})

const router = useRouter()
const { address, isConnected } = useWallet()

const copied = ref(false)
const qrLoading = ref(true)
const qrError = ref(false)

onMounted(() => {
  if (!isConnected.value || !address.value) {
    router.push('/wallet')
  }
})

const qrCodeUrl = computed(() => {
  if (!address.value) return ''
  return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(address.value)}`
})

async function copyAddress() {
  if (!address.value) return
  try {
    await navigator.clipboard.writeText(address.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    // fallback
  }
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div>
      <h2 class="text-xl font-bold text-text-primary dark:text-text-primary-dark">
        Receive XRP
      </h2>
      <p class="mt-1 text-sm text-text-secondary dark:text-text-secondary-dark">
        Share your address to receive XRP and tokens
      </p>
    </div>

    <div class="flex flex-col items-center gap-6">
      <div class="flex items-center justify-center rounded-2xl bg-white p-4 shadow-sm">
        <img
          v-show="qrCodeUrl && !qrError"
          :src="qrCodeUrl"
          alt="Wallet address QR code"
          class="h-64 w-64 rounded-lg"
          :class="{ hidden: qrLoading }"
          @load="qrLoading = false"
          @error="qrError = true; qrLoading = false"
        >
        <div v-if="qrLoading" class="h-64 w-64 animate-pulse rounded-lg bg-surface-alt" />
        <div v-if="qrError" class="flex h-64 w-64 items-center justify-center rounded-lg bg-surface-alt">
          <span class="text-sm text-text-muted">Could not load QR code</span>
        </div>
      </div>

      <div class="w-full rounded-lg border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
        <p class="mb-1 text-xs font-medium uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark">
          Your Address
        </p>
        <p class="break-all font-mono text-sm text-text-primary dark:text-text-primary-dark">
          {{ address }}
        </p>
      </div>

      <div class="flex w-full gap-3">
        <BaseButton
          variant="primary"
          block
          @click="copyAddress"
        >
          <FontAwesomeIcon
            :icon="copied ? 'fa-solid fa-check' : 'fa-solid fa-copy'"
            class="h-4 w-4"
          />
          {{ copied ? 'Copied!' : 'Copy Address' }}
        </BaseButton>
      </div>

      <div class="rounded-lg border border-border bg-surface-alt/50 p-4 text-sm text-text-secondary dark:border-border-dark dark:bg-surface-alt-dark/50 dark:text-text-secondary-dark">
        <p class="font-medium text-text-primary dark:text-text-primary-dark">
          ⚠️ Always verify the full address
        </p>
        <p class="mt-1">
          Make sure the sender confirms the complete address matches before sending.
          XRP transactions cannot be reversed.
        </p>
      </div>
    </div>
  </div>
</template>
