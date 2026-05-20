import { z } from 'zod';
import { PASSWORD_RULES } from '@/lib/auth/password-policy';

/**
 * Schemas compartilhados entre client (React Hook Form) e server (Server
 * Actions). Manter a validação num lugar só evita divergência entre o
 * que o formulário mostra e o que a action realmente exige.
 */

export const emailSchema = z
  .string({ required_error: 'Informe um e-mail.' })
  .trim()
  .min(1, 'Informe um e-mail.')
  .email('Informe um e-mail válido.');

export const passwordSchema = z.string().superRefine((value, ctx) => {
  for (const rule of PASSWORD_RULES) {
    if (!rule.test(value)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: rule.label,
      });
    }
  }
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Informe sua senha.'),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirme a senha.'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'As senhas informadas não coincidem.',
  });
export type RegisterInput = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirme a senha.'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'As senhas informadas não coincidem.',
  });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
