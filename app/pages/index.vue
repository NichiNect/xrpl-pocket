<script setup lang="ts">
import { useWallet } from '~/composables/useWallet'
import { useNetwork } from '~/composables/useNetwork'
import { useAccount } from '~/composables/useAccount'
import { TransactionService } from '~/services/transaction'
import { isClientInitialized } from '~/services/network'
import type { Transaction } from '~/types/transaction'
import type { TokenItem } from '~/components/scaffold/dashboard/TokenList.vue'
import type { NftItem } from '~/components/scaffold/dashboard/NftSummary.vue'
import type { TransactionItem } from '~/components/scaffold/dashboard/RecentTransactions.vue'
import type { QuickAction } from '~/components/scaffold/dashboard/QuickActions.vue'
import type { NetworkStatus } from '~/components/scaffold/dashboard/NetworkIndicator.vue'

const {
  status: walletStatus,
  account,
  isConnected,
  isLocked,
  address,
  connectorType,
  restoreSession,
} = useWallet()

const { currentNetwork, connected: networkConnected, connect: networkConnect } = useNetwork()

useHead({
  title: 'Dashboard | XRPLPocket',
})
const { info: accountInfo, lines, fetchInfo, fetchLines, getNftCount } = useAccount()

const loading = ref(true)
const dashboardError = ref('')
const tokens = ref<TokenItem[]>([])
const nfts = ref<NftItem[]>([])
const transactions = ref<TransactionItem[]>([])
const retrying = ref(false)

const quickActions: QuickAction[] = [
  { label: 'Send', icon: 'fa-solid fa-paper-plane', to: '/send' },
  { label: 'Receive', icon: 'fa-solid fa-circle-down', to: '/receive' },
  { label: 'Transactions', icon: 'fa-solid fa-clock-rotate-left', to: '/transactions' },
  { label: 'Trust Lines', icon: 'fa-solid fa-handshake', to: '/trust-lines' },
]

const networkStatus = computed<NetworkStatus>(() => {
  if (!currentNetwork.value) return 'disconnected'
  return networkConnected ? 'connected' : 'connecting'
})

const balanceXrp = computed(() => {
  if (!accountInfo.value) return null
  return (Number(accountInfo.value.balance) / 1_000_000).toFixed(2)
})

onMounted(async () => {
  await restoreSession()

  if (isConnected.value && address.value) {
    try {
      await networkConnect()
      await loadAccountData()
      await loadTrustLinesData()
      await loadNftData()
      await loadTransactionsData()
    } catch (e) {
      dashboardError.value = 'Failed to load dashboard data. Please check your connection.'
      console.error('Failed to load dashboard data:', e)
    }
  }

  loading.value = false
})

async function loadAccountData() {
  if (!address.value) return
  const info = await fetchInfo(address.value)
  if (info) {
    tokens.value = [
      {
        currency: 'XRP',
        balance: balanceXrp.value ?? '0',
        usdValue: undefined,
      },
    ]
  }
}

async function loadTrustLinesData() {
  if (!address.value) return
  try {
    const result = await fetchLines(address.value)
    for (const line of result) {
      tokens.value.push({
        currency: line.currency,
        issuer: line.account,
        balance: Number(line.balance).toFixed(6),
        usdValue: undefined,
      })
    }
  } catch {
    // trust lines may not load for fresh accounts
  }
}

async function loadNftData() {
  if (!address.value) return
  try {
    const count = await getNftCount(address.value)
    if (count > 0) {
      nfts.value = Array.from({ length: Math.min(count, 6) }, (_, i) => ({
        id: `nft-${i}`,
      }))
    }
  } catch {
    // nft count may fail
  }
}

function mapTransaction(tx: Transaction): TransactionItem {
  return {
    id: tx.hash,
    hash: tx.hash,
    type: 'payment',
    status: tx.result === 'tesSUCCESS' ? 'confirmed' : tx.result.startsWith('tec') ? 'failed' : 'pending',
    amount: tx.amount,
    currency: tx.currency,
    counterparty: tx.destination,
    timestamp: tx.date,
  }
}

async function loadTransactionsData() {
  if (!address.value) return
  if (!isClientInitialized()) return
  try {
    const result = await new TransactionService().getHistory({ account: address.value, limit: 5 })
    transactions.value = result.transactions.slice(0, 5).map(mapTransaction)
  } catch {
    // silently fail for dashboard preview
  }
}

async function retryLoad() {
  if (!address.value) return
  dashboardError.value = ''
  retrying.value = true
  try {
    await networkConnect()
    await loadAccountData()
    await loadTrustLinesData()
    await loadNftData()
    await loadTransactionsData()
  } catch (e) {
    dashboardError.value = 'Failed to load dashboard data. Please check your connection.'
    console.error('Failed to load dashboard data:', e)
  } finally {
    retrying.value = false
    loading.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-6 pb-6">
    <div
      v-if="dashboardError"
      class="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger"
    >
      <div class="flex items-center justify-between">
        <span>{{ dashboardError }}</span>
        <BaseButton variant="ghost" size="sm" :loading="retrying" @click="retryLoad">
          <FontAwesomeIcon icon="fa-solid fa-rotate" class="h-3.5 w-3.5" />
          Retry
        </BaseButton>
      </div>
    </div>

    <div class="flex flex-col gap-4 sm:grid sm:grid-cols-3 sm:gap-4">
      <div class="sm:col-span-2">
        <ScaffoldDashboardPortfolioCard
          :xrp-balance="balanceXrp"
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
