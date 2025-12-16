import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)

  const supabaseUrl =
    process.env.SUPABASE_URL ||
    process.env.NUXT_PUBLIC_SUPABASE_URL ||
    (config as any).supabaseUrl ||
    (config as any).public?.supabaseUrl

  const anonKey =
    process.env.SUPABASE_ANON_KEY ||
    process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NUXT_PUBLIC_SUPABASE_KEY ||
    (config as any).public?.supabaseAnonKey

  if (!supabaseUrl || !anonKey) {
    throw createError({
      statusCode: 500,
      statusMessage:
        'Supabase config missing. Please set SUPABASE_URL and SUPABASE_ANON_KEY.',
    })
  }

  const client = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const { data, error } = await client
    .from('user_profiles')
    .select('id')
    .limit(1)

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: `Supabase ping failed: ${error.message}`,
    })
  }

  return {
    ok: true,
    count: data?.length ?? 0,
    timestamp: new Date().toISOString(),
  }
})

