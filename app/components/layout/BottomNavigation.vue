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
</script>

<template>
  <nav class="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-surface dark:border-border-dark dark:bg-surface-dark">
    <div class="mx-auto flex max-w-lg">
      <NuxtLink
        v-for="tab in tabs"
        :key="tab.to"
        :to="tab.to"
        class="flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors"
        :class="[
          (tab.to === '/' ? $route.path === tab.to : $route.path.startsWith(tab.to))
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
