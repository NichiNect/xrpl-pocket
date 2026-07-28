<script setup lang="ts">
import { useNetwork } from '~/composables/useNetwork'

const route = useRoute()
const { currentNetwork } = useNetwork()

const hash = route.params.id as string

const explorerUrl = computed(() => {
  if (!hash) return null
  const base = currentNetwork.value?.type === 'mainnet'
    ? 'https://xrpscan.com'
    : currentNetwork.value?.type === 'testnet'
      ? 'https://testnet.xrpscan.com'
      : 'https://xrpscan.com'
  return `${base}/tx/${hash}`
})

onMounted(() => {
  if (explorerUrl.value) {
    window.open(explorerUrl.value, '_blank')
  }
})
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-4 py-16">
    <p class="text-text-secondary dark:text-text-secondary-dark">
      Opening transaction on xrpscan...
    </p>
    <a
      v-if="explorerUrl"
      :href="explorerUrl"
      target="_blank"
      class="text-sm font-medium text-primary hover:underline"
    >
      <FontAwesomeIcon icon="fa-solid fa-arrow-up-right-from-square" class="mr-1 h-3.5 w-3.5" />
      Open manually
    </a>
  </div>
</template>
