/**
 * Política de senha compartilhada entre cadastro e redefinição.
 *
 * Os requisitos são duplicados no client (feedback live na checklist)
 * e no server (defense-in-depth dentro das Server Actions). Importe a
 * lista única daqui para manter ambos os lados sincronizados.
 */

export type PasswordRule = {
  id: string;
  label: string;
  test: (password: string) => boolean;
};

export const PASSWORD_RULES: PasswordRule[] = [
  {
    id: 'length',
    label: 'Mínimo de 8 caracteres',
    test: (s) => s.length >= 8,
  },
  {
    id: 'uppercase',
    label: 'Pelo menos 1 letra maiúscula',
    test: (s) => /[A-Z]/.test(s),
  },
  {
    id: 'lowercase',
    label: 'Pelo menos 1 letra minúscula',
    test: (s) => /[a-z]/.test(s),
  },
  {
    id: 'number',
    label: 'Pelo menos 1 número',
    test: (s) => /[0-9]/.test(s),
  },
  {
    id: 'special',
    label: 'Pelo menos 1 caractere especial',
    test: (s) => /[^A-Za-z0-9]/.test(s),
  },
];

export type PasswordPolicyResult =
  | { valid: true }
  | { valid: false; message: string; failed: string[] };

export function validatePasswordPolicy(
  password: string
): PasswordPolicyResult {
  const failed = PASSWORD_RULES.filter((r) => !r.test(password));
  if (failed.length === 0) return { valid: true };

  return {
    valid: false,
    failed: failed.map((r) => r.id),
    message:
      'A senha não atende aos requisitos: ' +
      failed.map((r) => r.label.toLowerCase()).join('; ') +
      '.',
  };
}
