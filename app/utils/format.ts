export function shortAddress(addr: string, chars = 8): string {
  return `${addr.slice(0, chars)}...${addr.slice(-4)}`
}

export function shortHash(hash: string): string {
  return `${hash.slice(0, 8)}...${hash.slice(-4)}`
}

export function shortIssuer(issuer: string): string {
  return `${issuer.slice(0, 6)}...${issuer.slice(-3)}`
}

export function explorerUrl(hash: string, networkType?: string): string {
  const base = networkType === 'mainnet'
    ? 'https://xrpscan.com'
    : networkType === 'testnet'
      ? 'https://testnet.xrpscan.com'
      : 'https://xrpscan.com'
  return `${base}/tx/${hash}`
}
