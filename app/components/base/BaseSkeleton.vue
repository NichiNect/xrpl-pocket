<script setup lang="ts">
interface Props {
  width?: string
  height?: string
  rounded?: boolean
  circle?: boolean
  count?: number
  class?: string
}

withDefaults(defineProps<Props>(), {
  width: '100%',
  height: '1rem',
  rounded: true,
  circle: false,
  count: 1,
})
</script>

<template>
  <div class="flex flex-col gap-2">
    <div
      v-for="i in count"
      :key="i"
      class="animate-pulse bg-text-muted/20 dark:bg-text-muted-dark/20"
      :class="[
        rounded && !circle ? 'rounded-md' : '',
        circle ? 'rounded-full' : '',
      ]"
      :style="{
        width: circle ? height : width,
        height,
      }"
    />
  </div>
</template>
