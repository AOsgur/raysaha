// Supabase client – uygulamanın tek Supabase bağlantısı
import { createClient } from '@supabase/supabase-js'

const url  = import.meta.env.VITE_SUPABASE_URL
const key  = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !key) {
  throw new Error('Supabase URL veya Anon Key .env dosyasında tanımlı değil!')
}

export const supabase = createClient(url, key)
