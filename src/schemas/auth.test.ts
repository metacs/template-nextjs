import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from './auth';

const VALID_PASSWORD = 'Str0ng!Passw0rd#2026';

function messagesFor(
  result: ReturnType<typeof registerSchema.safeParse>,
  field: string
) {
  if (result.success) return [];
  return result.error.issues
    .filter((issue) => issue.path[0] === field)
    .map((issue) => issue.message);
}

describe('loginSchema', () => {
  it('remove espaços do e-mail antes de validar', () => {
    const result = loginSchema.parse({ email: '  a@b.com ', password: 'x' });
    expect(result.email).toBe('a@b.com');
  });

  it('informa quando o e-mail está ausente', () => {
    const result = loginSchema.safeParse({ password: 'x' });
    expect(result.error?.issues[0]?.message).toBe('Informe um e-mail.');
  });

  it('rejeita e-mail inválido e senha vazia', () => {
    const result = loginSchema.safeParse({ email: 'abc', password: '' });
    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      'Informe um e-mail válido.',
      'Informe sua senha.',
    ]);
  });
});

describe('registerSchema', () => {
  it('aceita um cadastro válido', () => {
    const result = registerSchema.safeParse({
      email: 'a@b.com',
      password: VALID_PASSWORD,
      confirmPassword: VALID_PASSWORD,
    });
    expect(result.success).toBe(true);
  });

  it('rejeita senha fraca', () => {
    const result = registerSchema.safeParse({
      email: 'a@b.com',
      password: 'a',
      confirmPassword: 'a',
    });
    expect(messagesFor(result, 'password').length).toBeGreaterThan(0);
  });

  it('aponta a divergência no campo de confirmação', () => {
    const result = registerSchema.safeParse({
      email: 'a@b.com',
      password: VALID_PASSWORD,
      confirmPassword: 'outra',
    });
    expect(messagesFor(result, 'confirmPassword')).toEqual([
      'As senhas informadas não coincidem.',
    ]);
  });
});
