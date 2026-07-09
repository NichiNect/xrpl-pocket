<template>
  <div class="min-h-screen bg-background text-text-primary dark:bg-background-dark dark:text-text-primary-dark">
    <AppHeader @toggle-sidebar="sidebarOpen = !sidebarOpen" />

    <AppSidebar
      :items="navItems"
      :open="sidebarOpen"
      @close="sidebarOpen = false"
    />

    <main class="pb-20 pt-4 lg:ml-64 lg:pb-4">
      <AppContainer>
        <slot />
      </AppContainer>
    </main>

    <BottomNavigation :tabs="navTabs" />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()

const sidebarOpen = ref(false)

const navItems = [
  { label: 'Home', to: '/', icon: 'fa-solid fa-home' },
  { label: 'Wallet', to: '/wallet', icon: 'fa-solid fa-wallet' },
  { label: 'Settings', to: '/settings', icon: 'fa-solid fa-cog' },
]

const navTabs = [
  { label: 'Home', to: '/', icon: 'fa-solid fa-home' },
  { label: 'Wallet', to: '/wallet', icon: 'fa-solid fa-wallet' },
  { label: 'Settings', to: '/settings', icon: 'fa-solid fa-cog' },
]

watch(
  () => route.path,
  () => {
    sidebarOpen.value = false
  },
)
</script>
