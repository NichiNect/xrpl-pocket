<script setup lang="ts">
type AvatarSize = 'sm' | 'md' | 'lg' | 'xl'

interface Props {
  src?: string
  alt?: string
  size?: AvatarSize
  fallback?: string
}

const props = withDefaults(defineProps<Props>(), {
  alt: '',
  size: 'md',
  fallback: '',
})

const initials = computed(() => {
  if (props.fallback) {
    return props.fallback.slice(0, 2).toUpperCase()
  }
  return '?'
})
</script>

<template>
  <div
    class="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-alt text-text-secondary dark:bg-surface-alt-dark dark:text-text-secondary-dark"
    :class="[
      size === 'sm' ? 'h-8 w-8 text-xs' : '',
      size === 'md' ? 'h-10 w-10 text-sm' : '',
      size === 'lg' ? 'h-12 w-12 text-base' : '',
      size === 'xl' ? 'h-16 w-16 text-lg' : '',
    ]"
  >
    <img
      v-if="src"
      :src="src"
      :alt="alt"
      class="h-full w-full object-cover"
    >
    <span v-else>{{ initials }}</span>
  </div>
</template>
