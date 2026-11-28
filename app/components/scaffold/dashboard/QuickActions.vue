<script setup lang="ts">
export interface QuickAction {
  label: string
  icon: string
  to?: string
  disabled?: boolean
  color?: 'primary' | 'success' | 'warning' | 'info' | 'danger' | 'secondary'
}

interface Props {
  actions: QuickAction[]
  onPrimary?: boolean
}

withDefaults(defineProps<Props>(), {
  onPrimary: false,
})
</script>

<template>
  <div class="grid grid-cols-4 gap-2 sm:gap-3">
    <NuxtLink
      v-for="action in actions"
      :key="action.label"
      :to="action.to ?? '#'"
      class="flex cursor-pointer flex-col items-center gap-1.5 rounded-xl p-2.5 text-center transition-colors sm:p-3"
      :class="[
        onPrimary
          ? 'hover:bg-white/15'
          : 'hover:bg-surface-alt dark:hover:bg-surface-alt-dark',
        action.disabled ? 'pointer-events-none opacity-40' : '',
      ]"
    >
      <div
        class="flex h-11 w-11 items-center justify-center rounded-xl"
        :class="onPrimary
          ? 'bg-white/20 text-white backdrop-blur-sm'
          : {
            'bg-primary/20 text-primary': (action.color ?? 'primary') === 'primary',
            'bg-success/20 text-success': action.color === 'success',
            'bg-warning/20 text-warning': action.color === 'warning',
            'bg-info/20 text-info': action.color === 'info',
            'bg-danger/20 text-danger': action.color === 'danger',
            'bg-secondary/20 text-secondary': action.color === 'secondary',
          }"
      >
        <FontAwesomeIcon
          :icon="action.icon"
          class="h-5 w-5"
        />
      </div>
      <span
        class="text-xs font-medium"
        :class="onPrimary ? 'text-white' : 'text-text-secondary dark:text-text-secondary-dark'"
      >
        {{ action.label }}
      </span>
    </NuxtLink>
  </div>
</template>
