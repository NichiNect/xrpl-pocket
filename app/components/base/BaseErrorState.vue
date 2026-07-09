<script setup lang="ts">
interface Props {
  title?: string
  message?: string
  retryable?: boolean
}

withDefaults(defineProps<Props>(), {
  title: 'Something went wrong',
  message: 'An unexpected error occurred. Please try again.',
  retryable: true,
})

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-4 py-16 text-center">
    <div class="flex h-16 w-16 items-center justify-center rounded-full bg-danger-light dark:bg-danger/20">
      <FontAwesomeIcon
        icon="fa-solid fa-triangle-exclamation"
        class="h-8 w-8 text-danger"
      />
    </div>
    <div>
      <h3 class="text-base font-semibold text-text-primary dark:text-text-primary-dark">
        {{ title }}
      </h3>
      <p
        v-if="message"
        class="mt-1 text-sm text-text-secondary dark:text-text-secondary-dark"
      >
        {{ message }}
      </p>
    </div>
    <slot />
    <BaseButton
      v-if="retryable"
      variant="outline"
      size="sm"
      @click="emit('retry')"
    >
      Try again
    </BaseButton>
  </div>
</template>
