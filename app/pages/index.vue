<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})

import { useWallet } from '~/composables/useWallet'
import { useNetwork } from '~/composables/useNetwork'
import { useAccount } from '~/composables/useAccount'
import { TransactionService } from '~/services/transaction'
import { isClientInitialized } from '~/services/network'
import { getXrpPrice, formatFiat } from '~/services/price'
import { useSettingsStore } from '~/stores/settings'
import type { Transaction } from '~/types/transaction'
import type { TokenItem } from '~/components/scaffold/dashboard/TokenList.vue'
import type { TransactionItem } from '~/components/scaffold/dashboard/RecentTransactions.vue'
import type { QuickAction } from '~/components/scaffold/dashboard/QuickActions.vue'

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
const settingsStore = useSettingsStore()

useHead({
  title: 'Dashboard | XRPLPocket',
})
const { info: accountInfo, lines, fetchInfo, fetchLines, getNftCount } = useAccount()

const loading = ref(true)
const dashboardError = ref('')
const tokens = ref<TokenItem[]>([])
const nftCount = ref(0)
const transactions = ref<TransactionItem[]>([])
const retrying = ref(false)
const xrpPrice = ref<{ usd: number; idr: number } | null>(null)

const quickActions: QuickAction[] = [
  { label: 'Send', icon: 'fa-solid fa-paper-plane', to: '/send', color: 'info' },
  { label: 'Receive', icon: 'fa-solid fa-circle-down', to: '/receive', color: 'success' },
  { label: 'Transactions', icon: 'fa-solid fa-clock-rotate-left', to: '/transactions', color: 'danger' },
  { label: 'Trust Lines', icon: 'fa-solid fa-handshake', to: '/trust-lines', color: 'warning' },
]

const networkStatus = computed(() => {
  if (!currentNetwork.value) return 'disconnected' as const
  return networkConnected ? 'connected' as const : 'connecting' as const
})

const balanceXrp = computed(() => {
  if (!accountInfo.value) return null
  return (Number(accountInfo.value.balance) / 1_000_000).toFixed(2)
})

const usdValue = computed(() => {
  if (!balanceXrp.value || !xrpPrice.value) return null
  const price = xrpPrice.value[settingsStore.currency === 'IDR' ? 'idr' : 'usd']
  return formatFiat(Number(balanceXrp.value) * price, settingsStore.currency)
})

onMounted(async () => {
  await restoreSession()

  try {
    await networkConnect()
    await loadAll()
  } catch (e) {
    dashboardError.value = 'Failed to load dashboard data. Please check your connection.'
    console.error('Failed to load dashboard data:', e)
    loading.value = false
  }
})

async function loadAll() {
  loading.value = true
  dashboardError.value = ''

  const results = await Promise.allSettled([
    loadAccountData(),
    loadTrustLinesData(),
    loadNftData(),
    loadTransactionsData(),
    loadPrice(),
  ])

  const accountTokens = results[0].status === 'fulfilled' ? results[0].value : []
  const lineTokens = results[1].status === 'fulfilled' ? results[1].value : []
  tokens.value = [...accountTokens, ...lineTokens]

  if (results.slice(0, 4).some(r => r.status === 'rejected')) {
    dashboardError.value = 'Some dashboard data could not be loaded. Check your connection and try again.'
  }

  loading.value = false
}

async function loadAccountData(): Promise<TokenItem[]> {
  if (!address.value) return []
  const info = await fetchInfo(address.value)
  if (!info) return []
  return [
    {
      currency: 'XRP',
      balance: balanceXrp.value ?? '0',
      usdValue: undefined,
    },
  ]
}

async function loadTrustLinesData(): Promise<TokenItem[]> {
  if (!address.value) return []
  const result = await fetchLines(address.value)
  return result.map(line => ({
    currency: line.currency,
    issuer: line.account,
    balance: Number(line.balance).toFixed(6),
    usdValue: undefined,
  }))
}

async function loadNftData(): Promise<void> {
  if (!address.value) return
  nftCount.value = await getNftCount(address.value)
}

function mapTransaction(tx: Transaction): TransactionItem {
  const typeMap: Record<string, TransactionItem['type']> = {
    Payment: 'payment',
    TrustSet: 'offer',
    AccountSet: 'other',
    OfferCreate: 'exchange',
    OfferCancel: 'exchange',
    NFTokenMint: 'mint',
    NFTokenBurn: 'burn',
    NFTokenCreateOffer: 'offer',
    NFTokenAcceptOffer: 'offer',
    NFTokenCancelOffer: 'offer',
  }
  return {
    id: tx.hash,
    hash: tx.hash,
    type: typeMap[tx.type] ?? 'other',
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
  const result = await new TransactionService().getHistory({ account: address.value, limit: 6 })
  transactions.value = result.transactions.slice(0, 5).map(mapTransaction)
}

async function loadPrice(): Promise<void> {
  try {
    xrpPrice.value = await getXrpPrice()
  } catch {
    xrpPrice.value = null
  }
}

async function retryLoad() {
  if (!address.value) return
  dashboardError.value = ''
  retrying.value = true
  try {
    await networkConnect()
    await loadAll()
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
    <div class="flex items-start justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold text-text-primary dark:text-text-primary-dark">
          Dashboard
        </h2>
        <p class="mt-1 text-sm text-text-secondary dark:text-text-secondary-dark">
          Your XRP portfolio overview
        </p>
      </div>
      <button
        v-if="isConnected"
        class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-alt hover:text-text-primary dark:text-text-secondary-dark dark:hover:bg-surface-alt-dark dark:hover:text-text-primary-dark"
        :disabled="loading || retrying"
        aria-label="Refresh dashboard"
        @click="retryLoad"
      >
        <FontAwesomeIcon
          v-if="!loading && !retrying"
          icon="fa-solid fa-rotate"
          class="h-4 w-4"
        />
        <BaseSpinner v-else size="sm" />
      </button>
    </div>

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

    <div class="flex flex-col gap-4">
      <ScaffoldDashboardPortfolioCard
        :xrp-balance="balanceXrp"
        :usd-value="usdValue"
        :loading="loading || walletStatus === 'locked'"
        :address="address"
        :network-name="currentNetwork?.name ?? 'Unknown'"
        :network-status="networkStatus"
        :network-loading="loading"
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
            :count="nftCount"
            :loading="loading"
          />
        </BaseCard>

        <BaseCard padding="md">
          <ScaffoldDashboardRecentTransactions
            :transactions="transactions"
            :loading="loading"
            :network-type="currentNetwork?.type"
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
