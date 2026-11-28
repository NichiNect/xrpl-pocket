<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})

import { useWallet } from '~/composables/useWallet'
import { useAccount } from '~/composables/useAccount'
import { useNetwork } from '~/composables/useNetwork'
import { isValidAddress, xrpToDrops, dropsToXrp } from 'xrpl'
import { getClient, NetworkService } from '~/services/network'
import { shortAddress } from '~/utils/format'
import type { PendingPayload } from '~/services/connector/xaman-connector'

useHead({
  title: 'Send | XRPLPocket',
})

const { address, signTransaction, connectorType, getPendingPayload, cancelXamanPending } = useWallet()
const { fetchInfo, fetchLines, info, lines } = useAccount()
const { connect: connectNetwork, currentNetwork } = useNetwork()
const toast = useToast()

const selectedAssetKey = ref('XRP')
const destination = ref('')
const amount = ref('')
const destinationTag = ref('')
const memo = ref('')
const error = ref('')
const submitting = ref(false)
const initialized = ref(false)
const showConfirm = ref(false)
const showXamanQr = ref(false)
const xamanPayload = ref<PendingPayload | null>(null)

const TX_FEE_FALLBACK = '0.000012'
const networkFee = ref(TX_FEE_FALLBACK)

const assetOptions = computed(() => {
  const options: Array<{ key: string; currency: string; issuer?: string; balance: string }> = [
    { key: 'XRP', currency: 'XRP', balance: availableXrpBalance.value },
  ]
  for (const line of lines.value) {
    if (Number(line.balance) > 0) {
      options.push({
        key: `${line.currency}:${line.account}`,
        currency: line.currency,
        issuer: line.account,
        balance: line.balance,
      })
    }
  }
  return options
})

const selectedAsset = computed(() => {
  return assetOptions.value.find(a => a.key === selectedAssetKey.value) ?? assetOptions.value[0]!
})

const isXrpSelected = computed(() => selectedAsset.value.key === 'XRP')

onMounted(async () => {
  try {
    await connectNetwork()
    await Promise.all([
      fetchInfo(address.value!),
      fetchLines(address.value!),
      loadFee(),
    ])
    initialized.value = true
  } catch {
    error.value = 'Failed to connect to network'
  }
})

async function loadFee() {
  try {
    const drops = await new NetworkService().getFee()
    const parsed = Number(drops)
    if (!Number.isNaN(parsed) && parsed > 0) {
      networkFee.value = Number(dropsToXrp(parsed)).toFixed(6)
    }
  } catch {
    // keep fallback fee
  }
}

const balanceXrp = computed(() => {
  if (!info.value) return '0.00'
  return Number(dropsToXrp(info.value.balance)).toFixed(6)
})

const availableXrpBalance = computed(() => {
  if (!info.value || !info.value.activated) return '0'
  const balance = Number(dropsToXrp(info.value.balance))
  const reserve = info.value.reserve.total
  return Math.max(0, balance - reserve).toFixed(6)
})

const maxSendableAmount = computed(() => {
  if (!isXrpSelected.value) {
    return selectedAsset.value.balance
  }
  const available = Number(availableXrpBalance.value)
  const fee = Number(networkFee.value)
  return Math.max(0, available - fee).toFixed(6)
})

const isAmountValid = computed(() => {
  if (!amount.value) return false
  const val = Number(amount.value)
  return !Number.isNaN(val) && val > 0 && val <= Number(maxSendableAmount.value)
})

const isAddressValid = computed(() => {
  const addr = destination.value.trim()
  return addr.length > 0 && isValidAddress(addr)
})

const isSelfSend = computed(() => {
  const addr = destination.value.trim()
  return Boolean(addr && address.value && addr === address.value)
})

const destinationActivated = ref<boolean | null>(null)

watchDebounced(destination, async (val) => {
  destinationActivated.value = null
  const addr = val.trim()
  if (!addr || !isValidAddress(addr) || addr === address.value) return
  try {
    const client = getClient()
    await client.request({
      command: 'account_info',
      account: addr,
      ledger_index: 'validated',
    })
    destinationActivated.value = true
  } catch (err) {
    const e = err as { data?: { error?: string }; message?: string }
    if (e?.data?.error === 'actNotFound' || e?.message?.includes('actNotFound')) {
      destinationActivated.value = false
    }
  }
}, { debounce: 400, maxWait: 1000 })

const isBelowActivationReserve = computed(() => {
  if (!isXrpSelected.value || destinationActivated.value !== false || !amount.value) return false
  const minReserve = info.value?.reserve.base ?? 1
  return Number(amount.value) < minReserve
})

const DEST_TAG_MAX = 4294967295

const isDestinationTagValid = computed(() => {
  if (!destinationTag.value) return true
  const val = Number(destinationTag.value)
  return !Number.isNaN(val) && Number.isInteger(val) && val >= 0 && val <= DEST_TAG_MAX
})

const isFormValid = computed(() => {
  return Boolean(info.value?.activated) && isAddressValid.value && !isSelfSend.value && isAmountValid.value && isDestinationTagValid.value
})

function handleSubmit() {
  if (!address.value || !isFormValid.value) return
  showConfirm.value = true
}

function handleXamanCancel() {
  cancelXamanPending()
  showXamanQr.value = false
  xamanPayload.value = null
}

async function confirmSend() {
  if (!address.value) return
  showConfirm.value = false
  submitting.value = true
  error.value = ''

  let xamanPollTimer: ReturnType<typeof setInterval> | null = null

  try {
    const paymentAmount = isXrpSelected.value
      ? xrpToDrops(Number(amount.value).toFixed(6))
      : {
          currency: selectedAsset.value.currency,
          issuer: selectedAsset.value.issuer!,
          value: amount.value.trim(),
        }

    const baseTx: Record<string, unknown> = {
      TransactionType: 'Payment',
      Account: address.value,
      Destination: destination.value.trim(),
      Amount: paymentAmount,
    }

    if (destinationTag.value) {
      const tag = parseInt(destinationTag.value, 10)
      if (!Number.isNaN(tag) && tag >= 0 && tag <= DEST_TAG_MAX) {
        baseTx.DestinationTag = tag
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
      baseTx.Memos = [
        {
          Memo: {
            MemoData: memoHex,
          },
        },
      ]
    }

    const client = getClient()
    const prepared = await client.autofill(baseTx)

    if (connectorType.value === 'xaman') {
      xamanPollTimer = setInterval(() => {
        const pending = getPendingPayload()
        if (pending && !xamanPayload.value) {
          xamanPayload.value = pending
          showXamanQr.value = true
        }
      }, 200)
    }

    const result = await signTransaction(prepared)

    if (xamanPollTimer) {
      clearInterval(xamanPollTimer)
      xamanPollTimer = null
    }
    showXamanQr.value = false
    xamanPayload.value = null

    if (connectorType.value === 'secret') {
      const validated = await client.submitAndWait(result.txBlob)
      const meta = validated.result.meta
      const txResult = typeof meta === 'object' && meta !== null && 'TransactionResult' in meta
        ? String(meta.TransactionResult)
        : undefined
      if (txResult && txResult !== 'tesSUCCESS') {
        throw new Error(`Transaction failed: ${txResult}`)
      }
    }

    const sentCurrency = selectedAsset.value.currency
    toast.show(`Payment of ${amount.value} ${sentCurrency} to ${shortAddress(destination.value)} sent!`, 'success')
    amount.value = ''
    destination.value = ''
    destinationTag.value = ''
    memo.value = ''

    await Promise.all([
      fetchInfo(address.value),
      fetchLines(address.value),
    ])
  } catch (err) {
    toast.show(err instanceof Error ? err.message : 'Transaction failed', 'error')
  } finally {
    if (xamanPollTimer) clearInterval(xamanPollTimer)
    showXamanQr.value = false
    xamanPayload.value = null
    submitting.value = false
  }
}

function setMaxAmount() {
  amount.value = maxSendableAmount.value
}
</script>

<template>
  <div class="mx-auto flex max-w-lg flex-col gap-6">
    <div>
      <h2 class="text-xl font-bold text-text-primary dark:text-text-primary-dark">
        Send {{ selectedAsset.currency }}
      </h2>
      <p class="mt-1 text-sm text-text-secondary dark:text-text-secondary-dark">
        Available: {{ maxSendableAmount }} {{ selectedAsset.currency }}
        <span
          v-if="isXrpSelected && info"
          class="text-text-muted dark:text-text-muted-dark"
        >
          (Total: {{ balanceXrp }} XRP · Reserve: {{ info.reserve.total }} XRP)
        </span>
      </p>
    </div>

    <div
      v-if="initialized && info && !info.activated"
      class="rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-text-primary dark:text-text-primary-dark"
    >
      <p class="font-medium">
        Account not activated
      </p>
      <p class="mt-1 text-xs text-text-secondary dark:text-text-secondary-dark">
        Fund this account with at least {{ info.reserve.base }} XRP before sending transactions.
      </p>
    </div>

    <div
      v-if="error"
      class="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger"
    >
      {{ error }}
    </div>

    <form
      v-if="initialized"
      class="flex flex-col gap-4"
      @submit.prevent="handleSubmit"
    >
      <div
        v-if="assetOptions.length > 1"
        class="flex flex-col gap-1.5"
      >
        <label
          for="asset-select"
          class="text-sm font-medium text-text-primary dark:text-text-primary-dark"
        >
          Asset
        </label>
        <select
          id="asset-select"
          v-model="selectedAssetKey"
          :disabled="submitting"
          class="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-primary dark:border-border-dark dark:bg-surface-dark dark:text-text-primary-dark"
        >
          <option
            v-for="asset in assetOptions"
            :key="asset.key"
            :value="asset.key"
          >
            {{ asset.currency }} ({{ asset.balance }})
          </option>
        </select>
      </div>

      <BaseInput
        v-model="destination"
        label="Destination Address"
        placeholder="rXXXXXXXXXXXX..."
        :disabled="submitting"
        :error="destination && !isAddressValid ? 'Invalid XRPL address' : isSelfSend ? 'Cannot send to your own address' : undefined"
      />

      <div
        v-if="destinationActivated === false && isXrpSelected"
        class="rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-text-primary dark:text-text-primary-dark"
      >
        <span class="font-medium">Unactivated destination account:</span>
        Must receive at least {{ info?.reserve.base ?? 1 }} XRP to activate on XRPL.
      </div>

      <BaseInput
        v-model="destinationTag"
        label="Destination Tag (optional)"
        type="number"
        inputmode="numeric"
        placeholder="e.g. 12345"
        :disabled="submitting"
        :error="destinationTag && !isDestinationTagValid ? `Must be 0–${DEST_TAG_MAX}` : undefined"
      />

      <BaseInput
        v-model="amount"
        :label="`Amount (${selectedAsset.currency})`"
        type="number"
        inputmode="decimal"
        step="0.000001"
        placeholder="0.00"
        :disabled="submitting"
        :error="amount && !isAmountValid ? 'Invalid amount or insufficient balance' : isBelowActivationReserve ? `Must be at least ${info?.reserve.base ?? 1} XRP to activate destination` : undefined"
      >
        <template #label-end>
          <button
            type="button"
            class="text-xs font-medium text-primary hover:underline"
            :disabled="submitting"
            @click="setMaxAmount"
          >
            Max: {{ maxSendableAmount }}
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
        <FontAwesomeIcon
          icon="fa-solid fa-paper-plane"
          class="h-4 w-4"
        />
        Send {{ amount ? `${amount} ${selectedAsset.currency}` : selectedAsset.currency }}
      </BaseButton>

      <p
        v-if="submitting && connectorType === 'xaman'"
        class="flex items-center justify-center gap-2 text-center text-sm text-text-secondary dark:text-text-secondary-dark"
      >
        <BaseSpinner size="sm" />
        Waiting for approval in Xaman...
      </p>
    </form>

    <div
      v-else-if="!initialized && !error"
      class="flex justify-center py-8"
    >
      <div class="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  </div>

  <BaseModal
    v-model="showConfirm"
    title="Confirm Transaction"
  >
    <div class="flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2 text-sm">
        <span class="text-text-secondary dark:text-text-secondary-dark">Destination</span>
        <span class="break-all text-right font-mono text-text-primary dark:text-text-primary-dark">{{ destination }}</span>
      </div>
      <div class="flex items-center justify-between text-sm">
        <span class="text-text-secondary dark:text-text-secondary-dark">Amount</span>
        <span class="font-medium text-text-primary dark:text-text-primary-dark">{{ amount }} {{ selectedAsset.currency }}</span>
      </div>
      <div
        v-if="destinationTag"
        class="flex items-center justify-between text-sm"
      >
        <span class="text-text-secondary dark:text-text-secondary-dark">Destination Tag</span>
        <span class="text-text-primary dark:text-text-primary-dark">{{ destinationTag }}</span>
      </div>
      <div
        v-if="memo"
        class="flex items-center justify-between text-sm"
      >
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
          <FontAwesomeIcon
            icon="fa-solid fa-triangle-exclamation"
            class="h-4 w-4 flex-shrink-0 text-warning"
          />
          <span class="font-medium text-text-primary dark:text-text-primary-dark">Transaction is irreversible</span>
        </div>
        <p class="mt-1 text-text-secondary dark:text-text-secondary-dark">
          Once submitted, this transaction cannot be cancelled or reversed.
        </p>
      </div>
      <div class="mt-2 flex gap-2">
        <BaseButton
          variant="ghost"
          block
          @click="showConfirm = false"
        >
          Cancel
        </BaseButton>
        <BaseButton
          variant="primary"
          block
          :loading="submitting"
          @click="confirmSend"
        >
          Confirm Send
        </BaseButton>
      </div>
    </div>
  </BaseModal>

  <WalletQrDialog
    v-model="showXamanQr"
    :payload="xamanPayload"
    :loading="submitting"
    @cancel="handleXamanCancel"
  />
</template>
