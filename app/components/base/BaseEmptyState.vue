<script setup lang="ts">
interface Props {
  title?: string
  description?: string
  icon?: string
  actionLabel?: string
  actionTo?: string
}

withDefaults(defineProps<Props>(), {
  title: 'Nothing here yet',
  description: '',
  icon: 'fa-solid fa-box-open',
})
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-4 py-16 text-center">
    <FontAwesomeIcon
      :icon="icon"
      class="h-12 w-12 text-text-muted dark:text-text-muted-dark"
    />
    <div>
      <h3 class="text-base font-semibold text-text-primary dark:text-text-primary-dark">
        {{ title }}
      </h3>
      <p
        v-if="description"
        class="mt-1 text-sm text-text-secondary dark:text-text-secondary-dark"
      >
        {{ description }}
      </p>
    </div>
    <NuxtLink
      v-if="actionLabel && actionTo"
      :to="actionTo"
      class="text-sm font-medium text-primary hover:underline"
    >
      {{ actionLabel }}
    </NuxtLink>
    <slot />
  </div>
</template>
