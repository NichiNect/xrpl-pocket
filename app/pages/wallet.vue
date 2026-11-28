<script setup lang="ts">
import { detectCredential } from '~/services/credential-detector'
import type { CredentialInfo } from '~/types/credential'
import { useWallet } from '~/composables/useWallet'
import { useAccount } from '~/composables/useAccount'
import { useNetwork } from '~/composables/useNetwork'
import type { PendingPayload } from '~/services/connector/xaman-connector'
import { Wallet, dropsToXrp } from 'xrpl'

useHead({
  title: 'Wallet | XRPLPocket',
})

const {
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
  revealSecret,
  restoreSession,
  initXamanSignIn,
  connectXaman,
  cancelXamanPending,
} = useWallet()

const { info: accountInfo, loading: accountLoading, fetchInfo } = useAccount()
const { currentNetwork, connect: networkConnect } = useNetwork()

const authMode = ref<'import' | 'create'>('import')
const credentialInput = ref('')
const vaultPassword = ref('')
const confirmPassword = ref('')
const unlockPassword = ref('')
const showKey = ref(false)
const showPassword = ref(false)
const error = ref('')
const authLoading = ref(false)
const lockLoading = ref(false)
const disconnectLoading = ref(false)
const detected = ref<CredentialInfo | null>(null)
const addressCopied = ref(false)
const seedCopied = ref(false)
const disconnectConfirm = ref(false)
const faucetLoading = ref(false)

const showRevealModal = ref(false)
const revealPassword = ref('')
const revealError = ref('')
const revealLoading = ref(false)
const revealedSecret = ref('')
const revealedCopied = ref(false)

const generatedWallet = ref<{ seed: string; address: string } | null>(null)
const seedBackedUp = ref(false)

const { copy } = useClipboard()
const toast = useToast()
const router = useRouter()

const xamanPayload = ref<PendingPayload | null>(null)
const xamanLoading = ref(false)
const xamanError = ref('')
const showQr = ref(false)

const isFaucetSupported = computed(() => {
  const type = currentNetwork.value?.type
  return type === 'testnet' || type === 'devnet'
})

const isPasswordValid = computed(() => vaultPassword.value.length > 0)
const isConfirmValid = computed(() => vaultPassword.value === confirmPassword.value)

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

async function copyGeneratedSeed() {
  if (!generatedWallet.value) return
  const ok = await copy(generatedWallet.value.seed)
  if (ok) {
    seedCopied.value = true
    setTimeout(() => { seedCopied.value = false }, 2000)
  } else {
    toast.show('Failed to copy seed', 'error')
  }
}

function handleGenerateWallet() {
  const w = Wallet.generate()
  if (!w.seed) return
  generatedWallet.value = { seed: w.seed, address: w.classicAddress }
  seedBackedUp.value = false
  error.value = ''
}

onMounted(async () => {
  await restoreSession()
  if (isConnected.value && address.value) {
    await loadAccountInfo()
  }
})

const route = useRoute()

watch(isConnected, async (connected) => {
  if (connected && address.value && route.path === '/wallet') {
    await loadAccountInfo()
  }
})

async function loadAccountInfo() {
  if (!address.value) return
  try {
    await networkConnect()
    await fetchInfo(address.value)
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
}, { debounce: 150, maxWait: 500 })

watch(showQr, (open) => {
  if (!open && xamanPayload.value) {
    cancelXamanPending()
    xamanPayload.value = null
    xamanError.value = 'Connection cancelled'
  }
})

watch(showRevealModal, (open) => {
  if (!open) {
    revealPassword.value = ''
    revealError.value = ''
    revealedSecret.value = ''
    revealedCopied.value = false
  }
})

async function handleRevealSecret() {
  if (!revealPassword.value) return
  revealLoading.value = true
  revealError.value = ''
  try {
    revealedSecret.value = await revealSecret(revealPassword.value)
    revealPassword.value = ''
  } catch (err) {
    revealError.value = err instanceof Error ? err.message : 'Incorrect password'
  } finally {
    revealLoading.value = false
  }
}

async function copyRevealedSecret() {
  if (!revealedSecret.value) return
  const ok = await copy(revealedSecret.value)
  if (ok) {
    revealedCopied.value = true
    setTimeout(() => { revealedCopied.value = false }, 2000)
  } else {
    toast.show('Failed to copy secret', 'error')
  }
}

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

  if (!isPasswordValid.value) {
    error.value = 'Please enter a vault password'
    return
  }

  authLoading.value = true
  error.value = ''
  try {
    await connect(detected.value!, vaultPassword.value)
    credentialInput.value = ''
    vaultPassword.value = ''
    router.push('/')
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to connect'
  } finally {
    authLoading.value = false
  }
}

async function handleCreateConnect() {
  if (!generatedWallet.value || !seedBackedUp.value) {
    error.value = 'Please confirm that you have backed up your seed'
    return
  }
  if (!isPasswordValid.value) {
    error.value = 'Please enter a vault password'
    return
  }
  if (!isConfirmValid.value) {
    error.value = 'Passwords do not match'
    return
  }

  const result = detectCredential(generatedWallet.value.seed)
  if (!result.detected || !result.info) {
    error.value = 'Failed to derive generated wallet'
    return
  }

  authLoading.value = true
  error.value = ''
  try {
    await connect(result.info, vaultPassword.value)
    generatedWallet.value = null
    seedBackedUp.value = false
    vaultPassword.value = ''
    confirmPassword.value = ''
    router.push('/')
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to create wallet'
  } finally {
    authLoading.value = false
  }
}

async function handleXamanConnect() {
  xamanLoading.value = true
  xamanError.value = ''
  try {
    const payload = await initXamanSignIn(currentNetwork.value)
    xamanPayload.value = payload
    showQr.value = true
    await connectXaman()
    xamanPayload.value = null
    showQr.value = false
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
  disconnectLoading.value = true
  try {
    await disconnect()
    disconnectConfirm.value = false
    unlockPassword.value = ''
    error.value = ''
  } finally {
    disconnectLoading.value = false
  }
}

async function handleLock() {
  lockLoading.value = true
  try {
    await lock()
  } finally {
    lockLoading.value = false
  }
}

async function handleUnlock() {
  if (!unlockPassword.value) {
    error.value = 'Please enter your vault password'
    return
  }
  authLoading.value = true
  error.value = ''
  try {
    await unlock(unlockPassword.value)
    unlockPassword.value = ''
    router.push('/')
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to unlock'
  } finally {
    authLoading.value = false
  }
}

async function handleFundFaucet() {
  if (!address.value || !isFaucetSupported.value) return
  faucetLoading.value = true
  try {
    const faucetUrl = currentNetwork.value?.type === 'devnet'
      ? 'https://faucet.devnet.rippletest.net/accounts'
      : 'https://faucet.altnet.rippletest.net/accounts'
    const res = await fetch(faucetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ destination: address.value }),
    })
    if (!res.ok) {
      throw new Error(`Faucet request failed (${res.status})`)
    }
    toast.show('Test XRP requested! Refreshing balance...', 'success')
    await new Promise(resolve => setTimeout(resolve, 3500))
    await loadAccountInfo()
  } catch (err) {
    toast.show(err instanceof Error ? err.message : 'Failed to fund account', 'error')
  } finally {
    faucetLoading.value = false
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
  return Number(dropsToXrp(accountInfo.value.balance)).toFixed(2)
})
</script>

<template>
  <div>
    <ClientOnly>
      <div class="mx-auto flex max-w-md flex-col gap-6">
        <template v-if="isDisconnected">
          <div class="flex flex-col items-center gap-4 py-6 text-center">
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
                Import an existing XRPL wallet, create a new one, or connect Xaman
              </p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2 rounded-lg bg-surface-alt p-1 dark:bg-surface-alt-dark">
            <button
              type="button"
              class="rounded-md py-2 text-sm font-medium transition-colors"
              :class="authMode === 'import'
                ? 'bg-surface text-text-primary shadow-sm dark:bg-surface-dark dark:text-text-primary-dark'
                : 'text-text-secondary hover:text-text-primary dark:text-text-secondary-dark dark:hover:text-text-primary-dark'"
              @click="authMode = 'import'; error = ''"
            >
              Import Key
            </button>
            <button
              type="button"
              class="rounded-md py-2 text-sm font-medium transition-colors"
              :class="authMode === 'create'
                ? 'bg-surface text-text-primary shadow-sm dark:bg-surface-dark dark:text-text-primary-dark'
                : 'text-text-secondary hover:text-text-primary dark:text-text-secondary-dark dark:hover:text-text-primary-dark'"
              @click="authMode = 'create'; error = ''; if (!generatedWallet) handleGenerateWallet()"
            >
              Create New
            </button>
          </div>

          <div class="flex flex-col gap-6">
            <form
              v-if="authMode === 'import'"
              class="flex flex-col gap-4"
              @submit.prevent="handleConnect"
            >
              <BaseInput
                v-model="credentialInput"
                label="Seed / Private Key"
                :type="showKey ? 'text' : 'password'"
                placeholder="Paste your seed (s...) or 64/66-char hex key..."
                :error="error && !detected ? error : undefined"
                maxlength="256"
              >
                <template #label-end>
                  <button
                    type="button"
                    :aria-label="showKey ? 'Hide credential' : 'Show credential'"
                    class="flex items-center gap-1 text-xs text-text-muted transition-colors hover:text-text-primary dark:text-text-muted-dark dark:hover:text-text-primary-dark"
                    @click="showKey = !showKey"
                  >
                    <FontAwesomeIcon
                      :icon="showKey ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"
                      class="h-3.5 w-3.5"
                    />
                    <span>{{ showKey ? 'Hide' : 'Show' }}</span>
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

              <BaseInput
                v-model="vaultPassword"
                label="Vault Password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
                placeholder="Enter a password to encrypt locally"
                helper-text="Required to unlock your wallet after locking or refreshing"
                :error="error && detected ? error : undefined"
              >
                <template #label-end>
                  <button
                    type="button"
                    class="text-xs text-text-muted hover:text-text-primary dark:text-text-muted-dark dark:hover:text-text-primary-dark"
                    @click="showPassword = !showPassword"
                  >
                    {{ showPassword ? 'Hide' : 'Show' }}
                  </button>
                </template>
              </BaseInput>

              <BaseButton
                type="submit"
                :loading="authLoading"
                :disabled="!detected || !isPasswordValid"
                block
              >
                Connect Wallet
              </BaseButton>
            </form>

            <form
              v-else
              class="flex flex-col gap-4"
              @submit.prevent="handleCreateConnect"
            >
              <div
                v-if="generatedWallet"
                class="flex flex-col gap-3 rounded-lg border border-warning/40 bg-warning/5 p-4"
              >
                <div class="flex items-center justify-between">
                  <span class="text-xs font-semibold uppercase tracking-wider text-warning">
                    Secret Seed (Back this up!)
                  </span>
                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      class="text-xs font-medium text-primary hover:underline"
                      @click="copyGeneratedSeed"
                    >
                      {{ seedCopied ? 'Copied!' : 'Copy' }}
                    </button>
                    <button
                      type="button"
                      class="text-xs font-medium text-text-secondary hover:text-text-primary dark:text-text-secondary-dark"
                      @click="handleGenerateWallet"
                    >
                      Regenerate
                    </button>
                  </div>
                </div>
                <p class="break-all rounded bg-surface p-2.5 font-mono text-sm text-text-primary dark:bg-surface-dark dark:text-text-primary-dark">
                  {{ generatedWallet.seed }}
                </p>
                <div>
                  <span class="text-xs text-text-secondary dark:text-text-secondary-dark">Address:</span>
                  <p class="break-all font-mono text-xs text-text-primary dark:text-text-primary-dark">
                    {{ generatedWallet.address }}
                  </p>
                </div>
              </div>

              <label class="flex items-start gap-2 text-xs text-text-secondary dark:text-text-secondary-dark">
                <input
                  v-model="seedBackedUp"
                  type="checkbox"
                  class="mt-0.5 rounded border-border text-primary focus:ring-primary dark:border-border-dark"
                >
                <span>I have securely saved my secret seed. Losing it means permanent loss of funds.</span>
              </label>

              <BaseInput
                v-model="vaultPassword"
                label="Vault Password"
                type="password"
                autocomplete="new-password"
                placeholder="Enter vault password"
              />

              <BaseInput
                v-model="confirmPassword"
                label="Confirm Password"
                type="password"
                autocomplete="new-password"
                placeholder="Re-enter vault password"
                :error="confirmPassword && !isConfirmValid ? 'Passwords do not match' : error || undefined"
              />

              <BaseButton
                type="submit"
                :loading="authLoading"
                :disabled="!generatedWallet || !seedBackedUp || !isPasswordValid || !isConfirmValid"
                block
              >
                <FontAwesomeIcon
                  icon="fa-solid fa-wand-magic-sparkles"
                  class="h-4 w-4"
                />
                Save & Open Wallet
              </BaseButton>
            </form>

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
          <form
            class="flex flex-col items-center gap-4 py-8"
            @submit.prevent="handleUnlock"
          >
            <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-alt dark:bg-surface-alt-dark">
              <FontAwesomeIcon
                icon="fa-solid fa-lock"
                class="h-7 w-7 text-text-secondary dark:text-text-secondary-dark"
              />
            </div>
            <div class="text-center">
              <h2 class="text-xl font-bold text-text-primary dark:text-text-primary-dark">
                Wallet Locked
              </h2>
              <p class="mt-1 text-sm text-text-secondary dark:text-text-secondary-dark">
                Enter your vault password to unlock your wallet
              </p>
            </div>
            <div class="w-full">
              <BaseInput
                v-model="unlockPassword"
                label="Vault Password"
                type="password"
                autocomplete="current-password"
                placeholder="Enter vault password..."
                :error="error || undefined"
              />
            </div>
            <BaseButton
              type="submit"
              :loading="authLoading"
              :disabled="!unlockPassword"
              block
            >
              Unlock Wallet
            </BaseButton>
            <button
              type="button"
              class="text-xs text-danger hover:underline"
              @click="handleDisconnect"
            >
              Forgot password? Disconnect & reset vault
            </button>
          </form>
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

            <div
              v-if="accountInfo && !accountInfo.activated"
              class="flex flex-col gap-3 rounded-lg border border-warning/40 bg-warning/10 p-4"
            >
              <div>
                <p class="text-sm font-semibold text-text-primary dark:text-text-primary-dark">
                  Account Not Activated
                </p>
                <p class="mt-1 text-xs text-text-secondary dark:text-text-secondary-dark">
                  Send at least {{ accountInfo.reserve.base }} XRP to this address to activate it on {{ currentNetwork?.name ?? 'XRPL' }}.
                </p>
              </div>
              <BaseButton
                v-if="isFaucetSupported"
                variant="primary"
                size="sm"
                :loading="faucetLoading"
                @click="handleFundFaucet"
              >
                <FontAwesomeIcon
                  icon="fa-solid fa-droplet"
                  class="h-3.5 w-3.5"
                />
                Fund via {{ currentNetwork?.name }} Faucet
              </BaseButton>
            </div>

            <div
              v-if="accountInfo"
              class="grid grid-cols-2 gap-3"
            >
              <div class="rounded-lg border border-border bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
                <p class="text-xs font-medium text-text-secondary dark:text-text-secondary-dark">
                  Balance
                </p>
                <p class="mt-0.5 text-base font-bold text-text-primary dark:text-text-primary-dark">
                  {{ balanceXrp }} XRP
                </p>
              </div>
              <div class="rounded-lg border border-border bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
                <p class="text-xs font-medium text-text-secondary dark:text-text-secondary-dark">
                  Sequence
                </p>
                <p class="mt-0.5 text-base font-bold text-text-primary dark:text-text-primary-dark">
                  {{ accountInfo.sequence }}
                </p>
              </div>
              <div class="rounded-lg border border-border bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
                <p class="text-xs font-medium text-text-secondary dark:text-text-secondary-dark">
                  Reserve
                </p>
                <p class="mt-0.5 text-base font-bold text-text-primary dark:text-text-primary-dark">
                  {{ accountInfo.reserve.total }} XRP
                </p>
              </div>
              <div class="rounded-lg border border-border bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
                <p class="text-xs font-medium text-text-secondary dark:text-text-secondary-dark">
                  Owner Count
                </p>
                <p class="mt-0.5 text-base font-bold text-text-primary dark:text-text-primary-dark">
                  {{ accountInfo.ownerCount }}
                </p>
              </div>
            </div>
            <div
              v-else-if="accountLoading"
              class="grid grid-cols-2 gap-3"
            >
              <div
                v-for="i in 4"
                :key="i"
                class="rounded-lg border border-border bg-surface p-3 dark:border-border-dark dark:bg-surface-dark"
              >
                <div class="h-3 w-16 animate-pulse rounded bg-text-muted/20 dark:bg-text-muted-dark/20" />
                <div class="mt-1.5 h-5 w-24 animate-pulse rounded bg-text-muted/20 dark:bg-text-muted-dark/20" />
              </div>
            </div>

            <div class="flex flex-col gap-2">
              <BaseButton
                v-if="!isXaman && !disconnectConfirm"
                variant="outline"
                block
                @click="showRevealModal = true"
              >
                <FontAwesomeIcon
                  icon="fa-solid fa-key"
                  class="h-3.5 w-3.5"
                />
                Backup / Reveal Secret
              </BaseButton>

              <div
                v-if="!disconnectConfirm"
                class="flex gap-3"
              >
                <template v-if="!isXaman">
                  <BaseButton
                    variant="outline"
                    block
                    :loading="lockLoading"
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
                  Are you sure? This will disconnect your wallet and clear local vault data.
                </p>
                <div class="flex gap-2">
                  <BaseButton
                    variant="ghost"
                    block
                    @click="disconnectConfirm = false"
                  >
                    Cancel
                  </BaseButton>
                  <BaseButton
                    variant="danger"
                    block
                    :loading="disconnectLoading"
                    @click="handleDisconnect"
                  >
                    Confirm Disconnect
                  </BaseButton>
                </div>
              </div>
            </div>
          </div>
        </template>

        <BaseModal
          v-model="showRevealModal"
          title="Backup Secret Credential"
        >
          <form
            v-if="!revealedSecret"
            class="flex flex-col gap-4"
            @submit.prevent="handleRevealSecret"
          >
            <p class="text-sm text-text-secondary dark:text-text-secondary-dark">
              Enter your vault password to temporarily reveal your secret seed or private key.
            </p>
            <BaseInput
              v-model="revealPassword"
              label="Vault Password"
              type="password"
              autocomplete="current-password"
              placeholder="Enter vault password..."
              :error="revealError || undefined"
            />
            <div class="flex gap-2">
              <BaseButton
                variant="ghost"
                block
                @click="showRevealModal = false"
              >
                Cancel
              </BaseButton>
              <BaseButton
                type="submit"
                variant="primary"
                block
                :loading="revealLoading"
                :disabled="!revealPassword"
              >
                Reveal Secret
              </BaseButton>
            </div>
          </form>
          <div
            v-else
            class="flex flex-col gap-4"
          >
            <div class="rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs text-text-primary dark:text-text-primary-dark">
              Never share this secret with anyone. Anyone with this key has full control of your funds.
            </div>
            <div class="rounded-lg border border-border bg-surface-alt p-3 dark:border-border-dark dark:bg-surface-alt-dark">
              <p class="break-all font-mono text-sm text-text-primary dark:text-text-primary-dark">
                {{ revealedSecret }}
              </p>
            </div>
            <div class="flex gap-2">
              <BaseButton
                variant="outline"
                block
                @click="copyRevealedSecret"
              >
                <FontAwesomeIcon
                  :icon="revealedCopied ? 'fa-solid fa-check' : 'fa-solid fa-copy'"
                  class="h-3.5 w-3.5"
                />
                {{ revealedCopied ? 'Copied!' : 'Copy Secret' }}
              </BaseButton>
              <BaseButton
                variant="primary"
                block
                @click="showRevealModal = false"
              >
                Done
              </BaseButton>
            </div>
          </div>
        </BaseModal>

        <WalletQrDialog
          v-model="showQr"
          :payload="xamanPayload"
          :loading="xamanLoading"
          @cancel="handleXamanCancel"
        />
      </div>
      <template #fallback>
        <div class="flex justify-center py-16">
          <BaseSpinner size="lg" />
        </div>
      </template>
    </ClientOnly>
  </div>
</template>
