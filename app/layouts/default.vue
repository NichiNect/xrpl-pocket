<template>
  <div class="min-h-screen bg-background text-text-primary dark:bg-background-dark dark:text-text-primary-dark">
    <LayoutAppHeader />

    <main class="pb-20 pt-4">
      <LayoutAppContainer>
        <slot />
      </LayoutAppContainer>
    </main>

    <LayoutBottomNavigation :tabs="navTabs" />
  </div>
</template>

<script setup lang="ts">
const navTabs = [
  { label: 'Home', to: '/', icon: 'fa-solid fa-house' },
  { label: 'Wallet', to: '/wallet', icon: 'fa-solid fa-wallet' },
  { label: 'Settings', to: '/settings', icon: 'fa-solid fa-cog' },
]
</script>
