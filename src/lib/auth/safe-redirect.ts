/**
 * Sanitiza um destino de redirect vindo de query string / form.
 *
 * Aceita SOMENTE paths internos absolutos ("/algo/..."). Rejeita:
 *  - URLs externas: "https://evil.com", "//evil.com"
 *  - Protocol-relative: "//foo"
 *  - Backslash tricks: "/\\evil.com"
 *  - Paths vazios ou inválidos
 *
 * Sem essa checagem o app fica vulnerável a "open redirect" — atacante
 * manda um link tipo /login?redirectedFrom=https://phishing.com e, após
 * o login legítimo, a vítima é jogada num site malicioso.
 */
const DEFAULT_TARGET = '/dashboard';

export function safeRedirectTarget(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_TARGET;
  const value = raw.trim();

  if (!value) return DEFAULT_TARGET;
  if (!value.startsWith('/')) return DEFAULT_TARGET; // precisa ser path
  if (value.startsWith('//')) return DEFAULT_TARGET; // protocol-relative
  if (value.startsWith('/\\')) return DEFAULT_TARGET; // backslash trick

  // Não permite voltar para as próprias rotas de auth (loop).
  if (value === '/login' || value.startsWith('/login?')) return DEFAULT_TARGET;
  if (value === '/register' || value.startsWith('/register?')) return DEFAULT_TARGET;

  return value;
}
