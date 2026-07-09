<script setup lang="ts">
import { useWallet } from '~/composables/useWallet'
import { useNetwork } from '~/composables/useNetwork'
import type { TokenItem } from '~/components/scaffold/dashboard/TokenList.vue'
import type { NftItem } from '~/components/scaffold/dashboard/NftSummary.vue'
import type { TransactionItem } from '~/components/scaffold/dashboard/RecentTransactions.vue'
import type { QuickAction } from '~/components/scaffold/dashboard/QuickActions.vue'
import type { NetworkStatus } from '~/components/scaffold/dashboard/NetworkIndicator.vue'

const {
  status: walletStatus,
  account,
  isConnected,
  address,
  connectorType,
  restoreSession,
} = useWallet()

const { currentNetwork, connected: networkConnected } = useNetwork()

const loading = ref(true)
const tokens = ref<TokenItem[]>([])
const nfts = ref<NftItem[]>([])
const transactions = ref<TransactionItem[]>([])

const quickActions: QuickAction[] = [
  { label: 'Send', icon: 'fa-solid fa-paper-plane', to: '/send' },
  { label: 'Receive', icon: 'fa-solid fa-circle-down', to: '/receive' },
  { label: 'Swap', icon: 'fa-solid fa-arrows-rotate', to: '/swap', disabled: true },
  { label: 'Buy', icon: 'fa-solid fa-plus', to: '/buy', disabled: true },
]

const networkStatus = computed<NetworkStatus>(() => {
  if (!currentNetwork.value) return 'disconnected'
  return networkConnected ? 'connected' : 'connecting'
})

onMounted(async () => {
  await restoreSession()
  loading.value = false
})
</script>

<template>
  <div class="flex flex-col gap-6 pb-6">
    <div class="flex flex-col gap-4 sm:grid sm:grid-cols-3 sm:gap-4">
      <div class="sm:col-span-2">
        <ScaffoldDashboardPortfolioCard
          :xrp-balance="isConnected ? '0.00' : null"
          :loading="loading || walletStatus === 'locked'"
          :address="address"
        >
          <template #actions>
            <ScaffoldDashboardQuickActions
              v-if="isConnected"
              :actions="quickActions"
              class="mt-5"
            />
          </template>
        </ScaffoldDashboardPortfolioCard>
      </div>
      <div class="sm:col-span-1">
        <ScaffoldDashboardNetworkIndicator
          :name="currentNetwork?.name ?? 'Unknown'"
          :status="networkStatus"
          :loading="loading"
          class="h-full"
        />
      </div>
    </div>

    <div class="flex flex-col gap-4 lg:grid lg:grid-cols-3 lg:gap-6">
      <div class="flex flex-col gap-4 lg:col-span-2">
        <BaseCard padding="md">
          <ScaffoldDashboardTokenList
            :tokens="tokens"
            :loading="loading"
          />
        </BaseCard>

        <BaseCard padding="md">
          <ScaffoldDashboardNftSummary
            :nfts="nfts"
            :loading="loading"
          />
        </BaseCard>

        <BaseCard padding="md">
          <ScaffoldDashboardRecentTransactions
            :transactions="transactions"
            :loading="loading"
          />
        </BaseCard>
      </div>

      <div class="flex flex-col gap-4 lg:col-span-1">
        <BaseCard padding="md">
          <ScaffoldDashboardWalletInfo
            :address="address"
            :public-key="account?.publicKey ?? null"
            :connector-type="connectorType"
            :loading="loading"
          />
        </BaseCard>
      </div>
    </div>
  </div>
</template>
