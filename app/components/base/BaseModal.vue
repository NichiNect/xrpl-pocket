<script setup lang="ts">
interface Props {
  modelValue: boolean
  title?: string
  closeable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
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

watch(() => props.modelValue, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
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
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        @click="onBackdropClick"
      >
        <Transition
          enter-active-class="transition-transform duration-200"
          enter-from-class="scale-95"
          leave-active-class="transition-transform duration-200"
          leave-to-class="scale-95"
        >
          <div
            v-if="modelValue"
            class="w-full max-w-md rounded-xl bg-surface p-6 shadow-xl dark:bg-surface-dark"
          >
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
