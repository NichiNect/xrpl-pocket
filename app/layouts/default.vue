<template>
  <div class="min-h-screen bg-background text-text-primary dark:bg-background-dark dark:text-text-primary-dark">
    <LayoutAppHeader
      :tabs="navTabs"
      :show-back="isSubPage"
      @back="handleBack"
    >
      <template #actions>
        <NuxtLink
          to="/settings"
          class="hidden sm:inline-flex"
          aria-label="Network settings"
        >
          <BaseBadge
            :variant="currentNetwork?.type === 'mainnet' ? 'success' : 'warning'"
            size="sm"
            :dot="true"
          >
            {{ currentNetwork?.name ?? 'Network' }}
          </BaseBadge>
        </NuxtLink>

        <button
          v-if="isConnected && connectorType === 'secret'"
          type="button"
          aria-label="Lock wallet"
          title="Lock wallet"
          class="flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-alt hover:text-text-primary dark:text-text-secondary-dark dark:hover:bg-surface-alt-dark dark:hover:text-text-primary-dark"
          @click="handleQuickLock"
        >
          <FontAwesomeIcon
            icon="fa-solid fa-lock"
            class="h-3.5 w-3.5"
          />
        </button>
      </template>
    </LayoutAppHeader>

    <div
      v-if="!online"
      class="flex items-center justify-center gap-2 bg-warning px-4 py-2 text-sm font-medium text-gray-950"
    >
      <FontAwesomeIcon
        icon="fa-solid fa-triangle-exclamation"
        class="h-3.5 w-3.5"
      />
      <span>You are offline. Some features may be unavailable.</span>
    </div>

    <main class="pb-20 pt-4 md:pb-8">
      <LayoutAppContainer>
        <slot />
      </LayoutAppContainer>
    </main>

    <LayoutBottomNavigation :tabs="navTabs" />

    <BaseToast
      :toasts="toast.toasts.value"
      @remove="toast.remove"
    />
  </div>
</template>

<script setup lang="ts">
const toast = useToast()
const route = useRoute()
const router = useRouter()
const { online } = useOnline()
const { isConnected, connectorType, lock } = useWallet()
const { currentNetwork } = useNetwork()
useTheme()
useAutoLock()

const navTabs = [
  { label: 'Home', to: '/', icon: 'fa-solid fa-house' },
  { label: 'Wallet', to: '/wallet', icon: 'fa-solid fa-wallet' },
  { label: 'Activity', to: '/transactions', icon: 'fa-solid fa-clock-rotate-left' },
  { label: 'Settings', to: '/settings', icon: 'fa-solid fa-cog' },
]

const topLevelPaths = new Set(navTabs.map(t => t.to))
const isSubPage = computed(() => !topLevelPaths.has(route.path))

function handleBack() {
  if (import.meta.client && window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}

async function handleQuickLock() {
  await lock()
  toast.show('Wallet locked', 'info')
  router.push('/wallet')
}

watch(() => route.path, () => {
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
})
</script>
