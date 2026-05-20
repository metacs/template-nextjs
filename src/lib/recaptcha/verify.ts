/**
 * Validação do token do Google ReCAPTCHA v3 no servidor.
 *
 * Fluxo: o cliente gera um token via grecaptcha.execute(siteKey, {action}).
 * Esse token é enviado para a Server Action / Route Handler, que chama
 * este verificador ANTES de tocar no Supabase Auth.
 *
 * Se a verificação falhar (token inválido, score baixo, action incorreta),
 * o login nem é tentado — mitigando brute-force e automações.
 *
 * Quando NEXT_PUBLIC_RECAPTCHA_ENABLED=false, esta função é um no-op
 * e devolve `success: true`. Útil em dev local sem chaves reais.
 */

import { recaptchaEnabled } from './config';

const RECAPTCHA_VERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify';

export interface RecaptchaVerification {
  success: boolean;
  score: number;
  action?: string;
  error?: string;
}

export async function verifyRecaptcha(
  token: string,
  expectedAction: string
): Promise<RecaptchaVerification> {
  if (!recaptchaEnabled) {
    return { success: true, score: 1, action: expectedAction };
  }

  const secret = process.env.RECAPTCHA_SECRET_KEY;
  const minScore = Number(process.env.RECAPTCHA_MIN_SCORE ?? '0.5');

  if (!secret) {
    return { success: false, score: 0, error: 'recaptcha_misconfigured' };
  }

  if (!token) {
    return { success: false, score: 0, error: 'missing_token' };
  }

  try {
    const params = new URLSearchParams({ secret, response: token });

    const res = await fetch(RECAPTCHA_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
      // não cachear nunca
      cache: 'no-store',
    });

    const data = (await res.json()) as {
      success: boolean;
      score?: number;
      action?: string;
      'error-codes'?: string[];
    };

    if (!data.success) {
      return { success: false, score: 0, error: 'invalid_token' };
    }

    if (data.action && data.action !== expectedAction) {
      return {
        success: false,
        score: data.score ?? 0,
        action: data.action,
        error: 'action_mismatch',
      };
    }

    if ((data.score ?? 0) < minScore) {
      return {
        success: false,
        score: data.score ?? 0,
        action: data.action,
        error: 'low_score',
      };
    }

    return { success: true, score: data.score ?? 0, action: data.action };
  } catch {
    return { success: false, score: 0, error: 'verify_failed' };
  }
}
