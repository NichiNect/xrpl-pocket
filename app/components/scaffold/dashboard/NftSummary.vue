<script setup lang="ts">
export interface NftItem {
  id: string
  uri?: string
  imageUrl?: string
  name?: string
}

interface Props {
  nfts: NftItem[]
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
      <span v-if="!loading" class="text-xs text-text-muted dark:text-text-muted-dark">{{ nfts.length }} NFT{{ nfts.length !== 1 ? 's' : '' }}</span>
    </div>

    <div v-if="loading" class="grid grid-cols-3 gap-2">
      <div v-for="i in 3" :key="i" class="aspect-square animate-pulse rounded-lg bg-text-muted/20 dark:bg-text-muted-dark/20" />
    </div>

    <BaseEmptyState
      v-else-if="nfts.length === 0"
      title="No NFTs"
      description="You don't have any NFTs yet"
      icon="fa-solid fa-image"
    />

    <div v-else class="grid grid-cols-3 gap-2 sm:grid-cols-4">
      <div
        v-for="nft in nfts"
        :key="nft.id"
        class="group relative aspect-square overflow-hidden rounded-lg border border-border bg-surface-alt dark:border-border-dark dark:bg-surface-alt-dark"
      >
        <img
          v-if="nft.imageUrl"
          :src="nft.imageUrl"
          :alt="nft.name ?? 'NFT'"
          class="h-full w-full object-cover"
          loading="lazy"
        >
        <div v-else class="flex h-full items-center justify-center">
          <FontAwesomeIcon icon="fa-solid fa-image" class="h-6 w-6 text-text-muted dark:text-text-muted-dark" />
        </div>
        <div v-if="nft.name" class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2">
          <p class="truncate text-xs text-white">{{ nft.name }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
