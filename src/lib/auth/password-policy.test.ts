import { describe, it, expect } from 'vitest';
import { validatePasswordPolicy } from './password-policy';

describe('validatePasswordPolicy', () => {
  it('aceita uma senha que atende todos os requisitos', () => {
    const result = validatePasswordPolicy('Abcdef1!');
    expect(result).toEqual({ valid: true });
  });

  it('rejeita uma senha curta demais', () => {
    const result = validatePasswordPolicy('Ab1!');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.failed).toContain('length');
    }
  });

  it('rejeita uma senha sem caractere especial', () => {
    const result = validatePasswordPolicy('Abcdef12');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.failed).toContain('special');
    }
  });

  it('rejeita uma senha sem maiúscula', () => {
    const result = validatePasswordPolicy('abcdef1!');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.failed).toContain('uppercase');
    }
  });
});
