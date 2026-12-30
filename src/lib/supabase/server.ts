import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';

/**
 * Cliente Supabase para uso em Server Components, Route Handlers e
 * Server Actions. Lê/escreve cookies do request atual via `next/headers`,
 * garantindo que a sessão do usuário seja sempre lida do servidor.
 *
 * Importante: NÃO use este cliente em Client Components. O cliente do
 * browser não deve falar diretamente com o Supabase para buscar dados —
 * tudo deve passar por uma camada server-side (princípio Server-First).
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch {
            // Em Server Components puros não conseguimos setar cookie.
            // O middleware se encarrega de renovar a sessão.
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: '', ...options });
          } catch {
            // idem comentário acima
          }
        },
      },
    }
  );
}
