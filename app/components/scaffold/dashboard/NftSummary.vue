<script setup lang="ts">
interface Props {
  count: number
  loading?: boolean
}

withDefaults(defineProps<Props>(), {
  loading: false,
})
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center justify-between">
      <h3 class="text-sm font-semibold text-text-primary dark:text-text-primary-dark">NFTs</h3>
      <span v-if="!loading" class="text-xs text-text-muted dark:text-text-muted-dark">{{ count }} NFT{{ count !== 1 ? 's' : '' }}</span>
    </div>

    <div v-if="loading" class="grid grid-cols-3 gap-2">
      <div v-for="i in 3" :key="i" class="aspect-square animate-pulse rounded-lg bg-text-muted/20 dark:bg-text-muted-dark/20" />
    </div>

    <BaseEmptyState
      v-else-if="count === 0"
      title="No NFTs"
      description="You don't have any NFTs yet"
      icon="fa-solid fa-image"
      compact
    />

    <div
      v-else
      class="rounded-lg border border-border bg-surface-alt/50 p-4 dark:border-border-dark dark:bg-surface-alt-dark/50"
    >
      <div class="flex items-center gap-3">
        <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <FontAwesomeIcon icon="fa-solid fa-image" class="h-5 w-5 text-primary" />
        </div>
        <div class="flex flex-1 flex-col">
          <p class="text-sm font-medium text-text-primary dark:text-text-primary-dark">
            {{ count }} NFT{{ count !== 1 ? 's' : '' }} detected
          </p>
          <p class="text-xs text-text-muted dark:text-text-muted-dark">
            NFT preview is coming soon
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
