<script setup lang="ts">
interface Props {
  modelValue: string
  label?: string
  placeholder?: string
  type?: string
  disabled?: boolean
  readonly?: boolean
  error?: string
  helperText?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  disabled: false,
  readonly: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: [event: FocusEvent]
  focus: [event: FocusEvent]
}>()

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label
      v-if="label"
      class="flex items-center justify-between text-sm font-medium text-text-primary dark:text-text-primary-dark"
    >
      <span>{{ label }}</span>
      <slot name="label-end" />
    </label>
    <input
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      class="rounded-lg border bg-surface px-3 py-2 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-primary dark:bg-surface-dark dark:text-text-primary-dark dark:placeholder:text-text-muted-dark"
      :class="[
        error ? 'border-danger' : 'border-border dark:border-border-dark',
        disabled ? 'cursor-not-allowed opacity-50' : '',
      ]"
      @input="handleInput"
      @blur="emit('blur', $event)"
      @focus="emit('focus', $event)"
    >
    <p
      v-if="error"
      class="text-xs text-danger"
    >
      {{ error }}
    </p>
    <p
      v-else-if="helperText"
      class="text-xs text-text-secondary dark:text-text-secondary-dark"
    >
      {{ helperText }}
    </p>
  </div>
</template>
