<script setup lang="ts">
import { useWallet } from '~/composables/useWallet'

const {
  saveXamanConfig,
  loadXamanConfig,
  testXamanConnection,
} = useWallet()

const apiKey = ref('')
const apiSecret = ref('')
const saving = ref(false)
const testing = ref(false)
const error = ref('')
const success = ref('')
const configured = ref(false)

onMounted(async () => {
  const config = await loadXamanConfig()
  if (config) {
    apiKey.value = config.apiKey
    apiSecret.value = config.apiSecret
    configured.value = true
  }
})

async function handleSave() {
  saving.value = true
  error.value = ''
  success.value = ''
  try {
    await saveXamanConfig({ apiKey: apiKey.value.trim(), apiSecret: apiSecret.value.trim() })
    configured.value = true
    success.value = 'Xaman configuration saved'
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to save'
  } finally {
    saving.value = false
  }
}

async function handleTest() {
  testing.value = true
  error.value = ''
  success.value = ''
  try {
    await saveXamanConfig({ apiKey: apiKey.value.trim(), apiSecret: apiSecret.value.trim() })
    await testXamanConnection()
    configured.value = true
    success.value = 'Connection successful – Xaman API credentials are valid'
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Test failed'
  } finally {
    testing.value = false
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
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-text-primary dark:text-text-primary-dark">
            Xaman API Configuration
          </h3>
          <BaseBadge
            :variant="configured ? 'success' : 'danger'"
            size="sm"
            :dot="true"
          >
            {{ configured ? 'Configured' : 'Not Configured' }}
          </BaseBadge>
        </div>
      </template>

      <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-3">
          <BaseInput
            v-model="apiKey"
            label="API Key"
            placeholder="e.g.  abc12345-...-..."
          />
          <BaseInput
            v-model="apiSecret"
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

        <div
          v-if="success"
          class="rounded-lg bg-success/10 px-3 py-2 text-sm text-success"
        >
          {{ success }}
        </div>

        <div
          v-if="error"
          class="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger"
        >
          {{ error }}
        </div>

        <div class="flex gap-3">
          <BaseButton
            variant="primary"
            :loading="saving"
            block
            @click="handleSave"
          >
            Save
          </BaseButton>
          <BaseButton
            variant="outline"
            :loading="testing"
            block
            @click="handleTest"
          >
            Test Connection
          </BaseButton>
        </div>
      </div>
    </BaseCard>
  </div>
</template>
