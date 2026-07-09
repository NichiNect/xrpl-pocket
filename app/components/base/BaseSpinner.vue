<script setup lang="ts">
type SpinnerSize = 'sm' | 'md' | 'lg'

interface Props {
  size?: SpinnerSize
  color?: string
}

withDefaults(defineProps<Props>(), {
  size: 'md',
})
</script>

<template>
  <span
    class="inline-block animate-spin rounded-full border-2 border-current border-t-transparent"
    :class="[
      size === 'sm' ? 'h-4 w-4 border-[1.5px]' : '',
      size === 'md' ? 'h-6 w-6' : '',
      size === 'lg' ? 'h-8 w-8 border-[3px]' : '',
      color ? '' : 'text-primary',
    ]"
    :style="color ? { borderColor: color, borderTopColor: 'transparent' } : undefined"
    role="status"
    aria-label="Loading"
  />
</template>
