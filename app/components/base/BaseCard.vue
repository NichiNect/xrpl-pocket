<script setup lang="ts">
interface Props {
  padding?: 'none' | 'sm' | 'md' | 'lg'
  hover?: boolean
}

withDefaults(defineProps<Props>(), {
  padding: 'md',
  hover: false,
})
</script>

<template>
  <div
    class="rounded-xl border border-border bg-surface dark:border-border-dark dark:bg-surface-dark"
    :class="[
      padding === 'none' ? '' : '',
      padding === 'sm' ? 'p-3' : '',
      padding === 'md' ? 'p-4' : '',
      padding === 'lg' ? 'p-6' : '',
      hover ? 'transition-shadow hover:shadow-md' : '',
    ]"
  >
    <div v-if="$slots.header" class="mb-4">
      <slot name="header" />
    </div>
    <div>
      <slot />
    </div>
    <div v-if="$slots.footer" class="mt-4 border-t border-border pt-4 dark:border-border-dark">
      <slot name="footer" />
    </div>
  </div>
</template>
