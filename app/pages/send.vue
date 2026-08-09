<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})

import { useWallet } from '~/composables/useWallet'
import { useAccount } from '~/composables/useAccount'
import { useNetwork } from '~/composables/useNetwork'
import { isValidAddress } from 'xrpl'
import type { SubmitResponse } from 'xrpl'
import { getClient, NetworkService } from '~/services/network'
import { shortAddress } from '~/utils/format'

useHead({
  title: 'Send XRP | XRPLPocket',
})

const { address, isConnected, signTransaction, connectorType } = useWallet()
const { fetchInfo, info } = useAccount()
const { connect: connectNetwork, currentNetwork } = useNetwork()
const toast = useToast()

const destination = ref('')
const amount = ref('')
const destinationTag = ref('')
const memo = ref('')
const error = ref('')
const submitting = ref(false)
const initialized = ref(false)
const showConfirm = ref(false)

onMounted(async () => {
  try {
    await connectNetwork()
    await fetchInfo(address.value!)
    await loadFee()
    initialized.value = true
  } catch (e) {
    error.value = 'Failed to connect to network'
  }
})

const TX_FEE_FALLBACK = '0.000012'
const networkFee = ref(TX_FEE_FALLBACK)

async function loadFee() {
  try {
    const drops = await new NetworkService().getFee()
    const parsed = Number(drops)
    if (!isNaN(parsed) && parsed > 0) {
      networkFee.value = (parsed / 1_000_000).toFixed(6)
    }
  } catch {
    // keep fallback fee
  }
}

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

const isAddressValid = computed(() => {
  const addr = destination.value.trim()
  return addr.length > 0 && isValidAddress(addr)
})

const DEST_TAG_MAX = 4294967295

const isDestinationTagValid = computed(() => {
  if (!destinationTag.value) return true
  const val = Number(destinationTag.value)
  return !isNaN(val) && Number.isInteger(val) && val >= 0 && val <= DEST_TAG_MAX
})

const isFormValid = computed(() => {
  return isAddressValid.value && isAmountValid.value && isDestinationTagValid.value
})

async function handleSubmit() {
  if (!address.value || !isFormValid.value) return
  showConfirm.value = true
}

async function confirmSend() {
  if (!address.value) return
  showConfirm.value = false
    submitting.value = true
  error.value = ''

  try {
    const drops = Math.round(Number(amount.value) * 1_000_000).toString()
    const feeDrops = Math.round(Number(networkFee.value) * 1_000_000).toString()

    const tx: Record<string, unknown> = {
      TransactionType: 'Payment',
      Account: address.value,
      Destination: destination.value.trim(),
      Amount: drops,
      Fee: feeDrops,
    }

    if (destinationTag.value) {
      const tag = parseInt(destinationTag.value, 10)
      if (!isNaN(tag) && tag >= 0 && tag <= DEST_TAG_MAX) {
        tx.DestinationTag = tag
      }
    }

    if (memo.value.trim()) {
      const encoder = new TextEncoder()
      const bytes = encoder.encode(memo.value.trim())
      if (bytes.length > 1000) {
        error.value = 'Memo exceeds 1000 bytes. Please shorten it.'
        submitting.value = false
        return
      }
      const memoHex = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase()
      tx.Memos = [
        {
          Memo: {
            MemoData: memoHex,
          },
        },
      ]
    }

    const result = await signTransaction(tx)

    if (connectorType.value === 'secret') {
      const client = getClient()
      const submitResponse = await client.request<SubmitResponse>({
        command: 'submit',
        tx_blob: result.txBlob,
        fail_hard: false,
      })
      const submitResult = submitResponse.result
      if (submitResult.engine_result !== 'tesSUCCESS') {
        throw new Error(`Transaction failed: ${submitResult.engine_result_message ?? submitResult.engine_result}`)
      }
    }

    toast.show(`Payment of ${amount.value} XRP to ${shortAddress(destination.value)} sent successfully!`, 'success')
    amount.value = ''
    destination.value = ''
    destinationTag.value = ''
    memo.value = ''
  } catch (err) {
    toast.show(err instanceof Error ? err.message : 'Transaction failed', 'error')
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

    <form v-if="initialized" class="flex flex-col gap-4" @submit.prevent="handleSubmit">
      <BaseInput
        v-model="destination"
        label="Destination Address"
        placeholder="rXXXXXXXXXXXX..."
        :disabled="submitting"
      />

      <p v-if="destination && !isAddressValid" class="-mt-2 text-xs text-danger">
        Invalid XRPL address
      </p>

      <BaseInput
        v-model="destinationTag"
        label="Destination Tag (optional)"
        type="number"
        placeholder="e.g. 12345"
        :disabled="submitting"
        :error="destinationTag && !isDestinationTagValid ? `Must be 0–${DEST_TAG_MAX}` : undefined"
      />

      <BaseInput
        v-model="amount"
        label="Amount (XRP)"
        type="number"
        step="0.000001"
        placeholder="0.00"
        :disabled="submitting"
        :error="amount && !isAmountValid ? 'Insufficient balance' : undefined"
      >
        <template #label-end>
          <button
            type="button"
            class="text-xs font-medium text-primary hover:underline"
            :disabled="submitting"
            @click="setMaxAmount"
          >
            Max: {{ availableBalance }}
          </button>
        </template>
      </BaseInput>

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
        <div class="mt-2 flex items-center justify-between text-sm">
          <span class="text-text-secondary dark:text-text-secondary-dark">Estimated Fee</span>
          <span class="font-medium text-text-primary dark:text-text-primary-dark">{{ networkFee }} XRP</span>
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
        Send {{ amount ? `${amount} XRP` : 'XRP' }}
      </BaseButton>

      <p
        v-if="submitting && connectorType === 'xaman'"
        class="flex items-center justify-center gap-2 text-center text-sm text-text-secondary dark:text-text-secondary-dark"
      >
        <BaseSpinner size="sm" />
        Waiting for approval in Xaman...
      </p>
    </form>

    <div v-else-if="!initialized && !error" class="flex justify-center py-8">
      <div class="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  </div>

  <BaseModal v-model="showConfirm" title="Confirm Transaction">
    <div class="flex flex-col gap-3">
      <div class="flex items-center justify-between text-sm">
        <span class="text-text-secondary dark:text-text-secondary-dark">Destination</span>
        <span class="font-mono text-text-primary dark:text-text-primary-dark">{{ destination }}</span>
      </div>
      <div class="flex items-center justify-between text-sm">
        <span class="text-text-secondary dark:text-text-secondary-dark">Amount</span>
        <span class="font-medium text-text-primary dark:text-text-primary-dark">{{ amount }} XRP</span>
      </div>
      <div v-if="destinationTag" class="flex items-center justify-between text-sm">
        <span class="text-text-secondary dark:text-text-secondary-dark">Destination Tag</span>
        <span class="text-text-primary dark:text-text-primary-dark">{{ destinationTag }}</span>
      </div>
      <div v-if="memo" class="flex items-center justify-between text-sm">
        <span class="text-text-secondary dark:text-text-secondary-dark">Memo</span>
        <span class="text-text-primary dark:text-text-primary-dark">{{ memo }}</span>
      </div>
      <BaseDivider />
      <div class="flex items-center justify-between text-sm">
        <span class="text-text-secondary dark:text-text-secondary-dark">Network</span>
        <span class="font-medium text-text-primary dark:text-text-primary-dark">{{ currentNetwork?.name ?? 'Unknown' }}</span>
      </div>
      <div class="flex items-center justify-between text-sm">
        <span class="text-text-secondary dark:text-text-secondary-dark">Fee</span>
        <span class="font-medium text-text-primary dark:text-text-primary-dark">{{ networkFee }} XRP</span>
      </div>
      <div class="mt-2 rounded-lg border border-warning/30 bg-warning/5 p-3 text-sm">
        <div class="flex items-center gap-2">
          <FontAwesomeIcon icon="fa-solid fa-triangle-exclamation" class="h-4 w-4 flex-shrink-0 text-warning" />
          <span class="font-medium text-text-primary dark:text-text-primary-dark">Transaction is irreversible</span>
        </div>
        <p class="mt-1 text-text-secondary dark:text-text-secondary-dark">
          Once submitted, this transaction cannot be cancelled or reversed.
        </p>
      </div>
      <div class="mt-2 flex gap-2">
        <BaseButton variant="ghost" block @click="showConfirm = false">Cancel</BaseButton>
        <BaseButton variant="primary" block :loading="submitting" @click="confirmSend">Confirm Send</BaseButton>
      </div>
    </div>
  </BaseModal>
</template>
