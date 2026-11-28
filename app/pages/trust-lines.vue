<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})

import { useWallet } from '~/composables/useWallet'
import { useTrustLine } from '~/composables/useTrustLine'
import { useNetwork } from '~/composables/useNetwork'
import { isValidAddress } from 'xrpl'
import { shortAddress } from '~/utils/format'

useHead({
  title: 'Trust Lines | XRPLPocket',
})

const { address, connectorType, getPublicKey, signTransaction } = useWallet()
const { lines, loading, fetchLines, createLine, removeLine } = useTrustLine()
const { connect: connectNetwork } = useNetwork()

const toast = useToast()
const initialized = ref(false)
const initError = ref('')

const showAddForm = ref(false)
const newCurrency = ref('')
const newIssuer = ref('')
const newLimit = ref('')
const newRipplingDisabled = ref(true)
const addLoading = ref(false)
const removeLoading = ref(false)
const removingLine = ref<{ currency: string; account: string; balance: string } | null>(null)
const showRemoveModal = ref(false)

function encodeCurrencyCode(raw: string): string {
  const val = raw.trim()
  if (val.length === 3) return val.toUpperCase()
  if (val.length === 40 && /^[0-9A-Fa-f]{40}$/.test(val)) return val.toUpperCase()
  // Encode 4-20 ASCII currency symbols (e.g. RLUSD) into 40-char XRPL hex
  const bytes = new TextEncoder().encode(val)
  const hex = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase()
  return hex.padEnd(40, '0')
}

const isIssuerValid = computed(() => {
  if (!newIssuer.value) return true
  return isValidAddress(newIssuer.value.trim())
})

const isCurrencyValid = computed(() => {
  const val = newCurrency.value.trim()
  if (!val) return true
  if (val.length === 3 && /^[A-Za-z0-9?!@#$%^&*<>(){}[\]|]{3}$/.test(val)) return true
  if (val.length === 40 && /^[0-9A-Fa-f]{40}$/.test(val)) return true
  if (val.length >= 4 && val.length <= 20 && /^[A-Za-z0-9_-]+$/.test(val)) return true
  return false
})

const normalizedCurrency = computed(() => {
  if (!newCurrency.value.trim() || !isCurrencyValid.value) return ''
  return encodeCurrencyCode(newCurrency.value)
})

const isDuplicateLine = computed(() => {
  if (!normalizedCurrency.value || !newIssuer.value) return false
  return lines.value.some(
    line => line.currency.toUpperCase() === normalizedCurrency.value && line.account === newIssuer.value.trim(),
  )
})

const isAddFormValid = computed(() => {
  return Boolean(newCurrency.value.trim() && newIssuer.value.trim() && isIssuerValid.value && isCurrencyValid.value && !isDuplicateLine.value)
})

onMounted(async () => {
  try {
    await connectNetwork()
    await fetchLines(address.value!)
    initialized.value = true
  } catch (e) {
    initError.value = e instanceof Error ? e.message : 'Failed to load trust lines'
  }
})

async function handleAdd() {
  if (!address.value || !getPublicKey() || !isAddFormValid.value) return
  addLoading.value = true
  try {
    await createLine(address.value, getPublicKey()!, signTransaction, {
      currency: normalizedCurrency.value,
      issuer: newIssuer.value.trim(),
      limit: newLimit.value.trim() || '1000000000',
      ripplingDisabled: newRipplingDisabled.value,
      autoSubmit: connectorType.value === 'secret',
    })
    showAddForm.value = false
    newCurrency.value = ''
    newIssuer.value = ''
    newLimit.value = ''
    await fetchLines(address.value!)
    toast.show('Trust line added successfully', 'success')
  } catch (err) {
    toast.show(err instanceof Error ? err.message : 'Failed to add trust line', 'error')
  } finally {
    addLoading.value = false
  }
}

function handleRemove(line: { currency: string; account: string; balance: string }) {
  if (Number(line.balance) !== 0) {
    toast.show(`Cannot remove ${line.currency}: balance must be 0 first`, 'warning')
    return
  }
  removingLine.value = line
  showRemoveModal.value = true
}

async function confirmRemove() {
  if (!address.value || !getPublicKey() || !removingLine.value) return
  removeLoading.value = true
  try {
    await removeLine(address.value, getPublicKey()!, signTransaction, {
      currency: removingLine.value.currency,
      issuer: removingLine.value.account,
      autoSubmit: connectorType.value === 'secret',
    })
    await fetchLines(address.value!)
    toast.show(`Trust line ${removingLine.value.currency} removed successfully`, 'success')
    showRemoveModal.value = false
    removingLine.value = null
  } catch (err) {
    toast.show(err instanceof Error ? err.message : 'Failed to remove', 'error')
    showRemoveModal.value = false
    removingLine.value = null
  } finally {
    removeLoading.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-bold text-text-primary dark:text-text-primary-dark">
          Trust Lines
        </h2>
        <p class="mt-1 text-sm text-text-secondary dark:text-text-secondary-dark">
          Manage tokens you trust
        </p>
      </div>
      <BaseButton
        variant="primary"
        size="sm"
        @click="showAddForm = !showAddForm"
      >
        <FontAwesomeIcon
          icon="fa-solid fa-plus"
          class="h-3.5 w-3.5"
        />
        Add
      </BaseButton>
    </div>

    <div
      v-if="initError"
      class="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger"
    >
      {{ initError }}
    </div>

    <div
      v-if="showAddForm"
      class="rounded-lg border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark"
    >
      <h3 class="mb-4 text-sm font-semibold text-text-primary dark:text-text-primary-dark">
        Add Trust Line
      </h3>
      <form
        class="flex flex-col gap-3"
        @submit.prevent="handleAdd"
      >
        <BaseInput
          v-model="newCurrency"
          label="Currency Code"
          placeholder="e.g. USD, RLUSD, or 40-char hex"
          :disabled="addLoading"
          :error="newCurrency && !isCurrencyValid ? 'Enter 3-letter code, 4-20 char symbol (e.g. RLUSD), or 40-char hex' : undefined"
        />
        <BaseInput
          v-model="newIssuer"
          label="Issuer Address"
          placeholder="rXXXXXXXXXXXX..."
          :disabled="addLoading"
          :error="newIssuer && !isIssuerValid ? 'Invalid XRPL address' : undefined"
        />
        <BaseInput
          v-model="newLimit"
          label="Limit (optional)"
          type="number"
          placeholder="1000000000"
          :disabled="addLoading"
        />
        <div
          v-if="isDuplicateLine"
          class="rounded-lg bg-warning/10 px-3 py-2 text-xs text-warning"
        >
          This trust line already exists.
        </div>
        <label class="flex items-center gap-2 text-sm text-text-primary dark:text-text-primary-dark">
          <input
            v-model="newRipplingDisabled"
            type="checkbox"
            class="rounded border-border text-primary focus:ring-primary dark:border-border-dark"
          >
          No Ripple (recommended)
        </label>
        <div class="flex gap-2">
          <BaseButton
            variant="ghost"
            block
            @click="showAddForm = false"
          >
            Cancel
          </BaseButton>
          <BaseButton
            type="submit"
            :loading="addLoading"
            :disabled="!isAddFormValid"
            block
          >
            Add Trust Line
          </BaseButton>
        </div>
      </form>
    </div>

    <template v-if="loading && lines.length === 0 && !initError">
      <div class="flex flex-col gap-3">
        <div
          v-for="i in 3"
          :key="i"
          class="flex items-center gap-3 rounded-lg border border-border p-4 dark:border-border-dark"
        >
          <div class="h-10 w-10 animate-pulse rounded-full bg-surface-alt dark:bg-surface-alt-dark" />
          <div class="flex flex-1 flex-col gap-2">
            <div class="h-4 w-24 animate-pulse rounded bg-surface-alt dark:bg-surface-alt-dark" />
            <div class="h-3 w-32 animate-pulse rounded bg-surface-alt dark:bg-surface-alt-dark" />
          </div>
        </div>
      </div>
    </template>

    <template v-else-if="lines.length === 0 && initialized">
      <BaseEmptyState
        title="No trust lines"
        description="Add a trust line to hold tokens on XRPL"
        icon="fa-solid fa-handshake"
      >
        <BaseButton
          variant="primary"
          size="sm"
          @click="showAddForm = true"
        >
          <FontAwesomeIcon
            icon="fa-solid fa-plus"
            class="h-3.5 w-3.5"
          />
          Add Trust Line
        </BaseButton>
      </BaseEmptyState>
    </template>

    <template v-else>
      <div class="flex flex-col gap-3">
        <div
          v-for="line in lines"
          :key="`${line.currency}-${line.account}`"
          class="flex items-center gap-3 rounded-lg border border-border bg-surface p-4 transition-colors dark:border-border-dark dark:bg-surface-dark"
        >
          <div class="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <span class="text-sm font-bold text-primary">{{ line.currency.slice(0, 3) }}</span>
          </div>
          <div class="flex flex-1 flex-col">
            <span class="text-sm font-medium text-text-primary dark:text-text-primary-dark">
              {{ line.currency }}
            </span>
            <span class="text-xs text-text-muted dark:text-text-muted-dark">
              {{ shortAddress(line.account) }}
            </span>
          </div>
          <div class="text-right">
            <p class="text-sm font-medium text-text-primary dark:text-text-primary-dark">
              {{ Number(line.balance).toFixed(6) }}
            </p>
            <p class="text-xs text-text-muted dark:text-text-muted-dark">
              Limit: {{ Number(line.limit).toLocaleString() }}
            </p>
          </div>
          <button
            class="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-danger/10 hover:text-danger"
            aria-label="Remove trust line"
            @click="handleRemove(line)"
          >
            <FontAwesomeIcon
              icon="fa-solid fa-trash-can"
              class="h-3.5 w-3.5"
            />
          </button>
        </div>
      </div>
    </template>

    <BaseModal
      v-model="showRemoveModal"
      title="Remove Trust Line"
    >
      <div class="flex flex-col gap-4">
        <p class="text-sm text-text-secondary dark:text-text-secondary-dark">
          Are you sure you want to remove the trust line for
          <span class="font-medium text-text-primary dark:text-text-primary-dark">{{ removingLine?.currency }}</span>
          issued by
          <span class="font-mono text-text-primary dark:text-text-primary-dark">{{ removingLine ? shortAddress(removingLine.account) : '' }}</span>?
        </p>
        <div class="flex gap-2">
          <BaseButton
            variant="ghost"
            block
            @click="showRemoveModal = false"
          >
            Cancel
          </BaseButton>
          <BaseButton
            variant="danger"
            block
            :loading="removeLoading"
            @click="confirmRemove"
          >
            Yes, Remove
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>
