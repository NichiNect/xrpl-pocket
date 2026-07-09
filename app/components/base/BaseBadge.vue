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
      variant === 'primary' ? 'bg-primary-light text-primary dark:bg-primary dark:text-white' : '',
      variant === 'success' ? 'bg-success-light text-success' : '',
      variant === 'warning' ? 'bg-warning-light text-warning' : '',
      variant === 'danger' ? 'bg-danger-light text-danger' : '',
      variant === 'info' ? 'bg-info-light text-info' : '',
    ]"
  >
    <span
      v-if="dot"
      class="h-1.5 w-1.5 rounded-full"
      :class="[
        variant === 'default' ? 'bg-text-secondary dark:bg-text-secondary-dark' : '',
        variant === 'primary' ? 'bg-primary' : '',
        variant === 'success' ? 'bg-success' : '',
        variant === 'warning' ? 'bg-warning' : '',
        variant === 'danger' ? 'bg-danger' : '',
        variant === 'info' ? 'bg-info' : '',
      ]"
    />
    <slot />
  </span>
</template>
