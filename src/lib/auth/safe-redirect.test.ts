import { describe, it, expect } from 'vitest';
import { safeRedirectTarget } from './safe-redirect';

describe('safeRedirectTarget', () => {
  it('devolve /dashboard quando o input é vazio ou inválido', () => {
    expect(safeRedirectTarget(undefined)).toBe('/dashboard');
    expect(safeRedirectTarget(null)).toBe('/dashboard');
    expect(safeRedirectTarget('')).toBe('/dashboard');
    expect(safeRedirectTarget(123)).toBe('/dashboard');
  });

  it('bloqueia URLs externas e protocol-relative', () => {
    expect(safeRedirectTarget('https://evil.com')).toBe('/dashboard');
    expect(safeRedirectTarget('//evil.com')).toBe('/dashboard');
    expect(safeRedirectTarget('/\\evil.com')).toBe('/dashboard');
  });

  it('bloqueia loop para as próprias rotas de auth', () => {
    expect(safeRedirectTarget('/login')).toBe('/dashboard');
    expect(safeRedirectTarget('/login?next=foo')).toBe('/dashboard');
    expect(safeRedirectTarget('/register')).toBe('/dashboard');
  });

  it('aceita paths internos válidos', () => {
    expect(safeRedirectTarget('/settings')).toBe('/settings');
    expect(safeRedirectTarget('/dashboard/items/42')).toBe(
      '/dashboard/items/42'
    );
  });
});
