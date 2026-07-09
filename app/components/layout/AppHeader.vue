<script setup lang="ts">
interface Props {
  title?: string
  showBack?: boolean
}

withDefaults(defineProps<Props>(), {
  title: 'XRPLPocket',
  showBack: false,
})

const emit = defineEmits<{
  back: []
  toggleSidebar: []
}>()
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-sm dark:border-border-dark dark:bg-background-dark/80">
    <div class="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">
      <button
        class="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-alt hover:text-text-primary dark:text-text-secondary-dark dark:hover:bg-surface-alt-dark dark:hover:text-text-primary-dark lg:hidden"
        @click="emit('toggleSidebar')"
      >
        <svg
          class="h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>

      <button
        v-if="showBack"
        class="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-alt hover:text-text-primary dark:text-text-secondary-dark dark:hover:bg-surface-alt-dark dark:hover:text-text-primary-dark"
        @click="emit('back')"
      >
        <svg
          class="h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>

      <h1 class="text-lg font-semibold text-text-primary dark:text-text-primary-dark">
        {{ title }}
      </h1>

      <div class="ml-auto flex items-center gap-2">
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>
