import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Helper para o middleware do Next: cria um cliente Supabase que
 * sincroniza cookies entre o request de entrada e a response de saída.
 *
 * Retorna a `response` (já com cookies atualizados) e a sessão atual,
 * para que o middleware decida se redireciona ou não para /login.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options });
          response = NextResponse.next({
            request: { headers: request.headers },
          });
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options });
          response = NextResponse.next({
            request: { headers: request.headers },
          });
          response.cookies.set({ name, value: '', ...options });
        },
      },
    }
  );

  // getUser() revalida o token no Auth Server — não confie em getSession()
  // no middleware, pois ele lê apenas o cookie local.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { response, user };
}
