<script setup lang="ts">
export interface HeaderTab {
  label: string
  to: string
  icon: string
}

interface Props {
  title?: string
  showBack?: boolean
  tabs?: HeaderTab[]
}

withDefaults(defineProps<Props>(), {
  title: 'XRPLPocket',
  showBack: false,
  tabs: () => [],
})

const emit = defineEmits<{
  back: []
}>()

const route = useRoute()

function isTabActive(to: string): boolean {
  if (to === '/') return route.path === '/'
  return route.path === to || route.path.startsWith(`${to}/`)
}
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-sm dark:border-border-dark dark:bg-background-dark/85">
    <div class="mx-auto flex h-14 max-w-screen-lg items-center gap-4 px-4">
      <button
        v-if="showBack"
        type="button"
        aria-label="Go back"
        class="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-alt hover:text-text-primary dark:text-text-secondary-dark dark:hover:bg-surface-alt-dark dark:hover:text-text-primary-dark"
        @click="emit('back')"
      >
        <FontAwesomeIcon
          icon="fa-solid fa-arrow-left"
          class="h-4 w-4"
        />
      </button>

      <NuxtLink
        to="/"
        class="flex items-center gap-2 text-lg font-semibold text-text-primary dark:text-text-primary-dark"
      >
        <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white">
          <FontAwesomeIcon
            icon="fa-solid fa-wallet"
            class="h-3.5 w-3.5"
          />
        </span>
        <span>{{ title }}</span>
      </NuxtLink>

      <nav
        v-if="tabs.length > 0"
        aria-label="Desktop navigation"
        class="ml-4 hidden items-center gap-1 md:flex"
      >
        <NuxtLink
          v-for="tab in tabs"
          :key="tab.to"
          :to="tab.to"
          :aria-current="isTabActive(tab.to) ? 'page' : undefined"
          class="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
          :class="isTabActive(tab.to)
            ? 'bg-primary/10 text-primary'
            : 'text-text-secondary hover:bg-surface-alt hover:text-text-primary dark:text-text-secondary-dark dark:hover:bg-surface-alt-dark dark:hover:text-text-primary-dark'"
        >
          <FontAwesomeIcon
            :icon="tab.icon"
            class="h-3.5 w-3.5"
          />
          <span>{{ tab.label }}</span>
        </NuxtLink>
      </nav>

      <div class="ml-auto flex items-center gap-2">
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>
