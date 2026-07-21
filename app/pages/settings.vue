<script setup lang="ts">
import { useWallet } from '~/composables/useWallet'
import { useNetwork } from '~/composables/useNetwork'
import { useSettingsStore } from '~/stores/settings'
import { useNetworkStore } from '~/stores/network'

const router = useRouter()
const {
  saveXamanConfig,
  loadXamanConfig,
  testXamanConnection,
  disconnect: disconnectWallet,
  isConnected,
} = useWallet()
const { available, currentNetwork, switchNetwork, connect, addCustomNetwork } = useNetwork()
const settingsStore = useSettingsStore()

const xamanApiKey = ref('')
const xamanApiSecret = ref('')
const xamanSaving = ref(false)
const xamanTesting = ref(false)
const xamanError = ref('')
const xamanSuccess = ref('')
const xamanConfigured = ref(false)

const switchingNetwork = ref(false)
const networkError = ref('')
const networkSuccess = ref('')

const showCustomForm = ref(false)
const customName = ref('')
const customRpcUrl = ref('')
const customWsUrl = ref('')
const customError = ref('')
const customSaving = ref(false)

const walletClearConfirm = ref(false)
const walletClearing = ref(false)

onMounted(async () => {
  const config = await loadXamanConfig()
  if (config) {
    xamanApiKey.value = config.apiKey
    xamanApiSecret.value = config.apiSecret
    xamanConfigured.value = true
  }
})

async function handleXamanSave() {
  xamanSaving.value = true
  xamanError.value = ''
  xamanSuccess.value = ''
  try {
    await saveXamanConfig({ apiKey: xamanApiKey.value.trim(), apiSecret: xamanApiSecret.value.trim() })
    xamanConfigured.value = true
    xamanSuccess.value = 'Xaman configuration saved'
  } catch (err) {
    xamanError.value = err instanceof Error ? err.message : 'Failed to save'
  } finally {
    xamanSaving.value = false
  }
}

async function handleXamanTest() {
  xamanTesting.value = true
  xamanError.value = ''
  xamanSuccess.value = ''
  try {
    await saveXamanConfig({ apiKey: xamanApiKey.value.trim(), apiSecret: xamanApiSecret.value.trim() })
    await testXamanConnection()
    xamanConfigured.value = true
    xamanSuccess.value = 'Connection successful – Xaman API credentials are valid'
  } catch (err) {
    xamanError.value = err instanceof Error ? err.message : 'Test failed'
  } finally {
    xamanTesting.value = false
  }
}

async function handleNetworkSwitch(networkId: string) {
  switchingNetwork.value = true
  networkError.value = ''
  networkSuccess.value = ''
  try {
    await switchNetwork(networkId)
    networkSuccess.value = `Switched to ${networkId}`
  } catch (err) {
    networkError.value = err instanceof Error ? err.message : 'Failed to switch network'
  } finally {
    switchingNetwork.value = false
  }
}

async function handleAddCustom() {
  customError.value = ''
  if (!customName.value.trim()) {
    customError.value = 'Network name is required'
    return
  }
  if (!customRpcUrl.value.trim()) {
    customError.value = 'RPC URL is required'
    return
  }
  if (!customWsUrl.value.trim()) {
    customError.value = 'WebSocket URL is required'
    return
  }

  customSaving.value = true
  try {
    const id = `custom-${Date.now()}`
    await addCustomNetwork({
      id,
      name: customName.value.trim(),
      rpcUrl: customRpcUrl.value.trim(),
      wsUrl: customWsUrl.value.trim(),
    })
    await handleNetworkSwitch(id)
    customName.value = ''
    customRpcUrl.value = ''
    customWsUrl.value = ''
    showCustomForm.value = false
  } catch (err) {
    customError.value = err instanceof Error ? err.message : 'Failed to add network'
  } finally {
    customSaving.value = false
  }
}

async function handleRemoveNetwork(networkId: string) {
  try {
    const { removeNetwork } = useNetworkStore()
    removeNetwork(networkId)
  } catch (err) {
    networkError.value = err instanceof Error ? err.message : 'Failed to remove network'
  }
}

async function handleWalletDisconnect() {
  walletClearing.value = true
  try {
    await disconnectWallet()
    router.push('/wallet')
  } finally {
    walletClearing.value = false
    walletClearConfirm.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-8">
    <div>
      <h2 class="text-xl font-bold text-text-primary dark:text-text-primary-dark">
        Settings
      </h2>
    </div>

    <BaseCard>
      <template #header>
        <h3 class="text-base font-semibold text-text-primary dark:text-text-primary-dark">
          Theme
        </h3>
      </template>
      <div class="flex gap-3">
        <BaseButton
          :variant="settingsStore.theme === 'light' ? 'primary' : 'outline'"
          block
          @click="settingsStore.setTheme('light')"
        >
          <FontAwesomeIcon icon="fa-solid fa-sun" class="h-4 w-4" />
          Light
        </BaseButton>
        <BaseButton
          :variant="settingsStore.theme === 'dark' ? 'primary' : 'outline'"
          block
          @click="settingsStore.setTheme('dark')"
        >
          <FontAwesomeIcon icon="fa-solid fa-moon" class="h-4 w-4" />
          Dark
        </BaseButton>
        <BaseButton
          :variant="settingsStore.theme === 'system' ? 'primary' : 'outline'"
          block
          @click="settingsStore.setTheme('system')"
        >
          System
        </BaseButton>
      </div>
    </BaseCard>

    <BaseCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-text-primary dark:text-text-primary-dark">
            Network
          </h3>
          <BaseBadge
            :variant="currentNetwork?.type === 'mainnet' ? 'success' : 'warning'"
            size="sm"
            :dot="true"
          >
            {{ currentNetwork?.name ?? 'Unknown' }}
          </BaseBadge>
        </div>
      </template>
      <div class="flex flex-col gap-3">
        <div
          v-for="network in available"
          :key="network.id"
          class="flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors"
          :class="currentNetwork?.id === network.id
            ? 'border-primary bg-primary/5'
            : 'border-border bg-surface hover:bg-surface-alt dark:border-border-dark dark:bg-surface-dark dark:hover:bg-surface-alt-dark'"
          @click="handleNetworkSwitch(network.id)"
        >
          <div class="flex flex-col">
            <span class="text-sm font-medium text-text-primary dark:text-text-primary-dark">{{ network.name }}</span>
            <span class="text-xs text-text-muted dark:text-text-muted-dark">{{ network.type }}</span>
          </div>
          <div class="flex items-center gap-2">
            <div
              v-if="currentNetwork?.id === network.id"
              class="flex h-6 w-6 items-center justify-center rounded-full bg-primary"
            >
              <FontAwesomeIcon icon="fa-solid fa-check" class="h-3 w-3 text-white" />
            </div>
            <button
              v-if="network.type === 'custom'"
              class="flex h-7 w-7 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-danger/10 hover:text-danger"
              title="Remove network"
              @click.stop="handleRemoveNetwork(network.id)"
            >
              <FontAwesomeIcon icon="fa-solid fa-trash-can" class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <BaseDivider class="my-1" />

        <button
          class="flex items-center justify-center gap-2 rounded-lg border border-dashed border-border p-3 text-sm font-medium text-text-secondary transition-colors hover:border-primary hover:text-primary dark:border-border-dark dark:text-text-secondary-dark dark:hover:border-primary dark:hover:text-primary"
          @click="showCustomForm = !showCustomForm"
        >
          <FontAwesomeIcon
            :icon="showCustomForm ? 'fa-solid fa-xmark' : 'fa-solid fa-plus'"
            class="h-4 w-4"
          />
          {{ showCustomForm ? 'Cancel' : 'Add Custom Network' }}
        </button>

        <div
          v-if="showCustomForm"
          class="flex flex-col gap-3 rounded-lg border border-border bg-surface-alt/30 p-4 dark:border-border-dark dark:bg-surface-alt-dark/30"
        >
          <p class="text-xs font-medium text-text-secondary dark:text-text-secondary-dark">
            Custom Network
          </p>
          <BaseInput
            v-model="customName"
            label="Network Name"
            placeholder="e.g. My Network"
            :disabled="customSaving"
          />
          <BaseInput
            v-model="customRpcUrl"
            label="RPC URL"
            placeholder="https://..."
            :disabled="customSaving"
          />
          <BaseInput
            v-model="customWsUrl"
            label="WebSocket URL"
            placeholder="wss://..."
            :disabled="customSaving"
          />
          <div v-if="customError" class="text-xs text-danger">{{ customError }}</div>
          <div class="flex gap-2">
            <BaseButton
              variant="ghost"
              block
              :disabled="customSaving"
              @click="showCustomForm = false"
            >
              Cancel
            </BaseButton>
            <BaseButton
              variant="primary"
              block
              :loading="customSaving"
              :disabled="!customName.trim() || !customRpcUrl.trim() || !customWsUrl.trim()"
              @click="handleAddCustom"
            >
              Save & Switch
            </BaseButton>
          </div>
        </div>

        <div v-if="switchingNetwork" class="text-center text-sm text-text-muted">
          Connecting...
        </div>
        <div v-if="networkError" class="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
          {{ networkError }}
        </div>
        <div v-if="networkSuccess" class="rounded-lg bg-success/10 px-3 py-2 text-sm text-success">
          {{ networkSuccess }}
        </div>
      </div>
    </BaseCard>

    <BaseCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-text-primary dark:text-text-primary-dark">
            Xaman API Configuration
          </h3>
          <BaseBadge
            :variant="xamanConfigured ? 'success' : 'danger'"
            size="sm"
            :dot="true"
          >
            {{ xamanConfigured ? 'Configured' : 'Not Configured' }}
          </BaseBadge>
        </div>
      </template>
      <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-3">
          <BaseInput
            v-model="xamanApiKey"
            label="API Key"
            placeholder="e.g. abc12345-...-..."
          />
          <BaseInput
            v-model="xamanApiSecret"
            label="API Secret"
            type="password"
            placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
          />
        </div>
        <p class="text-xs text-text-muted dark:text-text-muted-dark">
          To get your Xaman API credentials, register your app at
          <a
            href="https://apps.xumm.dev/"
            target="_blank"
            class="text-primary underline"
          >apps.xumm.dev</a>.
          Copy the <strong>API Key</strong> and <strong>API Secret</strong> from your app settings.
        </p>
        <div v-if="xamanSuccess" class="rounded-lg bg-success/10 px-3 py-2 text-sm text-success">
          {{ xamanSuccess }}
        </div>
        <div v-if="xamanError" class="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
          {{ xamanError }}
        </div>
        <div class="flex gap-3">
          <BaseButton
            variant="primary"
            :loading="xamanSaving"
            block
            @click="handleXamanSave"
          >
            Save
          </BaseButton>
          <BaseButton
            variant="outline"
            :loading="xamanTesting"
            block
            @click="handleXamanTest"
          >
            Test Connection
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <BaseCard v-if="isConnected">
      <template #header>
        <h3 class="text-base font-semibold text-text-primary dark:text-text-primary-dark">
          Wallet
        </h3>
      </template>
      <div class="flex flex-col gap-3">
        <p class="text-sm text-text-secondary dark:text-text-secondary-dark">
          Disconnect your wallet and clear local data.
        </p>
        <template v-if="!walletClearConfirm">
          <BaseButton variant="danger" @click="walletClearConfirm = true">
            Disconnect Wallet
          </BaseButton>
        </template>
        <template v-else>
          <div class="flex flex-col gap-2 rounded-lg border border-danger/30 bg-danger/5 p-3">
            <p class="text-sm font-medium text-danger">
              Are you sure? This will disconnect your wallet.
            </p>
            <div class="flex gap-2">
              <BaseButton variant="ghost" block @click="walletClearConfirm = false">
                Cancel
              </BaseButton>
              <BaseButton
                variant="danger"
                :loading="walletClearing"
                block
                @click="handleWalletDisconnect"
              >
                Confirm Disconnect
              </BaseButton>
            </div>
          </div>
        </template>
      </div>
    </BaseCard>
  </div>
</template>
