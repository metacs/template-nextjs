import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

/**
 * Middleware global:
 *  - Renova a sessão do Supabase a cada request (cookie refresh).
 *  - Protege /dashboard/* exigindo usuário autenticado.
 *  - Impede que usuários logados acessem /login ou /register.
 *
 * Importante: o middleware NÃO autoriza acesso a formulários individuais.
 * Essa checagem fina é feita no Server Component da rota dinâmica.
 */
export async function middleware(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const { pathname } = request.nextUrl;

  // /reset-password EXIGE sessão (a de recuperação criada pelo link do
  // e-mail) — por isso não entra em isAuthRoute. /forgot-password é puro
  // formulário público; quem já tem sessão deve ir direto pro dashboard.
  const isAuthRoute =
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/forgot-password';
  const isProtectedRoute = pathname.startsWith('/dashboard');

  // Não autenticado tentando acessar área protegida -> /login
  if (!user && isProtectedRoute) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('redirectedFrom', pathname);
    return NextResponse.redirect(url);
  }

  // Autenticado tentando acessar /login ou /register -> /dashboard
  if (user && isAuthRoute) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  // Roda em tudo, exceto assets estáticos e imagens do Next.
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
