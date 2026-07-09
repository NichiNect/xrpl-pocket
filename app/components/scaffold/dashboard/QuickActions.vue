<script setup lang="ts">
export interface QuickAction {
  label: string
  icon: string
  to?: string
  disabled?: boolean
}

interface Props {
  actions: QuickAction[]
}

defineProps<Props>()
</script>

<template>
  <div class="grid grid-cols-4 gap-3">
    <NuxtLink
      v-for="action in actions"
      :key="action.label"
      :to="action.to ?? '#'"
      class="flex cursor-pointer flex-col items-center gap-1.5 rounded-xl p-3 text-center transition-colors hover:bg-surface-alt dark:hover:bg-surface-alt-dark"
      :class="action.disabled ? 'pointer-events-none opacity-40' : ''"
    >
      <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
        <FontAwesomeIcon :icon="action.icon" class="h-5 w-5 text-primary" />
      </div>
      <span class="text-xs font-medium text-text-secondary dark:text-text-secondary-dark">{{ action.label }}</span>
    </NuxtLink>
  </div>
</template>
