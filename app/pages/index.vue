<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})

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

onMounted(async () => {
  await restoreSession()

  try {
    await networkConnect()
    await Promise.allSettled([
      loadAccountData(),
      loadTrustLinesData(),
      loadNftData(),
      loadTransactionsData(),
    ])
  } catch (e) {
    dashboardError.value = 'Failed to load dashboard data. Please check your connection.'
    console.error('Failed to load dashboard data:', e)
  }

  loading.value = false
})

async function loadAccountData() {
  if (!address.value) return
  try {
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
  } catch {
    // account info may fail for fresh accounts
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
  try {
    const result = await new TransactionService().getHistory({ account: address.value, limit: 6 })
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
    await Promise.allSettled([
      loadAccountData(),
      loadTrustLinesData(),
      loadNftData(),
      loadTransactionsData(),
    ])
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

    <div class="flex flex-col gap-4">
      <ScaffoldDashboardPortfolioCard
        :xrp-balance="balanceXrp"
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
            :nfts="nfts"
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
