import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'

const CONFIG_KEY = 'lvli_supabase_config'

export interface SupabaseConfig {
  url: string
  anonKey: string
}

export const supabaseConfig = {
  get: (): SupabaseConfig | null => {
    try {
      const raw = localStorage.getItem(CONFIG_KEY)
      if (!raw) return null
      const cfg = JSON.parse(raw) as SupabaseConfig
      return cfg.url && cfg.anonKey ? cfg : null
    } catch {
      return null
    }
  },
  set: (url: string, anonKey: string) => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify({ url: url.trim(), anonKey: anonKey.trim() }))
  },
  clear: () => localStorage.removeItem(CONFIG_KEY),
  isEnabled: () => supabaseConfig.get() !== null,
}

let cachedClient: SupabaseClient | null = null
let cachedKey = ''

export const getSupabase = (): SupabaseClient | null => {
  const cfg = supabaseConfig.get()
  if (!cfg) return null
  const key = `${cfg.url}|${cfg.anonKey}`
  if (cachedClient && cachedKey === key) return cachedClient
  cachedClient = createClient(cfg.url, cfg.anonKey, {
    auth: { persistSession: true, autoRefreshToken: true },
  })
  cachedKey = key
  return cachedClient
}
