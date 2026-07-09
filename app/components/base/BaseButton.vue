<script setup lang="ts">
type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

interface Props {
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  loading?: boolean
  icon?: boolean
  iconOnly?: boolean
  block?: boolean
  type?: 'button' | 'submit' | 'reset'
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  disabled: false,
  loading: false,
  icon: false,
  iconOnly: false,
  block: false,
  type: 'button',
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

function handleClick(event: MouseEvent) {
  if (!props.disabled && !props.loading) {
    emit('click', event)
  }
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    class="inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
    :class="[
      block ? 'w-full' : '',
      variant === 'primary' ? 'bg-primary text-white hover:bg-primary-hover' : '',
      variant === 'secondary' ? 'bg-secondary text-white hover:bg-secondary-hover' : '',
      variant === 'outline' ? 'border border-border text-text-primary hover:bg-surface-alt dark:border-border-dark dark:text-text-primary-dark dark:hover:bg-surface-alt-dark' : '',
      variant === 'ghost' ? 'text-text-primary hover:bg-surface-alt dark:text-text-primary-dark dark:hover:bg-surface-alt-dark' : '',
      variant === 'danger' ? 'bg-danger text-white hover:opacity-90' : '',
      size === 'sm' ? 'px-3 py-1.5 text-sm' : '',
      size === 'md' ? 'px-4 py-2 text-sm' : '',
      size === 'lg' ? 'px-6 py-3 text-base' : '',
      iconOnly && size === 'sm' ? 'h-8 w-8 p-0' : '',
      iconOnly && size === 'md' ? 'h-10 w-10 p-0' : '',
      iconOnly && size === 'lg' ? 'h-12 w-12 p-0' : '',
    ]"
    @click="handleClick"
  >
    <span
      v-if="loading"
      class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
    />
    <slot name="icon" />
    <span v-if="!iconOnly">
      <slot />
    </span>
  </button>
</template>
