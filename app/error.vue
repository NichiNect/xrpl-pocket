<script setup lang="ts">
import { clearError } from '#app'
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const statusMessage: Record<number, string> = {
  404: 'Page not found',
  500: 'Internal server error',
}

const statusCode = computed(() => props.error.statusCode ?? 500)
const heading = computed(() => statusMessage[statusCode.value] ?? 'An error occurred')
</script>

<template>
  <div class="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4">
    <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-danger/10">
      <FontAwesomeIcon icon="fa-solid fa-triangle-exclamation" class="h-7 w-7 text-danger" />
    </div>

    <div class="text-center">
      <p class="text-4xl font-bold text-text-primary dark:text-text-primary-dark">
        {{ statusCode }}
      </p>
      <p class="mt-2 text-lg font-medium text-text-primary dark:text-text-primary-dark">
        {{ heading }}
      </p>
      <p class="mt-1 text-sm text-text-secondary dark:text-text-secondary-dark">
        {{ error.message }}
      </p>
    </div>

    <div class="flex gap-3">
      <BaseButton variant="primary" @click="clearError({ redirect: '/' })">
        <FontAwesomeIcon icon="fa-solid fa-house" class="h-4 w-4" />
        Go Home
      </BaseButton>
      <BaseButton variant="outline" @click="clearError()">
        <FontAwesomeIcon icon="fa-solid fa-rotate" class="h-4 w-4" />
        Try Again
      </BaseButton>
    </div>
  </div>
</template>