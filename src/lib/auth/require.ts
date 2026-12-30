import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { User } from '@supabase/supabase-js';

/**
 * Garante que existe usuário autenticado no contexto atual.
 *
 * Defesa em profundidade: o middleware já redireciona /dashboard/* para
 * /login quando não há sessão, mas as páginas também checam por si.
 * Assim qualquer rota nova fica segura por padrão.
 *
 * Uso: `const user = await requireUser();` no topo do Server Component.
 *
 * `getUser()` revalida o token no Auth Server (não confiamos só no cookie).
 */
export async function requireUser(redirectTo?: string): Promise<User> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const target = redirectTo
      ? `/login?redirectedFrom=${encodeURIComponent(redirectTo)}`
      : '/login';
    redirect(target);
  }

  return user;
}
