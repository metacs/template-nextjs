'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { verifyRecaptcha } from '@/lib/recaptcha/verify';
import { safeRedirectTarget } from '@/lib/auth/safe-redirect';
import { validatePasswordPolicy } from '@/lib/auth/password-policy';

/**
 * Deriva a origem do request atual (ex: "https://app.example.com" ou
 * "http://localhost:3000"). Usado para montar o `emailRedirectTo` do
 * Supabase, de modo que o link de confirmação no e-mail sempre aponte
 * para o mesmo host onde o usuário se cadastrou — sem env hard-coded.
 *
 * Respeita `x-forwarded-*` para funcionar atrás de proxy/edge.
 */
async function getRequestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000';
  const proto =
    h.get('x-forwarded-proto') ??
    (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

/**
 * Estado serializável devolvido pelas actions em caso de erro.
 * Mensagens são propositalmente genéricas para evitar user enumeration.
 * Quando a action é bem sucedida, ela faz `redirect()` e nunca retorna —
 * por isso o tipo de retorno é `AuthState | void`.
 */
export type AuthState = {
  error?: string;
};

const GENERIC_CREDENTIALS_ERROR = 'Credenciais inválidas.';
const GENERIC_CAPTCHA_ERROR =
  'Não foi possível validar sua requisição. Tente novamente.';

// ------------------------- LOGIN ----------------------------------------
export async function loginAction(
  formData: FormData
): Promise<AuthState | void> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const captchaToken = String(formData.get('captchaToken') ?? '');

  // Para onde voltar após login. Sanitizado para evitar open redirect.
  const redirectTo = safeRedirectTarget(formData.get('redirectTo'));

  if (!email || !password) {
    return { error: GENERIC_CREDENTIALS_ERROR };
  }

  // 1) ReCAPTCHA primeiro — antes de qualquer chamada ao Supabase Auth.
  const captcha = await verifyRecaptcha(captchaToken, 'login');
  if (!captcha.success) {
    return { error: GENERIC_CAPTCHA_ERROR };
  }

  // 2) Autenticação Supabase server-side.
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Não diferencia "usuário não existe" vs "senha incorreta".
    return { error: GENERIC_CREDENTIALS_ERROR };
  }

  revalidatePath('/', 'layout');
  redirect(redirectTo);
}

// ------------------------- REGISTER -------------------------------------
export async function registerAction(
  formData: FormData
): Promise<AuthState | void> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const confirmPassword = String(formData.get('confirmPassword') ?? '');
  const captchaToken = String(formData.get('captchaToken') ?? '');

  if (!email) {
    return { error: 'Informe um e-mail válido.' };
  }

  const policy = validatePasswordPolicy(password);
  if (!policy.valid) {
    return { error: policy.message };
  }

  if (password !== confirmPassword) {
    return { error: 'As senhas informadas não coincidem.' };
  }

  const captcha = await verifyRecaptcha(captchaToken, 'register');
  if (!captcha.success) {
    return { error: GENERIC_CAPTCHA_ERROR };
  }

  // Link do e-mail aponta para a mesma origem onde o cadastro foi feito.
  // Após clicar, o usuário cai em /auth/callback?code=... que troca o
  // code pela sessão e o manda para /dashboard já autenticado.
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${await getRequestOrigin()}/auth/callback`,
    },
  });

  if (error) {
    // Mensagem genérica também no cadastro.
    return { error: 'Não foi possível concluir o cadastro.' };
  }

  // Sucesso -> manda para /login e sinaliza o aviso "verifique seu e-mail".
  // A página de login traduz o code `verify-email` em uma mensagem amigável.
  redirect('/login?notice=verify-email');
}

// ------------------------- FORGOT PASSWORD ------------------------------
export async function forgotPasswordAction(
  formData: FormData
): Promise<AuthState | void> {
  const email = String(formData.get('email') ?? '').trim();
  const captchaToken = String(formData.get('captchaToken') ?? '');

  if (!email) {
    return { error: 'Informe um e-mail válido.' };
  }

  const captcha = await verifyRecaptcha(captchaToken, 'forgot_password');
  if (!captcha.success) {
    return { error: GENERIC_CAPTCHA_ERROR };
  }

  // Ignoramos o erro de propósito: a resposta para o usuário é sempre
  // a mesma, independentemente do e-mail existir ou não, para evitar
  // user enumeration. O `redirectTo` aponta para o callback PKCE que
  // troca o `code` por sessão e empurra para /reset-password.
  const supabase = await createSupabaseServerClient();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await getRequestOrigin()}/auth/callback?next=/reset-password`,
  });

  redirect('/login?notice=password-reset-sent');
}

// ------------------------- RESET PASSWORD -------------------------------
export async function resetPasswordAction(
  formData: FormData
): Promise<AuthState | void> {
  const password = String(formData.get('password') ?? '');
  const confirmPassword = String(formData.get('confirmPassword') ?? '');
  const captchaToken = String(formData.get('captchaToken') ?? '');

  const policy = validatePasswordPolicy(password);
  if (!policy.valid) {
    return { error: policy.message };
  }
  if (password !== confirmPassword) {
    return { error: 'As senhas informadas não coincidem.' };
  }

  const captcha = await verifyRecaptcha(captchaToken, 'reset_password');
  if (!captcha.success) {
    return { error: GENERIC_CAPTCHA_ERROR };
  }

  const supabase = await createSupabaseServerClient();

  // O link de recuperação cria uma sessão temporária; sem ela o reset
  // não tem como funcionar (ex: link expirado ou aberto sem cookie).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      error:
        'Link de recuperação inválido ou expirado. Solicite um novo e tente novamente.',
    };
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return { error: 'Não foi possível atualizar a senha. Tente novamente.' };
  }

  // Encerra a sessão de recuperação para forçar login com a senha nova.
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/login?notice=password-updated');
}

// ------------------------- LOGOUT ---------------------------------------
export async function logoutAction() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/login');
}
