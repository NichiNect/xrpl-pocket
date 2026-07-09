<script setup lang="ts">
interface Tab {
  label: string
  value: string
  disabled?: boolean
}

interface Props {
  tabs: Tab[]
  modelValue: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function select(value: string) {
  const tab = props.tabs.find((t) => t.value === value)
  if (tab && !tab.disabled) {
    emit('update:modelValue', value)
  }
}
</script>

<template>
  <div class="flex border-b border-border dark:border-border-dark" role="tablist">
    <button
      v-for="tab in tabs"
      :key="tab.value"
      :disabled="tab.disabled"
      role="tab"
      :aria-selected="modelValue === tab.value"
      class="relative px-4 py-2.5 text-sm font-medium transition-colors"
      :class="[
        modelValue === tab.value
          ? 'text-primary'
          : 'text-text-secondary hover:text-text-primary dark:text-text-secondary-dark dark:hover:text-text-primary-dark',
        tab.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
      ]"
      @click="select(tab.value)"
    >
      {{ tab.label }}
      <span
        v-if="modelValue === tab.value"
        class="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
      />
    </button>
  </div>
</template>
