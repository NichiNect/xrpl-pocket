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

for (const toast of props.toasts) {
  if (toast.duration !== 0) {
    const ms = toast.duration ?? 3000
    setTimeout(() => {
      removeToast(toast.id)
    }, ms)
  }
}
</script>

<template>
  <Teleport to="body">
    <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      <TransitionGroup
        enter-active-class="transition-all duration-300"
        enter-from-class="translate-x-full opacity-0"
        leave-active-class="transition-all duration-300"
        leave-to-class="translate-x-full opacity-0"
      >
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="flex min-w-72 items-center gap-3 rounded-lg px-4 py-3 shadow-lg"
          :class="[
            toast.type === 'success' ? 'bg-success text-white' : '',
            toast.type === 'error' ? 'bg-danger text-white' : '',
            toast.type === 'warning' ? 'bg-warning text-white' : '',
            toast.type === 'info' ? 'bg-info text-white' : '',
          ]"
        >
          <span class="flex-1 text-sm">{{ toast.message }}</span>
          <button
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
