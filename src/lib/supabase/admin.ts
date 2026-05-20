import { createClient } from '@supabase/supabase-js';

/**
 * Cliente Supabase com SERVICE ROLE. Bypassa RLS.
 * USO RESTRITO: apenas em fluxos administrativos no server (ex: criar
 * usuário no /register, atribuir permissões). Nunca exponha a chave
 * service_role no browser.
 */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error('Supabase admin: variáveis de ambiente ausentes.');
  }

  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
