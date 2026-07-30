<script setup lang="ts">
import { useNetwork } from '~/composables/useNetwork'
import { explorerUrl } from '~/utils/format'

const route = useRoute()
const { currentNetwork } = useNetwork()

const hash = route.params.id as string

const explorerHref = computed(() => {
  if (!hash) return null
  return explorerUrl(hash, currentNetwork.value?.type)
})

onMounted(() => {
  if (explorerHref.value) {
    window.open(explorerHref.value, '_blank')
  }
})
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-4 py-16">
    <p class="text-text-secondary dark:text-text-secondary-dark">
      Opening transaction on xrpscan...
    </p>
    <a
      v-if="explorerHref"
      :href="explorerHref"
      target="_blank"
      class="text-sm font-medium text-primary hover:underline"
    >
      <FontAwesomeIcon icon="fa-solid fa-arrow-up-right-from-square" class="mr-1 h-3.5 w-3.5" />
      Open manually
    </a>
  </div>
</template>
