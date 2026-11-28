<script setup lang="ts">
interface Tab {
  label: string
  to: string
  icon: string
}

interface Props {
  tabs: Tab[]
}

defineProps<Props>()

const route = useRoute()

function isTabActive(to: string): boolean {
  if (to === '/') return route.path === '/'
  return route.path === to || route.path.startsWith(`${to}/`)
}
</script>

<template>
  <nav
    aria-label="Main navigation"
    class="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] dark:border-border-dark dark:bg-surface-dark md:hidden"
  >
    <div class="mx-auto flex max-w-lg">
      <NuxtLink
        v-for="tab in tabs"
        :key="tab.to"
        :to="tab.to"
        :aria-current="isTabActive(tab.to) ? 'page' : undefined"
        class="flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors"
        :class="[
          isTabActive(tab.to)
            ? 'text-primary'
            : 'text-text-secondary dark:text-text-secondary-dark',
        ]"
      >
        <FontAwesomeIcon
          :icon="tab.icon"
          class="h-5 w-5"
        />
        {{ tab.label }}
      </NuxtLink>
    </div>
  </nav>
</template>
