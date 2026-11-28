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
  if (networkType === 'testnet') {
    return `https://testnet.xrpl.org/transactions/${hash}`
  }
  if (networkType === 'devnet') {
    return `https://devnet.xrpl.org/transactions/${hash}`
  }
  return `https://xrpscan.com/tx/${hash}`
}
