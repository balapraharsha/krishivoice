export interface Statement {
  bind(...args: (string | number | null)[]): Statement
  first<T>(): Promise<T | null>
  all<T>(): Promise<{ results: T[] }>
  run(): Promise<{ meta: { changes: number } }>
}
export interface WorkerEnv {
  DB: { prepare(sql: string): Statement; batch(statements: Statement[]): Promise<unknown[]> }
  KV_DEPLOYED?: '1'
  KV_VERSION?: string
  KV_STAFF?: string
  KV_MODE?: 'judge' | 'organization'
  KV_ACCOUNTS?: string
  KV_SLA_HOURS?: string
  KV_PROXY_SECRET?: string
  KV_DAILY_MILLI?: string
  KV_HARD_MILLI?: string
  SARVAM_API_KEY?: string
}
export interface ProviderReceipt {
  endpoint: string
  status: number
  elapsedMs: number
  reservedMilli: number
  at: number
  transport?: string
  tokens?: { input: number; output: number }
}
