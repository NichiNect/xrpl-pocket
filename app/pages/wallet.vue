<script setup lang="ts">
import { detectCredential } from '~/services/credential-detector'
import type { CredentialInfo } from '~/types/credential'
import { useWallet } from '~/composables/useWallet'

const {
  status,
  account,
  isConnected,
  isLocked,
  isDisconnected,
  address,
  connect,
  disconnect,
  lock,
  unlock,
  restoreSession,
} = useWallet()

const credentialInput = ref('')
const error = ref('')
const loading = ref(false)
const detected = ref<CredentialInfo | null>(null)

onMounted(async () => {
  await restoreSession()
})

watch(credentialInput, (value) => {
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
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to connect'
  } finally {
    loading.value = false
  }
}

async function handleDisconnect() {
  loading.value = true
  try {
    await disconnect()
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
            Enter your XRPL credential to get started
          </p>
        </div>
      </div>

      <div class="flex flex-col gap-4">
        <BaseInput
          v-model="credentialInput"
          placeholder="Paste your seed or private key..."
          :error="error"
        />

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
      <div class="flex flex-col items-center gap-4 py-8 text-center">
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
        </div>
      </div>

      <div class="flex flex-col gap-4">
        <div class="rounded-lg border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
          <p class="mb-1 text-xs font-medium uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark">
            Address
          </p>
          <p class="break-all font-mono text-sm text-text-primary dark:text-text-primary-dark">
            {{ address }}
          </p>
        </div>

        <div class="flex gap-3">
          <BaseButton
            variant="outline"
            block
            :loading="loading"
            @click="handleLock"
          >
            Lock
          </BaseButton>
          <BaseButton
            variant="danger"
            block
            :loading="loading"
            @click="handleDisconnect"
          >
            Disconnect
          </BaseButton>
        </div>
      </div>
    </template>

    <p
      v-if="error && isConnected"
      class="text-center text-sm text-danger"
    >
      {{ error }}
    </p>
  </div>
</template>
