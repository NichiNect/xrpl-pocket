<script setup lang="ts">
interface NavItem {
  label: string
  to: string
  icon: string
}

interface Props {
  items: NavItem[]
  open: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  close: []
  navigate: [path: string]
}>()

function handleNavigate(path: string) {
  emit('navigate', path)
  emit('close')
}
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
        v-if="open"
        class="fixed inset-0 z-40 bg-black/50 lg:hidden"
        @click="emit('close')"
      />
    </Transition>

    <aside
      class="fixed bottom-0 left-0 top-0 z-40 w-64 -translate-x-full transform border-r border-border bg-surface transition-transform duration-200 dark:border-border-dark dark:bg-surface-dark lg:translate-x-0"
      :class="{ 'translate-x-0': open }"
    >
      <div class="flex h-14 items-center border-b border-border px-4 dark:border-border-dark">
        <h2 class="text-lg font-semibold text-text-primary dark:text-text-primary-dark">
          XRPLPocket
        </h2>
      </div>

      <nav class="p-2">
        <NuxtLink
          v-for="item in items"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
          :class="[
            $route.path === item.to
              ? 'bg-primary-light text-primary dark:bg-primary dark:text-white'
              : 'text-text-secondary hover:bg-surface-alt hover:text-text-primary dark:text-text-secondary-dark dark:hover:bg-surface-alt-dark dark:hover:text-text-primary-dark',
          ]"
          @click="handleNavigate(item.to)"
        >
          <FontAwesomeIcon
            :icon="item.icon"
            class="h-4 w-4"
          />
          {{ item.label }}
        </NuxtLink>
      </nav>
    </aside>
  </Teleport>
</template>
