import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { safeRedirectTarget } from '@/lib/auth/safe-redirect';

/**
 * Endpoint que troca o `code` do email-confirmation (PKCE) por sessão.
 * Necessário quando a confirmação de e-mail está habilitada no Supabase.
 *
 * O `next` é sanitizado contra open redirect — só paths internos absolutos
 * são aceitos.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = safeRedirectTarget(searchParams.get('next'));

  if (code) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(`${origin}${next}`);
}
