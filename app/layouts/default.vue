<template>
  <div class="min-h-screen bg-background text-text-primary dark:bg-background-dark dark:text-text-primary-dark">
    <LayoutAppHeader />

    <div
      v-if="!online"
      class="flex items-center justify-center gap-2 bg-warning px-4 py-2 text-sm font-medium text-warning-dark"
    >
      <FontAwesomeIcon icon="fa-solid fa-wifi-slash" class="h-3.5 w-3.5" />
      <span>You are offline. Some features may be unavailable.</span>
    </div>

    <main class="pb-20 pt-4">
      <LayoutAppContainer>
        <slot />
      </LayoutAppContainer>
    </main>

    <LayoutBottomNavigation :tabs="navTabs" />

    <BaseToast :toasts="toast.toasts.value" @remove="toast.remove" />
  </div>
</template>

<script setup lang="ts">
const toast = useToast()
const route = useRoute()
const { online } = useOnline()
useTheme()
const navTabs = [
  { label: 'Home', to: '/', icon: 'fa-solid fa-house' },
  { label: 'Wallet', to: '/wallet', icon: 'fa-solid fa-wallet' },
  { label: 'Activity', to: '/transactions', icon: 'fa-solid fa-clock-rotate-left' },
  { label: 'Settings', to: '/settings', icon: 'fa-solid fa-cog' },
]

watch(() => route.path, () => {
  window.scrollTo({ top: 0, behavior: 'instant' })
})
</script>
