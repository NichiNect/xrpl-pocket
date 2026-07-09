<script setup lang="ts">
interface Props {
  modelValue: boolean
  title?: string
  closeable?: boolean
}

withDefaults(defineProps<Props>(), {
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
        class="fixed inset-0 z-50 flex items-end bg-black/50"
        @click="onBackdropClick"
      >
        <Transition
          enter-active-class="transition-transform duration-200"
          enter-from-class="translate-y-full"
          leave-active-class="transition-transform duration-200"
          leave-to-class="translate-y-full"
        >
          <div
            v-if="modelValue"
            class="w-full rounded-t-2xl bg-surface p-6 shadow-xl dark:bg-surface-dark"
          >
            <div class="mx-auto mb-4 h-1 w-10 rounded-full bg-border dark:bg-border-dark" />
            <div
              v-if="title || closeable"
              class="mb-4 flex items-center justify-between"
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
            <slot />
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>
