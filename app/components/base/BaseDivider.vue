<script setup lang="ts">
interface Props {
  label?: string
  vertical?: boolean
}

withDefaults(defineProps<Props>(), {
  vertical: false,
})
</script>

<template>
  <div
    v-if="!vertical"
    class="flex items-center gap-3"
  >
    <div class="h-px flex-1 bg-border dark:bg-border-dark" />
    <span
      v-if="label"
      class="text-xs text-text-muted dark:text-text-muted-dark"
    >
      {{ label }}
    </span>
    <div
      v-if="label"
      class="h-px flex-1 bg-border dark:bg-border-dark"
    />
  </div>
  <div
    v-else
    class="flex items-center"
  >
    <div class="w-px bg-border dark:bg-border-dark" />
  </div>
</template>
