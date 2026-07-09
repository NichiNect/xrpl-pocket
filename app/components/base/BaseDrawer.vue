<script setup lang="ts">
interface Props {
  modelValue: boolean
  title?: string
  side?: 'left' | 'right'
  closeable?: boolean
}

withDefaults(defineProps<Props>(), {
  side: 'right',
  closeable: true,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

function close() {
  emit('update:modelValue', false)
}

function onBackdropClick(event: MouseEvent) {
  if (event.target === event.currentTarget) {
    close()
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    close()
  }
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-200"
      leave-to-class="opacity-0"
    >
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 bg-black/50"
        @click="onBackdropClick"
      />
    </Transition>
    <Transition
      :enter-active-class="side === 'right' ? 'transition-transform duration-200' : 'transition-transform duration-200'"
      :enter-from-class="side === 'right' ? 'translate-x-full' : '-translate-x-full'"
      :leave-active-class="side === 'right' ? 'transition-transform duration-200' : 'transition-transform duration-200'"
      :leave-to-class="side === 'right' ? 'translate-x-full' : '-translate-x-full'"
    >
      <div
        v-if="modelValue"
        class="fixed top-0 z-50 h-full w-80 bg-surface shadow-xl dark:bg-surface-dark"
        :class="side === 'right' ? 'right-0' : 'left-0'"
      >
        <div
          v-if="title || closeable"
          class="flex items-center justify-between border-b border-border p-4 dark:border-border-dark"
        >
          <h2
            v-if="title"
            class="text-lg font-semibold text-text-primary dark:text-text-primary-dark"
          >
            {{ title }}
          </h2>
          <button
            v-if="closeable"
            class="ml-auto text-text-muted transition-colors hover:text-text-primary dark:text-text-muted-dark dark:hover:text-text-primary-dark"
            @click="close"
          >
            <span class="text-xl leading-none">&times;</span>
          </button>
        </div>
        <div class="p-4">
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
