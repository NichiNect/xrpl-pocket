export interface StorageEntry<T = unknown> {
  key: string
  value: T
  timestamp: number
}

export interface StorageAdapter {
  save<T>(key: string, value: T): Promise<void>
  load<T>(key: string): Promise<T | null>
  remove(key: string): Promise<void>
  clear(): Promise<void>
}
