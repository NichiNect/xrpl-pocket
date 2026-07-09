<script setup lang="ts">
import type { PendingPayload } from '~/services/connector/xaman-connector'

interface Props {
  modelValue: boolean
  payload: PendingPayload | null
  loading: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  cancel: []
}>()

function onCancel() {
  emit('cancel')
  emit('update:modelValue', false)
}

function copyUrl() {
  if (props.payload?.qrUrl) {
    navigator.clipboard.writeText(props.payload.qrUrl)
  }
}

const qrImageUrl = computed(() => props.payload?.qrPng ?? null)
</script>

<template>
  <BaseModal
    :model-value="modelValue"
    title="Scan with Xaman"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="flex flex-col items-center gap-4 py-4">
      <p class="text-center text-sm text-text-secondary dark:text-text-secondary-dark">
        Scan the QR code with Xaman to connect
      </p>

      <div class="flex items-center justify-center">
        <img
          v-if="qrImageUrl"
          :src="qrImageUrl"
          alt="Xaman QR Code"
          class="h-56 w-56 rounded-lg"
        >
        <div
          v-else
          class="flex h-56 w-56 items-center justify-center rounded-lg bg-surface-alt dark:bg-surface-alt-dark"
        >
          <BaseSpinner size="lg" />
        </div>
      </div>

      <p class="text-xs text-text-muted dark:text-text-muted-dark">
        Or open in Xaman:
        <a
          v-if="payload"
          :href="payload.qrUrl"
          class="text-primary underline"
          target="_blank"
        >
          Open Link
        </a>
      </p>

      <div class="flex w-full gap-3">
        <BaseButton
          variant="ghost"
          block
          @click="copyUrl"
        >
          Copy Link
        </BaseButton>
        <BaseButton
          variant="danger"
          block
          :loading="loading"
          @click="onCancel"
        >
          Cancel
        </BaseButton>
      </div>
    </div>
  </BaseModal>
</template>
