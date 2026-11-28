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

const dialogRef = ref<HTMLDivElement | null>(null)
let previousFocus: HTMLElement | null = null

function close() {
  emit('update:modelValue', false)
}

function onBackdropClick(event: MouseEvent) {
  if (props.closeable && event.target === event.currentTarget) {
    close()
  }
}

function onKeydown(event: KeyboardEvent) {
  if (!props.modelValue) return
  if (event.key === 'Escape' && props.closeable) {
    close()
  }
  if (event.key === 'Tab' && dialogRef.value) {
    const focusable = dialogRef.value.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    )
    if (focusable.length === 0) return
    const first = focusable[0]!
    const last = focusable[focusable.length - 1]!
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
}

watch(() => props.modelValue, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) {
    previousFocus = document.activeElement as HTMLElement
    nextTick(() => {
      const firstFocusable = dialogRef.value?.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )
      firstFocusable?.focus()
    })
  } else if (previousFocus) {
    previousFocus.focus()
    previousFocus = null
  }
})

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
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
            ref="dialogRef"
            role="dialog"
            aria-modal="true"
            :aria-label="title ?? 'Dialog'"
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
                aria-label="Close dialog"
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
