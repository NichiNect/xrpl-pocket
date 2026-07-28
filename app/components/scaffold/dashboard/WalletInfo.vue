<script setup lang="ts">
interface Props {
  address?: string | null
  publicKey?: string | null
  connectorType?: string | null
  loading?: boolean
}

withDefaults(defineProps<Props>(), {
  address: null,
  publicKey: null,
  connectorType: null,
  loading: false,
})

const emit = defineEmits<{
  copy: [value: string]
}>()

const { copy } = useClipboard()
const toast = useToast()
const copied = ref(false)

async function handleCopy(value: string) {
  const ok = await copy(value)
  if (ok) {
    copied.value = true
    emit('copy', value)
    setTimeout(() => { copied.value = false }, 2000)
  } else {
    toast.show('Failed to copy', 'error')
  }
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <h3 class="text-sm font-semibold text-text-primary dark:text-text-primary-dark">Wallet Info</h3>

    <div v-if="loading" class="flex flex-col gap-2">
      <div v-for="i in 3" :key="i" class="h-4 animate-pulse rounded bg-text-muted/20 dark:bg-text-muted-dark/20" />
    </div>

    <div
      v-else-if="address"
      class="flex flex-col gap-2.5"
    >
      <div class="flex items-center justify-between">
        <span class="text-xs text-text-muted dark:text-text-muted-dark">Address</span>
        <button
          class="text-xs font-medium text-primary hover:underline"
          @click="handleCopy(address)"
        >
          {{ copied ? 'Copied!' : 'Copy' }}
        </button>
      </div>
      <p class="break-all font-mono text-xs text-text-primary dark:text-text-primary-dark">{{ address }}</p>

      <div class="h-px bg-border dark:bg-border-dark" />

      <div class="flex items-center justify-between">
        <span class="text-xs text-text-muted dark:text-text-muted-dark">Connection</span>
        <span class="text-xs font-medium capitalize text-text-primary dark:text-text-primary-dark">{{ connectorType ?? '—' }}</span>
      </div>
    </div>

    <p
      v-else
      class="text-sm text-text-muted dark:text-text-muted-dark"
    >
      No wallet connected
    </p>
  </div>
</template>
