<script setup lang="ts">
type ToastType = 'success' | 'error' | 'warning' | 'info'

interface Toast {
  id: string
  message: string
  type: ToastType
  duration?: number
}

interface Props {
  toasts: Toast[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  remove: [id: string]
}>()

function removeToast(id: string) {
  emit('remove', id)
}

</script>

<template>
  <Teleport to="body">
    <div class="fixed bottom-20 left-4 right-4 z-[60] flex flex-col gap-2 sm:bottom-6 sm:left-auto sm:right-4">
      <TransitionGroup
        enter-active-class="transition-all duration-300"
        enter-from-class="translate-x-full opacity-0"
        leave-active-class="transition-all duration-300"
        leave-to-class="translate-x-full opacity-0"
      >
        <div
          v-for="toast in toasts"
          :key="toast.id"
          role="alert"
          class="flex w-full max-w-[calc(100vw-2rem)] items-center gap-3 rounded-lg px-4 py-3 shadow-lg sm:min-w-72 sm:max-w-sm"
          :class="[
            toast.type === 'success' ? 'bg-success text-white' : '',
            toast.type === 'error' ? 'bg-danger text-white' : '',
            toast.type === 'warning' ? 'bg-warning text-white' : '',
            toast.type === 'info' ? 'bg-info text-white' : '',
          ]"
        >
          <span class="flex-1 text-sm">{{ toast.message }}</span>
          <button
            aria-label="Dismiss notification"
            class="text-white/80 transition-colors hover:text-white"
            @click="removeToast(toast.id)"
          >
            <span class="text-lg leading-none">&times;</span>
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
