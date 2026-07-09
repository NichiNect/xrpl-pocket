<script setup lang="ts">
import { useWallet } from '~/composables/useWallet'
import { useAccount } from '~/composables/useAccount'
import { useNetwork } from '~/composables/useNetwork'

const router = useRouter()
const { address, isConnected, signTransaction } = useWallet()
const { fetchInfo, info } = useAccount()
const { connect: connectNetwork, currentNetwork } = useNetwork()

const destination = ref('')
const amount = ref('')
const destinationTag = ref<number | undefined>()
const memo = ref('')
const error = ref('')
const success = ref('')
const submitting = ref(false)
const initialized = ref(false)

onMounted(async () => {
  if (!isConnected.value || !address.value) {
    router.push('/wallet')
    return
  }
  try {
    await connectNetwork()
    await fetchInfo(address.value!)
    initialized.value = true
  } catch (e) {
    error.value = 'Failed to connect to network'
  }
})

const balanceXrp = computed(() => {
  if (!info.value) return '0'
  return (Number(info.value.balance) / 1_000_000).toFixed(2)
})

const availableBalance = computed(() => {
  if (!info.value) return '0'
  const balance = Number(info.value.balance) / 1_000_000
  const reserve = info.value.reserve.total
  return Math.max(0, balance - reserve).toFixed(2)
})

const isAmountValid = computed(() => {
  if (!amount.value) return false
  const val = Number(amount.value)
  return !isNaN(val) && val > 0 && val <= Number(availableBalance.value)
})

const isFormValid = computed(() => {
  return destination.value.trim().length > 0 && isAmountValid.value
})

async function handleSubmit() {
  if (!address.value || !isFormValid.value) return

  submitting.value = true
  error.value = ''
  success.value = ''

  try {
    const drops = Math.round(Number(amount.value) * 1_000_000).toString()

    const tx: Record<string, unknown> = {
      TransactionType: 'Payment',
      Account: address.value,
      Destination: destination.value.trim(),
      Amount: drops,
    }

    if (destinationTag.value !== undefined && !isNaN(destinationTag.value)) {
      tx.DestinationTag = destinationTag.value
    }

    if (memo.value.trim()) {
      const encoder = new TextEncoder()
      const bytes = encoder.encode(memo.value.trim())
      const memoHex = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase()
      tx.Memos = [
        {
          Memo: {
            MemoData: memoHex,
          },
        },
      ]
    }

    await signTransaction(tx)
    success.value = `Payment of ${amount.value} XRP to ${destination.value.slice(0, 8)}... sent successfully!`
    amount.value = ''
    destination.value = ''
    destinationTag.value = undefined
    memo.value = ''
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Transaction failed'
  } finally {
    submitting.value = false
  }
}

function setMaxAmount() {
  amount.value = availableBalance.value
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div>
      <h2 class="text-xl font-bold text-text-primary dark:text-text-primary-dark">
        Send XRP
      </h2>
      <p class="mt-1 text-sm text-text-secondary dark:text-text-secondary-dark">
        Available: {{ availableBalance }} XRP
        <span class="text-text-muted">(Balance: {{ balanceXrp }} XRP)</span>
      </p>
    </div>

    <div v-if="error" class="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
      {{ error }}
    </div>

    <div v-if="success" class="rounded-lg bg-success/10 px-4 py-3 text-sm text-success">
      {{ success }}
    </div>

    <form v-if="initialized" class="flex flex-col gap-4" @submit.prevent="handleSubmit">
      <BaseInput
        v-model="destination"
        label="Destination Address"
        placeholder="rXXXXXXXXXXXX..."
        :disabled="submitting"
      />

      <BaseInput
        v-model="destinationTag"
        label="Destination Tag (optional)"
        type="number"
        placeholder="e.g. 12345"
        :disabled="submitting"
      />

      <div class="flex flex-col gap-1.5">
        <div class="flex items-center justify-between">
          <label class="text-sm font-medium text-text-primary dark:text-text-primary-dark">
            Amount (XRP)
          </label>
          <button
            type="button"
            class="text-xs font-medium text-primary hover:underline"
            :disabled="submitting"
            @click="setMaxAmount"
          >
            Max: {{ availableBalance }}
          </button>
        </div>
        <input
          v-model="amount"
          type="number"
          step="0.000001"
          min="0"
          placeholder="0.00"
          class="rounded-lg border bg-surface px-3 py-2 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-primary dark:bg-surface-dark dark:text-text-primary-dark dark:placeholder:text-text-muted-dark"
          :class="amount && !isAmountValid ? 'border-danger' : 'border-border dark:border-border-dark'"
          :disabled="submitting"
        >
      </div>

      <BaseInput
        v-model="memo"
        label="Memo (optional)"
        placeholder="What's this for?"
        :disabled="submitting"
      />

      <div class="rounded-lg border border-border bg-surface-alt/50 p-3 dark:border-border-dark dark:bg-surface-alt-dark/50">
        <div class="flex items-center justify-between text-sm">
          <span class="text-text-secondary dark:text-text-secondary-dark">Network</span>
          <span class="font-medium text-text-primary dark:text-text-primary-dark">{{ currentNetwork?.name ?? 'Unknown' }}</span>
        </div>
      </div>

      <BaseButton
        type="submit"
        :loading="submitting"
        :disabled="!isFormValid"
        block
        size="lg"
      >
        <FontAwesomeIcon icon="fa-solid fa-paper-plane" class="h-4 w-4" />
        Send {{ amount || '0' }} XRP
      </BaseButton>
    </form>

    <div v-else-if="!initialized && !error" class="flex justify-center py-8">
      <div class="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  </div>
</template>
