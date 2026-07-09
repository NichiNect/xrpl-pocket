<script setup lang="ts">
interface Props {
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  padded?: boolean
}

withDefaults(defineProps<Props>(), {
  maxWidth: 'lg',
  padded: true,
})
</script>

<template>
  <div
    class="mx-auto w-full"
    :class="[
      padded ? 'px-4' : '',
      maxWidth === 'sm' ? 'max-w-screen-sm' : '',
      maxWidth === 'md' ? 'max-w-screen-md' : '',
      maxWidth === 'lg' ? 'max-w-screen-lg' : '',
      maxWidth === 'xl' ? 'max-w-screen-xl' : '',
      maxWidth === 'full' ? 'max-w-full' : '',
    ]"
  >
    <slot />
  </div>
</template>
