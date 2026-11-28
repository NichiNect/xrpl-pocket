const CACHE_KEY = 'xrpl-pocket-xrp-price'
const TTL_MS = 5 * 60 * 1000

export interface XrpPrice {
  usd: number
  idr: number
}

interface PriceCacheEntry extends XrpPrice {
  timestamp: number
}

let memoryCache: PriceCacheEntry | null = null

function isFresh(entry: PriceCacheEntry): boolean {
  return Date.now() - entry.timestamp < TTL_MS
}

function readLocalCache(): PriceCacheEntry | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as PriceCacheEntry
    return typeof parsed.usd === 'number' && typeof parsed.idr === 'number' ? parsed : null
  } catch {
    return null
  }
}

function writeLocalCache(entry: PriceCacheEntry): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(entry))
  } catch {
    // storage may be unavailable (private mode / quota)
  }
}

export async function getXrpPrice(): Promise<XrpPrice> {
  if (memoryCache && isFresh(memoryCache)) {
    return { usd: memoryCache.usd, idr: memoryCache.idr }
  }

  const cached = readLocalCache()
  if (cached && isFresh(cached)) {
    memoryCache = cached
    return { usd: cached.usd, idr: cached.idr }
  }

  const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ripple&vs_currencies=usd,idr', {
    signal: typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(5000) : undefined,
  })
  if (!res.ok) {
    throw new Error('Failed to fetch XRP price')
  }
  const data = await res.json() as Record<string, { usd?: number; idr?: number }>
  const usd = data.ripple?.usd
  const idr = data.ripple?.idr
  if (typeof usd !== 'number' || typeof idr !== 'number') {
    throw new Error('Invalid XRP price response')
  }

  const entry: PriceCacheEntry = { usd, idr, timestamp: Date.now() }
  memoryCache = entry
  writeLocalCache(entry)
  return { usd, idr }
}

export function formatFiat(amount: number, currency: 'USD' | 'IDR'): string {
  if (currency === 'IDR') {
    return amount.toLocaleString('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    })
  }
  return amount.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  })
}
