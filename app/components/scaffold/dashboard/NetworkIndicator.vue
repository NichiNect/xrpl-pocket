<script setup lang="ts">
export type NetworkStatus = 'connected' | 'connecting' | 'disconnected'

interface Props {
  name?: string
  status?: NetworkStatus
  loading?: boolean
}

withDefaults(defineProps<Props>(), {
  name: 'Unknown',
  status: 'disconnected',
  loading: false,
})

const statusColor: Record<NetworkStatus, string> = {
  connected: 'bg-success',
  connecting: 'bg-warning',
  disconnected: 'bg-danger',
}

const statusLabel: Record<NetworkStatus, string> = {
  connected: 'Connected',
  connecting: 'Connecting...',
  disconnected: 'Disconnected',
}
</script>

<template>
  <div
    class="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 dark:border-border-dark dark:bg-surface-dark"
  >
    <div
      v-if="!loading"
      class="h-2 w-2 rounded-full"
      :class="statusColor[status]"
    />
    <div
      v-else
      class="h-2 w-2 animate-pulse rounded-full bg-text-muted/20 dark:bg-text-muted-dark/20"
    />
    <div class="flex flex-col">
      <span class="text-sm font-medium text-text-primary dark:text-text-primary-dark">
        {{ loading ? 'Loading...' : name }}
      </span>
      <span
        v-if="!loading"
        class="text-xs"
        :class="status === 'connected' ? 'text-success' : status === 'connecting' ? 'text-warning' : 'text-danger'"
      >
        {{ statusLabel[status] }}
      </span>
    </div>
  </div>
</template>
