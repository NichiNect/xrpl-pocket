<script setup lang="ts">
import { detectCredential } from '~/services/credential-detector'
import type { CredentialInfo } from '~/types/credential'
import { useWallet } from '~/composables/useWallet'
import { useAccount } from '~/composables/useAccount'
import { useNetwork } from '~/composables/useNetwork'
import type { PendingPayload } from '~/services/connector/xaman-connector'

useHead({
  title: 'Wallet | XRPLPocket',
})

const {
  status,
  account,
  connectorType,
  isConnected,
  isLocked,
  isDisconnected,
  address,
  connect,
  disconnect,
  lock,
  unlock,
  restoreSession,
  initXamanSignIn,
  connectXaman,
  cancelXamanPending,
  getPendingPayload,
} = useWallet()

const { info: accountInfo, fetchInfo } = useAccount()
const { connect: networkConnect } = useNetwork()

const credentialInput = ref('')
const showKey = ref(false)
const error = ref('')
const loading = ref(false)
const detected = ref<CredentialInfo | null>(null)
const addressCopied = ref(false)
const disconnectConfirm = ref(false)
const { copy } = useClipboard()
const toast = useToast()
const router = useRouter()

async function copyAddress() {
  if (!address.value) return
  const ok = await copy(address.value)
  if (ok) {
    addressCopied.value = true
    setTimeout(() => { addressCopied.value = false }, 2000)
  } else {
    toast.show('Failed to copy', 'error')
  }
}

const xamanPayload = ref<PendingPayload | null>(null)
const xamanLoading = ref(false)
const xamanError = ref('')
const showQr = ref(false)

onMounted(async () => {
  await restoreSession()
  if (isConnected.value && address.value) {
    await loadAccountInfo()
  }
})

watch(isConnected, async (connected) => {
  if (connected && address.value) {
    await loadAccountInfo()
  }
})

async function loadAccountInfo() {
  try {
    await networkConnect()
    await fetchInfo(address.value!)
  } catch {
    // network not ready yet
  }
}

watchDebounced(credentialInput, (value) => {
  error.value = ''
  detected.value = null
  if (value.trim().length > 0) {
    const result = detectCredential(value)
    if (result.detected) {
      detected.value = result.info
    } else if (result.error) {
      error.value = result.error
    }
  }
}, { debounce: 300, maxWait: 1000 })

watch(showQr, (open) => {
  if (!open && xamanPayload.value) {
    cancelXamanPending()
    xamanPayload.value = null
    xamanError.value = 'Connection cancelled'
  }
})

onUnmounted(() => {
  cancelXamanPending()
})

async function handleConnect() {
  if (!detected.value) {
    if (credentialInput.value.trim()) {
      const result = detectCredential(credentialInput.value)
      if (result.detected) {
        detected.value = result.info
      } else {
        error.value = result.error ?? 'Invalid credential'
        return
      }
    } else {
      error.value = 'Please enter a credential'
      return
    }
  }

  loading.value = true
  error.value = ''
  try {
    await connect(detected.value!)
    await loadAccountInfo()
    router.push('/')
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to connect'
  } finally {
    loading.value = false
  }
}

async function handleXamanConnect() {
  xamanLoading.value = true
  xamanError.value = ''
  try {
    const payload = await initXamanSignIn()
    xamanPayload.value = payload
    showQr.value = true
    await connectXaman()
    xamanPayload.value = null
    showQr.value = false
    await loadAccountInfo()
    router.push('/')
  } catch (err) {
    xamanError.value = err instanceof Error ? err.message : 'Failed to connect with Xaman'
    showQr.value = false
    xamanPayload.value = null
  } finally {
    xamanLoading.value = false
  }
}

function handleXamanCancel() {
  cancelXamanPending()
  showQr.value = false
  xamanPayload.value = null
  xamanError.value = 'Connection cancelled'
}

async function handleDisconnect() {
  loading.value = true
  try {
    await disconnect()
    disconnectConfirm.value = false
  } finally {
    loading.value = false
  }
}

async function handleLock() {
  loading.value = true
  try {
    await lock()
  } finally {
    loading.value = false
  }
}

async function handleUnlock() {
  loading.value = true
  error.value = ''
  try {
    await unlock()
    await loadAccountInfo()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to unlock'
  } finally {
    loading.value = false
  }
}

const credentialLabel = computed(() => {
  if (!detected.value) return ''
  const labels: Record<string, string> = {
    ed25519_seed: 'Ed25519 Seed',
    family_seed: 'Family Seed (secp256k1)',
    ed25519_private_key: 'Ed25519 Private Key',
    secp256k1_private_key: 'secp256k1 Private Key',
  }
  return labels[detected.value.type] ?? 'Unknown'
})

const isXaman = computed(() => connectorType.value === 'xaman')
const balanceXrp = computed(() => {
  if (!accountInfo.value) return null
  return (Number(accountInfo.value.balance) / 1_000_000).toFixed(2)
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <template v-if="isDisconnected">
      <div class="flex flex-col items-center gap-4 py-8 text-center">
        <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <FontAwesomeIcon
            icon="fa-solid fa-wallet"
            class="h-7 w-7 text-primary"
          />
        </div>
        <div>
          <h2 class="text-xl font-bold text-text-primary dark:text-text-primary-dark">
            Connect Wallet
          </h2>
          <p class="mt-1 text-sm text-text-secondary dark:text-text-secondary-dark">
            Choose how to connect your XRPL wallet
          </p>
        </div>
      </div>

      <div class="flex flex-col gap-6">
        <div class="flex flex-col gap-4">
          <h3 class="text-sm font-semibold text-text-primary dark:text-text-primary-dark">
            Seed / Private Key
          </h3>
          <BaseInput
            v-model="credentialInput"
            :type="showKey ? 'text' : 'password'"
            placeholder="Paste your seed or private key..."
            :error="error"
            maxlength="256"
          >
            <template #label-end>
              <button
                type="button"
                :aria-label="showKey ? 'Hide credential' : 'Show credential'"
                class="text-text-muted transition-colors hover:text-text-primary dark:text-text-muted-dark dark:hover:text-text-primary-dark"
                @click="showKey = !showKey"
              >
                <FontAwesomeIcon :icon="showKey ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'" class="h-4 w-4" />
              </button>
            </template>
          </BaseInput>

          <div
            v-if="detected"
            class="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3 dark:border-border-dark dark:bg-surface-dark"
          >
            <span class="text-sm text-text-secondary dark:text-text-secondary-dark">
              Detected
            </span>
            <span class="text-sm font-medium text-text-primary dark:text-text-primary-dark">
              {{ credentialLabel }}
            </span>
          </div>

          <BaseButton
            :loading="loading"
            :disabled="!detected"
            block
            @click="handleConnect"
          >
            Connect Wallet
          </BaseButton>
        </div>

        <BaseDivider label="or" />

        <div class="flex flex-col gap-4">
          <h3 class="text-sm font-semibold text-text-primary dark:text-text-primary-dark">
            Xaman App
          </h3>
          <p class="text-xs text-text-secondary dark:text-text-secondary-dark">
            Connect using Xaman without exposing your keys
          </p>
          <BaseButton
            :loading="xamanLoading"
            block
            @click="handleXamanConnect"
          >
            <div class="flex flex-row items-center justify-center gap-2">
              <FontAwesomeIcon
                icon="fa-solid fa-qrcode"
                class="h-4 w-4"
              />
              Connect with Xaman
            </div>
          </BaseButton>
          <p
            v-if="xamanError"
            class="text-xs text-danger"
          >
            {{ xamanError }}
          </p>
        </div>
      </div>
    </template>

    <template v-else-if="isLocked">
      <div class="flex flex-col items-center gap-4 py-8 text-center">
        <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-alt dark:bg-surface-alt-dark">
          <FontAwesomeIcon
            icon="fa-solid fa-lock"
            class="h-7 w-7 text-text-secondary dark:text-text-secondary-dark"
          />
        </div>
        <div>
          <h2 class="text-xl font-bold text-text-primary dark:text-text-primary-dark">
            Wallet Locked
          </h2>
          <p class="mt-1 text-sm text-text-secondary dark:text-text-secondary-dark">
            Unlock to access your wallet
          </p>
        </div>
        <BaseButton
          :loading="loading"
          @click="handleUnlock"
        >
          Unlock Wallet
        </BaseButton>
      </div>
    </template>

    <template v-else-if="isConnected && account">
      <div class="flex flex-col items-center gap-4 py-6 text-center">
        <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-success/10">
          <FontAwesomeIcon
            icon="fa-solid fa-check-circle"
            class="h-7 w-7 text-success"
          />
        </div>
        <div>
          <h2 class="text-xl font-bold text-text-primary dark:text-text-primary-dark">
            Wallet Connected
          </h2>
          <p
            v-if="isXaman"
            class="mt-1 text-xs font-medium text-primary"
          >
            via Xaman
          </p>
        </div>
      </div>

      <div class="flex flex-col gap-4">
        <div class="rounded-lg border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
          <div class="mb-1 flex items-center justify-between">
            <p class="text-xs font-medium uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark">
              Address
            </p>
            <button
              class="text-xs font-medium text-primary hover:underline"
              @click="copyAddress"
            >
              {{ addressCopied ? 'Copied!' : 'Copy' }}
            </button>
          </div>
          <p class="break-all font-mono text-sm text-text-primary dark:text-text-primary-dark">
            {{ address }}
          </p>
        </div>

        <div v-if="accountInfo" class="grid grid-cols-2 gap-3">
          <div class="rounded-lg border border-border bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
            <p class="text-xs font-medium text-text-secondary dark:text-text-secondary-dark">Balance</p>
            <p class="mt-0.5 text-base font-bold text-text-primary dark:text-text-primary-dark">{{ balanceXrp }} XRP</p>
          </div>
          <div class="rounded-lg border border-border bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
            <p class="text-xs font-medium text-text-secondary dark:text-text-secondary-dark">Sequence</p>
            <p class="mt-0.5 text-base font-bold text-text-primary dark:text-text-primary-dark">{{ accountInfo.sequence }}</p>
          </div>
          <div class="rounded-lg border border-border bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
            <p class="text-xs font-medium text-text-secondary dark:text-text-secondary-dark">Reserve</p>
            <p class="mt-0.5 text-base font-bold text-text-primary dark:text-text-primary-dark">{{ accountInfo.reserve.total }} XRP</p>
          </div>
          <div class="rounded-lg border border-border bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
            <p class="text-xs font-medium text-text-secondary dark:text-text-secondary-dark">Owner Count</p>
            <p class="mt-0.5 text-base font-bold text-text-primary dark:text-text-primary-dark">{{ accountInfo.ownerCount }}</p>
          </div>
        </div>
        <div v-else class="grid grid-cols-2 gap-3">
          <div v-for="i in 4" :key="i" class="rounded-lg border border-border bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
            <div class="h-3 w-16 animate-pulse rounded bg-text-muted/20 dark:bg-text-muted-dark/20" />
            <div class="mt-1.5 h-5 w-24 animate-pulse rounded bg-text-muted/20 dark:bg-text-muted-dark/20" />
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <div v-if="!disconnectConfirm" class="flex gap-3">
            <template v-if="!isXaman">
              <BaseButton
                variant="outline"
                block
                :loading="loading"
                @click="handleLock"
              >
                Lock
              </BaseButton>
            </template>
            <BaseButton
              variant="danger"
              block
              @click="disconnectConfirm = true"
            >
              Disconnect
            </BaseButton>
          </div>
          <div
            v-else
            class="flex flex-col gap-2 rounded-lg border border-danger/30 bg-danger/5 p-3"
          >
            <p class="text-sm font-medium text-danger">
              Are you sure? This will disconnect your wallet.
            </p>
            <div class="flex gap-2">
              <BaseButton variant="ghost" block @click="disconnectConfirm = false">
                Cancel
              </BaseButton>
              <BaseButton
                variant="danger"
                block
                :loading="loading"
                @click="handleDisconnect"
              >
                Confirm Disconnect
              </BaseButton>
            </div>
          </div>
        </div>
      </div>
    </template>

    <p
      v-if="error && isConnected && !isXaman"
      class="text-center text-sm text-danger"
    >
      {{ error }}
    </p>

    <WalletQrDialog
      v-model="showQr"
      :payload="xamanPayload"
      :loading="xamanLoading"
      @cancel="handleXamanCancel"
    />
  </div>
</template>
