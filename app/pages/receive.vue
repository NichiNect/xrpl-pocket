<script setup lang="ts">
import { useWallet } from '~/composables/useWallet'
import { useTheme } from '~/composables/useTheme'
import QrcodeVue from 'qrcode.vue'

useHead({
  title: 'Receive XRP | XRPLPocket',
})

const router = useRouter()
const { address, isConnected } = useWallet()
const { isDark } = useTheme()
const { copy } = useClipboard()
const toast = useToast()

const copied = ref(false)
const DEST_TAG_MAX = 4294967295
const destinationTag = useLocalStorage('xrpl-pocket-dest-tag', '')

const isDestTagValid = computed(() => {
  if (!destinationTag.value) return true
  const val = Number(destinationTag.value)
  return !isNaN(val) && Number.isInteger(val) && val >= 0 && val <= DEST_TAG_MAX
})

const qrValue = computed(() => {
  if (!address.value) return ''
  if (destinationTag.value && isDestTagValid.value) {
    return `xrpl:${address.value}?dt=${destinationTag.value}`
  }
  return address.value
})

const qrBackground = computed(() => isDark.value ? '#1e293b' : '#ffffff')
const qrForeground = computed(() => isDark.value ? '#f8fafc' : '#0f172a')

const copyText = computed(() => {
  if (!address.value) return ''
  if (destinationTag.value && isDestTagValid.value) {
    return `${address.value}?dt=${destinationTag.value}`
  }
  return address.value
})

onMounted(() => {
  if (!isConnected.value || !address.value) {
    router.push('/wallet')
  }
})

async function copyAddress() {
  if (!copyText.value) return
  const ok = await copy(copyText.value)
  if (ok) {
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } else {
    toast.show('Failed to copy address', 'error')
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
      <div
        class="flex items-center justify-center rounded-2xl bg-surface p-4 shadow-sm dark:bg-surface-dark"
      >
        <QrcodeVue
          v-if="address"
          :value="qrValue"
          :size="256"
          level="H"
          render-as="svg"
          :background="qrBackground"
          :foreground="qrForeground"
        />
      </div>

      <div class="w-full rounded-lg border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
        <p class="mb-1 text-xs font-medium uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark">
          Your Address
        </p>
        <p class="break-all font-mono text-sm text-text-primary dark:text-text-primary-dark">
          {{ address }}
        </p>
        <p v-if="destinationTag && isDestTagValid" class="mt-2 text-xs text-text-secondary dark:text-text-secondary-dark">
          Tag: {{ destinationTag }}
        </p>
      </div>

      <BaseInput
        v-model="destinationTag"
        label="Destination Tag (optional)"
        type="number"
        placeholder="e.g. 12345"
        :error="destinationTag && !isDestTagValid ? `Must be 0–${DEST_TAG_MAX}` : undefined"
      />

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
        <div class="flex items-center gap-2">
          <FontAwesomeIcon icon="fa-solid fa-triangle-exclamation" class="h-4 w-4 text-warning" />
          <p class="font-medium text-text-primary dark:text-text-primary-dark">
            Always verify the full address
          </p>
        </div>
        <p class="mt-1">
          Make sure the sender confirms the complete address matches before sending.
          XRP transactions cannot be reversed.
        </p>
      </div>
    </div>
  </div>
</template>
