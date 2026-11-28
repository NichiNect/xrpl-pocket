<script setup lang="ts">
type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
type BadgeSize = 'sm' | 'md'

interface Props {
  variant?: BadgeVariant
  size?: BadgeSize
  dot?: boolean
}

withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'md',
  dot: false,
})
</script>

<template>
  <span
    class="inline-flex items-center gap-1 rounded-full font-medium"
    :class="[
      size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm',
      variant === 'default' ? 'bg-surface-alt text-text-secondary dark:bg-surface-alt-dark dark:text-text-secondary-dark' : '',
      variant === 'primary' ? 'bg-primary-light text-primary dark:bg-primary/25 dark:text-indigo-300' : '',
      variant === 'success' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : '',
      variant === 'warning' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' : '',
      variant === 'danger' ? 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300' : '',
      variant === 'info' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' : '',
    ]"
  >
    <span
      v-if="dot"
      class="h-1.5 w-1.5 rounded-full"
      :class="[
        variant === 'default' ? 'bg-text-secondary dark:bg-text-secondary-dark' : '',
        variant === 'primary' ? 'bg-primary dark:bg-indigo-300' : '',
        variant === 'success' ? 'bg-emerald-600 dark:bg-emerald-400' : '',
        variant === 'warning' ? 'bg-amber-600 dark:bg-amber-400' : '',
        variant === 'danger' ? 'bg-red-600 dark:bg-red-400' : '',
        variant === 'info' ? 'bg-blue-600 dark:bg-blue-400' : '',
      ]"
    />
    <slot />
  </span>
</template>
